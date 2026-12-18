import crypto from 'crypto';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { MediaAsset } from '@/lib/models';
import { getSession, hasPermission } from '@/lib/auth';
import { cleanString } from '@/lib/validation';
import { recordAuditLog } from '@/lib/audit';

const MAX_IMAGE_SIZE = 4.5 * 1024 * 1024; // 4.5 MB
const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10 MB

const IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);

const DOC_MIME_TYPES = new Set([
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
]);

function sanitizePublicId(rawName: string): string {
    const baseName = rawName.split(/[\\/]/).pop() || 'upload';
    const withoutExt = baseName.replace(/\.[^.]+$/, '');
    const cleaned = withoutExt
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);

    return `${Date.now()}-${cleaned || 'asset'}`;
}

export async function POST(req: Request) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (
        !hasPermission(session, 'media') &&
        !hasPermission(session, 'articles') &&
        !hasPermission(session, 'site_content')
    ) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || 'suhba-magazine';

    if (!cloudName || !apiKey || !apiSecret) {
        return NextResponse.json(
            {
                success: false,
                error: 'Server configuration error: Cloudinary credentials missing',
            },
            { status: 500 }
        );
    }

    try {
        const contentType = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        const isImage = IMAGE_MIME_TYPES.has(contentType);
        const isDoc = DOC_MIME_TYPES.has(contentType);

        if (!isImage && !isDoc) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, GIF, PDF, DOCX.',
                },
                { status: 400 }
            );
        }

        if (!req.body) {
            return NextResponse.json({ success: false, error: 'No file data received' }, { status: 400 });
        }

        const fileBuffer = await req.arrayBuffer();
        if (fileBuffer.byteLength === 0) {
            return NextResponse.json({ success: false, error: 'Empty file received' }, { status: 400 });
        }

        const maxSize = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;
        if (fileBuffer.byteLength > maxSize) {
            return NextResponse.json(
                {
                    success: false,
                    error: `File too large. Maximum allowed size is ${isDoc ? '10MB' : '4.5MB'}.`,
                },
                { status: 413 }
            );
        }

        const { searchParams } = new URL(req.url);
        const filename = cleanString(searchParams.get('filename') || `asset-${Date.now()}`, 140);
        const rawCategory = cleanString(searchParams.get('category'), 30);
        const assetCategory = ['cover', 'article', 'author', 'logo', 'document', 'general'].includes(
            rawCategory
        )
            ? rawCategory
            : isDoc
            ? 'document'
            : 'general';

        const publicId = sanitizePublicId(filename);
        const timestamp = Math.floor(Date.now() / 1000).toString();

        const signedParams: Record<string, string> = {
            folder,
            public_id: publicId,
            timestamp,
        };

        const stringToSign = Object.keys(signedParams)
            .sort()
            .map((key) => `${key}=${signedParams[key]}`)
            .join('&');

        const signature = crypto
            .createHash('sha1')
            .update(`${stringToSign}${apiSecret}`)
            .digest('hex');

        const formData = new FormData();
        formData.append('file', new Blob([fileBuffer], { type: contentType }), filename);
        formData.append('api_key', apiKey);
        formData.append('timestamp', timestamp);
        formData.append('folder', folder);
        formData.append('public_id', publicId);
        formData.append('signature', signature);

        const resourceType = isDoc ? 'raw' : 'image';
        const uploadResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
            {
                method: 'POST',
                body: formData,
            }
        );

        const result = await uploadResponse.json();
        if (!uploadResponse.ok || !result.secure_url) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Upload failed: ${result.error?.message || 'Cloudinary upload failed'}`,
                },
                { status: uploadResponse.status >= 400 ? uploadResponse.status : 500 }
            );
        }

        await dbConnect();
        const asset = await MediaAsset.create({
            url: result.secure_url,
            publicId: result.public_id || publicId,
            resourceType,
            mimeType: contentType,
            bytes: fileBuffer.byteLength,
            filename,
            category: assetCategory,
            uploadedById: session.sub,
            uploadedByName: session.name,
            createdAt: new Date(),
        });

        await recordAuditLog({
            session,
            action: 'media_uploaded',
            targetType: 'MediaAsset',
            targetId: String(asset._id),
            details: `${filename} (${assetCategory})`,
        });

        return NextResponse.json({
            success: true,
            url: result.secure_url,
            publicId: result.public_id,
            resourceType,
            assetId: String(asset._id),
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ success: false, error: `Upload failed: ${message}` }, { status: 500 });
    }
}
