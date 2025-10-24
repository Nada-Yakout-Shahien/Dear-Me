import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu, X, Mail, PenSquare, Settings, Home, Bell, Search,
  Moon, Sun, Globe, Heart, Crown, Plus, User, LogOut,
  Calendar, Clock, Archive, Star, Send
} from 'lucide-react';
import { CuteInbox } from './pages/CuteInbox';
import { NewLetter } from './pages/NewLetter';
import { OpenLetter } from './pages/OpenLetter';
import { Settings as SettingsPage } from './pages/Settings';
import { CuteLanding } from './pages/CuteLanding';
import { NotificationContainer } from './components/Notification';
import { LoadingHearts } from './components/LoadingHearts';
import { CuteAppIcon } from './components/CuteAppIcon';
import { useThemeContext } from './contexts/ThemeContext';
import { useNotifications } from './hooks/useNotifications';
import { useTranslation } from './hooks/useTranslation';
import { Letter } from '../shared/types/letter';

type Page = 'landing' | 'inbox' | 'new' | 'open' | 'settings';

interface CuteMobileAppProps {}

export function CuteMobileApp({}: CuteMobileAppProps) {
  // State Management
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Hooks
  const { colorScheme, toggleColorScheme, setLanguage } = useThemeContext();
  const { t, language, isRTL } = useTranslation();
  const { notifications, removeNotification, success, error, info } = useNotifications();

  // Responsive Design Detection
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Initialize App Data
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await loadLetters();
        await checkDueLetters();
        setTimeout(() => setIsLoading(false), 1000);
      } catch (err) {
        console.error('Failed to initialize app:', err);
        setIsLoading(false);
      }
    };
    initializeApp();
  }, []);

  // Data Loading Functions
  const loadLetters = async () => {
    try {
      if (!window.electronAPI) return;
      const result = await window.electronAPI.letter.getAll();
      if (result.success && result.data) {
        setLetters(result.data);
      }
    } catch (err) {
      console.error('Failed to load letters:', err);
    }
  };

  const checkDueLetters = async () => {
    try {
      if (!window.electronAPI) return;
      await window.electronAPI.schedule.checkDueLetters();
    } catch (err) {
      console.error('Failed to check due letters:', err);
    }
  };

  // Letter Actions
  const handleCreateLetter = useCallback(async (letter: Omit<Letter, 'id' | 'created_at' | 'status'>) => {
    try {
      if (!window.electronAPI) return;
      const result = await window.electronAPI.letter.create(letter);
      if (result.success) {
        await loadLetters();
        setCurrentPage('inbox');
        success(t('notifications.letterCreated'));
      }
    } catch (err) {
      console.error('Failed to create letter:', err);
      error(t('errors.createFailed'));
    }
  }, [success, error, t]);

  const handleOpenLetter = useCallback((letter: Letter) => {
    setSelectedLetter(letter);
    setCurrentPage('open');
  }, []);

  const handleDeleteLetter = useCallback(async (letterId: string) => {
    try {
      if (!window.electronAPI) return;
      const result = await window.electronAPI.letter.delete(letterId);
      if (result.success) {
        await loadLetters();
        if (currentPage === 'open') {
          setCurrentPage('inbox');
        }
        info(t('notifications.letterDeleted'));
      }
    } catch (err) {
      console.error('Failed to delete letter:', err);
      error(t('errors.deleteFailed'));
    }
  }, [currentPage, info, error, t]);

  // Navigation
  const handleNavigate = useCallback((page: Page) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
  }, []);

  // Menu Items Configuration
  const menuItems = useMemo(() => [
    {
      id: 'inbox' as Page,
      label: t('inbox.title'),
      icon: Mail,
      badge: letters.filter(l => l.status === 'ready').length,
      color: 'primary'
    },
    {
      id: 'new' as Page,
      label: t('newLetter.title'),
      icon: PenSquare,
      color: 'secondary'
    },
    {
      id: 'settings' as Page,
      label: t('settings.title'),
      icon: Settings,
      color: 'default'
    }
  ], [letters, t]);

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-cute">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center animate-heart-beat">
            <Heart className="text-white" size={32} />
          </div>
          <h2 className="text-2xl font-cute text-white mb-2">{t('common.welcomeTo')}</h2>
          <p className="text-white/80">{t('common.loadingMemories')}</p>
        </motion.div>
      </div>
    );
  }

  // Mobile Frame Layout
  return (
    <div className={`mobile-frame-container ${isRTL ? 'rtl' : 'ltr'}`}>
      <div className="mobile-frame">
        {/* Mobile Notch */}
        <div className="mobile-notch" />
        
        <div className="mobile-frame-content">
      {/* Mobile Header */}
      <header className="mobile-header header-enter">
        <div className="mobile-header-content">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="header-btn menu-btn"
            aria-label="Toggle menu"
          >
            <motion.div
              animate={{ rotate: isMobileMenuOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </motion.div>
          </button>

          {/* App Logo/Brand */}
          <div className="header-logo">
            <motion.div
              className="header-logo-icon"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Heart className="text-white" size={22} />
            </motion.div>
            <h1 className="header-title">
              {t('common.appName')}
            </h1>
          </div>

          {/* Right Actions */}
          <div className="header-actions">
            {/* Search Button */}
            <button className="header-btn" title={t('common.search')}>
              <Search className="header-icon-md" size={20} />
            </button>

            {/* Notifications */}
            <button className="header-btn" title={t('common.notifications')}>
              <Bell className="header-icon-md" size={20} />
              {letters.filter(l => l.status === 'ready').length > 0 && (
                <motion.span
                  className="notification-badge"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleColorScheme}
              className="header-btn"
              aria-label="Toggle theme"
            >
              <motion.div
                animate={{ rotate: colorScheme === 'light' ? 0 : 180 }}
                transition={{ duration: 0.3 }}
              >
                {colorScheme === 'light' ? <Moon className="header-icon-md" size={20} /> : <Sun className="header-icon-md" size={20} />}
              </motion.div>
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="header-btn"
              aria-label="Change language"
            >
              <Globe className="header-icon-md" size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="sidebar-menu absolute left-0 top-0 bottom-0 w-80 max-w-[85%] z-50"
              style={{ boxShadow: '4px 0 24px rgba(0,0,0,0.2)' }}
            >
              {/* Sidebar Header */}
              <div className="sidebar-header">
                <div className="sidebar-avatar">
                  <Heart className="text-white" size={24} />
                </div>
                <div className="sidebar-user-info">
                  <h3 className="sidebar-username">{t('common.welcome')}</h3>
                  <p className="sidebar-user-subtitle">{t('common.appName')}</p>
                </div>
                <div className="sidebar-stats">
                  <Crown size={18} />
                  <span className="sidebar-stats-number">{letters.length}</span>
                  <span className="sidebar-stats-label">{t('inbox.letters')}</span>
                </div>
              </div>

              {/* Navigation */}
              <nav className="sidebar-nav">
                {menuItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;

                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleNavigate(item.id)}
                      className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                    >
                      <Icon className="sidebar-nav-icon" size={22} />
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className="sidebar-nav-badge">
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              <div className="sidebar-divider"></div>

              {/* Quick Actions */}
              <div className="px-4 pb-6">
                <motion.button
                  onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                  className="sidebar-nav-item w-full"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Globe className="sidebar-nav-icon" size={22} />
                  <span className="flex-1 text-left">
                    {language === 'en' ? 'العربية' : 'English'}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="mobile-layout">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
          >
            <div className="animate-fade-in">
                {currentPage === 'landing' ? (
                  <CuteLanding
                    onGetStarted={() => handleNavigate('new')}
                    letterCount={letters.length}
                  />
                ) : currentPage === 'inbox' ? (
                  <CuteInbox
                    letters={letters}
                    onOpenLetter={handleOpenLetter}
                    onDeleteLetter={handleDeleteLetter}
                    onRefresh={loadLetters}
                  />
                ) : currentPage === 'new' ? (
                  <NewLetter
                    onSubmit={handleCreateLetter}
                    onCancel={() => handleNavigate('inbox')}
                  />
                ) : currentPage === 'open' ? (
                  selectedLetter ? (
                    <OpenLetter
                      letter={selectedLetter}
                      onClose={() => handleNavigate('inbox')}
                      onDelete={handleDeleteLetter}
                      onReply={() => handleNavigate('new')}
                    />
                  ) : null
                ) : currentPage === 'settings' ? (
                  <SettingsPage
                    onClose={() => handleNavigate('inbox')}
                  />
                ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        <div className="mobile-nav-content">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleNavigate(item.id)}
                className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                aria-label={item.label}
              >
                <div className="relative">
                  <motion.div
                    animate={isActive ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                    transition={{ duration: 0.5, repeat: isActive ? Infinity : 0 }}
                  >
                    <Icon size={20} />
                  </motion.div>
                  {item.badge && item.badge > 0 && (
                    <span className="sidebar-nav-badge">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Floating Action Button (Mobile) */}
      {isMobile && currentPage === 'inbox' && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigate('new')}
          className="fixed bottom-20 right-6 w-14 h-14 bg-gradient-primary text-white rounded-full shadow-cute-xl flex items-center justify-center z-40"
          title={t('newLetter.title')}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Plus size={24} />
          </motion.div>
        </motion.button>
      )}

      {/* Desktop Sidebar (Hidden on Mobile) */}
      {!isMobile && (
        <aside className="hidden lg:block fixed left-0 top-16 bottom-0 w-80 bg-card border-r border-border">
          <div className="p-6 h-full flex flex-col">
            {/* User Profile Section */}
            <div className="mb-6 pb-6 border-b border-border">
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  className="w-12 h-12 rounded-full bg-gradient-cute flex items-center justify-center"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Heart className="text-white" size={20} />
                </motion.div>
                <div>
                  <h3 className="font-cute font-semibold">{t('common.welcome')}</h3>
                  <p className="text-sm text-muted">{letters.length} {t('inbox.letters')}</p>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-gradient-cute rounded-cute-lg p-4 text-white text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Crown size={16} />
                  <span className="text-xl font-bold">{letters.length}</span>
                </div>
                <p className="text-sm opacity-90">
                  {t('landing.letterCount', { count: letters.length })}
                </p>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1">
              <ul className="space-y-2">
                {menuItems.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = currentPage === item.id;

                  return (
                    <li key={item.id}>
                      <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => handleNavigate(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-primary text-white shadow-lg'
                            : 'text-text-secondary hover:bg-surface hover:text-text'
                        }`}
                      >
                        <Icon size={20} />
                        <span className="flex-1 text-left font-medium">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <span className="px-2 py-1 text-xs rounded-full bg-accent-500 text-white animate-pulse-cute">
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </aside>
      )}

        {/* Notification Container */}
        <NotificationContainer notifications={notifications} onClose={removeNotification} />
        </div>
      </div>
    </div>
  );
}
