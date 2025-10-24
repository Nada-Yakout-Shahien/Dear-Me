import { useState, useEffect } from 'react';
import { Theme } from '../../shared/types/letter';

export function useTheme() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    loadTheme();

    // Listen for theme changes from main process
    const unsubscribe = window.electronAPI?.on('theme-changed', (newTheme: Theme) => {
      applyTheme(newTheme);
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  const loadTheme = async () => {
    try {
      if (!window.electronAPI) {
        // Apply default theme when not in Electron
        const defaultTheme: Theme = {
          id: 'pastel-pink',
          name: 'Pastel Pink',
          primary_color: '#FFE5E5',
          secondary_color: '#FFC4C4',
          background_color: '#FFF5F5',
          text_color: '#4A4A4A',
          accent_color: '#FF9999'
        };
        setTheme(defaultTheme);
        applyTheme(defaultTheme);
        return;
      }
      
      const result = await window.electronAPI.settings.getTheme();
      if (result.success && result.data) {
        setTheme(result.data);
        applyTheme(result.data);
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
      // Apply default theme on error
      const defaultTheme: Theme = {
        id: 'pastel-pink',
        name: 'Pastel Pink',
        primary_color: '#FFE5E5',
        secondary_color: '#FFC4C4',
        background_color: '#FFF5F5',
        text_color: '#4A4A4A',
        accent_color: '#FF9999'
      };
      setTheme(defaultTheme);
      applyTheme(defaultTheme);
    }
  };

  const applyTheme = (theme: Theme) => {
    const root = document.documentElement;
    
    // Set CSS variables
    root.style.setProperty('--primary-color', theme.primary_color);
    root.style.setProperty('--secondary-color', theme.secondary_color);
    root.style.setProperty('--background-color', theme.background_color);
    root.style.setProperty('--text-color', theme.text_color);
    root.style.setProperty('--accent-color', theme.accent_color);
    
    // Apply font family if specified
    if (theme.font_family) {
      root.style.setProperty('--font-family', theme.font_family);
    }
  };

  const updateTheme = async (newTheme: Theme) => {
    try {
      if (!window.electronAPI) {
        // Just apply theme locally when not in Electron
        setTheme(newTheme);
        applyTheme(newTheme);
        return;
      }
      
      const result = await window.electronAPI.settings.setTheme(newTheme);
      if (result.success) {
        setTheme(newTheme);
        applyTheme(newTheme);
      }
    } catch (error) {
      console.error('Failed to update theme:', error);
    }
  };

  return { theme, setTheme: updateTheme };
}
