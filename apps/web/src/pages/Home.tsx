import { Link } from 'react-router-dom';
import { ArrowRight, Trophy, Code, Star, Award, BookOpen, Gamepad2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/client';
import { useTranslation } from 'react-i18next';
import { ResearchModal } from '../components/ResearchModal';

export const Home = () => {
    const { t } = useTranslation();
    const [showResearch, setShowResearch] = useState(false);

    return (
        <>
            <SEO />
            {showResearch && <ResearchModal onClose={() => setShowResearch(false)} />}
            {/* Hero Section */}
            <section className="relative h-screen flex items-center justify-center overflow-hidden">
                <h1 className="sr-only">
                    古川耕太郎 (Kotaro Furukawa) — 金沢大学 / EAI MobiQuitous 2026 Best Paper Award Runner-Up（準最優秀論文賞・Claim-Capped Biosignal Feedback） / Camerala（ヒューマンインタフェース学会論文誌 単著 DOI: 10.11184/his.28.4_449） / RevokeRAG（ICISSP 2027 単著採択） / ユビキタスコンピューティング / プライバシー・セキュリティ / HCI / STS / OpenAI Codex 優勝 / U-22 経産省局長賞 / 健康医療ベンチャー大賞 準優勝
                </h1>
                <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-800/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
                <div className="container mx-auto px-6 relative z-10 text-center">
                    <h2 className="text-xl md:text-2xl font-bold tracking-[0.3em] text-cyan-600 dark:text-cyan-400 mb-6 uppercase drop-shadow-sm dark:drop-shadow-md">
                        Furukawa Archive OS v1.0
                    </h2>
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-10 leading-[0.9] 
                        bg-gradient-to-br from-neutral-900 via-cyan-600 to-purple-600 dark:from-white dark:via-cyan-300 dark:to-purple-400 bg-clip-text text-transparent filter drop-shadow-md dark:drop-shadow-2xl whitespace-pre-line">
                        {t('hero.title')}
                    </h1>
                    <p className="text-xl md:text-3xl text-neutral-700 dark:text-neutral-300 font-bold mb-12 max-w-3xl mx-auto leading-relaxed dark:drop-shadow-lg">
                        {t('hero.subtitle')}<span className="inline-block text-cyan-600 dark:text-cyan-400 font-black">{t('hero.subtitle_highlight')}</span>
                    </p>
                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                        <Link to="/research" className="group px-8 py-4 bg-neutral-900 dark:bg-white text-white dark:text-black rounded-full font-bold transition-all hover:scale-105 flex items-center justify-center gap-2">
                            {t('hero.explore_research')}
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link to="/works" className="px-8 py-4 bg-transparent border border-neutral-300 dark:border-neutral-700 rounded-full font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all">
                            {t('hero.view_works')}
                        </Link>
                    </div>
                </div>
            </section>

            {/* Highlights Section */}
            <section className="py-24 bg-neutral-50 dark:bg-neutral-900/50">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl font-bold mb-12 text-center text-neutral-900 dark:text-white">{t('highlights.title')}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <HighlightCard
                            icon={<Star className="text-cyan-500" />}
                            title={t('highlights.mobiquitous.title')}
                            desc={t('highlights.mobiquitous.desc')}
                            onReadMore={() => setShowResearch(true)}
                            href="/papers/claim-capped-biosignal-feedback-mobiquitous-2026/"
                            hrefLabel="論文ページ (EN)"
                            href2="https://innov.w3.kanazawa-u.ac.jp/news/news-9559/"
                            href2Label="金沢大学公式記事"
                        />
                        <HighlightCard
                            icon={<Trophy className="text-yellow-500" />}
                            title={t('highlights.openai.title')}
                            desc={t('highlights.openai.desc')}
                            href="https://edunewsletter.openai.com/p/the-edu-prompt-issue-6"
                            hrefLabel="OpenAI公式記事"
                            href2="https://realsound.jp/tech/2026/09/post-2534378.html"
                            href2Label="Real Sound Tech"
                        />
                        <HighlightCard
                            icon={<Award className="text-blue-500" />}
                            title={t('highlights.u22.title')}
                            desc={t('highlights.u22.desc')}
                            href="https://u22procon.com/result/"
                            hrefLabel="公式結果"
                            href2="https://prtimes.jp/main/html/rd/p/000000260.000013310.html"
                            href2Label="プレスリリース"
                        />
                        <HighlightCard
                            icon={<Trophy className="text-emerald-500" />}
                            title={t('highlights.keio.title')}
                            desc={t('highlights.keio.desc')}
                            href="https://www.keio.ac.jp/ja/med/event/20261206/"
                            hrefLabel="慶應公式記事"
                            href2="https://www.keio-antre.com/post/saisyuu2026"
                            href2Label="最終審査会詳細"
                        />
                        <HighlightCard
                            icon={<BookOpen className="text-purple-400" />}
                            title={t('highlights.his.title')}
                            desc={t('highlights.his.desc')}
                            href="/papers/camerala-his-2026/"
                            hrefLabel="論文ページ (EN)"
                            href2="https://doi.org/10.11184/his.28.4_449"
                            href2Label="DOI (J-STAGE)"
                        />
                        <HighlightCard
                            icon={<BookOpen className="text-indigo-400" />}
                            title={t('highlights.icissp.title')}
                            desc={t('highlights.icissp.desc')}
                            href="/papers/revokerag-icissp-2027/"
                            hrefLabel="論文ページ (EN)"
                            href2="https://icissp.scitevents.org/?y=2027"
                            href2Label="ICISSP 2027"
                        />
                        <HighlightCard
                            icon={<Gamepad2 className="text-orange-500" />}
                            title={t('highlights.m5stack.title')}
                            desc={t('highlights.m5stack.desc')}
                            href="https://www.hackster.io/fkotaro0530/m5flick-punch-a-giant-cushion-to-type-japanese-645afa"
                            hrefLabel="作品ページ (Hackster)"
                            href2="https://m5stack.com/global-innovation-contest-2026/results"
                            href2Label="公式結果ページ"
                        />
                        <HighlightCard
                            icon={<Trophy className="text-pink-500" />}
                            title={t('highlights.sechack.title')}
                            desc={t('highlights.sechack.desc')}
                            href="https://sechack365.nict.go.jp/report/2026/report_week02.html"
                            hrefLabel="NICT公式レポート"
                        />
                        <HighlightCard
                            icon={<Code className="text-purple-500" />}
                            title={t('highlights.github.title')}
                            desc={t('highlights.github.desc')}
                            href="https://github.com/furukawa1020"
                            hrefLabel="GitHub"
                        />
                    </div>
                </div>
            </section>

            {/* Latest Content Section */}
            <LatestContent />
        </>
    );
};

const LatestContent = () => {
    const { t } = useTranslation();
    const [works, setWorks] = useState<any[]>([]);
    const [posts, setPosts] = useState<any[]>([]);

    useEffect(() => {
        // Fetch works
        api.get('/works')
            .then(res => {
                if (res.data.works && res.data.works.length > 0) {
                    setWorks(res.data.works.slice(0, 6));
                } else {
                    throw new Error("Empty works");
                }
            })
            .catch(() => {
                axios.get('/content/works.json')
                    .then(res => setWorks(res.data.slice(0, 6)))
                    .catch(() => { });
            });

        // Fetch blogs from static index
        axios.get('/content/blog/index.json')
            .then(res => setPosts(res.data.slice(0, 3)))
            .catch(() => { });
    }, []);

    if (works.length === 0 && posts.length === 0) return null;

    return (
        <section className="py-24 border-t border-neutral-200 dark:border-neutral-800">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    {/* Latest Works */}
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold">{t('latest.works')}</h2>
                            <Link to="/works" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline flex items-center gap-1">
                                {t('latest.view_all')} <ArrowRight size={16} />
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {works.map((work) => (
                                <Link to={`/works`} key={work.id} className="group block bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden hover:border-cyan-500 transition-colors">
                                    <div className="aspect-video bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                                        <img src={work.thumbnail_url || work.image} alt={work.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-bold mb-1 truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400">{work.title}</h3>
                                        <p className="text-xs text-neutral-500 line-clamp-2">{work.summary}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Latest Blogs */}
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold">{t('latest.articles')}</h2>
                            <Link to="/blog" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline flex items-center gap-1">
                                {t('latest.read_more')} <ArrowRight size={16} />
                            </Link>
                        </div>
                        <div className="space-y-6">
                            {posts.map((post) => (
                                <Link to={`/blog`} key={post.slug} className="group block p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:border-cyan-500 transition-colors">
                                    <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
                                        <span>{post.date}</span>
                                    </div>
                                    <h3 className="font-bold text-lg mb-2 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">{post.title}</h3>
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">{post.summary}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

const HighlightCard = ({ icon, title, desc, onReadMore, href, hrefLabel = "論文ページ", href2, href2Label = "公式サイト" }: { icon: React.ReactNode, title: string, desc: string, onReadMore?: () => void, href?: string, hrefLabel?: string, href2?: string, href2Label?: string }) => (
    <div className="p-6 bg-white dark:bg-neutral-800 rounded-2xl shadow-sm border border-neutral-100 dark:border-neutral-700 hover:shadow-md transition-shadow flex flex-col">
        <div className="mb-4 text-neutral-900 dark:text-white p-3 bg-neutral-100 dark:bg-neutral-700/50 rounded-xl w-fit">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-white">{title}</h3>
        <p className="text-neutral-500 dark:text-neutral-400 flex-1">{desc}</p>
        <div className="mt-4 flex items-center gap-3 flex-wrap">
            {onReadMore && (
                <button
                    onClick={onReadMore}
                    className="flex items-center gap-2 text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                    <BookOpen size={14} />
                    研究内容を読む
                </button>
            )}
            {href && (
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm font-bold text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
                >
                    <ArrowRight size={13} />
                    {hrefLabel}
                </a>
            )}
            {href2 && (
                <a
                    href={href2}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm font-bold text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
                >
                    <ArrowRight size={13} />
                    {href2Label}
                </a>
            )}
        </div>
    </div>
);
