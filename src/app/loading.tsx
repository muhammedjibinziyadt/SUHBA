export default function RootLoading() {
    return (
        <div className="min-h-screen bg-background text-foreground pt-28 pb-16 px-4">
            <div className="mx-auto max-w-6xl space-y-8 animate-pulse">
                <div className="h-8 w-44 rounded-full bg-slate-200/70 dark:bg-slate-800/70 mx-auto" />
                <div className="h-12 w-3/4 max-w-xl rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 mx-auto" />
                <div className="h-5 w-2/3 max-w-lg rounded-xl bg-slate-200/50 dark:bg-slate-800/50 mx-auto" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div
                            key={item}
                            className="h-60 rounded-3xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
