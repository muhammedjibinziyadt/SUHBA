import { renderBrandOgImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const alt = 'SUHBA - Islamic Excellence & Education';
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
    return renderBrandOgImage();
}
