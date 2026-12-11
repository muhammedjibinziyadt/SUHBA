'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { BookOpen, Loader2, Mail, Phone, MapPin, Calendar } from 'lucide-react';

interface PrebookItem {
    _id: string;
    bookingId: string;
    name: string;
    place: string;
    phone: string;
    copies: number;
    paymentMethod: 'online' | 'offline';
    deliveryMethod?: 'postal' | 'pickup';
    totalAmount: number;
    createdAt: string;
}

interface ContactMessageItem {
    _id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
}

export default function SubmissionsManager() {
    const [bookings, setBookings] = useState<PrebookItem[]>([]);
    const [messages, setMessages] = useState<ContactMessageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [subTab, setSubTab] = useState<'bookings' | 'messages'>('bookings');

    useEffect(() => {
        const loadAll = async () => {
            try {
                const [bookingsRes, messagesRes] = await Promise.all([
                    axios.get('/api/prebook'),
                    axios.get('/api/contact'),
                ]);
                if (bookingsRes.data.success) setBookings(bookingsRes.data.data);
                if (messagesRes.data.success) setMessages(messagesRes.data.data);
            } catch (err) {
                console.error('Failed to load submissions:', err);
            } finally {
                setLoading(false);
            }
        };
        loadAll();
    }, []);

    if (loading) {
        return (
            <div className="text-center py-10 text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" /> Loading submissions...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
                <button
                    onClick={() => setSubTab('bookings')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        subTab === 'bookings'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                >
                    <BookOpen className="w-4 h-4" />
                    Pre-bookings ({bookings.length})
                </button>
                <button
                    onClick={() => setSubTab('messages')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        subTab === 'messages'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                >
                    <Mail className="w-4 h-4" />
                    Contact Messages ({messages.length})
                </button>
            </div>

            {subTab === 'bookings' ? (
                bookings.length === 0 ? (
                    <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800 border-dashed text-slate-500">
                        No pre-bookings yet.
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                        {bookings.map((b) => (
                            <div key={b._id} className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-sm font-bold text-emerald-400">{b.bookingId}</span>
                                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 uppercase">
                                        {b.paymentMethod}
                                        {b.deliveryMethod ? ` / ${b.deliveryMethod}` : ''}
                                    </span>
                                </div>
                                <div className="text-white font-semibold">{b.name}</div>
                                <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                                    <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {b.phone}</span>
                                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {b.place}</span>
                                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(b.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="pt-2 border-t border-slate-800 flex justify-between text-sm">
                                    <span className="text-slate-400">{b.copies} copies</span>
                                    <span className="font-bold text-emerald-400">₹{b.totalAmount.toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : messages.length === 0 ? (
                <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800 border-dashed text-slate-500">
                    No contact messages yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {messages.map((m) => (
                        <div key={m._id} className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-white font-semibold">{m.subject}</h3>
                                <span className="text-xs text-slate-500">{new Date(m.createdAt).toLocaleString()}</span>
                            </div>
                            <div className="text-xs text-emerald-400">
                                {m.name} ({m.email})
                            </div>
                            <p className="text-sm text-slate-300 whitespace-pre-wrap">{m.message}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
