// Core types for the Khutbah Translator application

export interface TranslationMessage {
  id: string;
  type: 'transcription' | 'translation';
  text: string;
  language: string;
  timestamp: Date;
  service?: string;
  original?: string;
  enhanced?: boolean;
}

export interface ConnectionState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  message: string;
}

export interface TranslatorState {
  messages: TranslationMessage[];
  connection: ConnectionState;
  isRecording: boolean;
  sourceLanguage: string;
  targetLanguage: string;
  transcriptionService: 'whisper' | 'azure';
  websocket: WebSocket | null;
}

export interface BackendHealth {
  status: string;
  speech_service: string;
  translator_service: string;
  whisper_model: string;
  region: string;
  api_type: string;
  features: string[];
  pattern_statistics: {
    total_patterns: number;
    categories: Record<string, number>;
  };
}

export interface TranscriptionResult {
  success: boolean;
  original_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  service: string;
  note?: string;
  features_used?: string[];
}

export interface WebSocketMessage {
  type: 'audio_data' | 'transcription' | 'translation' | 'status' | 'error' | 'start' | 'stop';
  data?: string;
  text?: string;
  language?: string;
  service?: string;
  original?: string;
  message?: string;
  final?: boolean;
}

export interface AudioSettings {
  sampleRate: number;
  channelCount: number;
  echoCancellation: boolean;
  noiseSuppression: boolean;
  autoGainControl: boolean;
  latency?: number;
}

export interface LanguageInfo {
  code: string;
  name: string;
  flag: string;
  direction?: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageInfo> = {
  ms: { code: 'ms', name: 'Bahasa Malaysia', flag: '🇲🇾', direction: 'ltr' },
  ar: { code: 'ar', name: 'العربية', flag: '🇸🇦', direction: 'rtl' },
  en: { code: 'en', name: 'English', flag: '🇺🇸', direction: 'ltr' },
  id: { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩', direction: 'ltr' },
  zh: { code: 'zh', name: '中文', flag: '🇨🇳', direction: 'ltr' },
  ta: { code: 'ta', name: 'தமிழ்', flag: '🇮🇳', direction: 'ltr' },
  ur: { code: 'ur', name: 'اردو', flag: '🇵🇰', direction: 'rtl' },
  hi: { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', direction: 'ltr' },
};

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  sampleRate: 16000,
  channelCount: 1,
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  latency: 0.01,
};

export interface ServiceCapabilities {
  transcription: ('whisper' | 'azure')[];
  translation: string[];
  realtime: boolean;
  offline: boolean;
}

export const SERVICE_CAPABILITIES: ServiceCapabilities = {
  transcription: ['whisper', 'azure'],
  translation: ['ms', 'ar', 'en', 'id'],
  realtime: true,
  offline: true, // Whisper works offline
};