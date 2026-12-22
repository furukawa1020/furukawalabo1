import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { initTranslateJs, reExecuteTranslation } from './hooks/useTranslateJs';

// Re-executes translate.js on every route change (SPA support)
function TranslateExecutor() {
    const location = useLocation();
    useEffect(() => {
        reExecuteTranslation();
    }, [location.pathname]);
    return null;
}
import { Home } from './pages/Home';
import { Research } from './pages/Research';
import { Works } from './pages/Works';
import { Achievements } from './pages/Achievements';
import { Resume } from './pages/Resume';
import { Blog } from './pages/Blog';
import { Donate } from './pages/Donate';
import { About } from './pages/About';
import { Admin } from './pages/Admin';
import { Legal } from './pages/Legal';
import { Contact } from './pages/Contact';
import { CookieConsent } from './components/CookieConsent';
import { ThemeProvider } from './components/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { Menu, X } from 'lucide-react';
import { SpotlightOverlay } from './components/Spotlight';
import { UniversalAccess } from './components/UniversalAccess';
import { DonationNotification } from './components/DonationNotification';
import { SiteAgent } from './components/SiteAgent';
import { SiteAvatar } from './components/SiteAvatar';
import { LanguageSwitcher } from './components/LanguageSwitcher';

function App() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Initialize translate.js once on mount
    useEffect(() => {
        initTranslateJs();
    }, []);

    type NavLink = {
        to: string;
        label: string;
        special?: boolean;
    };

    const navLinks: NavLink[] = [
        { to: '/about', label: 'About' },
        { to: '/research', label: 'Research' },
        { to: '/works', label: 'Works' },
        { to: '/achievements', label: 'Achievements' },
        { to: '/blog', label: 'Blog' },
        { to: '/contact', label: 'Contact' },
        { to: '/donate', label: 'おやつ代と質問ボックス', special: true },
    ];

    return (
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
            <Router>
                <TranslateExecutor />
                <div className="min-h-screen bg-[#fafaf9] dark:bg-[#0c0c0d] text-neutral-900 dark:text-neutral-100 font-sans selection:bg-neutral-900 selection:text-white dark:selection:bg-neutral-100 dark:selection:text-neutral-950 transition-colors duration-200">
                    <SpotlightOverlay />
                    <UniversalAccess />
                    <header className="fixed top-0 left-0 right-0 z-40 bg-[#fafaf9]/90 dark:bg-[#0c0c0d]/90 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800/80 transition-colors duration-200">
                        <div className="container mx-auto px-6 h-14 flex items-center justify-between max-w-6xl">
                            <Link to="/" className="font-medium text-sm tracking-[0.12em] font-mono text-neutral-900 dark:text-neutral-100 hover:opacity-60 transition-opacity" onClick={() => setMobileMenuOpen(false)}>FURUKAWALAB</Link>

                            <div className="flex items-center gap-5">
                                {/* Desktop Navigation */}
                                <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-neutral-600 dark:text-neutral-400">
                                    {navLinks.map(link => (
                                        <Link
                                            key={link.to}
                                            to={link.to}
                                            className={link.special
                                                ? "px-3 py-1 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-sm hover:border-neutral-900 dark:hover:border-neutral-300 transition-colors text-xs"
                                                : "hover:text-neutral-950 dark:hover:text-white transition-colors"
                                            }
                                        >
                                            <span>{link.label}</span>
                                        </Link>
                                    ))}
                                </nav>

                                <ThemeToggle />
                                <LanguageSwitcher />

                                {/* Mobile Menu Button */}
                                <button
                                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                    className="md:hidden p-2 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
                                    aria-label="Toggle menu"
                                >
                                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                                </button>
                            </div>
                        </div>

                        {/* Mobile Navigation Drawer */}
                        <div className={`md:hidden absolute top-14 left-0 right-0 bg-[#fafaf9] dark:bg-[#0c0c0d] border-b border-neutral-200 dark:border-neutral-800 transition-all duration-200 ${mobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
                            }`}>
                            <nav className="flex flex-col px-6 py-4 divide-y divide-neutral-200 dark:divide-neutral-800">
                                {navLinks.map(link => (
                                    <Link
                                        key={link.to}
                                        to={link.to}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="py-3 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                    </header>

                    <main>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/admin" element={<Admin />} />
                            <Route path="/research" element={<Research />} />
                            <Route path="/works" element={<Works />} />
                            <Route path="/achievements" element={<Achievements />} />
                            <Route path="/resume" element={<Resume />} />
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:slug" element={<Blog />} />
                            <Route path="/donate" element={<Donate />} />
                            <Route path="/legal" element={<Legal />} />
                            <Route path="/contact" element={<Contact />} />
                        </Routes>
                    </main>

                    <footer className="py-12 border-t border-neutral-200 dark:border-neutral-800 mt-24 text-center text-neutral-500 dark:text-neutral-600 text-sm transition-colors duration-300">
                        <p>&copy; 2026 Furukawa Archive OS. All rights reserved.</p>
                        <div className="mt-4 flex justify-center gap-6">
                            <Link to="/contact" className="hover:text-cyan-500 transition-colors">Contact</Link>
                            <Link to="/legal" className="hover:text-cyan-500 transition-colors">特定商取引法に基づく表記</Link>
                        </div>
                    </footer>

                    <CookieConsent />
                    <DonationNotification />
                    <SiteAgent />
                    <SiteAvatar />
                </div>
            </Router>
        </ThemeProvider>
    );
}

export default App;
