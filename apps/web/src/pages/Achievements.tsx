import { useEffect, useState } from 'react';
import axios from 'axios';
import { SEO } from '../components/SEO';
import { Award, Briefcase, Users, FileText, Star, Mic, ExternalLink, BookOpen } from 'lucide-react';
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
        // Fetch JSON directly
        axios.get(`/achievements.json?v=${new Date().getTime()}`)
            .then(res => {
                setData(res.data);
            })
            .catch(err => console.error('Failed to load achievements', err));
    }, []);

    const getIcon = (name: string) => {
        if (name.includes('論文') || name.includes('発表') || name.includes('採択')) return <BookOpen className="text-purple-500" />;
        if (name.includes('受賞')) return <Award className="text-yellow-500" />;
        if (name.includes('選抜')) return <Mic className="text-pink-500" />;
        if (name.includes('起業') || name.includes('実務') || name.includes('受託')) return <Briefcase className="text-blue-500" />;
        if (name.includes('コミュニティ')) return <Users className="text-green-500" />;
        if (name.includes('公開')) return <Star className="text-cyan-500" />;
        return <FileText className="text-neutral-500" />;
    };

    if (!data) return <div className="min-h-screen pt-24 flex justify-center text-neutral-500">Loading...</div>;

    return (
        <>
            <SEO
                title="Achievements — 受賞・実績・英語論文・受託開発"
                description="古川耕太郎（Kotaro Furukawa）の2026年最新実績・英語査読論文・受賞歴一覧。EAI MobiQuitous 2026 準最優秀論文賞、ICISSP 2027単著採択(RevokeRAG)、HI学会論文誌単著(Camerala)、OpenAI Codex優勝、U-22経産省商務情報政策局長賞、健康医療ベンチャー大賞準優勝、M5Stack受賞など。"
            />
            {showResearch && <ResearchModal onClose={() => setShowResearch(false)} />}
            {showInteraction && <Interaction2026Modal onClose={() => setShowInteraction(false)} />}
            <div className="container mx-auto px-6 pt-32 pb-24">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight text-center md:text-left">Achievements</h1>
                        {data.as_of && (
                            <p className="text-xs text-neutral-500 mt-1 text-center md:text-left">
                                {data.as_of} 時点
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        <a
                            href="/publications/"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-neutral-300 dark:border-neutral-700 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                        >
                            <BookOpen size={14} />
                            Publications (EN)
                        </a>
                        <a
                            href="/achievements.md"
                            download="kotaro-furukawa-achievements.md"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-neutral-300 dark:border-neutral-700 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                        >
                            <FileText size={14} />
                            Markdown
                        </a>
                        <a
                            href="/resume"
                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-black dark:bg-white text-white dark:text-black rounded-full hover:opacity-80 transition-opacity whitespace-nowrap"
                        >
                            <FileText size={14} />
                            職務経歴書・印刷用
                        </a>
                    </div>
                </div>

                <div className="max-w-4xl mx-auto space-y-16">
                    {data.sections.map((section, idx) => (
                        <div key={idx} className="relative pl-8 md:pl-0">
                            {/* Mobile timeline line */}
                            <div className="absolute left-2 top-0 bottom-0 w-px bg-neutral-200 dark:bg-neutral-800 md:hidden" />

                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700">
                                    {getIcon(section.name)}
                                </div>
                                <h2 className="text-2xl font-bold">{section.name}</h2>
                            </div>

                            <div className="space-y-6">
                                {section.gallery && (
                                    <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {section.gallery.map((imgSrc, idx) => (
                                            <div key={idx} className="relative group cursor-pointer rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 shadow-sm">
                                                <img
                                                    src={IMAGE_MAP[imgSrc] || imgSrc}
                                                    alt={`Award ${idx + 1}`}
                                                    className="w-full aspect-[4/3] object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {section.items.map((item, i) => {
                                    const hasMultipleLinks = item.links && item.links.length > 0;
                                    const innerContent = (
                                        <>
                                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 mb-2">
                                                <div>
                                                    <h3 className="font-bold text-lg leading-snug group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors flex items-center gap-2 flex-wrap">
                                                        <span>{item.title}</span>
                                                        {!hasMultipleLinks && item.url && <ExternalLink size={14} className="shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />}
                                                    </h3>
                                                    {item.award && (
                                                        <span className="inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                                                            {item.award}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="shrink-0 text-sm font-mono text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full self-start">
                                                    {item.year}
                                                </span>
                                            </div>
                                            <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">
                                                {item.detail}
                                            </p>
                                            {item.bullets && item.bullets.length > 0 && (
                                                <ul className="mt-2.5 space-y-1 text-xs text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                                                    {item.bullets.map((b, bi) => (
                                                        <li key={bi}>{b}</li>
                                                    ))}
                                                </ul>
                                            )}
                                            {item.detail_secondary && (
                                                <p className="text-neutral-500 dark:text-neutral-500 text-xs mt-2 italic">
                                                    {item.detail_secondary}
                                                </p>
                                            )}
                                            {hasMultipleLinks && (
                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {item.links!.map((lnk, li) => (
                                                        <a
                                                            key={li}
                                                            href={lnk.url}
                                                            target={lnk.url.startsWith('https://furukawalab.com') ? undefined : '_blank'}
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 hover:text-cyan-700 dark:hover:text-cyan-300 border border-neutral-200 dark:border-neutral-700 transition-colors"
                                                        >
                                                            <ExternalLink size={11} className="shrink-0" />
                                                            {lnk.label}
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                            {(item.title.includes('MobiQuitous') || item.title.includes('Claim-Capped')) && (
                                                <div className="mt-3 flex items-center gap-3 flex-wrap">
                                                    <button
                                                        onClick={(e) => { e.preventDefault(); setShowResearch(true); }}
                                                        className="flex items-center gap-1.5 text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
                                                    >
                                                        <BookOpen size={13} />
                                                        研究内容を詳しく読む
                                                    </button>
                                                </div>
                                            )}
                                            {(item.title.includes('インタラクション2026') || item.title.includes('膨張型インターフェース')) && (
                                                <div className="mt-3 flex items-center gap-3 flex-wrap">
                                                    <button
                                                        onClick={(e) => { e.preventDefault(); setShowInteraction(true); }}
                                                        className="flex items-center gap-1.5 text-sm font-bold text-purple-600 dark:text-purple-400 hover:underline"
                                                    >
                                                        <BookOpen size={13} />
                                                        研究内容を詳しく読む
                                                    </button>
                                                </div>
                                            )}
                                            {item.image && (
                                                <div className="mt-4 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700">
                                                    <img
                                                        src={IMAGE_MAP[item.image] || item.image}
                                                        alt={item.title}
                                                        className="w-full h-auto max-h-64 object-cover hover:scale-105 transition-transform duration-500"
                                                    />
                                                </div>
                                            )}
                                        </>
                                    );

                                    return item.url && !hasMultipleLinks ? (
                                        <a
                                            key={i}
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl hover:border-cyan-400 dark:hover:border-cyan-600 transition-all hover:shadow-lg dark:hover:shadow-neutral-900/50 block"
                                        >
                                            {innerContent}
                                        </a>
                                    ) : (
                                        <div
                                            key={i}
                                            className="group relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl hover:border-cyan-400/60 dark:hover:border-cyan-700 transition-all hover:shadow-lg dark:hover:shadow-neutral-900/50"
                                        >
                                            {innerContent}
                                        </div>
                                    );
                                })}

                            </div>
                        </div>
                    ))}
                </div>

                {data.summary && data.summary.length > 0 && (
                    <div className="max-w-4xl mx-auto mt-20 pt-10 border-t border-neutral-200 dark:border-neutral-800">
                        <h2 className="text-lg font-bold text-neutral-500 dark:text-neutral-400 mb-6 text-center">
                            累計実績サマリー（全期間）
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {data.summary.map((s, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 text-center shadow-sm"
                                >
                                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{s.label}</p>
                                    <p className="text-3xl font-black mt-1 text-neutral-900 dark:text-white">{s.value}</p>
                                    <p className="text-[11px] text-neutral-500 mt-1">{s.note}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};
