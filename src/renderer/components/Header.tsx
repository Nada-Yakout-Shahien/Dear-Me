import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeContext } from '../contexts/ThemeContext';
import { t } from '../locales/translations';
import { MoonIcon, SunIcon, LanguageIcon, HeartIcon } from './Icons';

export function Header() {
  const { colorScheme, language, toggleColorScheme, setLanguage, isRTL } = useThemeContext();
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div 
            className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}
            whileHover={{ scale: 1.05 }}
          >
            <HeartIcon size={32} color="var(--color-primary)" animate />
            <h1 className="text-2xl font-serif font-bold gradient-text">
              {t('common.appName', language)}
            </h1>
          </motion.div>

          {/* Controls */}
          <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {/* Theme Toggle */}
            <motion.button
              onClick={toggleColorScheme}
              className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait">
                {colorScheme === 'light' ? (
                  <motion.div
                    key="moon"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <MoonIcon size={20} color="var(--color-primary)" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="sun"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <SunIcon size={20} color="var(--color-primary)" animate />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Language Toggle */}
            <div className="relative">
              <motion.button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <LanguageIcon size={20} color="var(--color-primary)" />
                <span className="text-sm font-medium text-primary">
                  {language === 'en' ? 'EN' : 'عربي'}
                </span>
              </motion.button>

              <AnimatePresence>
                {showLangMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 bg-surface rounded-xl shadow-xl border border-border overflow-hidden`}
                  >
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setShowLangMenu(false);
                      }}
                      className={`block w-full px-4 py-3 text-left hover:bg-primary/10 transition-colors ${
                        language === 'en' ? 'bg-primary/20' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🇬🇧</span>
                        <div>
                          <p className="font-medium">English</p>
                          <p className="text-xs text-text-secondary">Interface in English</p>
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('ar');
                        setShowLangMenu(false);
                      }}
                      className={`block w-full px-4 py-3 text-right hover:bg-primary/10 transition-colors ${
                        language === 'ar' ? 'bg-primary/20' : ''
                      }`}
                      dir="rtl"
                    >
                      <div className="flex items-center gap-3 flex-row-reverse">
                        <span className="text-2xl">🇸🇦</span>
                        <div>
                          <p className="font-medium">العربية</p>
                          <p className="text-xs text-text-secondary">واجهة باللغة العربية</p>
                        </div>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
