import React, { useState } from 'react';
import { EventLoopSimulator } from './components/EventLoopSimulator';
import { LEVELS } from './constants/levels';
import { GithubIcon } from './components/icons';
import { I18nProvider, useI18n } from './i18n';
import type { I18nString } from './types';

const AppContent: React.FC = () => {
    const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
    const { language, toggleLanguage, t } = useI18n();
    
    console.log('AppContent: Rendering with level index', currentLevelIndex);

    const currentLevel = LEVELS[currentLevelIndex];

    const goToNextLevel = () => {
        setCurrentLevelIndex(prev => (prev + 1) % LEVELS.length);
    };

    const goToPrevLevel = () => {
        setCurrentLevelIndex(prev => (prev - 1 + LEVELS.length) % LEVELS.length);
    };

    // Static text definitions
    const T_VISUALIZER: I18nString = { en: 'Event Loop Visualizer', zh: '事件循环可视化工具' };
    const T_GITHUB: I18nString = { en: 'View on GitHub', zh: '在 GitHub 上查看' };
    const T_LEVEL: I18nString = { en: 'Level', zh: '关卡' };
    const T_PREV: I18nString = { en: 'Prev', zh: '上一关' };
    const T_NEXT_LEVEL: I18nString = { en: 'Next Level', zh: '下一关' };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col p-4 md:p-6 lg:p-8">
            <header className="flex justify-between items-center pb-4 border-b border-gray-700">
                <h1 className="text-2xl font-bold text-cyan-400">{t(T_VISUALIZER)}</h1>
                <div className="flex items-center gap-4">
                    <button onClick={toggleLanguage} className="font-semibold hover:text-cyan-300 transition-colors">
                        {language === 'en' ? '中文' : 'English'}
                    </button>
                    <a href="https://github.com/Y-g-o/Event-Loop-Visualizer" target="_blank" rel="noopener noreferrer" title={t(T_GITHUB)} className="text-gray-400 hover:text-white transition-colors">
                        <GithubIcon className="h-6 w-6" />
                    </a>
                </div>
            </header>

            <main className="flex-grow pt-6">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={goToPrevLevel} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        {t(T_PREV)}
                    </button>
                    <div className="text-center">
                        <h2 className="text-xl font-semibold">{`${t(T_LEVEL)} ${currentLevel.id}: ${t(currentLevel.title)}`}</h2>
                        <p className="text-gray-400 mt-1">{t(currentLevel.description)}</p>
                    </div>
                    <button onClick={goToNextLevel} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        {t(T_NEXT_LEVEL)}
                    </button>
                </div>
                
                <EventLoopSimulator level={currentLevel} key={currentLevel.id} />
            </main>
        </div>
    );
};

const App: React.FC = () => {
    return (
        <I18nProvider>
            <AppContent />
        </I18nProvider>
    );
};

// Fix: Add default export for App component to be used in index.tsx
export default App;
