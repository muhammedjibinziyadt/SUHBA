export async function uploadMediaFile(file: File): Promise<string> {
    if (file.size > 4.5 * 1024 * 1024) {
        throw new Error('File is too large. Maximum upload size is 4.5MB.');
    }

    const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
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
