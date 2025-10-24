import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  Menu, X, Mail, PenSquare, Settings, Home, Bell, Search, 
  Moon, Sun, Globe, ChevronLeft, ChevronRight, User, LogOut,
  Calendar, Clock, Heart, Star, Archive, Trash2, Plus
} from 'lucide-react';
import { ModernInbox } from './pages/Inbox.modern';
import { NewLetter } from './pages/NewLetter';
import { OpenLetter } from './pages/OpenLetter';
import { Settings as SettingsPage } from './pages/Settings';
import { Landing } from './pages/Landing';
import { NotificationContainer } from './components/Notification';
import { LoadingHearts } from './components/LoadingHearts';
import { CuteAppIcon } from './components/CuteAppIcon';
import { useThemeContext } from './contexts/ThemeContext';
import { useNotifications } from './hooks/useNotifications';
import { useTranslation } from './hooks/useTranslation';
import { Letter } from '../shared/types/letter';

type Page = 'landing' | 'inbox' | 'new' | 'open' | 'settings';

interface ModernAppProps {}

export function ModernAppV2({}: ModernAppProps) {
  // State Management
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
      
      // Auto-open sidebar on desktop
      if (!mobile && window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Initialize App Data
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await loadLetters();
        await checkDueLetters();
        
        // Listen for letter events
        const unsubscribe = window.electronAPI?.on('open-letter', (letterId: string) => {
          openLetterById(letterId);
        });

        // Simulate loading for smooth transition
        setTimeout(() => setIsLoading(false), 800);

        return () => {
          unsubscribe?.();
        };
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
      if (!window.electronAPI) {
        console.warn('Electron API not available');
        return;
      }
      const result = await window.electronAPI.letter.getAll();
      if (result.success && result.data) {
        setLetters(result.data);
      }
    } catch (err) {
      console.error('Failed to load letters:', err);
      error(t('errors.loadFailed'));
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

  const openLetterById = async (letterId: string) => {
    try {
      if (!window.electronAPI) return;
      const result = await window.electronAPI.letter.getOne(letterId);
      if (result.success && result.data) {
        setSelectedLetter(result.data);
        setCurrentPage('open');
      }
    } catch (err) {
      console.error('Failed to open letter:', err);
      error(t('errors.openFailed'));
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
    if (isMobile) setIsSidebarOpen(false);
  }, [isMobile]);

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
    if (isMobile) setIsSidebarOpen(false);
  }, [isMobile]);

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

  // Render Page Content
  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return (
          <Landing 
            onGetStarted={() => handleNavigate('new')}
            letterCount={letters.length}
          />
        );
      case 'inbox':
        return (
          <ModernInbox 
            letters={letters}
            onOpenLetter={handleOpenLetter}
            onDeleteLetter={handleDeleteLetter}
            onRefresh={loadLetters}
          />
        );
      case 'new':
        return (
          <NewLetter 
            onSubmit={handleCreateLetter}
            onCancel={() => handleNavigate('inbox')}
          />
        );
      case 'open':
        return selectedLetter ? (
          <OpenLetter 
            letter={selectedLetter}
            onClose={() => handleNavigate('inbox')}
            onDelete={handleDeleteLetter}
            onReply={() => handleNavigate('new')}
          />
        ) : null;
      case 'settings':
        return (
          <SettingsPage 
            onClose={() => handleNavigate('inbox')}
          />
        );
    }
  };

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <LoadingHearts text={t('common.loading')} />
        </motion.div>
      </div>
    );
  }

  // Landing Page (Full Screen)
  if (currentPage === 'landing') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="min-h-screen"
        >
          {renderPage()}
          <NotificationContainer 
            notifications={notifications} 
            onClose={removeNotification} 
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Main App Layout
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center p-8">
      <div className="mobile-frame">
        <div className="mobile-screen">
          <div className={`mobile-content ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Modern Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-content">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="btn-icon mobile-menu-toggle lg:hidden"
            aria-label="Toggle menu"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* App Logo/Brand */}
          <div className="navbar-brand flex items-center gap-3">
            <CuteAppIcon size={32} />
            <span className="hidden sm:inline font-bold text-lg bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              {t('common.appName')}
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('common.search')}
                className="form-input pl-10 w-64"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
            </div>

            {/* Notifications */}
            <button className="btn-icon relative">
              <Bell size={20} />
              {letters.filter(l => l.status === 'ready').length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-pulse" />
              )}
            </button>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleColorScheme}
              className="btn-icon"
              aria-label="Toggle theme"
            >
              {colorScheme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="btn-icon hidden sm:flex"
              aria-label="Change language"
            >
              <Globe size={20} />
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="btn-icon"
                aria-label="User menu"
              >
                <User size={20} />
              </button>
              
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg border border-border overflow-hidden z-50"
                >
                  <button className="w-full text-left px-4 py-3 hover:bg-surface flex items-center gap-3">
                    <User size={18} />
                    <span>{t('settings.profile')}</span>
                  </button>
                  <button className="w-full text-left px-4 py-3 hover:bg-surface flex items-center gap-3">
                    <Settings size={18} />
                    <span>{t('common.settings')}</span>
                  </button>
                  <hr className="border-border" />
                  <button className="w-full text-left px-4 py-3 hover:bg-surface flex items-center gap-3 text-error">
                    <LogOut size={18} />
                    <span>{t('common.logout')}</span>
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Overlay */}
      {isMobile && isSidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="sidebar-overlay active"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Layout with Sidebar */}
      <div className="flex" style={{ paddingTop: '60px' }}>
        {/* Sidebar */}
        <AnimatePresence>
          {(isSidebarOpen || !isMobile) && (
            <motion.aside
              initial={isMobile ? { x: -280 } : false}
              animate={{ x: 0 }}
              exit={isMobile ? { x: -280 } : undefined}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`sidebar ${isSidebarOpen || !isMobile ? 'active' : ''}`}
            >
              {/* User Profile Section */}
              <div className="mb-6 pb-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold shadow-lg">
                    {t('common.appName').charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('common.welcome')}</h3>
                    <p className="text-sm text-muted">{letters.length} {t('inbox.letters')}</p>
                  </div>
                </div>
              </div>

              {/* Navigation Menu */}
              <nav>
                <ul className="sidebar-nav">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.id;
                    
                    return (
                      <li key={item.id} className="sidebar-nav-item">
                        <button
                          onClick={() => handleNavigate(item.id)}
                          className={`sidebar-nav-link ${isActive ? 'active' : ''}`}
                        >
                          <Icon size={20} />
                          <span className="flex-1">{item.label}</span>
                          {item.badge ? (
                            <span className="px-2 py-1 text-xs rounded-full bg-accent text-white">
                              {item.badge}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Quick Stats */}
              <div className="mt-auto pt-6 border-t border-border">
                <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Star size={24} className="float text-yellow-400" />
                    <span className="text-2xl font-bold pulse-soft">{letters.length}</span>
                  </div>
                  <p className="text-sm opacity-90">
                    {t('landing.letterCount', { count: letters.length })}
                  </p>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className={`flex-1 ${!isMobile && isSidebarOpen ? 'ml-0' : ''}`}>
          <div className="container mx-auto p-4 lg:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="card fade-in">
                  {renderPage()}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Floating Action Button (Mobile) */}
      {isMobile && currentPage === 'inbox' && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleNavigate('new')}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-xl flex items-center justify-center z-40"
        >
          <Plus size={24} />
        </motion.button>
      )}

            {/* Notifications */}
            <NotificationContainer 
              notifications={notifications} 
              onClose={removeNotification} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
