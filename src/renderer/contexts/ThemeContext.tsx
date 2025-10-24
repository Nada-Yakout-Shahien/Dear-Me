import React, { createContext, useContext, useState, useEffect } from 'react';

export type ColorScheme = 'light' | 'dark';
export type Language = 'en' | 'ar';

interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  error: string;
  success: string;
  warning: string;
  border: string;
}

interface ThemeContextType {
  colorScheme: ColorScheme;
  language: Language;
  colors: ThemeColors;
  toggleColorScheme: () => void;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
}

const lightColors: ThemeColors = {
  primary: '#FF6B9D',      // Soft Pink
  secondary: '#C084FC',     // Soft Purple
  background: '#FEF7FF',    // Very Light Lavender
  surface: '#FFFFFF',       // Pure White
  text: '#2D1B69',         // Deep Purple
  textSecondary: '#6B46C1', // Medium Purple
  accent: '#F472B6',        // Bright Pink
  error: '#F87171',         // Soft Red
  success: '#10B981',       // Emerald
  warning: '#FBBF24',       // Golden Yellow
  border: '#E5E7EB'         // Light Gray Border
};

const darkColors: ThemeColors = {
  primary: '#BB86FC',      // Beautiful Purple
  secondary: '#03DAC6',    // Teal
  background: '#0F0F0F',   // Deep Black
  surface: '#1A1A1A',      // Dark Surface
  text: '#FFFFFF',        // Pure White
  textSecondary: '#B3B3B3', // Light Gray
  accent: '#F472B6',       // Pink Accent
  error: '#FB7185',        // Soft Red
  success: '#34D399',      // Teal Success
  warning: '#FBBF24',      // Golden Yellow
  border: '#3D3D3D'        // Dark Gray Border
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Default to dark mode
  const [colorScheme, setColorScheme] = useState<ColorScheme>('dark');
  const [language, setLanguage] = useState<Language>('en');
  
  const colors = colorScheme === 'light' ? lightColors : darkColors;
  const isRTL = language === 'ar';

  useEffect(() => {
    // Load preferences from localStorage
    const savedScheme = localStorage.getItem('colorScheme') as ColorScheme;
    const savedLang = localStorage.getItem('language') as Language;
    
    if (savedScheme) {
      setColorScheme(savedScheme);
    } else {
      // Default to dark mode if no saved preference
      setColorScheme('dark');
    }
    
    if (savedLang) setLanguage(savedLang);
  }, []);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.toggle('dark', colorScheme === 'dark');
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
    
    // Apply CSS variables
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });

    // Save preferences
    localStorage.setItem('colorScheme', colorScheme);
    localStorage.setItem('language', language);
  }, [colorScheme, language, colors, isRTL]);

  const toggleColorScheme = () => {
    setColorScheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{
      colorScheme,
      language,
      colors,
      toggleColorScheme,
      setLanguage,
      isRTL
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within ThemeProvider');
  }
  return context;
}
