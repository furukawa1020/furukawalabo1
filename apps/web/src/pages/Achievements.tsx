import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { SEO } from '../components/SEO';
import {
    Award, Briefcase, Users, FileText, Star, Mic, ExternalLink, BookOpen,
    Images, X, ChevronLeft, ChevronRight,
} from 'lucide-react';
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
import imgKeioCert from '../assets/images/awards/keio-venture-award-2026-cert.jpg';
import imgKeioStage from '../assets/images/awards/keio-venture-award-2026-stage.jpg';
import imgMobiCert from '../assets/images/awards/mobiquitous-2026-cert.jpg';
import imgMobiStage from '../assets/images/awards/mobiquitous-2026-stage.jpg';
import imgHeroesRustker from '../assets/images/awards/heroes-league-2026-rustker-cert.jpg';
import imgM5FlickDemo from '../assets/images/awards/m5flick-demo.jpg';
import imgSifPitch from '../assets/images/awards/student-idea-factory-2025-pitch.jpg';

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
    '/images/awards/keio-venture-award-2026-cert.jpg': imgKeioCert,
    '/images/awards/keio-venture-award-2026-stage.jpg': imgKeioStage,
    '/images/awards/mobiquitous-2026-cert.jpg': imgMobiCert,
    '/images/awards/mobiquitous-2026-stage.jpg': imgMobiStage,
    '/images/awards/heroes-league-2026-rustker-cert.jpg': imgHeroesRustker,
    '/images/awards/m5flick-demo.jpg': imgM5FlickDemo,
    '/images/awards/student-idea-factory-2025-pitch.jpg': imgSifPitch,
};

type GalleryItem = {
    src: string;
    caption: string;
    sub?: string;
};

const AWARD_GALLERY: GalleryItem[] = [
    { src: imgKeioCert, caption: '第11回健康医療ベンチャー大賞 準優勝（表彰状）', sub: '慶應義塾大学医学部主催 / 2026.12.06' },
    { src: imgKeioStage, caption: '第11回健康医療ベンチャー大賞 最終審査会', sub: 'Adaptive Menfugu / 2026.12.06' },
    { src: imgHeroesRustker, caption: 'ヒーローズ・リーグ2026 特別賞（表彰盾）', sub: 'Rustker（ラスッカー） / 2026.12' },
    { src: imgMobiCert, caption: 'EAI MobiQuitous 2026 Best Paper Award Runner-Up', sub: '準最優秀論文賞 表彰状 / 2026.11' },
    { src: imgMobiStage, caption: 'EAI MobiQuitous 2026 授賞式', sub: '大分県別府市 / 2026.11.17' },
    { src: imgAwardOpenAICodex, caption: 'OpenAI Codex Student Builder Fest 2026 優勝', sub: 'チーム Poietra / DevDay [2026] SF 招待' },
    { src: imgAwardElectricSheep, caption: 'Electric Sheep 2026 THE NEXT MOVE賞', sub: 'Presented by 株式会社アイシン / 2026.09' },
    { src: imgAwardM5Flick, caption: 'M5Stack Global Innovation Contest 2026 受賞', sub: 'Game Innovation Award / M5Flick' },
    { src: imgM5FlickDemo, caption: 'M5Flick 展示デモ', sub: '巨大クッション×グローブで日本語フリック入力' },
    { src: imgAwardGold, caption: '学生アイデアファクトリー2025 Springer Nature Gold賞', sub: 'ポスター賞 / 2025' },
    { src: imgSifPitch, caption: '学生アイデアファクトリー2025 プレゼン発表', sub: '2025' },
    { src: imgAwardGeekcamp, caption: '技育CAMPハッカソン 受賞', sub: 'サポーターズ賞' },
    { src: imgAward1, caption: '受賞・表彰アーカイブ 1' },
    { src: imgAward2, caption: '受賞・表彰アーカイブ 2' },
    { src: imgAward3, caption: '受賞・表彰アーカイブ 3' },
    { src: imgAward4, caption: '受賞・表彰アーカイブ 4' },
];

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

const AwardGallery = () => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [showAllDesktop, setShowAllDesktop] = useState(true);
    const touchStartX = useRef<number | null>(null);

    const open = (idx: number) => setActiveIndex(idx);
    const close = () => setActiveIndex(null);
    const prev = () => setActiveIndex(i => (i === null ? null : (i - 1 + AWARD_GALLERY.length) % AWARD_GALLERY.length));
    const next = () => setActiveIndex(i => (i === null ? null : (i + 1) % AWARD_GALLERY.length));

    useEffect(() => {
        if (activeIndex === null) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [activeIndex]);

    const onTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
    };
    const onTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (dx > 50) prev();
        if (dx < -50) next();
        touchStartX.current = null;
    };

    const current = activeIndex !== null ? AWARD_GALLERY[activeIndex] : null;

    return (
        <div className="max-w-4xl mx-auto mb-16">
            <div className="flex items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700">
                        <Images className="text-cyan-500" size={20} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold leading-tight">賞状・受賞ギャラリー</h2>
                        <p className="text-xs text-neutral-500 mt-0.5">
                            <span className="md:hidden">横にスワイプ・タップで拡大</span>
                            <span className="hidden md:inline">クリックで拡大表示（全{AWARD_GALLERY.length}枚）</span>
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setShowAllDesktop(v => !v)}
                    className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                    {showAllDesktop ? '折りたたむ' : `すべて表示 (${AWARD_GALLERY.length})`}
                </button>
            </div>

            {/* Mobile: horizontal swipe carousel / Desktop: grid */}
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 -mx-6 px-6 md:mx-0 md:px-0 md:pb-0 md:overflow-visible md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-4 scrollbar-thin">
                {AWARD_GALLERY.map((item, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => open(idx)}
                        className={`group shrink-0 w-[72vw] sm:w-[46vw] md:w-auto snap-center text-left rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-cyan-400 dark:hover:border-cyan-600 shadow-sm hover:shadow-lg transition-all ${
                            !showAllDesktop && idx >= 8 ? 'md:hidden' : ''
                        }`}
                    >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                            <img
                                src={item.src}
                                alt={item.caption}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                        <div className="p-3">
                            <p className="text-xs font-bold leading-snug line-clamp-2 text-neutral-900 dark:text-neutral-100">
                                {item.caption}
                            </p>
                            {item.sub && (
                                <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-1">
                                    {item.sub}
                                </p>
                            )}
                        </div>
                    </button>
                ))}
            </div>

            {/* Lightbox Modal */}
            {current && activeIndex !== null && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={close}
                    onTouchStart={onTouchStart}
                    onTouchEnd={onTouchEnd}
                >
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); close(); }}
                        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        aria-label="閉じる"
                    >
                        <X size={22} />
                    </button>

                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                        className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        aria-label="前へ"
                    >
                        <ChevronLeft size={24} />
                    </button>

                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); next(); }}
                        className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        aria-label="次へ"
                    >
                        <ChevronRight size={24} />
                    </button>

                    <div
                        className="max-w-4xl w-full flex flex-col items-center gap-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={current.src}
                            alt={current.caption}
                            className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
                        />
                        <div className="text-center text-white px-4">
                            <p className="text-sm md:text-base font-bold">{current.caption}</p>
                            {current.sub && <p className="text-xs text-neutral-300 mt-1">{current.sub}</p>}
                            <p className="text-xs font-mono text-neutral-400 mt-2">
                                {activeIndex + 1} / {AWARD_GALLERY.length}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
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
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 max-w-4xl mx-auto">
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

                {/* Responsive Gallery (swipe on mobile, grid on desktop, lightbox on click) */}
                <AwardGallery />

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
