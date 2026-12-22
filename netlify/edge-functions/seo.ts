// Netlify Edge Function: Full-page prerender for search engines & AI search/summarizer bots
// All SPA routes → returns rich semantic HTML + Schema.org @graph (Person + ScholarlyArticle[])
// Static paper pages (/papers/*, /publications/*) and assets (.txt, .md, .xml, .json, etc.) pass through directly.

import type { Context } from "https://edge.netlify.com";
import {
  AS_OF,
  RESEARCH_THEME_JA,
  RESEARCH_THEME_EN,
  ACHIEVEMENTS_MD,
  PUBLICATIONS_EN,
  AWARDS_EN,
  PAPERS_LD,
  PERSON_LD,
} from "./lib/portfolio.ts";

const BASE_URL = "https://furukawalab.com";
const OG_IMAGE = "https://furukawalab.com/images/og-main.png";

const CRAWLERS = [
  // Traditional search engines & social previews
  "googlebot", "googleother", "google-inspectiontool", "bingbot", "bingpreview",
  "duckduckbot", "slurp", "baiduspider", "yandexbot", "sogou", "exabot",
  "facebot", "facebookexternalhit", "twitterbot", "linkedinbot", "slackbot",
  "discordbot", "telegrambot", "whatsapp", "line-poker", "applebot",
  "iframely", "embedly", "outbrain", "pinterest", "rogerbot", "ahrefsbot",
  "semrushbot", "mj12bot", "dotbot", "petalbot",
  // AI search & web summarizer bots
  "oai-searchbot", "chatgpt-user", "gptbot", "perplexitybot", "perplexity-user",
  "claudebot", "claude-web", "anthropic-ai", "google-extended", "applebot-extended",
  "amazonbot", "meta-externalagent", "duckassistbot", "youbot", "phindbot",
  "cohere-ai", "kagibot", "bytespider", "ccbot",
];

const STATIC_EXT_RE = /\.(txt|md|xml|json|yml|yaml|js|mjs|css|png|jpg|jpeg|gif|webp|svg|ico|pdf|woff|woff2|ttf|map)$/i;

function isCrawler(ua: string): boolean {
  const lower = ua.toLowerCase();
  return CRAWLERS.some((bot) => lower.includes(bot));
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mdToSimpleHtml(md: string): string {
  return md
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      const withLinks = esc(trimmed).replace(
        /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
        '<a href="$2" rel="noopener">$1</a>',
      );
      if (trimmed.startsWith("### ")) return `<h3>${withLinks.slice(4)}</h3>`;
      if (trimmed.startsWith("## ")) return `<h2>${withLinks.slice(3)}</h2>`;
      if (trimmed.startsWith("# ")) return `<h2>${withLinks.slice(2)}</h2>`;
      if (trimmed.startsWith("- ")) return `<p>• ${withLinks.slice(2)}</p>`;
      return `<p>${withLinks}</p>`;
    })
    .filter(Boolean)
    .join("\n");
}

type PageMeta = { title: string; description: string; image?: string; bodyMd: string };

function getPageMeta(pathname: string): PageMeta {
  if (pathname === "/" || pathname === "") {
    return {
      title: "古川耕太郎 (Kotaro Furukawa) | EAI MobiQuitous 2026 準最優秀論文賞・Camerala・RevokeRAG",
      description: `古川耕太郎（Kotaro Furukawa / 金沢大学）の公式サイト。査読付き単著論文3本：EAI MobiQuitous 2026 Best Paper Award Runner-Up（準最優秀論文賞・金沢大学公式受賞記事掲載）、ヒューマンインタフェース学会論文誌「Camerala」(DOI: 10.11184/his.28.4_449)、ICISSP 2027「RevokeRAG」。ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS研究、OpenAI Codex優勝、U-22経産省局長賞、健康医療ベンチャー大賞準優勝。`,
      bodyMd: `## 古川耕太郎（Kotaro Furukawa）の代表的な論文・公式受賞記事\n- **EAI MobiQuitous 2026 Best Paper Award Runner-Up（準最優秀論文賞・単著）**: Claim-Capped Biosignal Feedback for Privacy-Calibrated Self-Observation on Mobile and Wearable Devices — [金沢大学公式受賞記事](https://innov.w3.kanazawa-u.ac.jp/news/news-9559/) / [論文ページ](${BASE_URL}/papers/claim-capped-biosignal-feedback-mobiquitous-2026/)\n- **ヒューマンインタフェース学会論文誌（査読付き単著掲載）**: Camerala: An Edge-Side, Browser-Native Framework for Remote Psychophysiological Experiments — [DOI: 10.11184/his.28.4_449](https://doi.org/10.11184/his.28.4_449) / [論文ページ](${BASE_URL}/papers/camerala-his-2026/)\n- **ICISSP 2027（査読付き単著採択）**: RevokeRAG: Exact Reuse after Access Revocation in Stateful Retrieval-Augmented Generation — [論文ページ](${BASE_URL}/papers/revokerag-icissp-2027/)\n\n${ACHIEVEMENTS_MD}`,
    };
  }
  if (pathname.startsWith("/achievements") || pathname.startsWith("/resume")) {
    return {
      title: "実績・英語論文・受賞・職務経歴・受託開発 | 古川耕太郎 (Kotaro Furukawa)",
      description: "古川耕太郎（Kotaro Furukawa）の全実績一覧（2026年12月時点）。査読付き単著論文3本（EAI MobiQuitous 2026 Best Paper Award Runner-Up、ICISSP 2027 RevokeRAG、HI学会論文誌 Camerala）、OpenAI Codex優勝、U-22経産省局長賞、健康医療ベンチャー大賞準優勝、M5Stack受賞、SecHack365、製造業DX実務・プロトタイプ受託開発。",
      bodyMd: ACHIEVEMENTS_MD,
    };
  }
  if (pathname.startsWith("/research")) {
    return {
      title: "研究・論文一覧 | 古川耕太郎 (Kotaro Furukawa) — ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS",
      description: "古川耕太郎の研究ページ。生理反応と主観的意味づけのズレに加え「何を・いつ・どのように伝えるべきか（開示制御・Claim-Capped Feedback・権限撤回）」をユビキタスコンピューティング、プライバシー・セキュリティ、HCI、STSの視点から研究。EAI MobiQuitous 2026 準最優秀論文賞、ICISSP 2027採択(RevokeRAG)、HI学会論文誌(Camerala)、インタラクション2026プレミアム採択。",
      bodyMd: `## 研究テーマ（Research Theme）\n${RESEARCH_THEME_JA}\n\n${RESEARCH_THEME_EN}\n\n## Peer-Reviewed Publications (English)\n${PUBLICATIONS_EN}\n\n${ACHIEVEMENTS_MD}`,
    };
  }
  if (pathname.startsWith("/works")) {
    return {
      title: "Works | 古川耕太郎 (Kotaro Furukawa) — ハード＆ソフトプロトタイプ作品集",
      description: "古川耕太郎（hatake）のプロトタイプ・制作物一覧。Poietra、Adaptive Menfugu、Camerala、RevokeRAG、Rustker、M5Flick、FrogEcho等。ハードウェア・IoT・Web・AI領域の240以上のリポジトリ。",
      bodyMd: ACHIEVEMENTS_MD,
    };
  }
  if (pathname.startsWith("/about")) {
    return {
      title: "About | 古川耕太郎（Kotaro Furukawa）— プロフィール・研究分野・実務経歴",
      description: "古川耕太郎（Kotaro Furukawa / はたけ / hatake）のプロフィール。金沢大学在学。ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS研究者・エンジニア。製造業DXソフトウェア開発実務、ハード＆ソフトプロトタイプ受託開発。",
      bodyMd: ACHIEVEMENTS_MD,
    };
  }
  if (pathname.startsWith("/contact")) {
    return {
      title: "Contact | 古川耕太郎 — 共同研究・仕事依頼・受託開発・プロトタイプ受諾のご相談",
      description: "古川耕太郎へのお問い合わせ。共同研究、製造業DX、ハードウェアおよびソフトウェアプロトタイピングの受託開発・業務委託・採用のご相談はこちら。",
      bodyMd: ACHIEVEMENTS_MD,
    };
  }
  return {
    title: "古川耕太郎 (Kotaro Furukawa) 公式サイト | Furukawa Archive OS",
    description: "古川耕太郎（Kotaro Furukawa / hatake）のポートフォリオサイト。ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS研究、英語査読論文、受賞実績、受託開発情報。",
    bodyMd: ACHIEVEMENTS_MD,
  };
}

function buildHtml(meta: PageMeta, canonicalUrl: string): string {
  const t = esc(meta.title);
  const d = esc(meta.description);
  const img = esc(meta.image || OG_IMAGE);
  const url = esc(canonicalUrl);
  const bodyHtml = mdToSimpleHtml(meta.bodyMd);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...PERSON_LD,
        hasOccupation: {
          "@type": "Occupation",
          name: "エンジニア / 研究者 / フリーランス・プロトタイプ受託開発",
          description: "ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS研究、製造業DXでのソフトウェア開発実務、ハードウェアおよびソフトウェア両面でのプロトタイプ受託開発。",
        },
        award: AWARDS_EN,
      },
      ...PAPERS_LD,
    ],
  };

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t}</title>
  <meta name="description" content="${d}">
  <meta name="author" content="古川耕太郎 (Kotaro Furukawa)">
  <meta name="DC.Creator" content="Kotaro Furukawa">
  <meta name="DC.Creator" content="古川耕太郎">
  <meta name="DC.Creator" content="Furukawa, Kotaro">
  <link rel="schema.DC" href="http://purl.org/dc/elements/1.1/">
  <meta name="keywords" content="古川耕太郎, 古川 耕太郎, Kotaro Furukawa, Furukawa Kotaro, Furukawa, Kotaro, K. Furukawa, hatake, furukawa1020, 金沢大学, Kanazawa University, ユビキタスコンピューティング, Ubiquitous Computing, プライバシー, セキュリティ, Privacy, Security, HCI, Human-Computer Interaction, STS, 科学技術社会論, Science and Technology Studies, 生理反応と主観的意味づけ, 何をいつどのように伝えるべきか, 開示制御, EAI MobiQuitous 2026, Best Paper Award Runner-Up, 準最優秀論文賞, Claim-Capped Biosignal Feedback, ICISSP 2027, RevokeRAG, ヒューマンインタフェース学会論文誌, Camerala, 10.11184/his.28.4_449, インタラクション2026, OpenAI Codex Student Builder Fest 2026 優勝, Poietra, U-22プログラミング・コンテスト2026, 経済産業省商務情報政策局長賞, 健康医療ベンチャー大賞 準優勝, Adaptive Menfugu, ヒーローズ・リーグ2026, Rustker, Electric Sheep 2026, THE NEXT MOVE賞, アイシン, M5Stack Global Innovation Contest 2026, M5Flick, みらい共創Award2026, SecHack365, J-StarX, 日本財団HUMAIプログラム, 技育CAMP, 異能ベーション, 技育博, ゆめみ賞, Springer Nature Gold賞, 製造業DX, プロトタイプ受託開発, 業務委託">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  <meta property="og:image" content="${img}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Furukawa Archive OS">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@HATAKE55555">
  <meta name="twitter:creator" content="@HATAKE55555">
  <meta name="twitter:title" content="${t}">
  <meta name="twitter:description" content="${d}">
  <meta name="twitter:image" content="${img}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" type="text/markdown" title="LLMs Summary" href="${BASE_URL}/llms.txt">
  <link rel="alternate" type="text/markdown" title="Full Achievements Markdown" href="${BASE_URL}/achievements.md">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <nav>
    <a href="${BASE_URL}/">Home</a> |
    <a href="${BASE_URL}/research">Research</a> |
    <a href="${BASE_URL}/publications/">Publications (English)</a> |
    <a href="${BASE_URL}/achievements">Achievements</a> |
    <a href="${BASE_URL}/resume">Resume / CV</a> |
    <a href="${BASE_URL}/achievements.md">Markdown</a> |
    <a href="${BASE_URL}/llms.txt">llms.txt</a> |
    <a href="${BASE_URL}/contact">Contact</a>
  </nav>
  <main>
    <h1>${t}</h1>
    <p>${d}</p>
    <section>
      <h2>古川耕太郎（Kotaro Furukawa / Furukawa, Kotaro）概要（${AS_OF}時点）</h2>
      <p>英語論文著者名 <strong>Kotaro Furukawa</strong>（Furukawa, Kotaro / K. Furukawa）は、<strong>古川耕太郎</strong>（古川 耕太郎・金沢大学 / Kanazawa University）と同一人物です。<em>Kotaro Furukawa is the English publication name of 古川耕太郎 (Kanazawa University).</em></p>
      <p>${esc(RESEARCH_THEME_JA)}</p>
      <p>${esc(RESEARCH_THEME_EN)}</p>
    </section>
    <section>
      ${bodyHtml}
    </section>
  </main>
  <footer>
    <p>researchmap: <a href="https://researchmap.jp/kotaro-furukawa">https://researchmap.jp/kotaro-furukawa</a></p>
    <p>English Publications: <a href="${BASE_URL}/publications/">${BASE_URL}/publications/</a></p>
    <p>Contact: <a href="${BASE_URL}/contact">${BASE_URL}/contact</a> (f.kotaro.0530@gmail.com)</p>
    <p>GitHub: <a href="https://github.com/furukawa1020">https://github.com/furukawa1020</a></p>
  </footer>
</body>
</html>`;
}

export default async function handler(req: Request, context: Context) {
  const url = new URL(req.url);
  const p = url.pathname;

  // Static pages (English publications, per-paper Google Scholar pages) & static files pass straight through
  if (
    p.startsWith("/_visits") ||
    p.startsWith("/papers/") ||
    p.startsWith("/publications") ||
    p.startsWith("/api/") ||
    p.startsWith("/assets/") ||
    STATIC_EXT_RE.test(p)
  ) {
    return context.next();
  }

  const ua = req.headers.get("user-agent") || "";
  if (!isCrawler(ua)) {
    return context.next();
  }

  const meta = getPageMeta(p);
  return new Response(buildHtml(meta, req.url), {
    headers: {
      "content-type": "text/html;charset=UTF-8",
      "cache-control": "public, max-age=600",
    },
  });
}
