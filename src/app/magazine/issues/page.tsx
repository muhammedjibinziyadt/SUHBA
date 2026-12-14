import { Metadata } from 'next';
import MagazineSubNav from '@/components/magazine/MagazineSubNav';
import { MagazineIssueCard } from '@/components/magazine/MagazineCards';
import { getPublishedIssues } from '@/lib/public-magazine-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'All Issues | SUHBA Magazine',
};

export default async function AllIssuesPage() {
    const issues = await getPublishedIssues();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MagazineSubNav />
            <section className="py-12 sm:py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-4 leading-[1.3]">
                            മാഗസിൻ <span className="text-emerald-600">പതിപ്പുകൾ</span>
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            പ്രസിദ്ധീകരിച്ച എല്ലാ സുഹ്ബ ഡിജിറ്റൽ മാഗസിൻ ലക്കങ്ങളും ഇവിടെ വായിക്കാം.
                        </p>
                    </div>

                    {issues.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-sm text-slate-500">
                            ഇതുവരെ പതിപ്പുകളൊന്നും പ്രസിദ്ധീകരിച്ചിട്ടില്ല.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                            {issues.map((iss) => (
                                <MagazineIssueCard key={iss._id} issue={iss} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
