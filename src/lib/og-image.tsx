import fs from 'fs';
import path from 'path';
import { ImageResponse } from 'next/og';

export const OG_IMAGE_SIZE = {
    width: 1200,
    height: 630,
};

export function renderBrandOgImage() {
    const logoBuffer = fs.readFileSync(path.join(process.cwd(), 'public', 'logo.png'));
    const logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #061812 0%, #0b2920 55%, #121526 100%)',
                    color: '#ffffff',
                    padding: '48px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 160,
                        height: 160,
                        borderRadius: '36px',
                        backgroundColor: '#ffffff',
                        padding: '16px',
                        marginBottom: '28px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
                    }}
                >
                    <img src={logoBase64} alt="SUHBA Logo" width={128} height={128} style={{ objectFit: 'contain' }} />
                </div>
                <div
                    style={{
                        fontSize: 78,
                        fontWeight: 900,
                        letterSpacing: '-0.03em',
                        lineHeight: 1,
                        marginBottom: '16px',
                    }}
                >
                    SUHBA
                </div>
                <div
                    style={{
                        fontSize: 28,
                        color: '#6ee7b7',
                        fontWeight: 600,
                    }}
                >
                    Jamia Nooriyya Arabiyya Pattikkad
                </div>
            </div>
        ),
        { ...OG_IMAGE_SIZE }
    );
}
