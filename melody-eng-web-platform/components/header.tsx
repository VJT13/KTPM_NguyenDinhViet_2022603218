"use client";

import { Button } from "@/components/ui/button";
import {
  Music2,
  Menu,
  X,
  Star,
  ChevronDown,
  Library,
  Map,
  Target,
  Users,
  Trophy,
  Bot,
  Swords,
  ShoppingBag,
  Award,
  MessageSquarePlus,
  Settings,
  LogOut,
  UserPlus,
  User,
  Sun,
  Moon,
  Globe,
  Check,
  LayoutDashboard,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTargetLanguage, targetLanguages } from "@/contexts/TargetLanguageContext";
import { useUser } from "@/contexts/UserContext";
import { allMilestones } from "@/lib/roadmap-data";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // Removed unused collapse/hover state
  const [isDarkMode, setIsDarkMode] = useState(true);
  const moreRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";
  const { language, setLanguage, t } = useLanguage();
  const { targetLang, setTargetLang, targetLangInfo } = useTargetLanguage();
  const { stats } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ username: string; email: string; avatar?: string } | null>(null);
  const [isLangSelectorOpen, setIsLangSelectorOpen] = useState(false);
  const hasClaimableQuests = stats.quests?.some(q => q.status !== "claimed" && q.progress >= q.target);
  const hasClaimableMilestones = allMilestones.some(m => stats.level >= m.minLevel && !stats.completedMilestones.includes(m.id));

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUser({
          username: user.username || 'User',
          email: user.email || '',
          avatar: localStorage.getItem('userAvatar') || undefined,
        });
        if (user.roles?.includes('admin')) {
          setIsAdmin(true);
        }
      } catch (e) {
        console.error("Error parsing user for admin check:", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('userAvatar');
    localStorage.removeItem('userBio');
    setIsProfileOpen(false);
    router.push('/login');
  };

  const navLinks = [
    { labelKey: "nav.browse", href: "/browse", icon: Library },
    { labelKey: "nav.roadmap", href: "/roadmap", icon: Map, hasNotification: hasClaimableMilestones },
    { labelKey: "nav.quests", href: "/quests", icon: Target, hasNotification: hasClaimableQuests },
    { labelKey: "nav.leaderboard", href: "/leaderboard", icon: Trophy },
    { labelKey: "nav.shop", href: "/shop", icon: ShoppingBag },
  ];

  const moreLinks = [
    { labelKey: "nav.community", href: "/community", icon: Users },
    // { labelKey: "nav.aiMentor", href: "/ai-mentor", icon: Bot },
    // { labelKey: "nav.duoMode", href: "/duo", icon: Swords },
    { labelKey: "nav.achievements", href: "/achievements", icon: Award },
  ];

  // Dark Mode Toggle Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);


  // Collapse on scroll logic removed for stability
  // The header will now remain compact

  return (
    <>
      <header
        suppressHydrationWarning
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-slate-950/50 backdrop-blur-xl border-b border-white/5"
      >
        <div suppressHydrationWarning className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div suppressHydrationWarning className="flex items-center justify-between h-20">
            <div suppressHydrationWarning className="flex items-center gap-8 flex-1">
              {/* Logo */}
              <Link suppressHydrationWarning href="/" className="flex items-center shrink-0">
                <img
                  suppressHydrationWarning
                  src="/logo.png"
                  alt="TuneTrek"
                  className="h-16 w-auto object-contain scale-[2.5] origin-left transition-transform hover:scale-[2.6]"
                />
              </Link>
              {/* Desktop Nav - Centered */}
              <div suppressHydrationWarning className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                {currentUser && (
                  <nav className="flex items-center gap-1">
                    {navLinks.map((link) => (
                      <Link
                        key={link.labelKey}
                        href={link.href}
                        className={`text-sm font-medium transition-all px-3 py-2 rounded-md flex items-center gap-2 ${pathname === link.href
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                          } relative`}
                      >
                        <link.icon className="w-4 h-4" />
                        {t(link.labelKey)}
                        {link.hasNotification && (
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        )}
                      </Link>
                    ))}

                    {/* More Dropdown */}
                    <div suppressHydrationWarning className="relative" ref={moreRef}>
                      <button
                        onClick={() => setIsMoreOpen(!isMoreOpen)}
                        className={`text-sm font-medium transition-all px-3 py-2 rounded-md flex items-center gap-1 ${moreLinks.some((l) => l.href === pathname)
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                          }`}
                      >
                        {t('nav.more')}
                        <ChevronDown
                          className={`w-3 h-3 transition-transform ${isMoreOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      <AnimatePresence>
                        {isMoreOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            className="absolute top-full left-0 mt-2 w-48 py-2 rounded-xl border border-border bg-card shadow-lg"
                          >
                            {moreLinks.map((link) => (
                              <Link
                                key={link.labelKey}
                                href={link.href}
                                onClick={() => setIsMoreOpen(false)}
                                className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${pathname === link.href
                                  ? "text-primary bg-primary/10"
                                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                  }`}
                              >
                                <link.icon className="w-4 h-4" />
                                {t(link.labelKey)}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </nav>
                )}
              </div>

              {/* Desktop CTA */}
              <div suppressHydrationWarning className="hidden md:flex items-center gap-3 ml-auto">
                {!isHomePage && (
                  <div suppressHydrationWarning className="flex items-center gap-2 bg-secondary px-3 py-1.5 rounded-full mr-2">
                    <Star className="h-4 w-4 text-amber-400 fill-amber-400/20" />
                    <span suppressHydrationWarning className="font-semibold text-sm text-foreground">
                      {stats.totalStars.toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Target Language Flag Button */}
                {!isHomePage && (
                  <button
                    onClick={() => setIsLangSelectorOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 transition-colors border border-border/50"
                    title={`Đang học: ${targetLangInfo.label}`}
                  >
                    <span className="text-lg leading-none">{targetLangInfo.flag}</span>
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}

                {/* Settings Dropdown */}
                <div suppressHydrationWarning className="relative" ref={settingsRef}>
                  <Button
                    suppressHydrationWarning
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  >
                    <Settings className="w-5 h-5" />
                  </Button>

                  <AnimatePresence>
                    {isSettingsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-background/95 backdrop-blur-md shadow-xl overflow-hidden"
                      >
                        {/* Theme Section */}
                        <div className="p-3 border-b border-border">
                          <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">{t('settings.theme')}</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setIsDarkMode(false)}
                              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${!isDarkMode ? 'bg-primary text-primary-foreground' : 'bg-muted/50 hover:bg-muted'
                                }`}
                            >
                              <Sun className="w-4 h-4" />
                              <span className="text-sm">Light</span>
                            </button>
                            <button
                              onClick={() => setIsDarkMode(true)}
                              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${isDarkMode ? 'bg-primary text-primary-foreground' : 'bg-muted/50 hover:bg-muted'
                                }`}
                            >
                              <Moon className="w-4 h-4" />
                              <span className="text-sm">Dark</span>
                            </button>
                          </div>
                        </div>

                        {/* Language Section */}
                        <div className="p-3">
                          <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">{t('settings.language')}</p>
                          <div className="space-y-1">
                            <button
                              onClick={() => setLanguage('vi')}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${language === 'vi' ? 'bg-primary/10 text-primary' : 'hover:bg-muted/50'
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-lg">🇻🇳</span>
                                <span className="text-sm">Tiếng Việt</span>
                              </div>
                              {language === 'vi' && <Check className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => setLanguage('en')}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${language === 'en' ? 'bg-primary/10 text-primary' : 'hover:bg-muted/50'
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-lg">🇺🇸</span>
                                <span className="text-sm">English</span>
                              </div>
                              {language === 'en' && <Check className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile Dropdown or Login Button */}
                {!currentUser ? (
                  <Link href="/login">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-full px-6">
                      {t('Đăng nhập') || 'Đăng nhập'}
                    </Button>
                  </Link>
                ) : (
                  <div suppressHydrationWarning className="relative" ref={profileRef}>
                    <div
                      suppressHydrationWarning
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center overflow-hidden border-2 border-primary/30 hover:border-primary transition-colors cursor-pointer"
                    >
                      {currentUser.avatar ? (
                        <img suppressHydrationWarning src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-bold text-sm">{currentUser.username.charAt(0).toUpperCase()}</span>
                      )}
                    </div>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-64 rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-md shadow-xl overflow-hidden"
                        >
                          {/* User Info */}
                          <div className="p-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center">
                                {currentUser.avatar ? (
                                  <img src={currentUser.avatar} alt="User" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-white font-bold">{currentUser.username.charAt(0).toUpperCase()}</span>
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-white">{currentUser.username}</p>
                                <p className="text-sm text-white/40">{currentUser.email}</p>
                              </div>
                            </div>
                          </div>

                          {/* Menu Items */}
                          <div className="py-2">
                            {isAdmin && (
                              <Link
                                href="/admin"
                                className="flex items-center gap-3 px-4 py-3 hover:bg-primary/10 transition-colors text-primary font-medium border-b border-border/50"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <LayoutDashboard className="w-5 h-5" />
                                <span>Admin Dashboard</span>
                              </Link>
                            )}
                            <Link
                              href="/profile"
                              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
                              onClick={() => setIsProfileOpen(false)}
                            >
                              <User className="w-5 h-5 text-muted-foreground" />
                              <span className="text-foreground">{t('profile.myProfile')}</span>
                            </Link>
                            <Link
                              href="/settings"
                              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
                              onClick={() => setIsProfileOpen(false)}
                            >
                              <Settings className="w-5 h-5 text-muted-foreground" />
                              <span className="text-foreground">{t('profile.settings')}</span>
                            </Link>
                          </div>

                          {/* Logout */}
                          <div className="border-t border-border py-2">
                            <button
                              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors text-red-400"
                              onClick={handleLogout}
                            >
                              <LogOut className="w-5 h-5" />
                              <span>{t('profile.logout')}</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden mx-4 mt-2"
            >
              <div className="px-6 py-4 rounded-2xl border border-border bg-background/95 backdrop-blur-md">
                <nav className="flex flex-col gap-1">
                  {currentUser ? (
                    <>
                      {(navLinks as any[]).concat(moreLinks as any[]).map((link) => (
                        <Link
                          key={link.labelKey}
                          href={link.href}
                          className={`flex items-center gap-3 text-sm transition-colors py-2.5 px-3 rounded-lg ${pathname === link.href
                            ? "text-primary bg-primary/10 font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                            }`}
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <link.icon className="w-4 h-4" />
                          <span className="flex-1">{t(link.labelKey) as string}</span>
                          {('hasNotification' in link) && link.hasNotification && (
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          )}
                        </Link>
                      ))}
                      <div className="pt-4 mt-2 border-t border-border flex flex-col gap-2">
                        <Link href="/settings" onClick={() => setIsMenuOpen(false)}>
                          <Button variant="ghost" className="w-full justify-start gap-2">
                            <Settings className="w-4 h-4" />
                            {t('profile.settings')}
                          </Button>
                        </Link>
                        <Link href="/profile" onClick={() => setIsMenuOpen(false)}>
                          <Button variant="ghost" className="w-full justify-start">
                            {t('profile.myProfile')}
                          </Button>
                        </Link>
                      </div>
                    </>
                  ) : (
                    <div className="pt-4 border-t border-border flex flex-col gap-2">
                      <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                        <Button className="w-full font-bold">{t('profile.login') || 'Đăng nhập'}</Button>
                      </Link>
                    </div>
                  )}
                </nav>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Duolingo-style Language Selection Modal */}
      <AnimatePresence>
        {isLangSelectorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
            onClick={() => setIsLangSelectorOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4">
                <h2 className="text-lg font-bold text-primary">
                  Bạn muốn học ngôn ngữ nào?
                </h2>
                <button
                  onClick={() => setIsLangSelectorOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-secondary transition-colors text-muted-foreground"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language List */}
              <div className="px-4 pb-4 max-h-[60vh] overflow-y-auto">
                {targetLanguages.map((lang, index) => (
                  <motion.button
                    key={lang.code}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      setTargetLang(lang.code);
                      setIsLangSelectorOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all mb-1 ${targetLang === lang.code
                        ? "bg-primary/10 border-2 border-primary"
                        : "hover:bg-secondary border-2 border-transparent"
                      }`}
                  >
                    {/* Flag Circle */}
                    <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                      {lang.flag}
                    </div>

                    {/* Language Info */}
                    <div className="flex-1 text-left">
                      <p className={`font-bold text-sm ${targetLang === lang.code ? "text-primary" : "text-foreground"}`}>
                        {lang.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{lang.nativeName}</p>
                    </div>

                    {/* Checkmark */}
                    {targetLang === lang.code && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0"
                      >
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
