import { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

interface Message {
    role: 'user' | 'bot' | 'system';
    content: string;
}

export const SiteAgent = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: t('agent.greeting') }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<'offline' | 'online' | 'checking'>('checking');
    const scrollRef = useRef<HTMLDivElement>(null);

    // Update greeting when language changes (only if it's the first message)
    useEffect(() => {
        setMessages(prev => {
            if (prev.length === 1 && prev[0].role === 'bot') {
                return [{ role: 'bot', content: t('agent.greeting') }];
            }
            return prev;
        });
    }, [t]);

    // AI API Client
    const getAiBaseUrl = () => {
        if (import.meta.env.VITE_AI_API_URL) {
            return import.meta.env.VITE_AI_API_URL.replace(/\/$/, '');
        }
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
        return apiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '') + '/ai';
    };

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    // Check health on mount/open
    useEffect(() => {
        if (isOpen) {
            checkHealth();
        }
    }, [isOpen]);

    const checkHealth = async () => {
        setStatus('checking');
        try {
            const baseUrl = getAiBaseUrl();
            console.log('Checking AI Health at:', baseUrl);
            await axios.get(`${baseUrl}/health`, { timeout: 5000 });
            setStatus('online');
        } catch (error) {
            console.error('AI Health Check Failed:', error);
            setStatus('offline');
            setMessages(prev => {
                // Don't add duplicate error messages
                if (prev[prev.length - 1].role === 'system') return prev;
                return [...prev, {
                    role: 'system',
                    content: `⚠️ AIサーバーに接続できません。\nURL: ${getAiBaseUrl()}\n環境変数を確認してください。`
                }];
            });
        }
    };

    // Listen for custom event from Avatar
    useEffect(() => {
        const handleOpenEvent = () => setIsOpen(true);
        window.addEventListener('open-site-agent', handleOpenEvent);
        return () => window.removeEventListener('open-site-agent', handleOpenEvent);
    }, []);

    const QUICK_PROMPTS = [
        '2026年のすごい実績を全部教えて！',
        '英語論文3本について詳しく教えて！',
        '研究テーマ（HCI・STS・セキュリティ）を教えて！',
        '受託開発や仕事の相談はどうすればいい？',
    ];

    const sendMessage = async (text: string) => {
        const userMsg = text.trim();
        if (!userMsg || isLoading) return;

        setInput('');
        const currentMessages = messages;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsLoading(true);

        try {
            const formattedHistory: string[][] = [];
            for (let i = 1; i < currentMessages.length; i += 2) {
                if (currentMessages[i] && currentMessages[i].role === 'user' && currentMessages[i + 1] && currentMessages[i + 1].role === 'bot') {
                    formattedHistory.push([currentMessages[i].content, currentMessages[i + 1].content]);
                }
            }

            const response = await axios.post(`${getAiBaseUrl()}/chat`, {
                message: userMsg,
                history: formattedHistory
            }, { timeout: 30000 });

            setMessages(prev => [...prev, { role: 'bot', content: response.data.reply }]);
        } catch (error: any) {
            console.error('AI Chat Error:', error);
            let errorMsg = 'ごめんね！いまAIサーバーとちょっと通信できなかったよ〜🐶💦 もう一回試してみてね！';
            if (error.response) {
                errorMsg += ` (Status: ${error.response.status})`;
            }
            setMessages(prev => [...prev, { role: 'bot', content: errorMsg }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await sendMessage(input);
    };

    return (
        <div className="fixed bottom-6 z-50 flex flex-col pointer-events-none left-0 right-0 items-center md:left-auto md:right-6 md:items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-[390px] max-w-[calc(100vw-32px)] h-[560px] max-h-[78vh] bg-[#0f0f10] border border-neutral-800 rounded-md shadow-xl flex flex-col overflow-hidden pointer-events-auto">
                    <div className="px-4 py-3 border-b border-neutral-800 bg-neutral-950 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div>
                                <h3 className="font-semibold text-sm text-neutral-100 leading-tight">{t('agent.name')}</h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${status === 'online' ? 'bg-emerald-500' :
                                        status === 'checking' ? 'bg-amber-500' : 'bg-red-500'
                                        }`} />
                                    <span className="text-[11px] font-mono text-neutral-500">
                                        {status === 'online' ? t('agent.status_online') : status === 'checking' ? t('agent.status_connecting') : t('agent.status_offline')}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1 hover:bg-neutral-800 rounded-sm transition-colors text-neutral-400 hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-neutral-700 hover:scrollbar-thumb-neutral-600"
                    >
                        {messages.map((msg, idx) => (
                            msg.role === 'system' ? (
                                <div key={idx} className="flex gap-2 p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-xs text-red-200">
                                    <AlertTriangle size={16} className="shrink-0 text-red-400" />
                                    <div className="whitespace-pre-wrap">{msg.content}</div>
                                </div>
                            ) : (
                                <div key={idx} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-7 h-7 rounded-sm flex items-center justify-center shrink-0 border border-neutral-800 ${msg.role === 'bot' ? 'bg-neutral-900 text-neutral-200' : 'bg-neutral-800 text-neutral-300'
                                        }`}>
                                        {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                                    </div>
                                    <div className={`px-3.5 py-2.5 rounded-sm text-sm leading-relaxed max-w-[82%] ${msg.role === 'bot'
                                        ? 'bg-neutral-900/90 text-neutral-200 border border-neutral-800'
                                        : 'bg-neutral-800 text-neutral-100 border border-neutral-700'
                                        }`}>
                                        <div className="whitespace-pre-wrap">{msg.content}</div>
                                    </div>
                                </div>
                            )
                        ))}
                        {isLoading && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center shrink-0">
                                    <Bot size={16} className="text-cyan-400 animate-pulse" />
                                </div>
                                <div className="px-4 py-2.5 rounded-2xl text-sm bg-neutral-800 text-neutral-400 rounded-tl-none flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                    <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                    <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Prompt Chips */}
                    <div className="px-3 py-2 border-t border-neutral-800 bg-neutral-950/60 flex gap-1.5 overflow-x-auto scrollbar-none">
                        {QUICK_PROMPTS.map((q, idx) => (
                            <button
                                key={idx}
                                type="button"
                                disabled={isLoading}
                                onClick={() => sendMessage(q)}
                                className="shrink-0 text-[11px] px-2.5 py-1 rounded-sm bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 transition-colors disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}
                    </div>

                    <div className="p-2 border-t border-neutral-800 bg-neutral-950/40 flex justify-center">
                        <button
                            onClick={async () => {
                                setIsLoading(true);
                                try {
                                    const res = await axios.get(`${getAiBaseUrl()}/omikuji`);
                                    const { rank, content, lucky_item } = res.data;
                                    setMessages(prev => [...prev, {
                                        role: 'bot',
                                        content: `🔮 **${rank}** 🔮\n\n${content}\n\n🍀 Lucky Item: ${lucky_item}`
                                    }]);
                                } catch (e) {
                                    setMessages(prev => [...prev, { role: 'bot', content: "Omikuji failed... but you are still lucky! 🌟" }]);
                                } finally {
                                    setIsLoading(false);
                                }
                            }}
                            disabled={isLoading}
                            className="text-xs border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 px-4 py-1.5 rounded-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            <Sparkles size={13} />
                            Hacking Omikuji
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-3 bg-neutral-950 border-t border-neutral-800">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t('agent.placeholder')}
                                className="w-full bg-neutral-900 border border-neutral-800 text-neutral-100 text-sm rounded-sm pl-3.5 pr-11 py-2.5 focus:outline-none focus:border-neutral-500 transition-colors placeholder:text-neutral-600"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-neutral-100 text-neutral-950 rounded-sm hover:bg-white disabled:opacity-30 transition-colors"
                            >
                                <Send size={14} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
