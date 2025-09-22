import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppConfig, defaultConfig, loadConfig, saveConfig, mergeConfig, configPresets } from '../config/app.config';

interface ConfigContextType {
  config: AppConfig;
  updateConfig: (updates: Partial<AppConfig>) => void;
  resetConfig: () => void;
  loadPreset: (presetName: keyof typeof configPresets) => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

interface ConfigProviderProps {
  children: React.ReactNode;
  initialConfig?: Partial<AppConfig>;
}

export const ConfigProvider: React.FC<ConfigProviderProps> = ({ children, initialConfig }) => {
  const [config, setConfig] = useState<AppConfig>(() => {
    const loaded = loadConfig();
    return initialConfig ? mergeConfig(loaded, initialConfig) : loaded;
  });

  // Save config to localStorage whenever it changes
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  const updateConfig = (updates: Partial<AppConfig>) => {
    setConfig(prev => mergeConfig(prev, updates));
  };

  const resetConfig = () => {
    setConfig(defaultConfig);
    saveConfig(defaultConfig);
  };

  const loadPreset = (presetName: keyof typeof configPresets) => {
    const preset = configPresets[presetName];
    if (preset) {
      setConfig(prev => mergeConfig(prev, preset as Partial<AppConfig>));
    }
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig, resetConfig, loadPreset }}>
      {children}
    </ConfigContext.Provider>
  );
};