'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import ptBRTranslations from '@/locales/pt-BR.json';
import enTranslations from '@/locales/en.json';

type Translations = typeof ptBRTranslations;
type Locale = 'pt-BR' | 'en';

interface LanguageContextType {
  language: Locale;
  setLanguage: (language: Locale) => void;
  translations: Translations;
  t: (key: keyof Translations) => string;
}

const translationsMap = {
  'pt-BR': ptBRTranslations,
  'en': enTranslations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Locale>('pt-BR');

  useEffect(() => {
    const storedLanguage = localStorage.getItem('language') as Locale | null;
    if (storedLanguage && (storedLanguage === 'pt-BR' || storedLanguage === 'en')) {
      setLanguageState(storedLanguage);
    }
  }, []);

  const setLanguage = (lang: Locale) => {
    localStorage.setItem('language', lang);
    setLanguageState(lang);
  };

  const t = useCallback((key: keyof Translations): string => {
    return translationsMap[language][key] || key;
  }, [language]);


  return (
    <LanguageContext.Provider value={{ language, setLanguage, translations: translationsMap[language], t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
