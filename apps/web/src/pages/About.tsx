import { useEffect, useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
// @ts-ignore
import rehypeRaw from 'rehype-raw';
import { SEO } from '../components/SEO';
import { SocialLinks } from '../components/SocialLinks';
import { MediaLinks } from '../components/MediaLinks';
import { useTranslation } from 'react-i18next';

export const About = () => {
    const [content, setContent] = useState('');
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const lang = i18n.language.startsWith('en') ? 'en' : 'ja';
        const file = lang === 'en' ? '/content/pages/about.en.md' : '/content/pages/about.md';

        axios.get(file)
            .then(res => {
                const raw = res.data;
                const body = raw.replace(/^---[\s\S]*?---/, '');
                setContent(body);
            })
            .catch(err => console.error('Failed to load about', err));
    }, [i18n.language]);

    return (
        <>
            <SEO title={t('about.title')} description={t('about.vision')} />
            <div className="container mx-auto px-6 max-w-5xl pt-28 pb-24">
                <header className="pb-10 border-b border-neutral-200 dark:border-neutral-800 mb-14">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-2">
                        Profile
                    </p>
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 mb-4">
                        {t('about.title')}
                    </h1>
                    <p className="text-base md:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
                        {t('about.vision')}
                    </p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
                    <div className="lg:col-span-8">
                        <article className="prose prose-sm md:prose-base dark:prose-invert max-w-none
                            prose-headings:font-semibold prose-headings:tracking-tight
                            prose-p:leading-relaxed prose-p:text-neutral-700 dark:prose-p:text-neutral-300
                            prose-li:text-neutral-700 dark:prose-li:text-neutral-300
                            prose-a:text-cyan-700 dark:prose-a:text-cyan-400 prose-a:underline-offset-4">
                            <ReactMarkdown rehypePlugins={[rehypeRaw]}>{content}</ReactMarkdown>
                        </article>
                    </div>

                    <aside className="lg:col-span-4 lg:border-l lg:border-neutral-200 dark:lg:border-neutral-800 lg:pl-8 space-y-10">
                        <div>
                            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-4">
                                {t('about.connect')}
                            </h3>
                            <SocialLinks variant="default" />
                        </div>

                        <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800">
                            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 mb-4">
                                {t('about.media')}
                            </h3>
                            <MediaLinks className="!grid-cols-1" />
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
};
