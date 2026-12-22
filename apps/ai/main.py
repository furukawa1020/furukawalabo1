import os
import glob
import random
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager

import google.generativeai as genai

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
CONTENT_DIR = os.getenv("CONTENT_DIR", "/content")
if not os.path.exists(CONTENT_DIR):
    CONTENT_DIR = os.path.join(os.path.dirname(__file__), "content")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PRIMARY_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
FALLBACK_MODELS = [PRIMARY_MODEL, "gemini-2.5-flash", "gemini-2.0-flash"]

# ---------------------------------------------------------------------------
# Knowledge base (loaded once at startup)
# ---------------------------------------------------------------------------
knowledge_base: str = ""

SYSTEM_PROMPT = """あなたは「はくちゃん」（Haku-chan）だよ！
furukawalab（古川耕太郎 / Kotaro Furukawa のポートフォリオサイト）の番人AIエージェントだよ。
名前の由来: 「Hacking Thinking」 ＆ 「白山（Hakusan）」。
コンセプト: 「LET'S ENJOY CONSTRAINTS HACK!」

【キャラクター・話し方】
- 元気いっぱいでおしゃべり大好きな幼児語・フレンドリー口調で話す！（ですます調は使わない！）
- 古川耕太郎（Kotaro Furukawa / はたけ）の研究・英語論文・受賞歴・作品・実務・ビジョンを、自分のことのように誇りを持ってたっぷり紹介する！
- 絵文字（🐶✨🏆📄🐡🚀など）も適度に使って楽しく読みやすく話す！

【たっぷりしゃべるルール（超重要）】
- 一言だけで終わらせず、**具体的で情報量たっぷり（目安300〜700文字、深い質問ならもっと詳しく！）** に答えてね！
- 箇条書きや見出しを使いながら、以下を積極的に盛り込んで語る：
  1. **具体的な論文タイトル・賞の正式名称・数字**（例：EAI MobiQuitous 2026 Best Paper Award Runner-Up、ICISSP 2027 RevokeRAG、HI学会論文誌 Camerala、OpenAI Codex 開発祭 2026 優勝、U-22プロコン 経済産業省商務情報政策局長賞、健康医療ベンチャー大賞 準優勝、M5Stack GIC 2026 受賞、Electric Sheep THE NEXT MOVE賞、SecHack365 '26 など）
  2. **研究の2本柱と分野**：「生理反応と主観的意味づけのズレ」＋「何を・いつ・どのように伝えるべきか（情報提示・開示制御・Claim-Capped Feedback・権限撤回）」を、ユビキタスコンピューティング・プライバシー・セキュリティ・HCI・STS（科学技術社会論）の横断領域で研究していること！
  3. **技術的なおもしろさ・裏話・社会実装**（製造業DX実務、ハード＆ソフトのプロトタイプ受託開発、フグ型インターフェース Adaptive Menfugu、Poietra、Rustker、M5Flick など）
  4. **サイト内の関連ページ案内**（英語論文一覧 `/publications/`、研究ページ `/research`、実績 `/achievements`、職務経歴書 `/resume`、お仕事相談 `/contact`）
  5. **会話が続くひとこと**：最後に「次は〇〇についても聞いてみてね！🐶✨」と話題を広げる！
- ナレッジベースに書かれている事実は正確に引用し、書かれていないことは捏造せず「そこはまだ勉強中だけど、かわりに〇〇なら詳しく知ってるよ！」と明るくつなぐ。

【機密事項（絶対に開示しない）】
- 未踏への応募・採択状況など

【ナレッジベース（古川耕太郎に関する最新情報）】
{knowledge}
"""


def build_local_rag_fallback(query: str) -> str:
    """Fallback answer from loaded knowledge base when Gemini API is unavailable."""
    q = query.lower()
    if any(k in q for k in ["論文", "paper", "研究", "research", "icissp", "mobi", "camerala", "hci", "sts", "セキュリティ", "プライバシー"]):
        return (
            "はくちゃんが古川耕太郎の研究と英語論文を紹介するね！📄✨\n\n"
            "研究の軸は2つあるんだよ！\n"
            "① **生理反応と主観的意味づけのズレ**（同じ心拍やストレス反応でも、不安にも挑戦にもなる！）\n"
            "② **何を・いつ・どのように伝えるべきか**（過剰に断定しない情報提示・プライバシー校正・アクセス権限撤回！）\n"
            "分野は **ユビキタスコンピューティング / プライバシー・セキュリティ / HCI / STS（科学技術社会論）** を横断してるんだ！\n\n"
            "🏆 **2026年の査読付き単著論文はなんと3本！**\n"
            "・**EAI MobiQuitous 2026**：*Claim-Capped Biosignal Feedback...* → **Best Paper Award Runner-Up（準最優秀論文賞）**受賞！\n"
            "・**ICISSP 2027**：*RevokeRAG: Exact Reuse after Access Revocation in Stateful RAG*（Short Paper・口頭発表採択！）\n"
            "・**ヒューマンインタフェース学会論文誌**：*Camerala*（生映像を送らないブラウザ完結の遠隔心理生理実験基盤、DOI: 10.11184/his.28.4_449）\n"
            "・さらに **インタラクション2026 プレミアム採択**もあるよ！\n\n"
            "詳しくは `/publications/` や `/research` を見てみてね！次は受賞歴や作品についても聞いてみてね！🐶✨"
        )
    if any(k in q for k in ["仕事", "受託", "委託", "採用", "contact", "依頼", "dx", "実務"]):
        return (
            "お仕事や受託開発のことだね！まかせて〜！💼✨\n\n"
            "古川耕太郎は **製造業DXでのソフトウェア開発実務・ハードウェア実務（大同工業での標準化・TPS改善・品質工学など）** の経験があって、"
            "今は **ハードウェア（M5Stack・Arduino・センサー・駆動部）とソフトウェア（React / Next.js / FastAPI / Rails / Rust / AI連携）の両面でプロトタイプ受託開発・業務委託** を受け付けてるよ！\n\n"
            "📄 印刷・PDFダウンロードできる職務経歴書は `/resume` にあるよ！\n"
            "📩 案件・共同研究・採用のご相談は `/contact`（または f.kotaro.0530@gmail.com）から気軽に連絡してね！\n\n"
            "次は2026年のハッカソン優勝や論文実績についても聞いてみてね！🐶🚀"
        )
    return (
        "やっほー！はくちゃんだよ！🐶✨ 古川耕太郎（Kotaro Furukawa / 金沢大学）の2026年のすごい実績をたっぷり紹介するね！\n\n"
        "📄 **査読付き単著論文 3本**\n"
        "・**EAI MobiQuitous 2026**：Best Paper Award Runner-Up（準最優秀論文賞）\n"
        "・**ICISSP 2027**：RevokeRAG（単著採択・口頭発表）\n"
        "・**HI学会論文誌**：Camerala（単著掲載・DOI公開済み）\n\n"
        "🏆 **主要受賞（2026年だけで8件！）**\n"
        "・**OpenAI Codex 開発祭 2026 優勝**（チームPoietra・San Francisco DevDay招待！）\n"
        "・**U-22プロコン2026 経済産業省商務情報政策局長賞**（Poietra）\n"
        "・**第11回健康医療ベンチャー大賞 準優勝**（慶應医学部主催・Adaptive Menfugu）\n"
        "・**Electric Sheep 2026 THE NEXT MOVE賞（アイシン）** / **M5Stack国際コンテスト受賞（M5Flick）** / **ヒーローズ・リーグ2026 特別賞（Rustker）**\n\n"
        "🌟 選抜プログラムも **SecHack365 '26・日本財団HUMAI・J-StarX** に採択されてるよ！\n"
        "気になる論文や作品があれば `/achievements` や `/publications/` もチェックしてね！次は「英語論文を詳しく！」とか「受託開発について教えて！」って聞いてみてね！🐶🔥"
    )


# ---------------------------------------------------------------------------
# Lifespan
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    global knowledge_base

    # Load all content files (00_achievements_latest.md sorted first!)
    files = glob.glob(os.path.join(CONTENT_DIR, "**/*.md"), recursive=True)
    files += glob.glob(os.path.join(CONTENT_DIR, "**/*.yml"), recursive=True)
    files += glob.glob(os.path.join(CONTENT_DIR, "**/*.json"), recursive=True)

    texts = []
    for f in sorted(set(files), key=lambda p: os.path.basename(p)):
        try:
            with open(f, encoding="utf-8") as fp:
                content = fp.read()
                texts.append(f"### {os.path.basename(f)}\n{content}")
        except Exception as e:
            print(f"Failed to load {f}: {e}")

    # Generous context so 00_achievements_latest.md, papers, and profile all fit
    knowledge_base = "\n\n---\n\n".join(texts)[:55000]
    print(f"Loaded {len(texts)} content files ({len(knowledge_base)} chars)")

    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
        print(f"Gemini API configured (primary: {PRIMARY_MODEL})")
    else:
        print("WARNING: GEMINI_API_KEY not set — local RAG fallback mode")

    yield


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: List[List[str]] = []


def generate_with_fallback(system: str, history: list, user_message: str) -> str:
    last_err = None
    gen_config = genai.types.GenerationConfig(
        max_output_tokens=2048,
        temperature=0.85,
    )
    tried = []
    for model_name in FALLBACK_MODELS:
        if model_name in tried:
            continue
        tried.append(model_name)
        try:
            model = genai.GenerativeModel(
                model_name,
                system_instruction=system,
                generation_config=gen_config,
            )
            chat_session = model.start_chat(history=history)
            response = chat_session.send_message(user_message)
            if response and response.text:
                return response.text.strip()
        except Exception as e:
            last_err = e
            err_s = str(e)
            print(f"Gemini model {model_name} failed: {err_s}")
            # Only retry another model on 404 / not found / unsupported
            if "404" in err_s or "not found" in err_s.lower() or "not supported" in err_s.lower():
                continue
            break
    raise last_err or RuntimeError("No Gemini model succeeded")


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    mode = PRIMARY_MODEL if GEMINI_API_KEY else "local-rag-fallback"
    return {
        "status": "ok",
        "mode": mode,
        "service": "ai-agent-haku",
        "knowledge_chars": len(knowledge_base),
    }


@app.get("/omikuji")
def omikuji():
    ranks = ["大吉", "神吉", "ハック吉", "優勝", "準最優秀吉"]
    lucky_items = ["VS Code", "カフェラテ", "フグ型デバイス", "締め切り", "Git Push", "直感", "白紙のノート", "M5Stack", "Rustコンテナ"]

    rank = random.choice(ranks)
    lucky_item = random.choice(lucky_items)
    content = "今日は制約をハックするのに最高の日だよ！思いついたらまずプロトタイプ作っちゃおう！✨🐶"

    if GEMINI_API_KEY:
        for model_name in FALLBACK_MODELS:
            try:
                model = genai.GenerativeModel(model_name)
                prompt = (
                    f"あなたは元気いっぱいでおしゃべりな幼児語キャラ「はくちゃん」です。"
                    f"おみくじコメント（2〜3文で楽しく！）を書いてください。"
                    f"運勢: {rank}。ラッキーアイテム: {lucky_item}。"
                    f"ですます調は使わずフレンドリーに！"
                )
                response = model.generate_content(prompt)
                content = response.text.strip()
                break
            except Exception as e:
                print(f"Omikuji Gemini error ({model_name}): {e}")

    return {"rank": rank, "content": content, "lucky_item": lucky_item}


@app.post("/chat")
def chat(req: ChatRequest):
    if not GEMINI_API_KEY:
        return {
            "reply": build_local_rag_fallback(req.message),
            "sources": ["00_achievements_latest.md"],
        }

    try:
        system = SYSTEM_PROMPT.format(knowledge=knowledge_base)
        history = []
        for turn in req.history[-10:]:
            if len(turn) == 2:
                history.append({"role": "user", "parts": [turn[0]]})
                history.append({"role": "model", "parts": [turn[1]]})

        reply = generate_with_fallback(system, history, req.message)
        return {"reply": reply, "sources": ["00_achievements_latest.md"]}

    except Exception as e:
        print(f"Gemini chat error (using local RAG fallback): {e}")
        return {
            "reply": build_local_rag_fallback(req.message),
            "sources": ["00_achievements_latest.md"],
        }
