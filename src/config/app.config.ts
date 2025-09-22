// Modular Application Configuration
// This file contains all customizable settings for the application

export interface AppConfig {
  // Application Identity
  appName: string;
  appTagline: string;
  appDescription: string;
  configVersion?: number;
  
  // Branding
  logos: {
    left: {
      type: 'emoji' | 'image' | 'text' | 'none';
      content: string; // emoji, image URL, or text
    };
    right: {
      type: 'emoji' | 'image' | 'text' | 'none';
      content: string;
    };
  };
  
  // Feature Flags
  features: {
    showLanguageFlags: boolean;
    enableFileUpload: boolean;
    enableQRCode: boolean;
    enableThemeSelector: boolean;
    enableLiveDisplay: boolean;
    enableEnhancedTranslation: boolean;
    showTranslationsInLiveDisplay: boolean;
  };
  
  // Default Settings
  defaults: {
    sourceLanguage: string;
    targetLanguage: string;
    theme: string;
    transcriptionService: 'whisper' | 'azure' | 'faster_whisper';
    translationService: 'azure' | 'chatgpt';
  };
  
  // UI Customization
  ui: {
    headerTitle: string;
    headerSubtitle: string;
    primaryColor: string;
    showWatermark: boolean;
    watermarkText: string;
  };
}

// Default configuration for Altureon Meetings
export const defaultConfig: AppConfig = {
  appName: 'Altureon Meetings',
  appTagline: 'Real-time Meeting Transcription & Translation',
  appDescription: 'Professional meeting translation powered by AI',
  configVersion: 2,
  
  logos: {
    left: {
      type: 'none',
      content: ''
    },
    right: {
      type: 'image',
      content: '/right_logo.png' // Using the existing right logo
    }
  },
  
  features: {
    showLanguageFlags: true,
    enableFileUpload: true,
    enableQRCode: true,
    enableThemeSelector: true,
    enableLiveDisplay: true,
    enableEnhancedTranslation: true,
    showTranslationsInLiveDisplay: true
  },
  
  defaults: {
    sourceLanguage: 'ms',
    targetLanguage: 'en',
    theme: 'professionalBlue',
    transcriptionService: 'whisper',
    translationService: 'chatgpt'
  },
  
  ui: {
    headerTitle: 'Civil Court Demo',
    headerSubtitle: 'Altureon™ Voice-To-Text',
    primaryColor: '#1e40af',
    showWatermark: true,
    watermarkText: 'Powered by Altureon™ Voice-To-Text'
  }
};

// Configuration presets for different use cases
export const configPresets = {
  court: {
    appName: 'Court Translator',
    appTagline: 'Real-time Court Translation',
    logos: {
      left: { type: 'emoji' as const, content: '⚖️' },
      right: { type: 'image' as const, content: '/right_logo.png' }
    },
    defaults: {
      sourceLanguage: 'ms',
      targetLanguage: 'en',
      theme: 'professionalBlue'
    },
    ui: {
      headerTitle: 'Live Court Translation',
      headerSubtitle: 'Legal Proceedings Translation'
    }
  },
  
  business: {
    appName: 'Business Meeting Translator',
    appTagline: 'Professional Meeting Translation',
    logos: {
      left: { type: 'text' as const, content: 'CORP' },
      right: { type: 'image' as const, content: '/corporate_logo.png' }
    },
    defaults: {
      sourceLanguage: 'en',
      targetLanguage: 'zh',
      theme: 'corporateGray'
    },
    ui: {
      headerTitle: 'Corporate Meeting',
      headerSubtitle: 'Live Translation Service'
    }
  },
  
  conference: {
    appName: 'Conference Translator',
    appTagline: 'Multi-language Conference Support',
    logos: {
      left: { type: 'emoji' as const, content: '🎯' },
      right: { type: 'none' as const, content: '' }
    },
    defaults: {
      sourceLanguage: 'en',
      targetLanguage: 'fr',
      theme: 'vibrantPurple'
    },
    ui: {
      headerTitle: 'Conference Live',
      headerSubtitle: 'Simultaneous Translation'
    }
  }
};

// Function to merge configurations
export const mergeConfig = (base: AppConfig, overrides: Partial<AppConfig>): AppConfig => {
  return {
    ...base,
    ...overrides,
    logos: {
      ...base.logos,
      ...overrides.logos,
      left: { ...base.logos.left, ...overrides.logos?.left },
      right: { ...base.logos.right, ...overrides.logos?.right }
    },
    features: {
      ...base.features,
      ...overrides.features
    },
    defaults: {
      ...base.defaults,
      ...overrides.defaults
    },
    ui: {
      ...base.ui,
      ...overrides.ui
    }
  };
};

// Load configuration from environment or localStorage
export const loadConfig = (): AppConfig => {
  try {
    const savedConfig = localStorage.getItem('altureon-config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);

      // Check if config version is outdated, if so use default config
      if (!parsed.configVersion || parsed.configVersion < defaultConfig.configVersion!) {
        console.log('Config version outdated, using default config');
        return defaultConfig;
      }

      // Merge with default config to ensure new fields are present
      return mergeConfig(defaultConfig, parsed);
    }
  } catch (error) {
    console.warn('Failed to load saved configuration:', error);
  }
  return defaultConfig;
};

// Save configuration
export const saveConfig = (config: AppConfig): void => {
  try {
    localStorage.setItem('altureon-config', JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save configuration:', error);
  }
};