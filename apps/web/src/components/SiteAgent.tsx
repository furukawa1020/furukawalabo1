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
                <div className="mb-4 w-[390px] max-w-[calc(100vw-32px)] h-[560px] max-h-[78vh] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto animate-in slide-in-from-bottom-10 fade-in duration-200">
                    <div className="p-4 border-b border-neutral-200 dark:border-neutral-700/50 bg-neutral-50/90 dark:bg-neutral-800/50 backdrop-blur-md flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${status === 'online' ? 'bg-cyan-500/15 dark:bg-cyan-500/20' : 'bg-red-500/15 dark:bg-red-500/20'}`}>
                                <Sparkles size={16} className={status === 'online' ? 'text-cyan-600 dark:text-cyan-400' : 'text-red-500 dark:text-red-400'} />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">{t('agent.name')}</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full animate-pulse ${status === 'online' ? 'bg-green-500' :
                                        status === 'checking' ? 'bg-yellow-500' : 'bg-red-500'
                                        }`} />
                                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {status === 'online' ? t('agent.status_online') : status === 'checking' ? t('agent.status_connecting') : t('agent.status_offline')}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1 hover:bg-neutral-200 dark:hover:bg-white/10 rounded-full transition-colors text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-neutral-300 dark:scrollbar-thumb-neutral-700 hover:scrollbar-thumb-neutral-400 dark:hover:scrollbar-thumb-neutral-600"
                    >
                        {messages.map((msg, idx) => (
                            msg.role === 'system' ? (
                                <div key={idx} className="flex gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 rounded-lg text-xs text-red-700 dark:text-red-200">
                                    <AlertTriangle size={16} className="shrink-0 text-red-500 dark:text-red-400" />
                                    <div className="whitespace-pre-wrap">{msg.content}</div>
                                </div>
                            ) : (
                                <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'bot' ? 'bg-neutral-200 dark:bg-neutral-700 text-cyan-600 dark:text-cyan-400' : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                                        }`}>
                                        {msg.role === 'bot' ? <Bot size={16} /> : <User size={16} />}
                                    </div>
                                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed max-w-[80%] ${msg.role === 'bot'
                                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-tl-none'
                                        : 'bg-cyan-50 dark:bg-cyan-900/40 text-cyan-950 dark:text-cyan-100 border border-cyan-200 dark:border-cyan-800/50 rounded-tr-none'
                                        }`}>
                                        <div className="whitespace-pre-wrap">{msg.content}</div>
                                    </div>
                                </div>
                            )
                        ))}
                        {isLoading && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center shrink-0">
                                    <Bot size={16} className="text-cyan-600 dark:text-cyan-400 animate-pulse" />
                                </div>
                                <div className="px-4 py-2.5 rounded-2xl text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded-tl-none flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                    <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                    <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-neutral-500 rounded-full animate-bounce" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Prompt Chips */}
                    <div className="px-3 py-2 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/80 flex gap-1.5 overflow-x-auto scrollbar-none">
                        {QUICK_PROMPTS.map((q, idx) => (
                            <button
                                key={idx}
                                type="button"
                                disabled={isLoading}
                                onClick={() => sendMessage(q)}
                                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-white dark:bg-neutral-800 hover:bg-cyan-50 dark:hover:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 border border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 dark:hover:border-cyan-600 transition-colors disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}
                    </div>

                    <div className="p-2 border-t border-neutral-200 dark:border-neutral-700/50 bg-neutral-50/80 dark:bg-neutral-800/30 flex justify-center">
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
                            className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                        >
                            <Sparkles size={14} />
                            Hacking Omikuji
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-3 bg-neutral-50/80 dark:bg-neutral-800/30 border-t border-neutral-200 dark:border-neutral-700/50">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t('agent.placeholder')}
                                className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white text-sm rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 disabled:opacity-50 disabled:hover:bg-cyan-600 transition-colors"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
