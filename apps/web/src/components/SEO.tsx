import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

type SEOProps = {
    title?: string;
    description?: string;
    image?: string;
    type?: 'website' | 'article';
};

export const SEO = ({
    title,
    description,
    image = "https://furukawalab.com/images/og-main.png",
    type = "website"
}: SEOProps) => {
    const { t } = useTranslation();

    // Use props if provided, otherwise fallback to translated defaults
    const siteDesc = description || t('seo.default_description');

    const siteTitle = title ? `${title} | 古川耕太郎 公式サイト` : t('seo.default_title');

    return (
        <Helmet>
            <title>{siteTitle}</title>
            <meta name="description" content={siteDesc} />
            <meta property="og:title" content={siteTitle} />
            <meta property="og:description" content={siteDesc} />
            <meta property="og:image" content={image} />
            <meta property="og:type" content={type} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:creator" content="@HATAKE55555" />
            <meta name="keywords" content="古川耕太郎, Kotaro Furukawa, hatake, furukawa, furukawa1020, ko1020, 金沢大学, ユビキタスコンピューティング, Ubiquitous Computing, プライバシー, セキュリティ, Privacy, Security, HCI, STS, 科学技術社会論, 生理反応と主観的意味づけ, 何をいつどのように伝えるべきか, EAI MobiQuitous 2026, Best Paper Award Runner-Up, 準最優秀論文賞, Claim-Capped Biosignal Feedback, ICISSP 2027, RevokeRAG, ヒューマンインタフェース学会論文誌, Camerala, インタラクション2026, OpenAI Codex優勝, U-22プログラミング・コンテスト2026, 経済産業省商務情報政策局長賞, 健康医療ベンチャー大賞 準優勝, ヒーローズ・リーグ2026, Rustker, Electric Sheep, アイシン, M5Stack受賞, SecHack365, J-StarX, HUMAI, 製造業DX, プロトタイプ受託開発, 業務委託" />

            <script type="application/ld+json">
                {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Person",
                    "name": "古川耕太郎",
                    "alternateName": ["Kotaro Furukawa", "はたけ/Furukawa", "hatake", "furukawa", "furukawa1020", "ko1020", "古川 耕太郎"],
                    "url": "https://furukawalab.com/",
                    "email": "f.kotaro.0530@gmail.com",
                    "jobTitle": "エンジニア / 研究者 / プロトタイパー",
                    "affiliation": {
                        "@type": "CollegeOrUniversity",
                        "name": "Kanazawa University",
                        "alternateName": "金沢大学"
                    },
                    "description": siteDesc,
                    "knowsAbout": [
                        "ユビキタスコンピューティング", "Ubiquitous Computing",
                        "プライバシー・セキュリティ", "Privacy & Security",
                        "HCI", "Human-Computer Interaction",
                        "STS", "科学技術社会論", "Science and Technology Studies",
                        "生理反応と主観的意味づけ", "情報提示・開示制御（何を・いつ・どのように伝えるべきか）",
                        "生体信号処理", "RAGセキュリティ", "アクセス権限撤回",
                        "製造業DX", "ソフトウェア開発実務", "ハードウェアプロトタイプ受託開発", "ソフトウェアプロトタイプ受託開発",
                        "React", "TypeScript", "FastAPI", "Ruby on Rails", "Rust", "M5Stack", "IoT", "AI開発"
                    ],
                    "award": [
                        "EAI MobiQuitous 2026 Best Paper Award Runner-Up（準最優秀論文賞）",
                        "ICISSP 2027 Single-Author Paper Accepted (RevokeRAG)",
                        "Journal of the Human Interface Society Vol.28 No.4 Single-Author Paper (Camerala)",
                        "OpenAI Codex Student Builder Fest 2026 Grand Prize (Winner)",
                        "U-22 Programming Contest 2026 METI Director-General Award (Poietra)",
                        "11th Health & Medical Venture Award Runner-Up (Keio Univ. School of Medicine)",
                        "Heroes League 2026 Special Award (Rustker)",
                        "Electric Sheep 2026 THE NEXT MOVE Award (AISIN)",
                        "M5Stack Global Innovation Contest 2026 Game Innovation Award (M5Flick)",
                        "SecHack365 '26 Research-Driven Course Selected Trainee (NICT)",
                        "The Nippon Foundation HUMAI Program 2nd Cohort Grant A",
                        "J-StarX Student Entrepreneur Course (METI/JETRO)"
                    ],
                    "hasOccupation": {
                        "@type": "Occupation",
                        "name": "エンジニア / 研究者 / プロトタイプ受託開発",
                        "description": "ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS研究、製造業DXでのソフトウェア開発実務、ハードウェアおよびソフトウェア両面でのプロトタイプ受託開発・業務委託を受け付けています。"
                    },
                    "sameAs": [
                        "https://researchmap.jp/kotaro-furukawa",
                        "https://twitter.com/HATAKE55555",
                        "https://github.com/furukawa1020",
                        "https://protopedia.net/prototyper/hatake",
                        "https://www.instagram.com/ko1020/",
                        "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/",
                        "https://doi.org/10.11184/his.28.4_449"
                    ],
                    "subjectOf": [
                        { "@type": "NewsArticle", "name": "金沢大学公式受賞記事: EAI MobiQuitous 2026 Best Paper Award Runner-Up", "url": "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/" },
                        { "@type": "ScholarlyArticle", "name": "Camerala: An Edge-Side, Browser-Native Framework for Remote Psychophysiological Experiments", "url": "https://doi.org/10.11184/his.28.4_449" },
                        { "@type": "NewsArticle", "name": "慶應義塾大学公式記事: 第11回健康医療ベンチャー大賞", "url": "https://www.keio.ac.jp/ja/med/event/20261206/" },
                        { "@type": "NewsArticle", "name": "OpenAI The Edu Prompt Issue 6: Codex Student Builder Fest 2026", "url": "https://edunewsletter.openai.com/p/the-edu-prompt-issue-6" },
                        { "@type": "NewsArticle", "name": "株式会社アイシン公式ニュース: Electric Sheep 2026", "url": "https://www.aisin.com/jp/news/2026/010772.html" },
                        { "@type": "NewsArticle", "name": "U-22プログラミング・コンテスト2026 経済産業省商務情報政策局長賞", "url": "https://prtimes.jp/main/html/rd/p/000000260.000013310.html" }
                    ]
                })}
            </script>
        </Helmet>
    );
};
