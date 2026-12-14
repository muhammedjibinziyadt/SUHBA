import MagazineSubNav from '@/components/magazine/MagazineSubNav';

export default function MagazineLoading() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl space-y-10 animate-pulse">
                    <div className="text-center max-w-2xl mx-auto space-y-4">
                        <div className="h-7 w-40 rounded-full bg-emerald-500/15 mx-auto" />
                        <div className="h-11 w-3/4 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 mx-auto" />
                        <div className="h-5 w-full rounded-xl bg-slate-200/50 dark:bg-slate-800/50 mx-auto" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div
                                key={item}
                                className="h-72 rounded-3xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60"
                            />
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
