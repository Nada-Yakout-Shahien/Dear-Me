import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useThemeContext } from '../contexts/ThemeContext';
import { t } from '../locales/translations';
import { 
  HeartIcon, MoonIcon, SunIcon, LanguageIcon, 
  LockIcon, CrownIcon, SettingsIcon as GearIcon
} from '../components/Icons';
import { Settings as SettingsType } from '../../shared/types/letter';

interface SettingsProps {
  onClose: () => void;
}

export function Settings({ onClose }: SettingsProps) {
  const { colorScheme, language, toggleColorScheme, setLanguage, isRTL } = useThemeContext();
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [activeTab, setActiveTab] = useState<'appearance' | 'security' | 'backup' | 'about'>('appearance');
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupFrequency, setBackupFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const result = await window.electronAPI.settings.get();
      if (result.success && result.data) {
        setSettings(result.data);
        setFontSize(result.data.font_size || 'medium');
        setAutoBackup(result.data.auto_backup);
        setBackupFrequency(result.data.backup_frequency);
        setNotifications(result.data.notifications_enabled);
        setSoundEnabled(result.data.sound_enabled);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };


  const handleSaveSettings = async () => {
    try {
      const updatedSettings: SettingsType = {
        theme_id: 'pastel-pink',
        font_size: fontSize,
        auto_backup: autoBackup,
        backup_frequency: backupFrequency,
        notifications_enabled: notifications,
        sound_enabled: soundEnabled,
        language: 'en',
        rtl_enabled: false,
        encryption_default: false,
        auto_lock_minutes: 30
      };

      const result = await window.electronAPI.settings.update(updatedSettings);
      if (result.success) {
        setHasChanges(false);
        window.electronAPI.system.showNotification('Settings Saved', 'Your preferences have been updated');
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleBackup = async () => {
    try {
      const result = await window.electronAPI.backup.create();
      if (result.success) {
        window.electronAPI.system.showNotification('Backup Created', 'Your data has been backed up successfully');
      }
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  };

  const handleRestore = async () => {
    try {
      const fileResult = await window.electronAPI.dialog.showOpen({
        title: 'Select Backup File',
        filters: [{ name: 'Backup Files', extensions: ['zip'] }],
        properties: ['openFile']
      });

      if (!fileResult.canceled && fileResult.data.filePaths.length > 0) {
        const result = await window.electronAPI.backup.restore(fileResult.data.filePaths[0]);
        if (result.success) {
          window.electronAPI.system.showNotification('Backup Restored', 'Your data has been restored successfully');
        }
      }
    } catch (error) {
      console.error('Failed to restore backup:', error);
    }
  };

  const renderAppearanceTab = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold mb-4">{t('settings.theme', language)}</h3>
        <div className="flex gap-3">
          <button
            onClick={toggleColorScheme}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
          >
            {colorScheme === 'light' ? <MoonIcon size={20} /> : <SunIcon size={20} />}
            <span>{t(`settings.${colorScheme === 'light' ? 'darkMode' : 'lightMode'}`, language)}</span>
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Font Size</h3>
        <div className="flex gap-3">
          {(['small', 'medium', 'large'] as const).map(size => (
            <button
              key={size}
              onClick={() => {
                setFontSize(size);
                setHasChanges(true);
              }}
              className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                fontSize === size
                  ? 'bg-primary text-white'
                  : 'bg-surface hover:bg-surface-hover'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Notifications</h3>
        <label className="flex items-center gap-3 mb-3">
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => {
              setNotifications(e.target.checked);
              setHasChanges(true);
            }}
            className="w-5 h-5"
          />
          <span>Enable desktop notifications</span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => {
              setSoundEnabled(e.target.checked);
              setHasChanges(true);
            }}
            className="w-5 h-5"
          />
          <span>Enable sound effects</span>
        </label>
      </div>
    </motion.div>
  );

  const renderSecurityTab = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold mb-4">Encryption</h3>
        <div className="bg-primary bg-opacity-10 p-4 rounded-xl">
          <p className="text-sm text-text-secondary mb-3">
            Letters can be individually encrypted with a passphrase. 
            The passphrase is required to open encrypted letters.
          </p>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="w-5 h-5"
            />
            <span>Encrypt new letters by default</span>
          </label>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Auto-Lock</h3>
        <div className="flex items-center gap-3">
          <span>Lock application after</span>
          <label htmlFor="auto-lock-select" className="sr-only">Auto lock time</label>
          <select id="auto-lock-select" className="px-3 py-2 border-2 border-primary rounded-lg bg-surface text-text">
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="never">Never</option>
          </select>
          <span>of inactivity</span>
        </div>
      </div>
    </motion.div>
  );

  const renderBackupTab = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold mb-4">Automatic Backup</h3>
        <label className="flex items-center gap-3 mb-3">
          <input
            type="checkbox"
            checked={autoBackup}
            onChange={(e) => {
              setAutoBackup(e.target.checked);
              setHasChanges(true);
            }}
            className="w-5 h-5"
          />
          <span>Enable automatic backups</span>
        </label>
        {autoBackup && (
          <div className="flex items-center gap-3 ml-8">
            <span>Backup frequency:</span>
            <label htmlFor="backup-frequency-select" className="sr-only">Backup frequency</label>
            <select
              id="backup-frequency-select"
              value={backupFrequency}
              onChange={(e) => {
                setBackupFrequency(e.target.value as any);
                setHasChanges(true);
              }}
              className="px-3 py-2 border-2 border-primary rounded-lg bg-surface text-text"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Manual Backup</h3>
        <div className="flex gap-3">
          <button
            onClick={handleBackup}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            <HeartIcon size={16} />
            <span>Create Backup</span>
          </button>
          <button
            onClick={handleRestore}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary-dark transition-colors"
          >
            <HeartIcon size={16} />
            <span>Restore Backup</span>
          </button>
        </div>
      </div>
    </motion.div>
  );

  const renderAboutTab = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center py-8">
        <div className="inline-block p-6 bg-gradient-to-br from-primary to-secondary rounded-full mb-4">
          <LockIcon size={48} color="white" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-text">Dear Me</h2>
        <p className="text-text-secondary mb-4">Version 1.0.0</p>
        <p className="text-sm text-text-secondary max-w-md mx-auto">
          A secure, offline-first application for writing letters to your future self.
          Your data is stored locally and encrypted for privacy.
        </p>
      </div>

      <div className="space-y-2 text-sm text-text-secondary">
        <p>• Built with Electron + React + TypeScript</p>
        <p>• Data stored locally with SQLite</p>
        <p>• AES-256-GCM encryption with Argon2 key derivation</p>
        <p>• No cloud sync, your data stays on your device</p>
      </div>
    </motion.div>
  );

  const tabs = [
    { id: 'appearance', label: t('settings.appearance', language), icon: CrownIcon },
    { id: 'security', label: t('settings.privacy', language), icon: LockIcon },
    { id: 'backup', label: t('settings.backup', language), icon: HeartIcon },
    { id: 'about', label: t('settings.about', language), icon: GearIcon }
  ];

  return (
    <div className={`h-full bg-gradient-to-br from-surface via-surface-secondary to-surface flex ${isRTL ? 'flex-row-reverse' : ''}`}>
      {/* Sidebar */}
      <div className={`w-64 ${isRTL ? 'border-l' : 'border-r'} border-border p-6 bg-surface/20 backdrop-blur-sm`}>
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent mb-8 font-display"
        >
          ✨ {t('settings.title', language)} ✨
        </motion.h2>
        <nav className="space-y-2">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                    : 'hover:bg-surface-hover hover:shadow-md'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 p-8">
        <div className="max-w-2xl">
          {activeTab === 'appearance' && renderAppearanceTab()}
          {activeTab === 'security' && renderSecurityTab()}
          {activeTab === 'backup' && renderBackupTab()}
          {activeTab === 'about' && renderAboutTab()}
        </div>

        {/* Actions */}
        <div className="fixed bottom-8 right-8 flex gap-3">
          {hasChanges && (
            <button
              onClick={handleSaveSettings}
              className="flex items-center gap-2 btn-primary"
            >
              <HeartIcon size={16} />
              <span>Save Changes</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
