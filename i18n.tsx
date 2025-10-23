
import React, { createContext, useState, useContext, ReactNode } from 'react';
import type { I18nString } from './types';

export type Language = 'en' | 'zh';

interface I18nContextType {
    language: Language;
    toggleLanguage: () => void;
    t: (text: I18nString) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>('en');

    const toggleLanguage = () => {
        setLanguage(prev => (prev === 'en' ? 'zh' : 'en'));
    };

    const t = (text: I18nString): string => {
        return text[language] || text.en;
    };

    return (
        <I18nContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </I18nContext.Provider>
    );
};

export const useI18n = () => {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
};
