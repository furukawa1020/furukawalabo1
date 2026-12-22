import { useEffect, useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { SEO } from '../components/SEO';
import { MediaLinks } from '../components/MediaLinks';
import { ResearchModal } from '../components/ResearchModal';
import { Interaction2026Modal } from '../components/Interaction2026Modal';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';

const RESEARCH_FIELDS = [
    'ユビキタスコンピューティング (Ubiquitous Computing)',
    'プライバシー・セキュリティ (Privacy & Security)',
    'HCI (Human-Computer Interaction)',
    'STS (科学技術社会論 / Science and Technology Studies)',
    '生体信号・ウェアラブル',
    '情報提示・開示制御',
    'RAGセキュリティ',
];

const PUBLICATIONS = [
    {
        date: '2026.12',
        status: '査読付き国際会議・単著採択（Short Paper / 口頭発表）',
        title: 'RevokeRAG: Exact Reuse after Access Revocation in Stateful Retrieval-Augmented Generation',
        authors: 'Kotaro Furukawa（単著）',
        venue: '13th International Conference on Information Systems Security and Privacy (ICISSP 2027)',
        summary: 'アクセス権限の撤回後における、状態保持型RAGの厳密な再利用手法を提案。「誰に何をどこまで伝えてよいか／撤回後にどう整合性を保つべきか」を情報セキュリティ・プライバシーの観点から定式化・実証。',
        links: [
            { label: 'Paper Page (EN)', url: '/papers/revokerag-icissp-2027/' },
            { label: 'ICISSP 2027', url: 'https://icissp.scitevents.org/?y=2027' },
        ],
    },
    {
        date: '2026.11',
        status: '査読付き原著論文・単著掲載',
        title: 'Camerala: An Edge-Side, Browser-Native Framework for Remote Psychophysiological Experiments',
        authors: 'Kotaro Furukawa（単著）',
        venue: 'ヒューマンインタフェース学会論文誌, Vol. 28, No. 4, pp. 449–458（特集：若手研究者8）',
        summary: '顔の生映像を外部送信・保存せず、ブラウザのエッジ側で行動課題と顔画像由来データを同期取得する遠隔心理生理実験基盤「Camerala」を提案（実験室・自宅計10セッション・600試行）。',
        links: [
            { label: 'Paper Page (EN)', url: '/papers/camerala-his-2026/' },
            { label: 'DOI: 10.11184/his.28.4_449', url: 'https://doi.org/10.11184/his.28.4_449' },
            { label: 'J-STAGE', url: 'https://www.jstage.jst.go.jp/browse/his/list/-char/ja' },
        ],
    },
    {
        date: '2026.11',
        status: 'Best Paper Award Runner-Up（準最優秀論文賞）・単著 Regular Paper',
        title: 'Claim-Capped Biosignal Feedback for Privacy-Calibrated Self-Observation on Mobile and Wearable Devices',
        authors: 'Kotaro Furukawa（単著）',
        venue: '23rd EAI International Conference on Mobile and Ubiquitous Systems (EAI MobiQuitous 2026)',
        summary: 'ウェアラブルの生体信号から心理状態を安易に断定せず、プライバシーと主張強度を校正して本人に提示する手法を提案・評価。会議全体で唯一の準最優秀論文賞を受賞。',
        modal: 'mobiquitous' as const,
        links: [
            { label: 'Paper Page (EN)', url: '/papers/claim-capped-biosignal-feedback-mobiquitous-2026/' },
            { label: '金沢大学公式受賞記事', url: 'https://innov.w3.kanazawa-u.ac.jp/news/news-9559/' },
            { label: 'EAI MobiQuitous 2026', url: 'https://mobiquitous.eai-conferences.org/2026/' },
        ],
    },
    {
        date: '2026.02',
        status: '国内学会・インタラクティブ発表 プレミアム採択',
        title: 'ストレスを“測る”から“感じる”へ：膨張型インターフェースによる主観的体験の観察法',
        authors: '古川耕太郎、秋田純一',
        venue: '情報処理学会 インタラクション2026 論文集, pp. 271–273（論文ID：1B33）',
        summary: '膨張型フグインターフェースを用い、生体反応に対する主観的な意味づけのズレと多様性を観察する手法を提案。',
        modal: 'interaction' as const,
        links: [
            { label: 'Paper Page (EN/JA)', url: '/papers/interaction-2026-inflatable-interface/' },
            { label: '公式論文・PDF', url: 'https://www.interaction-ipsj.org/proceedings/2026/data/bib/1B33.html' },
        ],
    },
];

const RESEARCH_ARTICLES = [
    { date: '2026.12.06', title: '慶應義塾大学公式記事 — 第11回健康医療ベンチャー大賞 準優勝（Adaptive Menfugu）', url: 'https://www.keio.ac.jp/ja/med/event/20261206/' },
    { date: '2026.11.24', title: '金沢大学公式受賞記事 — EAI MobiQuitous 2026 Best Paper Award Runner-Up', url: 'https://innov.w3.kanazawa-u.ac.jp/news/news-9559/' },
    { date: '2026.07', title: "NICT SecHack365 '26 第2回イベント公式レポート（PCAE・フグ型IF研究紹介）", url: 'https://sechack365.nict.go.jp/report/2026/report_week02.html' },
    { date: '2026.07.01', title: 'CoLabField みらい共創Award2026 特別賞 — 受賞者発表', url: 'https://colabfield.org/post-20260701/' },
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

            <div className="container mx-auto px-6 max-w-5xl pt-28 pb-24">
                <header className="pb-10 border-b border-neutral-200 dark:border-neutral-800 mb-14">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-2">
                        Research / Publications
                    </p>
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 mb-4">
                        {t('research.title')}
                    </h1>
                    <p className="text-base md:text-lg text-neutral-700 dark:text-neutral-300 max-w-3xl leading-relaxed mb-5">
                        {t('research.subtitle')}
                    </p>
                    <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400 leading-relaxed">
                        {RESEARCH_FIELDS.join('  /  ')}
                    </p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
                    <div className="lg:col-span-8 space-y-16">
                        {/* Core Questions */}
                        <section>
                            <h2 className="text-lg font-semibold tracking-tight pb-3 border-b border-neutral-900 dark:border-neutral-200 mb-6">
                                研究の2本柱（Core Research Questions）
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-100 mb-1">
                                        1. 生理反応と主観的意味づけのズレ
                                    </h3>
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                                        同じ生理反応（HRV・心拍・皮膚電位等）でも、人は「不安」「挑戦」など文脈によって異なる意味づけを行う。単一ラベルへの還元を避け、意味づけの多様性と可変性を科学的に扱う。
                                    </p>
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-100 mb-1">
                                        2. 何を・いつ・どのように伝えるべきか
                                    </h3>
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                                        生体信号や機微情報を、過剰な断定やプライバシー侵害を起こさずに「何を・いつ・どの粒度・どの表現で」提示・開示・撤回すべきかを、ユビキタスコンピューティング、プライバシー・セキュリティ、HCI、STSの横断視点で設計・実証する。
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Publications */}
                        <section>
                            <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-neutral-900 dark:border-neutral-200 mb-2">
                                <h2 className="text-lg font-semibold tracking-tight">
                                    論文・発表（Publications）
                                </h2>
                                <a
                                    href="/publications/"
                                    className="text-xs font-mono text-neutral-500 hover:text-neutral-950 dark:hover:text-white inline-flex items-center gap-0.5 transition-colors"
                                >
                                    English list <ArrowUpRight size={12} />
                                </a>
                            </div>
                            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {PUBLICATIONS.map((p, idx) => (
                                    <article key={idx} className="py-6 space-y-2">
                                        <div className="flex items-baseline justify-between gap-4 flex-wrap">
                                            <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                                                {p.date}
                                            </span>
                                            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                                                {p.status}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-100 leading-snug">
                                            {p.title}
                                        </h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                            {p.authors} — <em>{p.venue}</em>
                                        </p>
                                        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                                            {p.summary}
                                        </p>
                                        <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                            {p.links.map((lnk, li) => (
                                                <a
                                                    key={li}
                                                    href={lnk.url}
                                                    target={lnk.url.startsWith('/') ? undefined : '_blank'}
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-0.5 text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4"
                                                >
                                                    {lnk.label}
                                                    <ArrowUpRight size={11} />
                                                </a>
                                            ))}
                                            {p.modal === 'mobiquitous' && (
                                                <button
                                                    onClick={() => setShowResearchModal(true)}
                                                    className="text-neutral-700 dark:text-neutral-300 hover:underline underline-offset-4 font-medium"
                                                >
                                                    解説を読む
                                                </button>
                                            )}
                                            {p.modal === 'interaction' && (
                                                <button
                                                    onClick={() => setShowInteractionModal(true)}
                                                    className="text-neutral-700 dark:text-neutral-300 hover:underline underline-offset-4 font-medium"
                                                >
                                                    解説を読む
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>

                        {/* Research Overview Markdown */}
                        <article className="pt-6 border-t border-neutral-200 dark:border-neutral-800">
                            <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none
                                prose-headings:font-semibold prose-headings:tracking-tight
                                prose-p:leading-relaxed prose-p:text-neutral-700 dark:prose-p:text-neutral-300
                                prose-li:text-neutral-700 dark:prose-li:text-neutral-300
                                prose-a:text-cyan-700 dark:prose-a:text-cyan-400">
                                <ReactMarkdown>{content}</ReactMarkdown>
                            </div>
                        </article>
                    </div>

                    {/* Sidebar */}
                    <aside className="lg:col-span-4 lg:border-l lg:border-neutral-200 dark:lg:border-neutral-800 lg:pl-8 space-y-10">
                        <div>
                            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-4">
                                Press &amp; Official Articles
                            </h3>
                            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
                                {RESEARCH_ARTICLES.map((art, idx) => (
                                    <li key={idx} className="py-3">
                                        <span className="block font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                                            {art.date}
                                        </span>
                                        <a
                                            href={art.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:text-cyan-700 dark:hover:text-cyan-400 leading-snug inline-flex items-baseline gap-1 mt-0.5 transition-colors"
                                        >
                                            <span>{art.title}</span>
                                            <ArrowUpRight size={11} className="shrink-0 opacity-60" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-3">
                                {t('research.featured')}
                            </h3>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
                                {t('research.interview_link')}
                            </p>
                            <MediaLinks type="interview" className="grid-cols-1" />
                        </div>

                        <div>
                            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-3">
                                Citizen Science Project
                            </h3>
                            <a
                                href="https://colabfield.org/project/fugu/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-sm font-medium text-neutral-900 dark:text-neutral-100 hover:text-cyan-700 dark:hover:text-cyan-400 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 transition-colors"
                            >
                                ふぐ研究員募集！— 休む合図のふくらみ技術を開発せよ（CoLabField）
                            </a>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
};
