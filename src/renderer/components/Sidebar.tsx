import React from 'react';
import { motion } from 'framer-motion';
import { InboxIcon, PenIcon, SettingsIcon, HeartIcon } from './Icons';
import { useThemeContext } from '../contexts/ThemeContext';
import { t } from '../locales/translations';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
  letterCount: number;
}

export function Sidebar({ currentPage, onNavigate, letterCount }: SidebarProps) {
  const { language, isRTL } = useThemeContext();
  
  const menuItems = [
    { id: 'inbox', label: t('inbox.title', language), icon: InboxIcon, badge: letterCount },
    { id: 'new', label: t('newLetter.title', language), icon: PenIcon },
    { id: 'settings', label: t('settings.title', language), icon: SettingsIcon }
  ];

  return (
    <aside className="w-64 bg-surface shadow-xl flex flex-col border-r border-border">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-full">
            <HeartIcon size={24} color="white" animate />
          </div>
          <h1 className="text-2xl font-bold animated-gradient-text serif">
            {t('common.appName', language)}
          </h1>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                    currentPage === item.id
                      ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                      : 'hover:bg-primary hover:bg-opacity-10'
                  } ${isRTL ? 'flex-row-reverse text-right' : ''}`}
                >
                  <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <Icon size={20} color={currentPage === item.id ? 'white' : 'var(--color-primary)'} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && item.badge > 0 && (
                    <motion.span 
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={`px-2 py-1 text-xs rounded-full ${
                      currentPage === item.id
                        ? 'bg-white text-primary'
                        : 'bg-primary text-white'
                    }`}>
                      {item.badge}
                    </motion.span>
                  )}
                </button>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Stats */}
      <div className="p-4 border-t border-border">
        <motion.div 
          className="bg-gradient-to-r from-accent to-secondary p-4 rounded-xl"
          whileHover={{ scale: 1.02 }}
        >
          <div className={`flex items-center justify-between mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <HeartIcon size={20} color="white" />
            <span className="text-2xl font-bold text-white">{letterCount}</span>
          </div>
          <p className="text-sm text-white opacity-90">
            {t('landing.letterCount', language, { count: letterCount })}
          </p>
        </motion.div>
      </div>
    </aside>
  );
}
