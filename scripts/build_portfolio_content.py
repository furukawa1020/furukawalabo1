# -*- coding: utf-8 -*-
"""
Portfolio content generator (single source of truth).

実績を追加・修正するときは、このファイルの PAPERS / AWARDS / PROGRAMS を編集して
    python scripts/build_portfolio_content.py
を実行してください。以下がすべて再生成されます:

  apps/web/public/achievements.json      … Achievements / Resume ページのデータ
  apps/web/public/achievements.yml
  apps/web/public/achievements.md        … 素のMarkdown（ダウンロード・AI向け）
  apps/web/public/llms.txt               … AI検索・LLM向けサマリー
  apps/web/public/llms-full.txt          … AI検索・LLM向け全文
  apps/web/public/publications/index.html… 英語論文一覧（静的HTML・全員に同じ内容）
  apps/web/public/papers/<slug>/index.html … 論文ごとの静的ページ（Google Scholar メタタグ付き）
  apps/web/public/sitemap.xml
  apps/ai/content/achievements.yml       … AIチャット(RAG)用
  apps/ai/content/00_achievements_latest.md
  netlify/edge-functions/lib/portfolio.ts … クローラー向けプリレンダー用テキスト
"""
import json
import os
import html
import datetime

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "apps", "web", "public")
AI = os.path.join(ROOT, "apps", "ai", "content")
EDGE_LIB = os.path.join(ROOT, "netlify", "edge-functions", "lib")
SITE = "https://furukawalab.com"
AS_OF = "2026-12-23"

NAME_JA = "古川耕太郎"
NAME_EN = "Kotaro Furukawa"
NAME_ALIASES = [
    "古川耕太郎",
    "古川 耕太郎",
    "Kotaro Furukawa",
    "Furukawa Kotaro",
    "Furukawa, Kotaro",
    "K. Furukawa",
    "hatake",
    "furukawa1020",
]
AFFIL_JA = "金沢大学"
AFFIL_EN = "Kanazawa University"
EMAIL = "f.kotaro.0530@gmail.com"
RESEARCHMAP = "https://researchmap.jp/kotaro-furukawa"

RESEARCH_FIELDS_JA = [
    "ユビキタスコンピューティング（Ubiquitous Computing）",
    "プライバシー・セキュリティ（Privacy & Security）",
    "HCI（ヒューマンコンピュータインタラクション / Human-Computer Interaction）",
    "STS（科学技術社会論 / Science and Technology Studies）",
    "生体信号処理・ウェアラブルコンピューティング（Biosignals & Wearable Computing）",
    "情報提示・開示制御（何を・いつ・どのように伝えるべきか / Disclosure Control & Claim-Capped Feedback）",
    "AIセキュリティ・RAG（Retrieval-Augmented Generation / Access Revocation）",
]

RESEARCH_FIELDS_EN = [
    "Ubiquitous Computing",
    "Privacy & Security",
    "Human-Computer Interaction (HCI)",
    "Science and Technology Studies (STS)",
    "Biosignals & Wearable Computing",
    "Information Disclosure & Presentation (What, When, and How to Convey)",
    "RAG & AI Security",
]

RESEARCH_THEME_JA = (
    "「生理反応と主観的意味づけのズレ（可変性）」および"
    "「生体信号や機微情報を、何を・いつ・どのように伝えるべきか（情報提示・開示制御・プライバシー校正・権限撤回）」を軸に、"
    "ユビキタスコンピューティング、プライバシー・セキュリティ、HCI、STS（科学技術社会論）の横断領域で研究を行っている。"
)

RESEARCH_THEME_EN = (
    "Researching the gap between physiological reactions and subjective meaning-making, as well as "
    "what, when, and how sensitive/biosignal information should be conveyed or disclosed (claim-capped feedback, "
    "privacy-calibrated self-observation, edge-side psychophysiological sensing, and exact reuse after access revocation in stateful RAG), "
    "bridging Ubiquitous Computing, Privacy & Security, Human-Computer Interaction (HCI), and Science and Technology Studies (STS)."
)

PRESS_ARTICLES = [
    {"date": "2026-12-21", "title": "株式会社アイシン公式ニュース（Electric Sheep 2026 THE NEXT MOVE賞・アナザーストーリー）", "url": "https://www.aisin.com/jp/news/2026/010772.html"},
    {"date": "2026-12-06", "title": "慶應義塾大学公式記事（第11回健康医療ベンチャー大賞 最終審査会）", "url": "https://www.keio.ac.jp/ja/med/event/20261206/"},
    {"date": "2026-11-29", "title": "ソフトウェア協会公式プレスリリース（U-22プログラミング・コンテスト2026 経済産業省商務情報政策局長賞）", "url": "https://prtimes.jp/main/html/rd/p/000000260.000013310.html"},
    {"date": "2026-11-24", "title": "金沢大学公式受賞記事（EAI MobiQuitous 2026 Best Paper Award Runner-Up）", "url": "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/"},
    {"date": "2026-09-28", "title": "教育家庭新聞（OpenAI Codex開発祭 優勝紹介）", "url": "https://www.kknews.co.jp/news/0928n01codex"},
    {"date": "2026-09", "title": "OpenAI公式ニュースレター — The Edu Prompt, Issue 6（Codex Student Builder Fest 2026 優勝）", "url": "https://edunewsletter.openai.com/p/the-edu-prompt-issue-6"},
    {"date": "2026-09", "title": "Real Sound Tech（OpenAI学生ハッカソン取材記事）", "url": "https://realsound.jp/tech/2026/09/post-2534378.html"},
    {"date": "2026-09", "title": "TeSHアントレプレナーシップ推進室（古川耕太郎による優勝報告）", "url": "https://note.com/tesh_ee/n/ne96c79014990"},
    {"date": "2026-07", "title": "NICT SecHack365 '26 第2回イベント公式レポート（本人・研究内容掲載）", "url": "https://sechack365.nict.go.jp/report/2026/report_week02.html"},
    {"date": "2025-12-05", "title": "金沢大学公式サイト インタビュー記事", "url": "https://innov.w3.kanazawa-u.ac.jp/articles/articles-3769/"},
]

# ─────────────────────────────────────────────────────────────
# 1. Papers (peer-reviewed / proceedings)
# ─────────────────────────────────────────────────────────────
PAPERS = [
    {
        "slug": "revokerag-icissp-2027",
        "date": "2026-12-21",
        "year_label": "2026.12",
        "status_en": "Accepted (to appear), Short Paper, Oral Presentation",
        "status_ja": "査読付き国際会議論文・単著採択（Short Paper／口頭発表）",
        "title": "RevokeRAG: Exact Reuse after Access Revocation in Stateful Retrieval-Augmented Generation",
        "authors": [NAME_EN],
        "authors_ja": [NAME_JA],
        "venue_en": "13th International Conference on Information Systems Security and Privacy (ICISSP 2027)",
        "venue_short": "ICISSP 2027",
        "venue_ja": "第13回 International Conference on Information Systems Security and Privacy（ICISSP 2027）",
        "type": "conference",
        "pub_year": "2027",
        "summary_en": "A method for exact reuse of state in stateful Retrieval-Augmented Generation (RAG) systems after a user's access rights are revoked. Accepted as a single-author short paper (8 pages) with a 20-minute oral presentation; the conference is held February 22-24, 2027.",
        "summary_ja": "アクセス権限の撤回後における、状態保持型RAG（Retrieval-Augmented Generation）の厳密な再利用手法を提案。Short Paper（8ページ）・口頭発表（質疑込み20分）。開催日：2027年2月22〜24日。正式採択済み、論文の個別公開ページは公開後に追加。",
        "keywords": ["Retrieval-Augmented Generation", "RAG", "access revocation", "privacy", "information security", "LLM"],
        "links": [
            {"label": "ICISSP 2027 official site", "url": "https://icissp.scitevents.org/?y=2027"},
            {"label": "Call for papers / dates", "url": "https://icissp.scitevents.org/CallForPapers.aspx?y=2027"},
        ],
    },
    {
        "slug": "camerala-his-2026",
        "date": "2026-11-25",
        "year_label": "2026.11",
        "status_en": "Published, peer-reviewed journal article (single author)",
        "status_ja": "査読付き原著論文・単著掲載",
        "title": "Camerala: An Edge-Side, Browser-Native Framework for Remote Psychophysiological Experiments",
        "authors": [NAME_EN],
        "authors_ja": [NAME_JA],
        "venue_en": "Journal of the Human Interface Society (Transactions of Human Interface Society), Vol. 28, No. 4, pp. 449-458, 2026",
        "venue_short": "Journal of Human Interface Society 28(4)",
        "venue_ja": "ヒューマンインタフェース学会論文誌 Vol. 28, No. 4, pp. 449–458（特集：若手研究者8）",
        "journal": "Journal of the Human Interface Society",
        "volume": "28",
        "issue": "4",
        "first_page": "449",
        "last_page": "458",
        "doi": "10.11184/his.28.4_449",
        "type": "journal",
        "pub_year": "2026",
        "summary_en": "Camerala is a browser-native framework for remote psychophysiological experiments that synchronously records behavioral-task data and face-image-derived signals without transmitting or storing raw facial video. An exploratory evaluation covered 10 sessions and 600 trials in the laboratory and at home.",
        "summary_ja": "顔の生映像を外部送信・保存することなく、行動課題と顔画像由来のデータを同期して取得できる、ブラウザネイティブな遠隔心理生理実験基盤「Camerala」を提案。実験室と自宅で計10セッション・600試行の探索的評価を実施。",
        "keywords": ["remote experiments", "psychophysiology", "edge computing", "browser", "privacy", "facial signals", "HCI"],
        "links": [
            {"label": "DOI: 10.11184/his.28.4_449", "url": "https://doi.org/10.11184/his.28.4_449"},
            {"label": "J-STAGE", "url": "https://www.jstage.jst.go.jp/browse/his/list/-char/ja"},
        ],
    },
    {
        "slug": "claim-capped-biosignal-feedback-mobiquitous-2026",
        "date": "2026-11-17",
        "year_label": "2026.11",
        "status_en": "Main Track Regular Paper (single author) — Best Paper Award Runner-Up",
        "status_ja": "査読付き国際会議 Main Track Regular Paper（単著）— Best Paper Award Runner-Up（準最優秀論文賞）",
        "title": "Claim-Capped Biosignal Feedback for Privacy-Calibrated Self-Observation on Mobile and Wearable Devices",
        "authors": [NAME_EN],
        "authors_ja": [NAME_JA],
        "venue_en": "23rd EAI International Conference on Mobile and Ubiquitous Systems: Computing, Networking and Services (EAI MobiQuitous 2026), Beppu, Oita, Japan",
        "venue_short": "EAI MobiQuitous 2026",
        "venue_ja": "23rd EAI International Conference on Mobile and Ubiquitous Systems（EAI MobiQuitous 2026）大分県別府市",
        "type": "conference",
        "pub_year": "2026",
        "summary_en": "Proposes and evaluates a method that presents biosignals from wearable devices back to the user in a privacy-calibrated way without over-claiming psychological states. Received the Best Paper Award Runner-Up: four best-paper candidates were selected from accepted papers, and one Best Paper and one Runner-Up were awarded across the whole conference (not limited to students).",
        "summary_ja": "ウェアラブルデバイスから取得した生体信号について、心理状態を安易に断定せず、プライバシーに配慮して本人に情報を提示する手法を提案・評価。採択論文からBest Paper候補4本が選出され、最優秀論文賞1本・準最優秀論文賞1本が表彰。学生に限定されない会議全体の論文賞において唯一の準最優秀論文賞を受賞。",
        "keywords": ["biosignal feedback", "wearables", "privacy", "self-observation", "mobile computing", "ubiquitous computing", "HCI"],
        "links": [
            {"label": "Kanazawa University news (award, 2026-11-24)", "url": "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/"},
            {"label": "EAI MobiQuitous 2026 official site", "url": "https://mobiquitous.eai-conferences.org/2026/"},
        ],
    },
    {
        "slug": "interaction-2026-inflatable-interface",
        "date": "2026-02",
        "year_label": "2026.02",
        "status_en": "Interactive Presentation (Premium selection), IPSJ Interaction 2026",
        "status_ja": "インタラクティブ発表 プレミアム採択",
        "title": "ストレスを“測る”から“感じる”へ：膨張型インターフェースによる主観的体験の観察法",
        "title_en": "From Measuring to Feeling Stress: Observing Subjective Experience with an Inflatable Interface (English translation of the Japanese title)",
        "authors": [NAME_EN, "Junichi Akita"],
        "authors_ja": [NAME_JA, "秋田純一"],
        "venue_en": "Proceedings of IPSJ Interaction 2026, pp. 271-273 (paper ID 1B33)",
        "venue_short": "IPSJ Interaction 2026",
        "venue_ja": "情報処理学会 インタラクション2026 論文集 pp. 271–273（論文ID：1B33）",
        "first_page": "271",
        "last_page": "273",
        "type": "conference",
        "pub_year": "2026",
        "lang": "ja",
        "summary_en": "Proposes a method for observing subjective meaning-making of physiological responses using an inflatable puffer-fish (fugu) shaped interface.",
        "summary_ja": "膨張型フグインターフェースを用いた、生体反応に対する主観的な意味づけの観察手法を提案。",
        "keywords": ["inflatable interface", "stress", "subjective experience", "meaning-making", "HCI"],
        "links": [
            {"label": "公式論文ページ・PDF", "url": "https://www.interaction-ipsj.org/proceedings/2026/data/bib/1B33.html"},
        ],
    },
]

# ─────────────────────────────────────────────────────────────
# 2. Awards (newest first)
# ─────────────────────────────────────────────────────────────
AWARDS = [
    {
        "year": "2026.12", "date": "2026-12-06",
        "title": "第11回健康医療ベンチャー大賞",
        "award": "学生ビジネスチャレンジ部門 準優勝",
        "title_en": "11th Health & Medical Venture Award (Keio University School of Medicine) — Runner-up, Student Business Challenge",
        "detail": "慶應義塾大学医学部主催のヘルスケア領域のビジネスコンテスト。生体情報を活用したプライバシー配慮型の意思伝達基盤を提案し、書類審査・予選を経て最終審査に進出。麻布台ヒルズで開催された最終審査会にて準優勝。",
        "bullets": ["提案：「プレゼンティーズムの早期気づきを支援する意思伝達基盤」", "プロジェクト：Adaptive Menfugu", "主催：慶應義塾大学医学部"],
        "image": "/images/awards/keio-venture-award-2026-stage.jpg",
        "links": [
            {"label": "学生部門2次予選・最終審査進出者発表", "url": "https://www.keio-antre.com/post/league-final-20261024"},
            {"label": "慶應義塾大学公式記事", "url": "https://www.keio.ac.jp/ja/med/event/20261206/"},
            {"label": "最終審査会詳細", "url": "https://www.keio-antre.com/post/saisyuu2026"},
        ],
    },
    {
        "year": "2026.12", "date": "2026-12-05",
        "title": "ヒーローズ・リーグ2026",
        "award": "特別賞 by ヒーローズ・リーグ運営",
        "title_en": "Heroes League 2026 — Special Award",
        "detail": "Rustを用いてコンテナアプリケーションをゼロから実装するプロジェクト「Rustker」で特別賞を受賞。既存技術の内部構造を理解するための自作・再実装に挑戦。",
        "bullets": ["受賞作品：Rustker（ラスッカー）Rust製の軽くて速いコンテナアプリをゼロから作ってみた!（失敗）", "主催：一般社団法人MA"],
        "image": "/images/awards/heroes-league-2026-rustker-cert.jpg",
        "links": [
            {"label": "公式授賞式・受賞作品一覧", "url": "https://mashupawards.connpass.com/event/401938/"},
            {"label": "ヒーローズ・リーグ公式作品一覧", "url": "https://protopedia.net/event/hl2026"},
        ],
    },
    {
        "year": "2026.11", "date": "2026-11-29",
        "title": "U-22プログラミング・コンテスト2026",
        "award": "経済産業省商務情報政策局長賞（プロダクト）",
        "title_en": "U-22 Programming Contest 2026 — METI Director-General of Commerce and Information Policy Bureau Award (Product)",
        "detail": "チーム「Poietra」で参加。数式や図形のアニメーションをブラウザ上で制作できるAIネイティブなモーショングラフィックス制作環境を開発。最終審査16作品に選出され、経済産業省商務情報政策局長賞を受賞。",
        "bullets": ["受賞作品：Poietra", "応募ジャンル：学習＆教育", "副賞：5万円（チーム）"],
        "links": [
            {"label": "公式最終審査結果・作品詳細", "url": "https://u22procon.com/result/"},
            {"label": "ソフトウェア協会公式プレスリリース", "url": "https://prtimes.jp/main/html/rd/p/000000260.000013310.html"},
            {"label": "最終審査進出作品発表", "url": "https://prtimes.jp/main/html/rd/p/000000259.000013310.html"},
        ],
    },
    {
        "year": "2026.11", "date": "2026-11-17",
        "title": "EAI MobiQuitous 2026",
        "award": "Best Paper Award Runner-Up（準最優秀論文賞）",
        "title_en": "EAI MobiQuitous 2026 — Best Paper Award Runner-Up",
        "detail": "モバイル・ウェアラブル・ユビキタスコンピューティング分野の査読付き国際会議にMain Track Regular Paperとして単著論文を発表。採択論文からBest Paper候補4本が選出され、最優秀論文賞1本、準最優秀論文賞1本が表彰。学生に限定されない会議全体の論文賞において、唯一の準最優秀論文賞を受賞。",
        "bullets": ["論文：Claim-Capped Biosignal Feedback for Privacy-Calibrated Self-Observation on Mobile and Wearable Devices", "著者：Kotaro Furukawa（単著）", "開催地：大分県別府市"],
        "image": "/images/awards/mobiquitous-2026-stage.jpg",
        "links": [
            {"label": "論文ページ（本サイト）", "url": f"{SITE}/papers/claim-capped-biosignal-feedback-mobiquitous-2026/"},
            {"label": "金沢大学公式受賞記事（11月24日公開）", "url": "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/"},
            {"label": "国際会議公式サイト", "url": "https://mobiquitous.eai-conferences.org/2026/"},
        ],
        "detail_secondary": "大学公式記事には表彰状、受賞時の写真、研究内容、受賞の選考過程まで掲載。",
    },
    {
        "year": "2026.09", "date": "2026-09-15",
        "title": "OpenAI Codex Student Builder Fest 2026",
        "award": "優勝 / Grand Prize",
        "title_en": "OpenAI Codex Student Builder Fest 2026 — Grand Prize (Winner)",
        "detail": "OpenAI主催「大学生向け 夏の Codex 開発祭 2026」にチーム「Poietra」で参加。全国250以上の応募チームから選抜され、上位4チームによる最終プレゼンテーションを経て優勝。自然言語による制作指示と、人間による直接編集・共同編集を組み合わせたAI動画制作Web SaaSを開発。Codexを活用したIssue対応、機能実装、処理速度の改善を担当。",
        "detail_secondary": "優勝特典：米国サンフランシスコで開催されるOpenAI DevDay [2026]への招待（往復航空券・宿泊費・イベントチケット）およびChatGPT Pro 12か月分。OpenAIの英語版公式ニュースレターにも優勝チームとして掲載。",
        "image": "/images/awards/openai-codex-2026.jpg",
        "links": [
            {"label": "OpenAI公式ニュースレター — The Edu Prompt, Issue 6", "url": "https://edunewsletter.openai.com/p/the-edu-prompt-issue-6"},
            {"label": "OpenAIイベント公式サイト", "url": "https://codex-student-hack-fes.openai.chatgpt.site/"},
            {"label": "Real Sound Tech — 取材記事", "url": "https://realsound.jp/tech/2026/09/post-2534378.html"},
            {"label": "教育家庭新聞 — 優勝紹介記事", "url": "https://www.kknews.co.jp/news/0928n01codex"},
            {"label": "TeSH — 古川耕太郎による優勝報告", "url": "https://note.com/tesh_ee/n/ne96c79014990"},
        ],
    },
    {
        "year": "2026.09", "date": "2026-09-13",
        "title": "全国学生対抗SFプロトタイピング ハッカソン Electric Sheep 2026",
        "award": "THE NEXT MOVE賞 — Presented by 株式会社アイシン",
        "title_en": "Electric Sheep 2026 (Nagoya TV national student SF prototyping hackathon) — THE NEXT MOVE Award presented by AISIN",
        "detail": "メ～テレ（名古屋テレビ放送）主催の全国学生対抗ハッカソン。全国から選抜された50名の学生が参加し、チーム「100バス」の一員として受賞。「100歳になった自分を幸せにするプロダクト」をテーマに、ハードウェアおよび駆動部の設計・実装を担当。",
        "detail_secondary": "副賞：ギフト券10万円分、アイシン試験場特別見学会、チームアイシンとの共創ディスカッション、スーパー耐久シリーズ第7戦＠富士スピードウェイのペアチケット等。2026年11月23日にメ～テレで特別番組が放送、12月21日にアイシン協賛のアナザーストーリーも公開。",
        "image": "/images/awards/electric-sheep-2026.jpg",
        "links": [
            {"label": "メ～テレ公式サイト — 審査結果・受賞チーム一覧", "url": "https://www.nagoyatv.com/hackathon-electricsheep/"},
            {"label": "株式会社アイシン公式ニュース（2026年12月21日）", "url": "https://www.aisin.com/jp/news/2026/010772.html"},
        ],
    },
    {
        "year": "2026.08", "date": "2026-08-31",
        "title": "M5Stack Global Innovation Contest 2026",
        "award": "Special Mentions – Game Innovation Award",
        "title_en": "M5Stack Global Innovation Contest 2026 — Special Mentions: Game Innovation Award",
        "detail": "巨大なクッションをパンチすることで日本語をフリック入力できるインターフェース「M5Flick」を個人開発。M5UnitV2による画像認識でグローブの位置や動作方向を文字入力へ変換し、スマートフォンのフリック入力を全身的な身体インタラクションへ拡張。",
        "bullets": ["受賞作品：M5Flick: Punch a Giant Cushion to Type Japanese!!!", "副賞：50米ドル分のM5Stackギフトカード、限定ゴールドカラー端末"],
        "image": "/images/awards/award-m5flick.png",
        "links": [
            {"label": "M5Stack公式審査結果", "url": "https://www.m5stack.com/global-innovation-contest-2026/results"},
            {"label": "Hackster.io — 作品詳細・技術解説", "url": "https://www.hackster.io/fkotaro0530/m5flick-punch-a-giant-cushion-to-type-japanese-645afa"},
            {"label": "M5Stack公式コンテスト概要", "url": "https://m5stack.com/global-innovation-contest-2026"},
        ],
    },
    {
        "year": "2026.07", "date": "2026-07-01",
        "title": "みらい共創Award2026（CoLabField主催）",
        "award": "CoLabField特別賞",
        "title_en": "Mirai Kyoso Award 2026 (CoLabField) — CoLabField Special Award",
        "detail": "市民参加型研究プロジェクトを支援するCoLabField主催のアワードにて特別賞を受賞。生体信号に応じて膨らむフグ型インターフェースを用いて、心身の普段とは異なる変化に気づくための技術を研究開発。",
        "bullets": ["受賞プロジェクト：ふぐ研究員募集！「休む合図」のふくらみ技術を開発せよ！", "開発作品：Adaptive Menfugu", "7月18日の受賞者発表会にて研究内容を紹介"],
        "links": [
            {"label": "CoLabField公式受賞者発表（7月1日）", "url": "https://colabfield.org/post-20260701/"},
            {"label": "受賞者発表会 開催報告（7月22日）", "url": "https://colabfield.org/post-20260722-2/"},
        ],
    },
    {
        "year": "2026.03", "date": "2026-03-15",
        "title": "技育CAMPハッカソン2026 vol.1 第2部",
        "award": "サポーターズ賞",
        "title_en": "Geek CAMP Hackathon 2026 vol.1 — Supporterz Award",
        "detail": "完全ローカルで動作する恋愛推論AIアプリを個人開発。社会的シグナルの特徴抽出、確率推論、シミュレーション、結果の可視化をローカル環境で実行。",
        "bullets": ["受賞作品：脈アリ！？脈ナシ！？教えて！AI君！〜完全ローカル恋愛推論AI！", "使用技術：Flutter、Python、VOICEVOX等"],
        "links": [
            {"label": "ProtoPedia — 作品詳細", "url": "https://protopedia.net/prototype/8276"},
            {"label": "技育プロジェクト公式X", "url": "https://x.com/geek_pjt/status/2033104883830976985"},
            {"label": "プロダクトWebサイト", "url": "https://myakuarimyakunasiaikunn.pages.dev/"},
        ],
    },
]

# ─────────────────────────────────────────────────────────────
# 3. Selective programs
# ─────────────────────────────────────────────────────────────
PROGRAMS = [
    {
        "year": "2026.06", "date": "2026-06",
        "title": "SecHack365 '26 研究駆動コース",
        "award": "採択 / Selected Trainee",
        "title_en": "SecHack365 '26 (NICT) — Research-Driven Course, Selected Trainee",
        "detail": "国立研究開発法人情報通信研究機構（NICT）が主催する1年間のセキュリティイノベーター育成プログラムに採択（2026年度参加者40名）。生体信号のプライバシー保護、開示制御、情報提示と意味づけの関係を研究。",
        "bullets": ["研究テーマ：Privacy-Calibrated Atypicality Encoder（PCAE）", "2026年度第2回集合イベントにおいて研究デモを実施"],
        "links": [
            {"label": "SecHack365公式サイト", "url": "https://sechack365.nict.go.jp/"},
            {"label": "研究駆動コース概要", "url": "https://sechack365.nict.go.jp/course/"},
            {"label": "2026年度 第1回イベント公式レポート", "url": "https://sechack365.nict.go.jp/report/2026/report_week01.html"},
            {"label": "2026年度 第2回イベント公式レポート（本人・研究内容掲載）", "url": "https://sechack365.nict.go.jp/report/2026/report_week02.html"},
        ],
    },
    {
        "year": "2026.06", "date": "2026-06-05",
        "title": "J-StarX 学生起業家コース（起業前）",
        "award": "国内プログラム採択・参加",
        "title_en": "J-StarX Student Entrepreneur Course (Pre-startup), METI/JETRO — Domestic Program",
        "detail": "経済産業省の海外起業家育成事業「J-StarX」における、JETRO（日本貿易振興機構）の学生起業家コース（起業前）国内プログラムに採択（2026年6月5〜7日）。Adaptive Menfuguの事業化を見据え、シリコンバレーの起業家文化、デザイン思考、ビジネスモデル構築等を学ぶ。",
        "links": [
            {"label": "JETRO公式 — 学生起業家コース（起業前）", "url": "https://www.jetro.go.jp/services/j-starx/pre-startup.html"},
            {"label": "JETRO公式 — J-StarX事業概要", "url": "https://www.jetro.go.jp/services/j-starx.html"},
        ],
    },
    {
        "year": "2026.05", "date": "2026-05",
        "title": "日本財団HUMAIプログラム 第二期",
        "award": "奨励金A 採択",
        "title_en": "The Nippon Foundation HUMAI Program (2nd cohort) — Grant A",
        "detail": "AIを活用し、人文社会領域を中心とした分野横断的な学術活動を推進する「日本財団HUMAIプログラム」第二期に採択。HCI、認知科学、プライバシー・セキュリティにまたがる研究活動に取り組む。",
        "bullets": ["採択区分：奨励金A（AI活用奨励金として年間最大35万円相当）", "第二期募集人数：全区分計40名（奨励金Aは32名程度）", "第二期メンバー公式発表：2026年7月1日"],
        "links": [
            {"label": "第二期メンバー公式発表", "url": "https://zen.ac.jp/humai/topics/ezf9coopdz1"},
            {"label": "第二期メンバー一覧（公式PDF）", "url": "https://img.zen-univ.jp/humai/humai_2nd_2026.pdf"},
            {"label": "日本財団ドワンゴ学園プレスリリース", "url": "https://prtimes.com/main/html/rd/p/000000055.000136051.html"},
        ],
    },
]

SUMMARY = [
    {"label": "論文・学会発表（累計）", "value": "5件", "note": "査読付き単著3本・国内プレミアム1件・全国大会1件"},
    {"label": "受賞歴（累計）", "value": "15件+", "note": "2025–2026大学以降15件＋ロボカップ全国4年連続等"},
    {"label": "選抜プログラム・採択", "value": "3件", "note": "SecHack365・HUMAI・J-StarX"},
    {"label": "OSS / プロトタイプ公開", "value": "290+", "note": "GitHub 240+リポジトリ・ProtoPedia 50+作品"},
]


# ─────────────────────────────────────────────────────────────
def paper_url(p):
    return f"{SITE}/papers/{p['slug']}/"


def paper_to_item(p):
    detail = f"{', '.join(p['authors'])}. \"{p['title']}\". {p['venue_en']}."
    bullets = [p["status_ja"], p["summary_ja"]]
    if p.get("doi"):
        bullets.append(f"DOI：{p['doi']}")
    links = [{"label": "論文ページ（本サイト / English）", "url": paper_url(p)}] + p["links"]
    return {
        "year": p["year_label"], "date": p["date"],
        "title": p["title"],
        "title_en": p.get("title_en"),
        "award": p["venue_short"],
        "detail": detail, "bullets": bullets, "links": links,
        "url": paper_url(p),
    }


def load_existing():
    with open(os.path.join(PUB, "achievements.json"), encoding="utf-8") as f:
        return json.load(f)


def build_sections(existing):
    by_name = {s["name"]: s for s in existing["sections"]}
    old_awards = by_name.get("受賞（大学以降）", {"items": [], "gallery": []})
    awards_2025 = [i for i in old_awards["items"] if str(i.get("year", "")).startswith("2025")]
    awards_section = {
        "name": "受賞（大学以降）",
        "gallery": old_awards.get("gallery", []),
        "items": AWARDS + awards_2025,
    }
    sections = [
        {"name": "論文・学会発表（Publications）", "items": [paper_to_item(p) for p in PAPERS]},
        awards_section,
        {"name": "選抜プログラム・採択", "items": PROGRAMS},
    ]
    for n in ["受託開発・業務委託", "企業実務経験", "起業・チーム活動", "コミュニティ・運営",
              "学外発表", "公開・アウトプット量", "その他・資格／実績", "大会実績（大学入学前）"]:
        if n in by_name:
            sections.append(by_name[n])
    return sections


# ─────────────────────────────────────────────────────────────
def md_item(i):
    head = f"- **{i['year']}｜{i['title']}**"
    if i.get("award"):
        head += f" — {i['award']}"
    lines = [head]
    if i.get("title_en"):
        lines.append(f"  - English: {i['title_en']}")
    if i.get("detail"):
        lines.append(f"  - {i['detail']}")
    for b in i.get("bullets", []) or []:
        lines.append(f"  - {b}")
    if i.get("detail_secondary"):
        lines.append(f"  - {i['detail_secondary']}")
    for l in i.get("links", []) or []:
        lines.append(f"  - [{l['label']}]({l['url']})")
    if i.get("url") and not i.get("links"):
        lines.append(f"  - {i['url']}")
    return "\n".join(lines)


def papers_en_md():
    out = []
    for p in PAPERS:
        t = p["title"] + (f" [{p['title_en']}]" if p.get("title_en") else "")
        s = f"- {', '.join(p['authors'])}. \"{t}\". {p['venue_en']}. {p['status_en']}."
        if p.get("doi"):
            s += f" DOI: {p['doi']} (https://doi.org/{p['doi']})."
        s += f" Page: {paper_url(p)}"
        out.append(s + f"\n  Summary: {p['summary_en']}")
    return "\n".join(out)


def build_markdown(sections):
    parts = [
        f"# {NAME_JA}（{NAME_EN}）実績・研究一覧 / Achievements & Publications",
        "",
        f"{AS_OF} 時点。{NAME_JA}（{NAME_EN} / hatake / furukawa1020）は{AFFIL_JA}在学のエンジニア・研究者・プロトタイパー。",
        f"researchmap: {RESEARCHMAP}",
        RESEARCH_THEME_JA,
        f"受託開発・業務委託・プロトタイプ開発・共同研究・採用のご相談: {SITE}/contact （{EMAIL}）",
        "",
        "## 研究分野・キーワード（Research Fields & Keywords）",
    ]
    parts += [f"- {f}" for f in RESEARCH_FIELDS_JA]
    parts += ["", "## 累計実績サマリー（全期間）"]
    parts += [f"- {s['label']}：{s['value']}（{s['note']}）" for s in SUMMARY]
    parts += ["", "## Peer-reviewed Publications (English)", papers_en_md(), ""]
    parts += ["## 公式発表・大学広報・メディア掲載（Press & Articles）"]
    parts += [f"- {a['date']}｜[{a['title']}]({a['url']})" for a in PRESS_ARTICLES]
    parts.append("")
    for s in sections:
        parts.append(f"## {s['name']}")
        parts += [md_item(i) for i in s["items"]]
        parts.append("")
    return "\n".join(parts)


def build_llms_txt():
    lines = [
        f"# {NAME_JA} ({NAME_EN})",
        "",
        f"> {NAME_EN} (Furukawa, Kotaro / K. Furukawa) is the English publication name of 古川耕太郎 (古川 耕太郎, a.k.a. hatake / furukawa1020), an engineer, researcher and prototyper at {AFFIL_EN} ({AFFIL_JA}), Japan. {RESEARCH_THEME_EN} Single-author peer-reviewed papers at EAI MobiQuitous 2026 (Best Paper Award Runner-Up), ICISSP 2027 (RevokeRAG) and the Journal of the Human Interface Society (Camerala, DOI: 10.11184/his.28.4_449). Winner of OpenAI Codex Student Builder Fest 2026, U-22 Programming Contest 2026 METI Bureau Award, and 11th Health & Medical Venture Award Runner-Up. Available for contract development, prototyping (hardware & software), and research collaboration: {SITE}/contact",
        "",
        f"As of {AS_OF}.",
        "",
        "## Research fields & keywords",
        ", ".join(RESEARCH_FIELDS_EN) + " / " + "・".join(["ユビキタスコンピューティング", "プライバシー・セキュリティ", "HCI", "STS（科学技術社会論）", "生理反応と主観的意味づけのズレ", "何を・いつ・どのように伝えるべきか", "生体信号", "RAGセキュリティ"]),
        "",
        "## Peer-reviewed publications",
    ]
    for p in PAPERS:
        t = p.get("title_en") or p["title"]
        lines.append(f"- [{t}]({paper_url(p)}): {', '.join(p['authors'])}. {p['venue_short']}. {p['status_en']}." + (f" DOI {p['doi']}." if p.get("doi") else ""))
    lines += ["", "## Major awards & selections (2026)"]
    for a in AWARDS + PROGRAMS:
        lines.append(f"- {a['date']}: {a['title_en']}")
    lines += ["", "## Official announcements & press"]
    for a in PRESS_ARTICLES:
        lines.append(f"- {a['date']}: [{a['title']}]({a['url']})")
    lines += [
        "",
        "## Key pages",
        f"- [Publications (English)]({SITE}/publications/)",
        f"- [Full achievements list, Markdown]({SITE}/achievements.md)",
        f"- [Full text for LLMs]({SITE}/llms-full.txt)",
        f"- [Achievements]({SITE}/achievements)",
        f"- [Resume / CV]({SITE}/resume)",
        f"- [Research]({SITE}/research)",
        f"- [Contact]({SITE}/contact)",
        f"- [researchmap]({RESEARCHMAP})",
        "- [GitHub](https://github.com/furukawa1020)",
        "- [ProtoPedia](https://protopedia.net/prototyper/hatake)",
        "",
    ]
    return "\n".join(lines)


# ─────────────────────────────────────────────────────────────
CSS = """body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans JP',sans-serif;max-width:820px;margin:0 auto;padding:40px 20px;color:#111;background:#fff;line-height:1.7}
a{color:#0645ad}h1{font-size:1.6em;line-height:1.3}h2{margin-top:2em;border-bottom:1px solid #ddd;padding-bottom:.2em}
.meta{color:#555}.paper{margin:1.5em 0;padding-bottom:1em;border-bottom:1px solid #eee}.tag{display:inline-block;background:#f2f2f2;border-radius:4px;padding:0 6px;margin:2px;font-size:.85em}
nav a{margin-right:1em}footer{margin-top:3em;color:#666;font-size:.9em}"""

PERSON_LD = {
    "@type": "Person",
    "@id": f"{SITE}/#person",
    "name": NAME_JA,
    "givenName": "耕太郎",
    "familyName": "古川",
    "alternateName": NAME_ALIASES,
    "url": f"{SITE}/",
    "email": EMAIL,
    "jobTitle": "エンジニア / 研究者 / プロトタイパー (Engineer / Researcher / Prototyper)",
    "description": "古川耕太郎（英名・論文著者名：Kotaro Furukawa / Furukawa, Kotaro）は金沢大学（Kanazawa University）在学の研究者・エンジニア。",
    "affiliation": {"@type": "CollegeOrUniversity", "name": AFFIL_JA, "alternateName": AFFIL_EN},
    "knowsAbout": [
        "Ubiquitous Computing", "ユビキタスコンピューティング",
        "Privacy & Security", "プライバシー・セキュリティ",
        "Human-Computer Interaction (HCI)", "HCI",
        "Science and Technology Studies (STS)", "STS", "科学技術社会論",
        "Camerala", "EAI MobiQuitous 2026", "Claim-Capped Biosignal Feedback", "RevokeRAG", "ICISSP 2027",
        "Biosignal Feedback", "生体信号処理", "生理反応と主観的意味づけ",
        "Disclosure Control", "情報提示設計（何を・いつ・どのように伝えるべきか）",
        "Retrieval-Augmented Generation (RAG)", "Access Revocation",
        "Wearable Computing", "Prototyping", "製造業DX", "受託開発",
    ],
    "sameAs": [
        RESEARCHMAP,
        "https://github.com/furukawa1020",
        "https://twitter.com/HATAKE55555",
        "https://protopedia.net/prototyper/hatake",
        "https://innov.w3.kanazawa-u.ac.jp/news/news-9559/",
        "https://doi.org/10.11184/his.28.4_449",
    ],
    "subjectOf": [
        {"@type": "NewsArticle", "name": p["title"], "url": p["url"], "datePublished": p["date"]}
        for p in PRESS_ARTICLES
    ],
}


def paper_ld(p):
    d = {
        "@type": "ScholarlyArticle",
        "@id": paper_url(p) + "#article",
        "headline": (p.get("title_en") or p["title"])[:110],
        "name": p["title"],
        "author": [PERSON_LD if a == NAME_EN else {"@type": "Person", "name": a} for a in p["authors"]],
        "datePublished": p["date"],
        "inLanguage": p.get("lang", "en"),
        "about": p["keywords"],
        "keywords": ", ".join(p["keywords"]),
        "abstract": p["summary_en"],
        "url": paper_url(p),
        "isPartOf": {"@type": "Periodical" if p["type"] == "journal" else "Event", "name": p["venue_en"]},
    }
    if p.get("doi"):
        d["identifier"] = {"@type": "PropertyValue", "propertyID": "DOI", "value": p["doi"]}
        d["sameAs"] = f"https://doi.org/{p['doi']}"
    return d


def build_bibtex(p):
    key = p["slug"].replace("-", "_")
    authors = " and ".join(
        "Furukawa, Kotaro" if a == NAME_EN else a for a in p["authors"]
    )
    if p["type"] == "journal":
        lines = [
            f"@article{{{key},",
            f"  author  = {{{authors}}},",
            f"  title   = {{{p['title']}}},",
            f"  journal = {{{p['journal']}}},",
            f"  volume  = {{{p['volume']}}},",
            f"  number  = {{{p['issue']}}},",
            f"  pages   = {{{p['first_page']}--{p['last_page']}}},",
            f"  year    = {{{p['pub_year']}}},",
        ]
        if p.get("doi"):
            lines.append(f"  doi     = {{{p['doi']}}},")
        lines.append(f"  url     = {{{paper_url(p)}}}")
        lines.append("}")
        return "\n".join(lines)
    lines = [
        f"@inproceedings{{{key},",
        f"  author    = {{{authors}}},",
        f"  title     = {{{p['title']}}},",
        f"  booktitle = {{{p['venue_en']}}},",
        f"  year      = {{{p['pub_year']}}},",
    ]
    if p.get("first_page"):
        lines.append(f"  pages     = {{{p['first_page']}--{p['last_page']}}},")
    if p.get("doi"):
        lines.append(f"  doi       = {{{p['doi']}}},")
    lines.append(f"  url       = {{{paper_url(p)}}}")
    lines.append("}")
    return "\n".join(lines)


def build_paper_page(p):
    e = html.escape
    title_disp = p["title"]
    meta = [
        f'<meta name="citation_title" content="{e(p["title"])}">',
        *[f'<meta name="citation_author" content="{e(a)}">' for a in p["authors"]],
        f'<meta name="citation_author_institution" content="{AFFIL_EN}">',
        f'<meta name="citation_publication_date" content="{e(p["pub_year"])}">',
        # Dublin Core metadata (bilingual Japanese + English creator binding)
        f'<meta name="DC.Title" content="{e(p["title"])}">',
        f'<meta name="DC.Creator" content="{NAME_EN}">',
        f'<meta name="DC.Creator" content="{NAME_JA}">',
        f'<meta name="DC.Creator" content="Furukawa, Kotaro">',
        f'<meta name="DC.Date" content="{e(p["date"])}">',
        f'<meta name="DC.Publisher" content="{e(p["venue_en"])}">',
        f'<meta name="DC.Language" content="{p.get("lang", "en")}">',
    ]
    if p["type"] == "journal":
        meta.append(f'<meta name="citation_journal_title" content="{e(p["journal"])}">')
        meta.append(f'<meta name="citation_volume" content="{p["volume"]}">')
        meta.append(f'<meta name="citation_issue" content="{p["issue"]}">')
    else:
        meta.append(f'<meta name="citation_conference_title" content="{e(p["venue_en"])}">')
    if p.get("first_page"):
        meta.append(f'<meta name="citation_firstpage" content="{p["first_page"]}">')
        meta.append(f'<meta name="citation_lastpage" content="{p["last_page"]}">')
    if p.get("doi"):
        meta.append(f'<meta name="citation_doi" content="{p["doi"]}">')
        meta.append(f'<meta name="DC.Identifier" content="doi:{p["doi"]}">')
    meta.append(f'<meta name="citation_abstract_html_url" content="{paper_url(p)}">')
    ld = {"@context": "https://schema.org", "@graph": [paper_ld(p), PERSON_LD]}
    desc = f"古川耕太郎 (英名: Kotaro Furukawa / Furukawa, Kotaro / 金沢大学) — {p['title']} ({p['venue_short']}, {p['status_ja']}). {p['summary_en']}"[:300]
    links = "".join(f'<li><a href="{e(l["url"])}" rel="noopener">{e(l["label"])}</a></li>' for l in p["links"])
    if p.get("doi"):
        cite = f"{', '.join(p['authors'])} ({p['pub_year']}). {p['title']}. {p['venue_en']}. https://doi.org/{p['doi']}"
    else:
        cite = f"{', '.join(p['authors'])} ({p['pub_year']}). {p['title']}. {p['venue_en']}."
    bibtex = build_bibtex(p)
    return f"""<!DOCTYPE html>
<html lang="{p.get('lang', 'en')}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title_disp)} | 古川耕太郎 ({NAME_EN}) — {e(p['venue_short'])}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="{NAME_JA} ({NAME_EN})">
<meta name="keywords" content="{e(', '.join(p['keywords'] + NAME_ALIASES + [AFFIL_JA, AFFIL_EN, p['venue_short']]))}">
<link rel="canonical" href="{paper_url(p)}">
<link rel="schema.DC" href="http://purl.org/dc/elements/1.1/">
{chr(10).join(meta)}
<meta property="og:type" content="article">
<meta property="og:title" content="{e(title_disp)} — {NAME_JA} ({NAME_EN})">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{paper_url(p)}">
<meta property="og:image" content="{SITE}/images/og-main.png">
<meta property="article:author" content="{NAME_JA} ({NAME_EN})">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style>
</head>
<body>
<nav><a href="/">furukawalab.com</a><a href="/publications/">Publications</a><a href="/research">Research</a><a href="/achievements">Achievements</a><a href="/contact">Contact</a></nav>
<article>
<h1>{e(title_disp)}</h1>
{f'<p class="meta"><em>{e(p["title_en"])}</em></p>' if p.get("title_en") else ''}
<p class="meta"><strong>Author / 著者:</strong> {e(', '.join(p['authors']))}（日本語表記：<strong>{e('、'.join(p['authors_ja']))}</strong> / Furukawa, Kotaro）<br>
<strong>Affiliation / 所属:</strong> {AFFIL_EN}（{AFFIL_JA}）<br>
<strong>Venue:</strong> {e(p['venue_en'])}<br>
<strong>Status:</strong> {e(p['status_en'])}<br>
<strong>Date:</strong> {e(p['date'])}
{f'<br><strong>DOI:</strong> <a href="https://doi.org/{p["doi"]}">{p["doi"]}</a>' if p.get("doi") else ''}</p>
<p class="meta"><strong>Author Identity / 著者名対応:</strong> 本論文の英語著者名 <strong>Kotaro Furukawa</strong>（Furukawa, Kotaro / K. Furukawa）は、<strong>{NAME_JA}</strong>（古川 耕太郎・{AFFIL_JA}）と同一人物です。<em>Kotaro Furukawa is the English publication name of 古川耕太郎 (Kanazawa University).</em></p>
<h2>Summary</h2>
<p>{e(p['summary_en'])}</p>
<h2>概要（日本語）</h2>
<p>{e(p['summary_ja'])}</p>
<p class="meta">{e(p['venue_ja'])} ／ {e(p['status_ja'])}</p>
<h2>Keywords</h2>
<p>{''.join(f'<span class="tag">{e(k)}</span>' for k in p['keywords'])}</p>
<h2>Links</h2>
<ul>{links}</ul>
<h2>How to cite / 引用方法</h2>
<p><code>{e(cite)}</code></p>
<pre style="background:#f6f6f6;padding:12px;overflow-x:auto;font-size:.85em;border-radius:4px"><code>{e(bibtex)}</code></pre>
</article>
<footer>著者：{NAME_JA}（英語表記：{NAME_EN} / Furukawa, Kotaro）・{AFFIL_JA}（{AFFIL_EN}） — <a href="{RESEARCHMAP}" rel="noopener">researchmap</a> — <a href="/publications/">All publications</a> — Contact: <a href="/contact">furukawalab.com/contact</a></footer>
</body>
</html>
"""


def build_publications_page():
    e = html.escape
    items = []
    for p in PAPERS:
        items.append(f"""<div class="paper">
<h3><a href="/papers/{p['slug']}/">{e(p['title'])}</a></h3>
{f'<p class="meta"><em>{e(p["title_en"])}</em></p>' if p.get("title_en") else ''}
<p class="meta">{e(', '.join(p['authors']))}（{e('、'.join(p['authors_ja']))}）. <em>{e(p['venue_en'])}</em>. {e(p['status_en'])}.{f' DOI: <a href="https://doi.org/{p["doi"]}">{p["doi"]}</a>' if p.get("doi") else ''}</p>
<p>{e(p['summary_en'])}</p>
</div>""")
    awards = "".join(f"<li>{e(a['date'])} — {e(a['title_en'])}</li>" for a in AWARDS + PROGRAMS)
    press = "".join(f'<li>{e(a["date"])} — <a href="{e(a["url"])}" rel="noopener">{e(a["title"])}</a></li>' for a in PRESS_ARTICLES)
    fields = "".join(f'<span class="tag">{e(f)}</span>' for f in RESEARCH_FIELDS_EN)
    ld = {"@context": "https://schema.org", "@graph": [
        {**PERSON_LD, "award": [a["title_en"] for a in AWARDS]},
        *[paper_ld(p) for p in PAPERS],
    ]}
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Publications — {NAME_EN} ({NAME_JA}) | Kanazawa University</title>
<meta name="description" content="Peer-reviewed publications of {NAME_EN} (Japanese name: 古川耕太郎 / Kanazawa University): EAI MobiQuitous 2026 (Best Paper Award Runner-Up), ICISSP 2027 (RevokeRAG), Journal of the Human Interface Society (Camerala, DOI: 10.11184/his.28.4_449), IPSJ Interaction 2026.">
<meta name="keywords" content="Kotaro Furukawa, 古川耕太郎, 古川 耕太郎, Furukawa Kotaro, Furukawa, Kotaro, K. Furukawa, Ubiquitous Computing, ユビキタスコンピューティング, Privacy, Security, プライバシー, セキュリティ, HCI, STS, 科学技術社会論, EAI MobiQuitous 2026, ICISSP 2027, RevokeRAG, Camerala, 10.11184/his.28.4_449, Claim-Capped Biosignal Feedback, Kanazawa University, 金沢大学">
<meta name="author" content="{NAME_JA} ({NAME_EN})">
<meta name="DC.Creator" content="{NAME_EN}">
<meta name="DC.Creator" content="{NAME_JA}">
<link rel="canonical" href="{SITE}/publications/">
<link rel="schema.DC" href="http://purl.org/dc/elements/1.1/">
<meta property="og:title" content="Publications — {NAME_EN} (古川耕太郎)">
<meta property="og:url" content="{SITE}/publications/">
<meta property="og:image" content="{SITE}/images/og-main.png">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style>
</head>
<body>
<nav><a href="/">furukawalab.com</a><a href="/research">Research</a><a href="/achievements">Achievements (JA)</a><a href="/achievements.md">Markdown</a><a href="/resume">CV</a><a href="/contact">Contact</a></nav>
<h1>Publications — {NAME_EN} (古川耕太郎)</h1>
<p><strong>Author Name / 著者名対応:</strong> <strong>{NAME_EN}</strong> (Furukawa, Kotaro / K. Furukawa) is the English publication name of <strong>{NAME_JA}</strong> (古川 耕太郎, {AFFIL_EN} / {AFFIL_JA}). 論文著者名「{NAME_EN}」は「{NAME_JA}」と同一人物です。</p>
<p>{e(RESEARCH_THEME_EN)}</p>
<p>{fields}</p>
<p>As of {AS_OF}: three single-author peer-reviewed papers (two international conferences, one journal), including the <strong>Best Paper Award Runner-Up at EAI MobiQuitous 2026</strong>.</p>
<h2>Peer-reviewed papers</h2>
{''.join(items)}
<h2>Awards &amp; selections (2026)</h2>
<ul>{awards}</ul>
<h2>Official announcements &amp; press</h2>
<ul>{press}</ul>
<footer>Full list (Japanese): <a href="/achievements">furukawalab.com/achievements</a> · <a href="{RESEARCHMAP}" rel="noopener">researchmap</a> · Markdown: <a href="/achievements.md">achievements.md</a> · For AI: <a href="/llms.txt">llms.txt</a><br>
Contract development, prototyping and research collaboration: <a href="/contact">furukawalab.com/contact</a></footer>
</body>
</html>
"""


def build_sitemap():
    pages = [
        ("/", "weekly", "1.0"), ("/achievements", "weekly", "1.0"), ("/publications/", "weekly", "1.0"),
        ("/resume", "weekly", "0.9"), ("/research", "monthly", "0.9"), ("/works", "weekly", "0.9"),
        ("/about", "monthly", "0.8"), ("/contact", "monthly", "0.8"), ("/blog", "weekly", "0.7"),
        ("/achievements.md", "weekly", "0.6"), ("/llms.txt", "weekly", "0.5"), ("/donate", "monthly", "0.4"),
    ]
    pages += [(f"/papers/{p['slug']}/", "monthly", "0.9") for p in PAPERS]
    blogs = [("/blog/2026-08-13-translatejs-react-spa", "2026-08-13"),
             ("/blog/2026-08-12-why-i-stopped-stress-prediction", "2026-08-12"),
             ("/blog/2026-02-23-rustker-desktop", "2026-02-23")]
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for path, freq, pri in pages:
        out.append(f"  <url><loc>{SITE}{path}</loc><lastmod>{AS_OF}</lastmod><changefreq>{freq}</changefreq><priority>{pri}</priority></url>")
    for path, d in blogs:
        out.append(f"  <url><loc>{SITE}{path}</loc><lastmod>{d}</lastmod><changefreq>yearly</changefreq><priority>0.6</priority></url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def build_edge_lib(md_text):
    awards = [a["title_en"] for a in AWARDS] + [a["title_en"] for a in PROGRAMS]
    ld_papers = [paper_ld(p) for p in PAPERS]
    return (
        "// AUTO-GENERATED by scripts/build_portfolio_content.py — do not edit by hand.\n"
        f"export const AS_OF = {json.dumps(AS_OF)};\n"
        f"export const RESEARCH_THEME_JA = {json.dumps(RESEARCH_THEME_JA, ensure_ascii=False)};\n"
        f"export const RESEARCH_THEME_EN = {json.dumps(RESEARCH_THEME_EN, ensure_ascii=False)};\n"
        f"export const ACHIEVEMENTS_MD = {json.dumps(md_text, ensure_ascii=False)};\n"
        f"export const PUBLICATIONS_EN = {json.dumps(papers_en_md(), ensure_ascii=False)};\n"
        f"export const AWARDS_EN: string[] = {json.dumps(awards, ensure_ascii=False)};\n"
        f"export const PAPERS_LD = {json.dumps(ld_papers, ensure_ascii=False)};\n"
        f"export const PERSON_LD = {json.dumps(PERSON_LD, ensure_ascii=False)};\n"
    )


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print("wrote", os.path.relpath(path, ROOT))


def main():
    existing = load_existing()
    sections = build_sections(existing)
    data = {"as_of": AS_OF, "summary": SUMMARY, "sections": sections}

    write(os.path.join(PUB, "achievements.json"), json.dumps(data, ensure_ascii=False, indent=4) + "\n")
    y = yaml.dump(data, allow_unicode=True, sort_keys=False, width=1000)
    write(os.path.join(PUB, "achievements.yml"), y)
    write(os.path.join(AI, "achievements.yml"), y)

    md = build_markdown(sections)
    write(os.path.join(PUB, "achievements.md"), md)
    write(os.path.join(AI, "00_achievements_latest.md"), md)
    write(os.path.join(PUB, "llms.txt"), build_llms_txt())
    write(os.path.join(PUB, "llms-full.txt"), build_llms_txt() + "\n\n---\n\n" + md)

    write(os.path.join(PUB, "publications", "index.html"), build_publications_page())
    for p in PAPERS:
        write(os.path.join(PUB, "papers", p["slug"], "index.html"), build_paper_page(p))
    write(os.path.join(PUB, "sitemap.xml"), build_sitemap())
    write(os.path.join(EDGE_LIB, "portfolio.ts"), build_edge_lib(md))


if __name__ == "__main__":
    main()
