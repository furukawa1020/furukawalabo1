import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/client';
import { useTranslation } from 'react-i18next';
import { ResearchModal } from '../components/ResearchModal';

type HighlightRow = {
    category: string;
    title: string;
    desc: string;
    onReadMore?: () => void;
    href?: string;
    hrefLabel?: string;
    href2?: string;
    href2Label?: string;
};

export const Home = () => {
    const { t } = useTranslation();
    const [showResearch, setShowResearch] = useState(false);

    const highlights: HighlightRow[] = [
        {
            category: '2026.11 / Paper',
            title: t('highlights.mobiquitous.title'),
            desc: t('highlights.mobiquitous.desc'),
            onReadMore: () => setShowResearch(true),
            href: '/papers/claim-capped-biosignal-feedback-mobiquitous-2026/',
            hrefLabel: 'Paper (EN)',
            href2: 'https://innov.w3.kanazawa-u.ac.jp/news/news-9559/',
            href2Label: '金沢大学公式記事',
        },
        {
            category: '2026.12 / Paper',
            title: t('highlights.icissp.title'),
            desc: t('highlights.icissp.desc'),
            href: '/papers/revokerag-icissp-2027/',
            hrefLabel: 'Paper (EN)',
            href2: 'https://icissp.scitevents.org/?y=2027',
            href2Label: 'ICISSP 2027',
        },
        {
            category: '2026.11 / Journal',
            title: t('highlights.his.title'),
            desc: t('highlights.his.desc'),
            href: '/papers/camerala-his-2026/',
            hrefLabel: 'Paper (EN)',
            href2: 'https://doi.org/10.11184/his.28.4_449',
            href2Label: 'DOI',
        },
        {
            category: '2026.09 / Award',
            title: t('highlights.openai.title'),
            desc: t('highlights.openai.desc'),
            href: 'https://edunewsletter.openai.com/p/the-edu-prompt-issue-6',
            hrefLabel: 'OpenAI Newsletter',
            href2: 'https://realsound.jp/tech/2026/09/post-2534378.html',
            href2Label: 'Real Sound Tech',
        },
        {
            category: '2026.11 / Award',
            title: t('highlights.u22.title'),
            desc: t('highlights.u22.desc'),
            href: 'https://u22procon.com/result/',
            hrefLabel: '公式結果',
            href2: 'https://prtimes.jp/main/html/rd/p/000000260.000013310.html',
            href2Label: 'Press Release',
        },
        {
            category: '2026.12 / Award',
            title: t('highlights.keio.title'),
            desc: t('highlights.keio.desc'),
            href: 'https://www.keio.ac.jp/ja/med/event/20261206/',
            hrefLabel: '慶應公式記事',
            href2: 'https://www.keio-antre.com/post/saisyuu2026',
            href2Label: '最終審査会詳細',
        },
        {
            category: '2026.08 / Award',
            title: t('highlights.m5stack.title'),
            desc: t('highlights.m5stack.desc'),
            href: 'https://www.hackster.io/fkotaro0530/m5flick-punch-a-giant-cushion-to-type-japanese-645afa',
            hrefLabel: 'Hackster.io',
            href2: 'https://m5stack.com/global-innovation-contest-2026/results',
            href2Label: '公式結果',
        },
        {
            category: '2026.06 / Program',
            title: t('highlights.sechack.title'),
            desc: t('highlights.sechack.desc'),
            href: 'https://sechack365.nict.go.jp/report/2026/report_week02.html',
            hrefLabel: 'NICT公式レポート',
        },
        {
            category: 'OSS / Code',
            title: t('highlights.github.title'),
            desc: t('highlights.github.desc'),
            href: 'https://github.com/furukawa1020',
            hrefLabel: 'GitHub',
        },
    ];

    return (
        <>
            <SEO />
            {showResearch && <ResearchModal onClose={() => setShowResearch(false)} />}

            {/* Hero Section */}
            <section className="pt-36 pb-20 md:pt-44 md:pb-24 border-b border-neutral-200 dark:border-neutral-800">
                <div className="container mx-auto px-6 max-w-5xl">
                    <h1 className="sr-only">
                        古川耕太郎 (Kotaro Furukawa) - Portfolio.
                        HATAKE / 金沢大学 / ユビキタスコンピューティング / プライバシー・セキュリティ / HCI / STS / EAI MobiQuitous 2026 準最優秀論文賞 / ICISSP 2027 / ヒューマンインタフェース学会論文誌 / OpenAI Codex 優勝 / U-22 経産省局長賞 / 健康医療ベンチャー大賞 準優勝
                    </h1>

                    <p className="font-mono text-xs tracking-[0.16em] uppercase text-neutral-500 dark:text-neutral-400 mb-6">
                        Kotaro Furukawa / 古川耕太郎 — Kanazawa University
                    </p>

                    <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.08] text-neutral-950 dark:text-neutral-50 mb-8 whitespace-pre-line">
                        {t('hero.title')}
                    </h2>

                    <p className="text-base md:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed mb-4">
                        {t('hero.subtitle')}
                        <span className="text-neutral-950 dark:text-neutral-100 font-semibold">{t('hero.subtitle_highlight')}</span>
                    </p>

                    <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed mb-10">
                        ユビキタスコンピューティング・プライバシー／セキュリティ・HCI・STS（科学技術社会論）の横断領域で、
                        生理反応と主観的意味づけのズレ、および「何を・いつ・どのように伝えるべきか」を研究・実装。
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            to="/research"
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 rounded-sm hover:opacity-85 transition-opacity"
                        >
                            {t('hero.explore_research')}
                            <ArrowRight size={15} />
                        </Link>
                        <Link
                            to="/achievements"
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 rounded-sm hover:border-neutral-900 dark:hover:border-neutral-300 transition-colors"
                        >
                            Achievements
                        </Link>
                        <a
                            href="/publications/"
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                        >
                            Publications (EN)
                        </a>
                        <Link
                            to="/works"
                            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                        >
                            {t('hero.view_works')}
                        </Link>
                    </div>
                </div>
            </section>

            {/* Selected Highlights (Editorial Index) */}
            <section className="py-20">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="flex items-baseline justify-between mb-6">
                        <h2 className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100">
                            {t('highlights.title')}
                        </h2>
                        <Link
                            to="/achievements"
                            className="text-xs font-mono text-neutral-500 hover:text-neutral-950 dark:hover:text-white transition-colors inline-flex items-center gap-1"
                        >
                            View all <ArrowRight size={12} />
                        </Link>
                    </div>

                    <div className="border-t border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800">
                        {highlights.map((row, idx) => (
                            <div
                                key={idx}
                                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
                            >
                                <div className="md:col-span-3 font-mono text-xs text-neutral-500 dark:text-neutral-400 shrink-0">
                                    {row.category}
                                </div>
                                <div className="md:col-span-6">
                                    <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-100 leading-snug">
                                        {row.title}
                                    </h3>
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                                        {row.desc}
                                    </p>
                                </div>
                                <div className="md:col-span-3 flex flex-wrap md:justify-end gap-x-4 gap-y-1 text-xs mt-1 md:mt-0">
                                    {row.onReadMore && (
                                        <button
                                            onClick={row.onReadMore}
                                            className="text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4 font-medium"
                                        >
                                            解説を読む
                                        </button>
                                    )}
                                    {row.href && (
                                        <a
                                            href={row.href}
                                            target={row.href.startsWith('/') ? undefined : '_blank'}
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-0.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                                        >
                                            {row.hrefLabel}
                                            <ArrowUpRight size={11} />
                                        </a>
                                    )}
                                    {row.href2 && (
                                        <a
                                            href={row.href2}
                                            target={row.href2.startsWith('/') ? undefined : '_blank'}
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-0.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                                        >
                                            {row.href2Label}
                                            <ArrowUpRight size={11} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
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
        api.get('/works')
            .then(res => {
                if (res.data.works && res.data.works.length > 0) {
                    setWorks(res.data.works.slice(0, 4));
                } else {
                    throw new Error('Empty works');
                }
            })
            .catch(() => {
                axios.get('/content/works.json')
                    .then(res => setWorks(res.data.slice(0, 4)))
                    .catch(() => { });
            });

        axios.get('/content/blog/index.json')
            .then(res => setPosts(res.data.slice(0, 4)))
            .catch(() => { });
    }, []);

    if (works.length === 0 && posts.length === 0) return null;

    return (
        <section className="py-20 border-t border-neutral-200 dark:border-neutral-800">
            <div className="container mx-auto px-6 max-w-5xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Latest Works */}
                    <div className="lg:col-span-7">
                        <div className="flex items-baseline justify-between mb-6">
                            <h2 className="text-xl font-semibold tracking-tight">{t('latest.works')}</h2>
                            <Link to="/works" className="text-xs font-mono text-neutral-500 hover:text-neutral-950 dark:hover:text-white inline-flex items-center gap-1 transition-colors">
                                {t('latest.view_all')} <ArrowRight size={12} />
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {works.map((work) => (
                                <Link to="/works" key={work.id} className="group block">
                                    <div className="aspect-video bg-neutral-100 dark:bg-neutral-900 overflow-hidden border border-neutral-200 dark:border-neutral-800">
                                        <img
                                            src={work.thumbnail_url || work.image}
                                            alt={work.title}
                                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                        />
                                    </div>
                                    <div className="pt-3">
                                        <h3 className="font-semibold text-sm mb-1 truncate group-hover:text-cyan-700 dark:group-hover:text-cyan-400 transition-colors">
                                            {work.title}
                                        </h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                                            {work.summary}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Latest Blogs */}
                    <div className="lg:col-span-5">
                        <div className="flex items-baseline justify-between mb-6">
                            <h2 className="text-xl font-semibold tracking-tight">{t('latest.articles')}</h2>
                            <Link to="/blog" className="text-xs font-mono text-neutral-500 hover:text-neutral-950 dark:hover:text-white inline-flex items-center gap-1 transition-colors">
                                {t('latest.read_more')} <ArrowRight size={12} />
                            </Link>
                        </div>
                        <div className="border-t border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800">
                            {posts.map((post) => (
                                <Link to="/blog" key={post.slug} className="group block py-4">
                                    <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 block mb-1">
                                        {post.date}
                                    </span>
                                    <h3 className="font-semibold text-sm mb-1 group-hover:text-cyan-700 dark:group-hover:text-cyan-400 transition-colors leading-snug">
                                        {post.title}
                                    </h3>
                                    <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                                        {post.summary}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
