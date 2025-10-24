import { useThemeContext } from '../contexts/ThemeContext';
import { translations } from '../locales/translations';

// Type for nested translation keys
type NestedKeys<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? `${K}.${NestedKeys<T[K]>}` | K
          : K
        : never;
    }[keyof T]
  : '';

type TranslationKey = NestedKeys<typeof translations.en>;

export function useTranslation() {
  const { language } = useThemeContext();
  
  const t = (key: string, params?: Record<string, any>) => {
    // Get the translation object for current language
    const langTranslations = translations[language] || translations.en;
    
    // Navigate through nested keys
    const keys = key.split('.');
    let value: any = langTranslations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if key not found
        value = keys.reduce((acc: any, k) => {
          return acc && typeof acc === 'object' ? acc[k] : undefined;
        }, translations.en);
        break;
      }
    }
    
    // If value is not a string, return the key
    if (typeof value !== 'string') {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
    
    // Replace parameters if provided
    if (params) {
      let translatedText = value;
      Object.keys(params).forEach(param => {
        const regex = new RegExp(`{{${param}}}`, 'g');
        translatedText = translatedText.replace(regex, params[param]);
      });
      return translatedText;
    }
    
    return value;
  };
  
  const getCurrentLanguage = () => language;
  
  const isRTL = () => language === 'ar';
  
  return {
    t,
    language,
    isRTL: isRTL(),
    getCurrentLanguage
  };
}
