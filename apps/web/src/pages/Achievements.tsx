import { useEffect, useState } from 'react';
import axios from 'axios';
import { SEO } from '../components/SEO';
import { ArrowUpRight } from 'lucide-react';
import { ResearchModal } from '../components/ResearchModal';
import { Interaction2026Modal } from '../components/Interaction2026Modal';

import imgRobocup from '../assets/images/robocup-main.jpg';
import imgAwardGold from '../assets/images/awards/award-gold.jpg';
import imgAward1 from '../assets/images/awards/award-1.jpg';
import imgAward2 from '../assets/images/awards/award-2.jpg';
import imgAward3 from '../assets/images/awards/award-3.jpg';
import imgAward4 from '../assets/images/awards/award-4.jpg';
import imgAwardGeekcamp from '../assets/images/awards/award-geekcamp.jpg';
import imgAwardM5Flick from '../assets/images/awards/award-m5flick.png';
import imgAwardOpenAICodex from '../assets/images/awards/openai-codex-2026.jpg';
import imgAwardElectricSheep from '../assets/images/awards/electric-sheep-2026.jpg';

const IMAGE_MAP: Record<string, string> = {
    '/images/robocup-main.jpg': imgRobocup,
    '/images/awards/award-gold.jpg': imgAwardGold,
    '/images/awards/award-1.jpg': imgAward1,
    '/images/awards/award-2.jpg': imgAward2,
    '/images/awards/award-3.jpg': imgAward3,
    '/images/awards/award-4.jpg': imgAward4,
    '/images/awards/award-geekcamp.jpg': imgAwardGeekcamp,
    '/images/awards/award-m5flick.png': imgAwardM5Flick,
    '/images/awards/openai-codex-2026.jpg': imgAwardOpenAICodex,
    '/images/awards/electric-sheep-2026.jpg': imgAwardElectricSheep,
};

type AchievementLink = {
    label: string;
    url: string;
};

type AchievementItem = {
    year: string | number;
    title: string;
    title_en?: string;
    award?: string;
    detail: string;
    detail_secondary?: string;
    bullets?: string[];
    links?: AchievementLink[];
    date?: string;
    image?: string;
    url?: string;
    url_paper?: string;
};

type SummaryItem = {
    label: string;
    value: string;
    note: string;
};

type AchievementSection = {
    name: string;
    items: AchievementItem[];
    gallery?: string[];
};

type AchievementsData = {
    as_of?: string;
    summary?: SummaryItem[];
    sections: AchievementSection[];
};

export const Achievements = () => {
    const [data, setData] = useState<AchievementsData | null>(null);
    const [showResearch, setShowResearch] = useState(false);
    const [showInteraction, setShowInteraction] = useState(false);

    useEffect(() => {
        axios.get(`/achievements.json?v=${Date.now()}`)
            .then(res => setData(res.data))
            .catch(err => console.error('Failed to load achievements', err));
    }, []);

    if (!data) {
        return <div className="min-h-screen pt-32 flex justify-center text-sm text-neutral-500 font-mono">Loading...</div>;
    }

    return (
        <>
            <SEO
                title="Achievements — 受賞・実績・英語論文・受託開発"
                description="古川耕太郎（Kotaro Furukawa）の全実績・英語査読論文・受賞歴一覧。EAI MobiQuitous 2026 準最優秀論文賞、ICISSP 2027単著採択(RevokeRAG)、HI学会論文誌単著(Camerala)、OpenAI Codex優勝、U-22経産省商務情報政策局長賞、健康医療ベンチャー大賞準優勝、M5Stack受賞など。"
            />
            {showResearch && <ResearchModal onClose={() => setShowResearch(false)} />}
            {showInteraction && <Interaction2026Modal onClose={() => setShowInteraction(false)} />}

            <div className="container mx-auto px-6 max-w-4xl pt-28 pb-24">
                {/* Page Header */}
                <header className="pb-8 border-b border-neutral-200 dark:border-neutral-800 mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-2">
                            Curriculum Vitae / Archive {data.as_of ? `· Updated ${data.as_of}` : ''}
                        </p>
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
                            Achievements
                        </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                        <a
                            href="/publications/"
                            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                        >
                            Publications (EN)
                        </a>
                        <a
                            href="/achievements.md"
                            download="kotaro-furukawa-achievements.md"
                            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                        >
                            Markdown DL
                        </a>
                        <a
                            href="/resume"
                            className="px-3.5 py-1.5 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 rounded-sm hover:opacity-85 transition-opacity"
                        >
                            職務経歴書・印刷用
                        </a>
                    </div>
                </header>

                {/* Sections */}
                <div className="space-y-16">
                    {data.sections.map((section, idx) => (
                        <section key={idx}>
                            <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-neutral-100 pb-3 border-b border-neutral-900 dark:border-neutral-200 mb-2">
                                {section.name}
                            </h2>

                            {section.gallery && (
                                <div className="grid grid-cols-3 md:grid-cols-5 gap-2 py-5 border-b border-neutral-200 dark:border-neutral-800">
                                    {section.gallery.map((imgSrc, gi) => (
                                        <div key={gi} className="overflow-hidden bg-neutral-100 dark:bg-neutral-900 aspect-[4/3]">
                                            <img
                                                src={IMAGE_MAP[imgSrc] || imgSrc}
                                                alt={`Award ${gi + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {section.items.map((item, i) => {
                                    const hasMultipleLinks = item.links && item.links.length > 0;
                                    return (
                                        <article key={i} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6">
                                            <div className="md:col-span-2 font-mono text-xs text-neutral-500 dark:text-neutral-400 md:pt-1 tabular-nums">
                                                {item.year}
                                            </div>
                                            <div className="md:col-span-10 space-y-2">
                                                <div>
                                                    <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-100 leading-snug">
                                                        {item.url && !hasMultipleLinks ? (
                                                            <a
                                                                href={item.url}
                                                                target={item.url.startsWith('https://furukawalab.com') ? undefined : '_blank'}
                                                                rel="noopener noreferrer"
                                                                className="hover:text-cyan-700 dark:hover:text-cyan-400 inline-flex items-baseline gap-1 transition-colors"
                                                            >
                                                                <span>{item.title}</span>
                                                                <ArrowUpRight size={13} className="shrink-0 opacity-60" />
                                                            </a>
                                                        ) : (
                                                            item.title
                                                        )}
                                                    </h3>
                                                    {item.award && (
                                                        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mt-0.5">
                                                            {item.award}
                                                        </p>
                                                    )}
                                                </div>

                                                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                                                    {item.detail}
                                                </p>

                                                {item.bullets && item.bullets.length > 0 && (
                                                    <ul className="text-xs text-neutral-600 dark:text-neutral-400 space-y-1 list-disc list-inside leading-relaxed">
                                                        {item.bullets.map((b, bi) => (
                                                            <li key={bi}>{b}</li>
                                                        ))}
                                                    </ul>
                                                )}

                                                {item.detail_secondary && (
                                                    <p className="text-xs text-neutral-500 dark:text-neutral-500 leading-relaxed">
                                                        {item.detail_secondary}
                                                    </p>
                                                )}

                                                {(hasMultipleLinks || item.title.includes('MobiQuitous') || item.title.includes('Claim-Capped') || item.title.includes('インタラクション2026') || item.title.includes('膨張型インターフェース')) && (
                                                    <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                                                        {item.links?.map((lnk, li) => (
                                                            <a
                                                                key={li}
                                                                href={lnk.url}
                                                                target={lnk.url.startsWith('https://furukawalab.com') ? undefined : '_blank'}
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-0.5 text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4"
                                                            >
                                                                {lnk.label}
                                                                <ArrowUpRight size={11} className="shrink-0" />
                                                            </a>
                                                        ))}
                                                        {(item.title.includes('MobiQuitous') || item.title.includes('Claim-Capped')) && (
                                                            <button
                                                                onClick={() => setShowResearch(true)}
                                                                className="text-neutral-700 dark:text-neutral-300 hover:underline underline-offset-4 font-medium"
                                                            >
                                                                詳細解説を読む
                                                            </button>
                                                        )}
                                                        {(item.title.includes('インタラクション2026') || item.title.includes('膨張型インターフェース')) && (
                                                            <button
                                                                onClick={() => setShowInteraction(true)}
                                                                className="text-neutral-700 dark:text-neutral-300 hover:underline underline-offset-4 font-medium"
                                                            >
                                                                詳細解説を読む
                                                            </button>
                                                        )}
                                                    </div>
                                                )}

                                                {item.image && (
                                                    <div className="pt-2 max-w-md">
                                                        <img
                                                            src={IMAGE_MAP[item.image] || item.image}
                                                            alt={item.title}
                                                            className="w-full h-auto max-h-60 object-cover border border-neutral-200 dark:border-neutral-800"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>

                {/* All-time Summary at Bottom */}
                {data.summary && data.summary.length > 0 && (
                    <section className="mt-20 pt-10 border-t border-neutral-900 dark:border-neutral-200">
                        <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-6">
                            Cumulative Summary (All Time)
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {data.summary.map((s, idx) => (
                                <div key={idx}>
                                    <p className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 font-mono tabular-nums">
                                        {s.value}
                                    </p>
                                    <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 mt-1">
                                        {s.label}
                                    </p>
                                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-snug">
                                        {s.note}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </>
    );
};
