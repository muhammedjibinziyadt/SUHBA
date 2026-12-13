export async function uploadMediaFile(
    file: File,
    options?: {
        category?: 'cover' | 'article' | 'author' | 'logo' | 'document' | 'general';
        allowDocument?: boolean;
    }
): Promise<string> {
    const isDoc =
        file.type === 'application/pdf' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type === 'application/msword';

    if (isDoc && !options?.allowDocument) {
        throw new Error('Only image files are allowed here.');
    }

    const maxBytes = isDoc ? 10 * 1024 * 1024 : 4.5 * 1024 * 1024;
    if (file.size > maxBytes) {
        throw new Error(`File is too large. Maximum size is ${isDoc ? '10MB' : '4.5MB'}.`);
    }

    const params = new URLSearchParams({ filename: file.name });
    if (options?.category) params.set('category', options.category);

    const res = await fetch(`/api/upload?${params.toString()}`, {
        method: 'POST',
        body: file,
        headers: {
            'Content-Type': file.type || 'application/octet-stream',
        },
    });

    const data = await res.json();
    if (!res.ok || !data.success || !data.url) {
        throw new Error(data.error || 'Upload failed');
    }

    return String(data.url);
}
