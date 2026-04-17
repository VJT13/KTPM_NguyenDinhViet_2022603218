"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type TargetLanguage = "en" | "ko" | "ja" | "zh";

export interface TargetLangInfo {
  code: TargetLanguage;
  label: string;
  flag: string;
  nativeName: string;
}

export const targetLanguages: TargetLangInfo[] = [
  { code: "en", label: "Tiếng Anh", flag: "🇬🇧", nativeName: "English" },
  { code: "ko", label: "Tiếng Hàn", flag: "🇰🇷", nativeName: "한국어" },
  { code: "ja", label: "Tiếng Nhật", flag: "🇯🇵", nativeName: "日本語" },
  { code: "zh", label: "Tiếng Trung", flag: "🇨🇳", nativeName: "中文" },
];

interface TargetLanguageContextType {
  targetLang: TargetLanguage;
  setTargetLang: (lang: TargetLanguage) => void;
  targetLangInfo: TargetLangInfo;
}

const TargetLanguageContext = createContext<TargetLanguageContextType | undefined>(undefined);

export function TargetLanguageProvider({ children }: { children: ReactNode }) {
  const [targetLang, setTargetLangState] = useState<TargetLanguage>("en");

  useEffect(() => {
    const saved = localStorage.getItem("targetLanguage") as TargetLanguage | null;
    if (saved && ["en", "ko", "ja", "zh"].includes(saved)) {
      setTargetLangState(saved);
    }
  }, []);

  const setTargetLang = (lang: TargetLanguage) => {
    setTargetLangState(lang);
    localStorage.setItem("targetLanguage", lang);
  };

  const targetLangInfo = targetLanguages.find((l) => l.code === targetLang) || targetLanguages[0];

  return (
    <TargetLanguageContext.Provider value={{ targetLang, setTargetLang, targetLangInfo }}>
      {children}
    </TargetLanguageContext.Provider>
  );
}

export function useTargetLanguage() {
  const context = useContext(TargetLanguageContext);
  if (!context) {
    throw new Error("useTargetLanguage must be used within a TargetLanguageProvider");
  }
  return context;
}
