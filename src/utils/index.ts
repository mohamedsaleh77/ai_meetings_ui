import { SUPPORTED_LANGUAGES } from '../types';

export const getLanguageFlag = (code: string): string => {
  return SUPPORTED_LANGUAGES[code]?.flag || '🌐';
};

export const getLanguageName = (code: string): string => {
  return SUPPORTED_LANGUAGES[code]?.name || code;
};

export const getLanguageDirection = (code: string): 'ltr' | 'rtl' => {
  return SUPPORTED_LANGUAGES[code]?.direction || 'ltr';
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const downloadTextFile = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const isArabicText = (text: string): boolean => {
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  return arabicRegex.test(text);
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): T => {
  let timeout: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
};

export const createWebSocketUrl = (
  sourceLanguage: string,
  targetLanguage: string,
  host?: string
): string => {
  const backendUrl = host || process.env.REACT_APP_WS_URL || 'ws://localhost:8000';
  const wsUrl = backendUrl.replace('http://', 'ws://').replace('https://', 'wss://');
  const wsHost = wsUrl.replace('ws://', '').replace('wss://', '');
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${wsHost}/ws/realtime/${sourceLanguage}/${targetLanguage}`;
};

export const validateAudioFile = (file: File): { isValid: boolean; error?: string } => {
  const maxSize = 100 * 1024 * 1024; // 100MB
  const supportedTypes = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/m4a',
    'audio/aac',
    'audio/flac',
    'audio/ogg',
  ];

  if (!file.type.startsWith('audio/')) {
    return { isValid: false, error: 'File must be an audio file' };
  }

  if (!supportedTypes.includes(file.type)) {
    return { isValid: false, error: 'Unsupported audio format' };
  }

  if (file.size > maxSize) {
    return { isValid: false, error: 'File size must be less than 100MB' };
  }

  return { isValid: true };
};

export class AudioProcessor {
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;

  async initialize(sampleRate: number = 16000): Promise<void> {
    this.audioContext = new AudioContext({ sampleRate });
  }

  connectMicrophone(stream: MediaStream): void {
    if (!this.audioContext) {
      throw new Error('AudioProcessor not initialized');
    }

    this.microphone = this.audioContext.createMediaStreamSource(stream);
    this.processor = this.audioContext.createScriptProcessor(8192, 1, 1);
  }

  setAudioProcessor(callback: (audioData: Float32Array) => void): void {
    if (!this.processor) {
      throw new Error('Microphone not connected');
    }

    this.processor.onaudioprocess = (event) => {
      const inputBuffer = event.inputBuffer.getChannelData(0);
      callback(inputBuffer);
    };

    if (this.microphone) {
      this.microphone.connect(this.processor);
      this.processor.connect(this.audioContext!.destination);
    }
  }

  convertToPCM(audioData: Float32Array): Uint8Array {
    const pcmData = new Int16Array(audioData.length);
    for (let i = 0; i < audioData.length; i++) {
      pcmData[i] = Math.max(-32768, Math.min(32767, audioData[i] * 32768));
    }
    return new Uint8Array(pcmData.buffer);
  }

  cleanup(): void {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }

    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const createTranscriptionResult = (
  originalText: string,
  translatedText: string,
  sourceLanguage: string,
  targetLanguage: string,
  service: string
): string => {
  const timestamp = new Date().toLocaleString();

  return `Court Translation Result
========================

Original Text (${getLanguageName(sourceLanguage)}):
${originalText}

Translated Text (${getLanguageName(targetLanguage)}):
${translatedText}

Service: ${service}
Timestamp: ${timestamp}

---
Generated by Altureon Court Translator
Accurate translation preserving legal meaning
`;
};