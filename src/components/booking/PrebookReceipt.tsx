import React from 'react';
import { SITE_HOST } from '@/lib/site-config';

export interface PrebookReceiptProps {
    receiptRef: React.RefObject<HTMLDivElement | null>;
    bookingId?: string;
    name: string;
    phone: string;
    place: string;
    post: string;
    copies: number;
    pricePerCopy: number;
    totalAmount: number;
    paymentMethod: 'online' | 'offline' | '';
    deliveryMethod?: 'postal' | 'pickup';
}

export default function PrebookReceipt({
    receiptRef,
    bookingId,
    name,
    phone,
    place,
    post,
    copies,
    pricePerCopy,
    totalAmount,
    paymentMethod,
    deliveryMethod,
}: PrebookReceiptProps) {
    return (
        <div className="absolute top-0 left-0 -z-50 opacity-0 pointer-events-none">
            <div
                ref={receiptRef}
                style={{
                    width: '600px',
                    padding: '40px',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    fontFamily:
                        'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                    position: 'relative',
                    boxSizing: 'border-box',
                }}
            >
                <div
                    style={{
                        borderBottom: '2px solid #0f172a',
                        paddingBottom: '24px',
                        marginBottom: '24px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                    }}
                >
                    <div>
                        <h1
                            style={{
                                fontSize: '30px',
                                fontWeight: '900',
                                marginBottom: '8px',
                                color: '#047857',
                                margin: 0,
                            }}
                        >
                            Al-Muneer
                        </h1>
                        <div
                            style={{
                                fontSize: '14px',
                                fontWeight: '700',
                                opacity: 0.6,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                            }}
                        >
                            Pre-booking Receipt
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '14px', color: '#64748b' }}>Date</div>
                        <div style={{ fontWeight: '700' }}>{new Date().toLocaleDateString()}</div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div
                        style={{
                            padding: '24px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: '#f8fafc',
                            borderRadius: '12px',
                        }}
                    >
                        <div
                            style={{
                                fontSize: '12px',
                                fontWeight: '700',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                marginBottom: '8px',
                                color: '#64748b',
                            }}
                        >
                            Booking Identifier
                        </div>
                        <div
                            style={{
                                fontSize: '48px',
                                fontWeight: '900',
                                letterSpacing: '-0.025em',
                                fontFamily: 'monospace',
                                color: '#0f172a',
                                lineHeight: 1,
                            }}
                        >
                            {bookingId}
                        </div>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '32px',
                            fontSize: '18px',
                        }}
                    >
                        {[
                            { label: 'Customer Name', value: name },
                            { label: 'Phone Number', value: phone },
                            { label: 'Place', value: place },
                            { label: 'Post Office', value: post || '-' },
                        ].map((item, i) => (
                            <div key={i}>
                                <div
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        color: '#64748b',
                                        marginBottom: '4px',
                                    }}
                                >
                                    {item.label}
                                </div>
                                <div
                                    style={{
                                        fontWeight: '700',
                                        borderBottom: '1px solid #e2e8f0',
                                        paddingBottom: '4px',
                                    }}
                                >
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div
                        style={{
                            backgroundColor: '#0f172a',
                            borderRadius: '22px',
                            color: '#ffffff',
                            padding: '24px',
                            marginTop: '32px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    fontSize: '12px',
                                    letterSpacing: '0.05em',
                                    marginBottom: '4px',
                                    color: '#34d399',
                                }}
                            >
                                Total Paid Amount
                            </div>
                            <div style={{ fontSize: '36px', fontWeight: '900', lineHeight: 1 }}>
                                ₹{totalAmount.toLocaleString()}
                            </div>
                            <div style={{ fontSize: '14px', opacity: 0.7, marginTop: '4px' }}>
                                {copies} Copy @ ₹{pricePerCopy}
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div
                                style={{
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                    marginBottom: '4px',
                                    opacity: 0.7,
                                }}
                            >
                                Payment Method
                            </div>
                            <div
                                style={{
                                    fontSize: '20px',
                                    fontWeight: '700',
                                    backgroundColor: '#ffffff',
                                    borderRadius: '6px',
                                    color: '#0f172a',
                                    padding: '4px 12px',
                                    display: 'inline-block',
                                }}
                            >
                                {paymentMethod === 'online' ? 'ONLINE' : 'OFFLINE'}
                                {deliveryMethod && ` - ${deliveryMethod.toUpperCase()}`}
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    style={{
                        marginTop: '32px',
                        textAlign: 'center',
                        fontSize: '14px',
                        paddingTop: '24px',
                        borderTop: '1px solid #f1f5f9',
                        color: '#94a3b8',
                    }}
                >
                    <p style={{ margin: 0 }}>Thank you for supporting AL Jawahir.</p>
                    <p style={{ margin: '4px 0 0 0', fontFamily: 'monospace', fontSize: '12px', opacity: 0.5 }}>
                        Generated via {SITE_HOST}
                    </p>
                </div>
            </div>
        </div>
    );
}
