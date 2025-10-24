import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Mail, PenSquare, Settings, Bell, Search, Moon, Sun, Globe } from 'lucide-react';
import { Inbox } from './pages/Inbox';
import { NewLetter } from './pages/NewLetter';
import { OpenLetter } from './pages/OpenLetter';
import { Settings as SettingsPage } from './pages/Settings';
import { Landing } from './pages/Landing';
import { NotificationContainer } from './components/Notification';
import { LoadingHearts } from './components/LoadingHearts';
import { useThemeContext } from './contexts/ThemeContext';
import { useNotifications } from './hooks/useNotifications';
import { t } from './locales/translations';
import { Letter } from '../shared/types/letter';

type Page = 'landing' | 'inbox' | 'new' | 'open' | 'settings';

// Import the cute mobile-first version
import { CuteMobileApp } from './App.cute';

// Export the cute app as the main App
export function App() {
  return <CuteMobileApp />;
}

// Original App implementation (kept for reference)
export function AppOriginal() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { language, isRTL, colorScheme, toggleColorScheme, setLanguage } = useThemeContext();
  const { notifications, removeNotification, success, error, info } = useNotifications();

  // Check for mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Load letters on app start
    loadLetters();
    
    // Check for due letters
    checkDueLetters();

    // Listen for letter open events from notifications
    const unsubscribe = window.electronAPI?.on('open-letter', (letterId: string) => {
      openLetterById(letterId);
    });

    // Set loading complete after initial load
    setTimeout(() => setIsLoading(false), 1000);

    return () => {
      unsubscribe?.();
    };
  }, []);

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
    } catch (error) {
      console.error('Failed to load letters:', error);
    }
  };

  const checkDueLetters = async () => {
    try {
      if (!window.electronAPI) {
        console.warn('Electron API not available');
        return;
      }
      await window.electronAPI.schedule.checkDueLetters();
    } catch (error) {
      console.error('Failed to check due letters:', error);
    }
  };

  const openLetterById = async (letterId: string) => {
    try {
      if (!window.electronAPI) {
        console.warn('Electron API not available');
        return;
      }
      const result = await window.electronAPI.letter.getOne(letterId);
      if (result.success && result.data) {
        setSelectedLetter(result.data);
        setCurrentPage('open');
      }
    } catch (error) {
      console.error('Failed to open letter:', error);
    }
  };

  const handleCreateLetter = async (letter: Omit<Letter, 'id' | 'created_at' | 'status'>) => {
    try {
      if (!window.electronAPI) {
        console.warn('Electron API not available');
        return;
      }
      const result = await window.electronAPI.letter.create(letter);
      if (result.success) {
        await loadLetters();
        setCurrentPage('inbox');
        
        // Show notification
        success(t('newLetter.saving', language) + ' ✨');
        await window.electronAPI.system.showNotification(
          t('common.appName', language),
          t('landing.letterCount', language, { count: 1 })
        );
      }
    } catch (error) {
      console.error('Failed to create letter:', error);
    }
  };

  const handleOpenLetter = (letter: Letter) => {
    setSelectedLetter(letter);
    setCurrentPage('open');
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleDeleteLetter = async (letterId: string) => {
    try {
      if (!window.electronAPI) {
        console.warn('Electron API not available');
        return;
      }
      const result = await window.electronAPI.letter.delete(letterId);
      if (result.success) {
        await loadLetters();
        if (currentPage === 'open') {
          setCurrentPage('inbox');
        }
        info(t('common.delete', language) + ' 💝');
      }
    } catch (error) {
      console.error('Failed to delete letter:', error);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return (
          <Landing 
            onGetStarted={() => setCurrentPage('new')}
            letterCount={letters.length}
          />
        );
      case 'inbox':
        return (
          <Inbox 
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
            onCancel={() => setCurrentPage('inbox')}
          />
        );
      case 'open':
        return selectedLetter ? (
          <OpenLetter 
            letter={selectedLetter}
            onClose={() => setCurrentPage('inbox')}
            onDelete={handleDeleteLetter}
            onReply={() => setCurrentPage('new')}
          />
        ) : null;
      case 'settings':
        return (
          <SettingsPage 
            onClose={() => setCurrentPage('inbox')}
          />
        );
      default:
        return null;
    }
  };

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    if (isMobile) setIsSidebarOpen(false);
  };

  const menuItems = [
    { id: 'inbox' as Page, label: t('inbox.title', language), icon: Mail, badge: letters.length },
    { id: 'new' as Page, label: t('newLetter.title', language), icon: PenSquare },
    { id: 'settings' as Page, label: t('settings.title', language), icon: Settings }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-bg dark:to-dark-surface">
        <LoadingHearts text={t('common.loading', language)} />
      </div>
    );
  }

  if (currentPage === 'landing') {
    return (
      <>
        {renderPage()}
        <NotificationContainer notifications={notifications} onClose={removeNotification} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-dark-bg transition-colors duration-300">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-dark-surface shadow-md transition-colors duration-300">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-dark-surface-secondary hover:bg-gray-200 dark:hover:bg-dark-border transition-all duration-200"
            aria-label="Toggle menu">
            {isSidebarOpen ? <X size={24} className="text-gray-700 dark:text-white" /> : <Menu size={24} className="text-gray-700 dark:text-white" />}
          </button>
          
          <h1 className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
            {t('common.appName', language)}
          </h1>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleColorScheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-dark-surface-secondary hover:bg-gray-200 dark:hover:bg-dark-border transition-all duration-200 group"
              aria-label="Toggle theme">
              {colorScheme === 'light' ? 
                <Moon size={20} className="text-gray-700 dark:text-purple-400 group-hover:text-purple-500 transition-colors" /> : 
                <Sun size={20} className="text-gray-700 dark:text-yellow-400 group-hover:text-yellow-300 transition-colors" />}
            </button>
            
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="p-2 rounded-lg bg-gray-100 dark:bg-dark-surface-secondary hover:bg-gray-200 dark:hover:bg-dark-border transition-all duration-200"
              aria-label="Toggle language">
              <Globe size={20} className="text-gray-700 dark:text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Header */}
      <header className="hidden lg:block fixed top-0 left-0 right-0 z-40 bg-white dark:bg-dark-surface shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
                {t('common.appName', language)}
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('inbox.searchPlaceholder', language)}
                  className="w-64 px-4 py-2 pl-10 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-surface-secondary text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-purple-400 transition-all duration-200"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400 dark:text-gray-500" size={20} />
              </div>
              
              <button className="p-2 rounded-lg bg-gray-100 dark:bg-dark-surface-secondary hover:bg-gray-200 dark:hover:bg-dark-border transition-all duration-200 relative group">
                <Bell size={20} className="text-gray-700 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-purple-400 transition-colors" />
                {letters.filter(l => l.status === 'ready').length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 dark:bg-purple-400 rounded-full animate-pulse"></span>
                )}
              </button>
              
              <button
                onClick={toggleColorScheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-dark-surface-secondary hover:bg-gray-200 dark:hover:bg-dark-border transition-all duration-200 group">
                {colorScheme === 'light' ? 
                  <Moon size={20} className="text-gray-700 dark:text-purple-400 group-hover:text-purple-500 transition-colors" /> : 
                  <Sun size={20} className="text-gray-700 dark:text-yellow-400 group-hover:text-yellow-300 transition-colors" />}
              </button>
              
              <button
                onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                className="px-3 py-2 rounded-lg bg-emerald-500 dark:bg-purple-400 text-white dark:text-dark-bg hover:bg-emerald-600 dark:hover:bg-purple-500 transition-all duration-200 font-medium">
                {language === 'en' ? 'عربي' : 'EN'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex pt-16 lg:pt-16">
        {/* Sidebar - Mobile Overlay */}
        {isMobile && isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-30 lg:hidden transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar */}
        <AnimatePresence>
          {(isSidebarOpen || !isMobile) && (
            <motion.aside
              initial={isMobile ? { x: isRTL ? 250 : -250 } : false}
              animate={{ x: 0 }}
              exit={isMobile ? { x: isRTL ? 250 : -250 } : undefined}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`${
                isMobile ? 'fixed' : 'relative'
              } ${
                isRTL ? 'right-0' : 'left-0'
              } top-16 w-64 h-[calc(100vh-4rem)] bg-white dark:bg-dark-surface shadow-lg dark:shadow-2xl z-40 overflow-y-auto transition-all duration-300`}>
              <nav className="p-4">
                <ul className="space-y-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.id;
                    
                    return (
                      <li key={item.id}>
                        <button
                          onClick={() => handleNavigate(item.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                            isActive
                              ? 'bg-emerald-500 dark:bg-purple-400 text-white dark:text-dark-bg shadow-md'
                              : 'hover:bg-gray-100 dark:hover:bg-dark-surface-secondary text-gray-700 dark:text-gray-300'
                          }`}>
                          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Icon size={20} />
                            <span className="font-medium">{item.label}</span>
                          </div>
                          {item.badge && item.badge > 0 && (
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              isActive
                                ? 'bg-white dark:bg-dark-bg text-emerald-500 dark:text-purple-400'
                                : 'bg-emerald-500 dark:bg-purple-400 text-white dark:text-dark-bg'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Stats Card */}
              <div className="p-4 mt-auto border-t border-gray-200 dark:border-dark-border">
                <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 dark:from-purple-400 dark:to-purple-600 rounded-lg p-4 text-white dark:text-dark-bg shadow-lg transition-all duration-300 hover:scale-105">
                  <div className="flex items-center justify-between mb-2">
                    <Mail size={24} />
                    <span className="text-2xl font-bold">{letters.length}</span>
                  </div>
                  <p className="text-sm opacity-90">
                    {t('landing.letterCount', language, { count: letters.length })}
                  </p>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className={`flex-1 min-h-[calc(100vh-4rem)] ${
          !isMobile && isSidebarOpen ? 'ml-64' : ''
        } transition-all duration-300`}>
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full"
              >
                {/* Page Content Card */}
                <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm dark:shadow-xl p-4 sm:p-6 transition-all duration-300">
                  {renderPage()}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Notification Container */}
      <NotificationContainer notifications={notifications} onClose={removeNotification} />
    </div>
  );
}
