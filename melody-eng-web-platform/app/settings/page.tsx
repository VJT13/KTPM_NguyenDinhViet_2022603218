"use client";

import React, { useState, useEffect, useRef } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Bell,
  Volume2,
  Globe,
  Shield,
  Palette,
  HelpCircle,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Smartphone,
  Mail,
  Trophy,
  Users,
  Music,
  Mic,
  Save,
  Check,
  Camera,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

const themes = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Smartphone },
];

const appLanguages = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const [activeSection, setActiveSection] = useState("account");
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real settings state loaded from localStorage
  const [displayName, setDisplayName] = useState("User");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [bio, setBio] = useState("");

  const [settings, setSettings] = useState({
    pushEnabled: true,
    emailEnabled: true,
    questReminders: true,
    leaderboardUpdates: true,
    friendActivity: true,
    newSongs: false,
    soundEffects: true,
    backgroundMusic: false,
    microphoneEnabled: true,
    volume: 80,
    theme: "dark",
    profilePublic: true,
    showOnLeaderboard: true,
    allowFriendRequests: true,
  });

  // Load real user data on mount
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setDisplayName(user.username || "User");
        setEmail(user.email || "");
      } catch (e) { /* ignore */ }
    }
    const savedAvatar = localStorage.getItem("userAvatar");
    if (savedAvatar) setAvatar(savedAvatar);
    const savedBio = localStorage.getItem("userBio");
    if (savedBio) setBio(savedBio);
    const savedSettings = localStorage.getItem("appSettings");
    if (savedSettings) {
      try { setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) })); } catch (e) { /* ignore */ }
    }
  }, []);

  const updateSetting = (key: string, value: boolean | string | number) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem("appSettings", JSON.stringify(next));
      return next;
    });
  };

  const handleSave = () => {
    // Save display name
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        user.username = displayName;
        localStorage.setItem("user", JSON.stringify(user));
      } catch (e) { /* ignore */ }
    }
    localStorage.setItem("userBio", bio);
    localStorage.setItem("appSettings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Image must be less than 2MB"); return; }
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatar(base64);
      localStorage.setItem("userAvatar", base64);
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('userAvatar');
    localStorage.removeItem('userBio');
    router.push('/login');
  };

  const handleLanguageChange = (code: string) => {
    setLanguage(code as "vi" | "en");
  };

  const sections = [
    { id: "account", label: "Account", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "audio", label: "Audio & Learning", icon: Volume2 },
    { id: "privacy", label: "Privacy", icon: Shield },
    { id: "help", label: "Help & Support", icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      <Header />
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />

      <main className="pt-28 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-black text-white mb-1">Settings</h1>
              <p className="text-white/40">Manage your account and preferences</p>
            </div>
            <Button
              onClick={handleSave}
              className={`gap-2 font-bold rounded-xl ${saved ? "bg-emerald-500" : "bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500"}`}
            >
              {saved ? <><Check className="w-4 h-4" /> Saved!</> : <><Save className="w-4 h-4" /> Save Changes</>}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="glass-dark rounded-2xl p-4 sticky top-28 border-white/5">
                <nav className="flex flex-col gap-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                        activeSection === section.id
                          ? "bg-emerald-500/20 text-emerald-400 font-bold"
                          : "text-white/40 hover:text-white/60 hover:bg-white/5"
                      }`}
                    >
                      <section.icon className="w-5 h-5" />
                      {section.label}
                    </button>
                  ))}
                  <div className="border-t border-white/5 mt-4 pt-4">
                    <button
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-left w-full text-red-400 hover:bg-red-500/10 transition-colors"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-5 h-5" />
                      Log Out
                    </button>
                  </div>
                </nav>
              </div>
            </div>

            {/* Content */}
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-dark rounded-2xl p-6 border-white/5"
                >
                  {/* ═══ ACCOUNT ═══ */}
                  {activeSection === "account" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Account Settings</h2>

                      {/* Avatar */}
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <div
                            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center overflow-hidden cursor-pointer border-2 border-white/10 hover:border-emerald-500/50 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            {avatar ? (
                              <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-white text-2xl font-black">{displayName.charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <button
                            className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                        </div>
                        <div>
                          <p className="font-bold text-white">Profile Picture</p>
                          <p className="text-sm text-white/30">JPG, PNG or GIF. Max 2MB</p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 bg-transparent border-white/10 text-white/60 hover:text-white hover:bg-white/5 rounded-lg"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Change Photo
                          </Button>
                        </div>
                      </div>

                      {/* Display Name */}
                      <div>
                        <label className="block text-sm font-bold text-white/60 mb-2 uppercase tracking-wider">Display Name</label>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all placeholder:text-white/20"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-bold text-white/60 mb-2 uppercase tracking-wider">Email Address</label>
                        <input
                          type="email"
                          value={email}
                          disabled
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
                        />
                        <p className="text-[10px] text-white/20 mt-1">Email cannot be changed</p>
                      </div>

                      {/* Bio */}
                      <div>
                        <label className="block text-sm font-bold text-white/60 mb-2 uppercase tracking-wider">About Me</label>
                        <textarea
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Tell us about yourself..."
                          maxLength={190}
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none transition-all placeholder:text-white/20"
                        />
                        <p className="text-[10px] text-white/20 mt-1 text-right">{bio.length}/190</p>
                      </div>

                      {/* Danger Zone */}
                      <div className="pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                          <h3 className="font-bold text-red-400 text-sm uppercase tracking-wider">Danger Zone</h3>
                        </div>
                        <p className="text-sm text-white/30 mb-4">Once you delete your account, there is no going back.</p>
                        <Button variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent rounded-xl">
                          Delete Account
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* ═══ APPEARANCE ═══ */}
                  {activeSection === "appearance" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Appearance</h2>

                      {/* Theme */}
                      <div>
                        <label className="block text-sm font-bold text-white/60 mb-3 uppercase tracking-wider">Theme</label>
                        <div className="grid grid-cols-3 gap-3">
                          {themes.map((theme) => (
                            <button
                              key={theme.id}
                              onClick={() => updateSetting("theme", theme.id)}
                              className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                                settings.theme === theme.id
                                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                                  : "border-white/10 hover:border-white/20 text-white/40"
                              }`}
                            >
                              <theme.icon className="w-6 h-6" />
                              <span className="text-sm font-bold">{theme.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Language */}
                      <div>
                        <label className="block text-sm font-bold text-white/60 mb-3 uppercase tracking-wider">Language</label>
                        <div className="grid grid-cols-2 gap-3">
                          {appLanguages.map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => handleLanguageChange(lang.code)}
                              className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                                language === lang.code
                                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                                  : "border-white/10 hover:border-white/20 text-white/40"
                              }`}
                            >
                              <span className="text-2xl">{lang.flag}</span>
                              <span className="font-bold">{lang.label}</span>
                              {language === lang.code && <Check className="w-4 h-4 ml-auto" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ═══ NOTIFICATIONS ═══ */}
                  {activeSection === "notifications" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Notifications</h2>
                      <div className="space-y-3">
                        <SettingToggle icon={Bell} title="Push Notifications" description="Receive push notifications on your device" checked={settings.pushEnabled} onChange={(v) => updateSetting("pushEnabled", v)} />
                        <SettingToggle icon={Mail} title="Email Notifications" description="Receive updates via email" checked={settings.emailEnabled} onChange={(v) => updateSetting("emailEnabled", v)} />
                        <SettingToggle icon={Trophy} title="Quest Reminders" description="Get notified about daily quests" checked={settings.questReminders} onChange={(v) => updateSetting("questReminders", v)} />
                        <SettingToggle icon={Trophy} title="Leaderboard Updates" description="Know when your rank changes" checked={settings.leaderboardUpdates} onChange={(v) => updateSetting("leaderboardUpdates", v)} />
                        <SettingToggle icon={Users} title="Friend Activity" description="See when friends complete songs" checked={settings.friendActivity} onChange={(v) => updateSetting("friendActivity", v)} />
                        <SettingToggle icon={Music} title="New Songs" description="Get notified about new song releases" checked={settings.newSongs} onChange={(v) => updateSetting("newSongs", v)} />
                      </div>
                    </div>
                  )}

                  {/* ═══ AUDIO & LEARNING ═══ */}
                  {activeSection === "audio" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Audio & Learning</h2>
                      <div className="space-y-3">
                        <SettingToggle icon={Volume2} title="Sound Effects" description="Play sounds for correct/wrong answers" checked={settings.soundEffects} onChange={(v) => updateSetting("soundEffects", v)} />
                        <SettingToggle icon={Music} title="Background Music" description="Play ambient music in menus" checked={settings.backgroundMusic} onChange={(v) => updateSetting("backgroundMusic", v)} />
                        <SettingToggle icon={Mic} title="Microphone Access" description="Required for Shadow Singing mode" checked={settings.microphoneEnabled} onChange={(v) => updateSetting("microphoneEnabled", v)} />

                        {/* Volume Slider */}
                        <div className="p-4 rounded-xl border border-white/10">
                          <label className="block text-sm font-bold text-white mb-3">
                            Master Volume: <span className="text-emerald-400">{settings.volume}%</span>
                          </label>
                          <input
                            type="range" min="0" max="100" value={settings.volume}
                            onChange={(e) => updateSetting("volume", parseInt(e.target.value))}
                            className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ═══ PRIVACY ═══ */}
                  {activeSection === "privacy" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Privacy</h2>
                      <div className="space-y-3">
                        <SettingToggle icon={User} title="Public Profile" description="Allow others to view your profile" checked={settings.profilePublic} onChange={(v) => updateSetting("profilePublic", v)} />
                        <SettingToggle icon={Trophy} title="Show on Leaderboard" description="Appear in public rankings" checked={settings.showOnLeaderboard} onChange={(v) => updateSetting("showOnLeaderboard", v)} />
                        <SettingToggle icon={Users} title="Allow Friend Requests" description="Let others send you friend requests" checked={settings.allowFriendRequests} onChange={(v) => updateSetting("allowFriendRequests", v)} />
                      </div>
                      <div className="pt-4 border-t border-white/5">
                        <Button variant="outline" className="bg-transparent border-white/10 text-white/50 hover:text-white hover:bg-white/5 rounded-xl">
                          Download My Data
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* ═══ HELP ═══ */}
                  {activeSection === "help" && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-bold text-white">Help & Support</h2>
                      <div className="space-y-3">
                        {[
                          { title: "FAQ", description: "Find answers to common questions" },
                          { title: "Contact Support", description: "Get help from our team" },
                          { title: "Report a Bug", description: "Help us improve TuneTrek" },
                          { title: "Feature Request", description: "Suggest new features" },
                          { title: "Terms of Service", description: "Read our terms" },
                          { title: "Privacy Policy", description: "How we handle your data" },
                        ].map((item) => (
                          <button
                            key={item.title}
                            className="w-full flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-emerald-500/30 hover:bg-white/[0.02] transition-all"
                          >
                            <div className="text-left">
                              <p className="font-bold text-white text-sm">{item.title}</p>
                              <p className="text-xs text-white/30">{item.description}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-white/20" />
                          </button>
                        ))}
                      </div>
                      <div className="pt-4 border-t border-white/5 text-center">
                        <p className="text-xs text-white/20">TuneTrek v1.0.0 • Made with 🎵</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SettingToggle({ icon: Icon, title, description, checked, onChange }: {
  icon: React.ElementType; title: string; description: string; checked: boolean; onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-white/20 transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          <Icon className="w-5 h-5 text-white/30" />
        </div>
        <div>
          <p className="font-bold text-white text-sm">{title}</p>
          <p className="text-xs text-white/30">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
