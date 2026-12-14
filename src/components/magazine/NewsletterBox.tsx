'use client';

import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';

export default function NewsletterBox() {
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState('');

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
                throw new Error(json.error || 'Subscription failed');
            }
            setDone(true);
            setEmail('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Subscription failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-slate-900 dark:bg-slate-900/90 text-white rounded-3xl p-8 sm:p-10 border border-slate-800">
            <div className="max-w-2xl mx-auto text-center">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold mb-2 leading-[1.4]">
                    പുതിയ പതിപ്പുകളുടെ അറിയിപ്പുകൾ നേടൂ
                </h3>
                <p className="text-sm text-slate-300 mb-6 leading-[1.8]">
                    ഓരോ മാസത്തെയും സുഹ്ബ ഡിജിറ്റൽ മാഗസിൻ പ്രസിദ്ധീകരിക്കുമ്പോൾ ഉടൻ അറിയാൻ നിങ്ങളുടെ ഇമെയിൽ ചേർക്കുക.
                </p>

                {done ? (
                    <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-sm font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>നിങ്ങളുടെ ഇമെയിൽ വിജയകരമായി ചേർത്തു!</span>
                    </div>
                ) : (
                    <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="നിങ്ങളുടെ ഇമെയിൽ വിലാസം..."
                            className="flex-1 px-4 py-3 rounded-full bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                            {submitting ? 'ചേർക്കുന്നു...' : 'സബ്സ്ക്രൈബ്'}
                        </button>
                    </form>
                )}
                {error && <p className="text-xs text-red-400 mt-3">{error}</p>}
            </div>
        </div>
    );
}
