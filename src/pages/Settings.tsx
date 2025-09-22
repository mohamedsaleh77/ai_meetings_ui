import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { configPresets } from '../config/app.config';
import { Save, RotateCcw, Package, Palette, Globe, FileText, Image } from 'lucide-react';

const Settings: React.FC = () => {
  const { config, updateConfig, resetConfig, loadPreset } = useConfig();
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customLogoUrl, setCustomLogoUrl] = useState(config.logos.left.content);
  const [customRightLogoUrl, setCustomRightLogoUrl] = useState(config.logos.right.content);

  const handleSave = () => {
    updateConfig({
      logos: {
        left: { ...config.logos.left, content: customLogoUrl },
        right: { ...config.logos.right, content: customRightLogoUrl }
      }
    });
    alert('Settings saved successfully!');
  };

  const handlePresetChange = (preset: string) => {
    setSelectedPreset(preset);
    if (preset && preset !== 'custom') {
      loadPreset(preset as keyof typeof configPresets);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center">
          <Package className="mr-2" />
          Application Configuration
        </h2>

        {/* Preset Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Configuration Preset
          </label>
          <select
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Custom Configuration</option>
            <option value="court">Court Translator</option>
            <option value="business">Business Meeting</option>
            <option value="conference">Conference</option>
          </select>
        </div>

        {/* App Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="inline mr-1 h-4 w-4" />
              Application Name
            </label>
            <input
              type="text"
              value={config.appName}
              onChange={(e) => updateConfig({ appName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tagline
            </label>
            <input
              type="text"
              value={config.appTagline}
              onChange={(e) => updateConfig({ appTagline: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* UI Customization */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Header Title
            </label>
            <input
              type="text"
              value={config.ui.headerTitle}
              onChange={(e) => updateConfig({ ui: { ...config.ui, headerTitle: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Header Subtitle
            </label>
            <input
              type="text"
              value={config.ui.headerSubtitle}
              onChange={(e) => updateConfig({ ui: { ...config.ui, headerSubtitle: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Logo Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Image className="inline mr-1 h-4 w-4" />
              Left Logo Type
            </label>
            <select
              value={config.logos.left.type}
              onChange={(e) => updateConfig({ 
                logos: { 
                  ...config.logos, 
                  left: { ...config.logos.left, type: e.target.value as any } 
                } 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="emoji">Emoji</option>
              <option value="image">Image</option>
              <option value="text">Text</option>
            </select>
            {config.logos.left.type !== 'none' && (
              <input
                type="text"
                value={customLogoUrl}
                onChange={(e) => setCustomLogoUrl(e.target.value)}
                placeholder={config.logos.left.type === 'emoji' ? '🎯' : config.logos.left.type === 'image' ? 'URL' : 'Text'}
                className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Right Logo Type
            </label>
            <select
              value={config.logos.right.type}
              onChange={(e) => updateConfig({ 
                logos: { 
                  ...config.logos, 
                  right: { ...config.logos.right, type: e.target.value as any } 
                } 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="emoji">Emoji</option>
              <option value="image">Image</option>
              <option value="text">Text</option>
            </select>
            {config.logos.right.type !== 'none' && (
              <input
                type="text"
                value={customRightLogoUrl}
                onChange={(e) => setCustomRightLogoUrl(e.target.value)}
                placeholder={config.logos.right.type === 'emoji' ? '🎯' : config.logos.right.type === 'image' ? 'URL' : 'Text'}
                className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
        </div>

        {/* Default Languages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="inline mr-1 h-4 w-4" />
              Default Source Language
            </label>
            <select
              value={config.defaults.sourceLanguage}
              onChange={(e) => updateConfig({ 
                defaults: { ...config.defaults, sourceLanguage: e.target.value } 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ms">Bahasa Malaysia 🇲🇾</option>
              <option value="en">English 🇺🇸</option>
              <option value="ar">Arabic 🇸🇦</option>
              <option value="id">Bahasa Indonesia 🇮🇩</option>
              <option value="zh">Chinese 🇨🇳</option>
              <option value="ur">Urdu 🇵🇰</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Target Language
            </label>
            <select
              value={config.defaults.targetLanguage}
              onChange={(e) => updateConfig({ 
                defaults: { ...config.defaults, targetLanguage: e.target.value } 
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English 🇺🇸</option>
              <option value="ms">Bahasa Malaysia 🇲🇾</option>
              <option value="ar">Arabic 🇸🇦</option>
              <option value="id">Bahasa Indonesia 🇮🇩</option>
              <option value="zh">Chinese 🇨🇳</option>
              <option value="ur">Urdu 🇵🇰</option>
            </select>
          </div>
        </div>

        {/* Feature Toggles */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Features</h3>
          <div className="space-y-2">
            {Object.entries(config.features).map(([key, value]) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => updateConfig({ 
                    features: { ...config.features, [key]: e.target.checked } 
                  })}
                  className="mr-2"
                />
                <span className="text-sm">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={handleSave}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </button>
          <button
            onClick={resetConfig}
            className="flex items-center px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to Default
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;