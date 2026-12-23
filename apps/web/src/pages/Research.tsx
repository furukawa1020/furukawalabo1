import { useEffect, useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { SEO } from '../components/SEO';
import { MediaLinks } from '../components/MediaLinks';
import { ResearchModal } from '../components/ResearchModal';
import { Interaction2026Modal } from '../components/Interaction2026Modal';
import { useTranslation } from 'react-i18next';
import { BookOpen, ExternalLink, Award, Newspaper } from 'lucide-react';

const RESEARCH_FIELDS = [
    { ja: 'ユビキタスコンピューティング', en: 'Ubiquitous Computing' },
    { ja: 'プライバシー・セキュリティ', en: 'Privacy & Security' },
    { ja: 'HCI', en: 'Human-Computer Interaction' },
    { ja: 'STS（科学技術社会論）', en: 'Science & Technology Studies' },
    { ja: '生体信号・ウェアラブル', en: 'Biosignals & Wearables' },
    { ja: '情報提示・開示制御', en: 'Disclosure Control' },
    { ja: 'RAGセキュリティ', en: 'RAG & AI Security' },
];

const PUBLICATIONS = [
    {
        date: '2026.12',
        badge: '査読付き国際会議・単著採択（Short Paper / 口頭発表）',
        title: 'RevokeRAG: Exact Reuse after Access Revocation in Stateful Retrieval-Augmented Generation',
        authors: 'Kotaro Furukawa（単著）',
        venue: '13th International Conference on Information Systems Security and Privacy (ICISSP 2027)',
        summary: 'アクセス権限の撤回後における、状態保持型RAGの厳密な再利用手法を提案。「誰に何をどこまで伝えてよいか／撤回後にどう整合性を保つべきか」を情報セキュリティ・プライバシーの観点から定式化・実証。',
        links: [
            { label: '論文ページ (EN)', url: '/papers/revokerag-icissp-2027/' },
            { label: 'ICISSP 2027 公式', url: 'https://icissp.scitevents.org/?y=2027' },
        ],
    },
    {
        date: '2026.11',
        badge: '査読付き原著論文・単著掲載',
        title: 'Camerala: An Edge-Side, Browser-Native Framework for Remote Psychophysiological Experiments',
        authors: 'Kotaro Furukawa（単著）',
        venue: 'ヒューマンインタフェース学会論文誌, Vol. 28, No. 4, pp. 449–458（特集：若手研究者8）',
        summary: '顔の生映像を外部送信・保存せず、ブラウザのエッジ側で行動課題と顔画像由来データを同期取得する遠隔心理生理実験基盤「Camerala」を提案（実験室・自宅計10セッション・600試行）。',
        links: [
            { label: '論文ページ (EN)', url: '/papers/camerala-his-2026/' },
            { label: 'DOI: 10.11184/his.28.4_449', url: 'https://doi.org/10.11184/his.28.4_449' },
            { label: 'J-STAGE 掲載号', url: 'https://www.jstage.jst.go.jp/browse/his/list/-char/ja' },
        ],
    },
    {
        date: '2026.11',
        badge: 'Best Paper Award Runner-Up（準最優秀論文賞）・単著 Regular Paper',
        title: 'Claim-Capped Biosignal Feedback for Privacy-Calibrated Self-Observation on Mobile and Wearable Devices',
        authors: 'Kotaro Furukawa（単著）',
        venue: '23rd EAI International Conference on Mobile and Ubiquitous Systems (EAI MobiQuitous 2026)',
        summary: 'ウェアラブルの生体信号から心理状態を安易に断定せず、プライバシーと主張強度を校正して本人に提示する手法を提案・評価。会議全体で唯一の準最優秀論文賞を受賞。',
        modal: 'mobiquitous' as const,
        links: [
            { label: '論文ページ (EN)', url: '/papers/claim-capped-biosignal-feedback-mobiquitous-2026/' },
            { label: '金沢大学公式受賞記事', url: 'https://innov.w3.kanazawa-u.ac.jp/news/news-9559/' },
            { label: 'EAI MobiQuitous 2026 公式', url: 'https://mobiquitous.eai-conferences.org/2026/' },
        ],
    },
    {
        date: '2026.02',
        badge: '国内学会・インタラクティブ発表 プレミアム採択',
        title: 'ストレスを“測る”から“感じる”へ：膨張型インターフェースによる主観的体験の観察法',
        authors: '古川耕太郎、秋田純一',
        venue: '情報処理学会 インタラクション2026 論文集, pp. 271–273（論文ID：1B33）',
        summary: '膨張型フグインターフェースを用い、生体反応に対する主観的な意味づけのズレと多様性を観察する手法を提案。',
        modal: 'interaction' as const,
        links: [
            { label: '論文ページ (EN/JA)', url: '/papers/interaction-2026-inflatable-interface/' },
            { label: '公式論文ページ・PDF', url: 'https://www.interaction-ipsj.org/proceedings/2026/data/bib/1B33.html' },
        ],
    },
];

const RESEARCH_ARTICLES = [
    { date: '2026.11.24', title: '金沢大学公式受賞記事 — EAI MobiQuitous 2026 Best Paper Award Runner-Up', url: 'https://innov.w3.kanazawa-u.ac.jp/news/news-9559/' },
    { date: '2026.12.06', title: '慶應義塾大学公式記事 — 第11回健康医療ベンチャー大賞 準優勝（Adaptive Menfugu）', url: 'https://www.keio.ac.jp/ja/med/event/20261206/' },
    { date: '2026.07', title: 'NICT SecHack365 \'26 第2回イベント公式レポート（PCAE・フグ型IF研究紹介）', url: 'https://sechack365.nict.go.jp/report/2026/report_week02.html' },
    { date: '2026.07.01', title: 'CoLabField みらい共創Award2026 特別賞 — 受賞者発表・発表会報告', url: 'https://colabfield.org/post-20260701/' },
    { date: '2025.12.05', title: '金沢大学公式サイト インタビュー記事', url: 'https://innov.w3.kanazawa-u.ac.jp/articles/articles-3769/' },
];

export const Research = () => {
    const [content, setContent] = useState('');
    const [showResearchModal, setShowResearchModal] = useState(false);
    const [showInteractionModal, setShowInteractionModal] = useState(false);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const lang = i18n.language.startsWith('en') ? 'en' : 'ja';
        const file = lang === 'en' ? '/pages/research.en.md' : '/pages/research.md';

        axios.get(file)
            .then(res => {
                const raw = typeof res.data === 'string' ? res.data : '';
                const body = raw.replace(/^---[\s\S]*?---/, '');
                setContent(body);
            })
            .catch(err => console.error('Failed to load research', err));
    }, [i18n.language]);

    return (
        <>
            <SEO
                title="Research — 研究・論文（ユビキタスコンピューティング / プライバシー・セキュリティ / HCI / STS）"
                description="古川耕太郎（Kotaro Furukawa）の研究ページ。生理反応と主観的意味づけのズレに加え「何を・いつ・どのように伝えるべきか」をユビキタスコンピューティング、プライバシー・セキュリティ、HCI、STSの視点から研究。EAI MobiQuitous 2026 準最優秀論文賞、ICISSP 2027採択(RevokeRAG)、HI学会論文誌(Camerala)等。"
            />
            {showResearchModal && <ResearchModal onClose={() => setShowResearchModal(false)} />}
            {showInteractionModal && <Interaction2026Modal onClose={() => setShowInteractionModal(false)} />}

            <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-white pt-32 pb-24 transition-colors duration-300">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="mb-12">
                        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400">
                            {t('research.title')}
                        </h1>
                        <p className="text-xl md:text-2xl text-neutral-700 dark:text-neutral-300 font-bold leading-relaxed py-2">
                            {t('research.subtitle')}
                        </p>
                        {/* Research Fields & Keywords */}
                        <div className="mt-6 flex flex-wrap gap-2">
                            {RESEARCH_FIELDS.map((f, idx) => (
                                <span
                                    key={idx}
                                    className="px-3 py-1.5 text-xs font-bold rounded-full bg-purple-50 text-purple-800 border border-purple-200 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700/70"
                                >
                                    {f.ja} <span className="text-purple-500 dark:text-purple-400 font-normal">/ {f.en}</span>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        <div className="lg:col-span-8 space-y-12">
                            {/* Core Research Pillars */}
                            <section className="bg-white dark:bg-neutral-800/60 backdrop-blur-sm p-8 rounded-3xl border border-purple-200 dark:border-purple-800/60 shadow-lg dark:shadow-2xl space-y-5">
                                <h2 className="text-2xl font-bold text-purple-700 dark:text-purple-300">2つの研究軸（Core Research Questions）</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-700">
                                        <p className="text-xs font-mono text-purple-600 dark:text-purple-400 mb-1">AXIS 01</p>
                                        <h3 className="font-bold text-lg text-neutral-900 dark:text-white mb-2">生理反応と主観的意味づけのズレ</h3>
                                        <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                                            同じ生理反応（HRV・心拍・皮膚電位等）でも、人は「不安」「挑戦」など文脈によって異なる意味づけを行う。単一ラベルへの還元を避け、意味づけの多様性と可変性を科学的に扱う。
                                        </p>
                                    </div>
                                    <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-700">
                                        <p className="text-xs font-mono text-cyan-600 dark:text-cyan-400 mb-1">AXIS 02</p>
                                        <h3 className="font-bold text-lg text-neutral-900 dark:text-white mb-2">何を・いつ・どのように伝えるべきか</h3>
                                        <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                                            生体信号や機微情報を、過剰な断定やプライバシー侵害を起こさずに「何を・いつ・どの粒度・どの表現で」提示・開示・撤回すべきかを、ユビキタスコンピューティング、プライバシー・セキュリティ、HCI、STSの横断視点で設計・実証する。
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Peer-Reviewed Papers & Publications */}
                            <section className="bg-white dark:bg-neutral-800/50 backdrop-blur-sm p-8 rounded-3xl border border-neutral-200 dark:border-neutral-700 shadow-lg dark:shadow-2xl">
                                <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
                                    <h2 className="text-2xl font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
                                        <BookOpen size={22} />
                                        論文・発表一覧（Publications）
                                    </h2>
                                    <div className="flex items-center gap-4 flex-wrap">
                                        <a
                                            href="https://researchmap.jp/kotaro-furukawa"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                                        >
                                            researchmap <ExternalLink size={12} />
                                        </a>
                                        <a
                                            href="/publications/"
                                            className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                                        >
                                            English Publications Page <ExternalLink size={12} />
                                        </a>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    {PUBLICATIONS.map((p, idx) => (
                                        <div key={idx} className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-700/80 space-y-2">
                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/60 dark:text-purple-200 dark:border-purple-700">
                                                    <Award size={12} /> {p.badge}
                                                </span>
                                                <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">{p.date}</span>
                                            </div>
                                            <h3 className="text-base md:text-lg font-bold text-neutral-900 dark:text-white leading-snug">{p.title}</h3>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{p.authors} — {p.venue}</p>
                                            <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">{p.summary}</p>
                                            <div className="pt-2 flex flex-wrap gap-2">
                                                {p.links.map((lnk, li) => (
                                                    <a
                                                        key={li}
                                                        href={lnk.url}
                                                        target={lnk.url.startsWith('/') ? undefined : '_blank'}
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-white hover:bg-purple-50 text-cyan-700 border border-neutral-200 dark:bg-neutral-800 dark:hover:bg-purple-900/50 dark:text-cyan-300 dark:border-neutral-700 transition-colors"
                                                    >
                                                        <ExternalLink size={11} />
                                                        {lnk.label}
                                                    </a>
                                                ))}
                                                {p.modal === 'mobiquitous' && (
                                                    <button
                                                        onClick={() => setShowResearchModal(true)}
                                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 dark:bg-cyan-900/40 dark:hover:bg-cyan-900/70 dark:text-cyan-200 dark:border-cyan-700 transition-colors"
                                                    >
                                                        <BookOpen size={11} />
                                                        論文詳細解説を読む
                                                    </button>
                                                )}
                                                {p.modal === 'interaction' && (
                                                    <button
                                                        onClick={() => setShowInteractionModal(true)}
                                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/40 dark:hover:bg-purple-900/70 dark:text-purple-200 dark:border-purple-700 transition-colors"
                                                    >
                                                        <BookOpen size={11} />
                                                        発表詳細を読む
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Research Overview Markdown */}
                            <article className="bg-white dark:bg-neutral-800/50 backdrop-blur-sm p-8 md:p-12 rounded-3xl border border-neutral-200 dark:border-neutral-700 shadow-lg dark:shadow-2xl">
                                <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none
                                    prose-headings:font-bold prose-headings:text-purple-700 dark:prose-headings:text-purple-300
                                    prose-p:text-lg prose-p:leading-loose prose-p:text-neutral-700 dark:prose-p:text-neutral-200
                                    prose-strong:text-neutral-900 dark:prose-strong:text-white prose-a:text-purple-600 dark:prose-a:text-purple-400">
                                    <ReactMarkdown>{content}</ReactMarkdown>
                                </div>
                            </article>
                        </div>

                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white dark:bg-neutral-800/80 p-8 rounded-3xl border border-neutral-200 dark:border-neutral-700 shadow-lg dark:shadow-none sticky top-32 space-y-8">
                                <div>
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-cyan-600 dark:text-cyan-400">
                                        <Newspaper size={18} />
                                        大学広報・公式記事
                                    </h3>
                                    <ul className="space-y-3">
                                        {RESEARCH_ARTICLES.map((art, idx) => (
                                            <li key={idx}>
                                                <a
                                                    href={art.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-700/80 hover:border-cyan-500 transition-colors"
                                                >
                                                    <span className="block text-[10px] font-mono text-neutral-500 dark:text-neutral-400">{art.date}</span>
                                                    <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:text-cyan-600 dark:hover:text-cyan-300 leading-snug flex items-start justify-between gap-2 mt-0.5">
                                                        <span>{art.title}</span>
                                                        <ExternalLink size={12} className="shrink-0 mt-0.5 text-cyan-600 dark:text-cyan-400" />
                                                    </span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-6 border-t border-neutral-200 dark:border-neutral-700">
                                    <h3 className="text-xl font-bold mb-4 flex items-center gap-3 text-purple-600 dark:text-purple-400">
                                        <span className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">{t('research.featured')}</span>
                                    </h3>
                                    <p className="text-neutral-600 dark:text-neutral-400 mb-4 text-sm">
                                        {t('research.interview_link')}
                                    </p>
                                    <MediaLinks type="interview" className="grid-cols-1" />
                                </div>

                                <div className="pt-6 border-t border-neutral-200 dark:border-neutral-700">
                                    <h3 className="text-base font-bold mb-3 flex items-center gap-2 text-amber-600 dark:text-yellow-400">
                                        <span>🐡</span> 市民参加型研究プロジェクト
                                    </h3>
                                    <a
                                        href="https://colabfield.org/project/fugu/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex flex-col gap-2 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 dark:bg-purple-900/40 dark:border-purple-700 dark:hover:bg-purple-900/60 transition-all hover:scale-[1.02] shadow-sm dark:shadow-lg"
                                    >
                                        <span className="text-sm font-bold text-neutral-900 dark:text-white leading-snug">
                                            ふぐ研究員募集！— 休む合図のふくらみ技術を開発せよ —
                                        </span>
                                        <span className="text-xs text-purple-700 dark:text-purple-300">CoLabField（みらい共創Award2026特別賞） →</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
