import React, { createContext, useContext, useReducer, useEffect } from 'react';

interface TranslationMessage {
  id: string;
  type: 'transcription' | 'translation';
  text: string;
  language: string;
  timestamp: Date;
  service?: string;
  original?: string;
  enhanced?: boolean;
}

interface ConnectionState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  message: string;
}

interface TranslatorState {
  messages: TranslationMessage[];
  connection: ConnectionState;
  isRecording: boolean;
  sourceLanguage: string;
  targetLanguage: string;
  transcriptionService: 'whisper' | 'azure' | 'faster_whisper';
  translationService: 'azure' | 'chatgpt';
  logoIcon: string;
  logoType: 'emoji' | 'image';
  customLogoUrl: string | null;
  rightLogoType: 'text' | 'image';
  customRightLogoUrl: string | null;
  websocket: WebSocket | null;
}

type TranslatorAction =
  | { type: 'SET_CONNECTION'; payload: ConnectionState }
  | { type: 'ADD_MESSAGE'; payload: TranslationMessage }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'SET_RECORDING'; payload: boolean }
  | { type: 'SET_SOURCE_LANGUAGE'; payload: string }
  | { type: 'SET_TARGET_LANGUAGE'; payload: string }
  | { type: 'SET_TRANSCRIPTION_SERVICE'; payload: 'whisper' | 'azure' | 'faster_whisper' }
  | { type: 'SET_TRANSLATION_SERVICE'; payload: 'azure' | 'chatgpt' }
  | { type: 'SET_LOGO_ICON'; payload: string }
  | { type: 'SET_LOGO_TYPE'; payload: 'emoji' | 'image' }
  | { type: 'SET_CUSTOM_LOGO_URL'; payload: string | null }
  | { type: 'SET_RIGHT_LOGO_TYPE'; payload: 'text' | 'image' }
  | { type: 'SET_CUSTOM_RIGHT_LOGO_URL'; payload: string | null }
  | { type: 'SET_WEBSOCKET'; payload: WebSocket | null }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<TranslationMessage> } };

// Load persisted settings from localStorage
const loadPersistedSettings = () => {
  try {
    const saved = localStorage.getItem('altureon-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        sourceLanguage: parsed.sourceLanguage || 'ms',
        targetLanguage: parsed.targetLanguage || 'en',
        transcriptionService: parsed.transcriptionService || 'whisper',
        translationService: parsed.translationService || 'azure',
        logoIcon: parsed.logoIcon || '⚖️',
        logoType: parsed.logoType || 'emoji',
        customLogoUrl: parsed.customLogoUrl || null,
        rightLogoType: parsed.rightLogoType || 'text',
        customRightLogoUrl: parsed.customRightLogoUrl || null,
      };
    }
  } catch (error) {
    console.warn('Failed to load persisted settings:', error);
  }
  return {
    sourceLanguage: 'ms',
    targetLanguage: 'en',
    transcriptionService: 'whisper',
    translationService: 'chatgpt',
    logoIcon: '🕌',
    logoType: 'emoji',
    customLogoUrl: null,
    rightLogoType: 'text',
    customRightLogoUrl: null,
  };
};

const persistedSettings = loadPersistedSettings();

const initialState: TranslatorState = {
  messages: [],
  connection: { status: 'disconnected', message: 'Not connected' },
  isRecording: false,
  sourceLanguage: persistedSettings.sourceLanguage,
  targetLanguage: persistedSettings.targetLanguage,
  transcriptionService: persistedSettings.transcriptionService as 'whisper' | 'azure' | 'faster_whisper',
  translationService: persistedSettings.translationService as 'azure' | 'chatgpt',
  logoIcon: '🕌',
  logoType: 'image',
  customLogoUrl: persistedSettings.customLogoUrl,
  rightLogoType: 'image',
  customRightLogoUrl: '/right_logo.png',
  websocket: null,
};

function translatorReducer(state: TranslatorState, action: TranslatorAction): TranslatorState {
  switch (action.type) {
    case 'SET_CONNECTION':
      return { ...state, connection: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };
    case 'SET_RECORDING':
      return { ...state, isRecording: action.payload };
    case 'SET_SOURCE_LANGUAGE':
      return { ...state, sourceLanguage: action.payload };
    case 'SET_TARGET_LANGUAGE':
      return { ...state, targetLanguage: action.payload };
    case 'SET_TRANSCRIPTION_SERVICE':
      return { ...state, transcriptionService: action.payload };
    case 'SET_TRANSLATION_SERVICE':
      return { ...state, translationService: action.payload };
    case 'SET_LOGO_ICON':
      return { ...state, logoIcon: action.payload };
    case 'SET_LOGO_TYPE':
      return { ...state, logoType: action.payload };
    case 'SET_CUSTOM_LOGO_URL':
      // Sync to backend session
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      fetch(`${backendUrl}/session/logos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customLogoUrl: action.payload })
      }).catch(console.error);
      return { ...state, customLogoUrl: action.payload };
    case 'SET_RIGHT_LOGO_TYPE':
      // Sync to backend session
      const backendUrl2 = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      fetch(`${backendUrl2}/session/logos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rightLogoType: action.payload })
      }).catch(console.error);
      return { ...state, rightLogoType: action.payload };
    case 'SET_CUSTOM_RIGHT_LOGO_URL':
      // Sync to backend session
      const backendUrl3 = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      fetch(`${backendUrl3}/session/logos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customRightLogoUrl: action.payload })
      }).catch(console.error);
      return { ...state, customRightLogoUrl: action.payload };
    case 'SET_WEBSOCKET':
      return { ...state, websocket: action.payload };
    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg.id === action.payload.id ? { ...msg, ...action.payload.updates } : msg
        ),
      };
    default:
      return state;
  }
}

interface TranslatorContextType {
  state: TranslatorState;
  dispatch: React.Dispatch<TranslatorAction>;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearMessages: () => void;
}

const TranslatorContext = createContext<TranslatorContextType | undefined>(undefined);

export const useTranslator = () => {
  const context = useContext(TranslatorContext);
  if (context === undefined) {
    throw new Error('useTranslator must be used within a TranslatorProvider');
  }
  return context;
};

interface TranslatorProviderProps {
  children: React.ReactNode;
}

export const TranslatorProvider: React.FC<TranslatorProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(translatorReducer, initialState);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const processorRef = React.useRef<ScriptProcessorNode | null>(null);
  const microphoneRef = React.useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  // Save settings to localStorage whenever they change
  const saveSettings = () => {
    try {
      const settingsToSave = {
        sourceLanguage: state.sourceLanguage,
        targetLanguage: state.targetLanguage,
        transcriptionService: state.transcriptionService,
        translationService: state.translationService,
        logoIcon: state.logoIcon,
        logoType: state.logoType,
        customLogoUrl: state.customLogoUrl,
        rightLogoType: state.rightLogoType,
        customRightLogoUrl: state.customRightLogoUrl,
      };
      localStorage.setItem('altureon-settings', JSON.stringify(settingsToSave));
    } catch (error) {
      console.warn('Failed to save settings:', error);
    }
  };

  const connectWebSocket = () => {
    if (state.websocket?.readyState === WebSocket.OPEN) {
      return;
    }

    dispatch({ type: 'SET_CONNECTION', payload: { status: 'connecting', message: 'Connecting...' } });

    const backendWsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:8000';
    const wsUrl = `${backendWsUrl}/ws/realtime/${state.sourceLanguage}/${state.targetLanguage}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      dispatch({ type: 'SET_CONNECTION', payload: { status: 'connected', message: 'Connected & ready' } });
      dispatch({ type: 'SET_WEBSOCKET', payload: ws });
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    ws.onclose = () => {
      dispatch({ type: 'SET_CONNECTION', payload: { status: 'disconnected', message: 'Disconnected' } });
      dispatch({ type: 'SET_WEBSOCKET', payload: null });
      if (state.isRecording) {
        stopRecording();
      }
    };

    ws.onerror = () => {
      dispatch({ type: 'SET_CONNECTION', payload: { status: 'error', message: 'Connection error' } });
    };
  };

  const disconnectWebSocket = () => {
    if (state.websocket) {
      state.websocket.close();
      dispatch({ type: 'SET_WEBSOCKET', payload: null });
    }
  };

  const handleWebSocketMessage = (data: any) => {
    const timestamp = new Date();

    switch (data.type) {
      case 'transcription':
        if (data.text.trim()) {
          dispatch({
            type: 'ADD_MESSAGE',
            payload: {
              id: `transcription-${timestamp.getTime()}`,
              type: 'transcription',
              text: data.text,
              language: data.language,
              timestamp,
              service: data.service,
            },
          });
        }
        break;

      case 'translation':
        if (data.text.trim()) {
          dispatch({
            type: 'ADD_MESSAGE',
            payload: {
              id: `translation-${timestamp.getTime()}`,
              type: 'translation',
              text: data.text,
              language: data.language,
              timestamp,
              service: data.service,
              original: data.original,
            },
          });
        }
        break;

      case 'status':
        console.log('Status:', data.message);
        break;

      case 'error':
        dispatch({
          type: 'SET_CONNECTION',
          payload: { status: 'error', message: `Error: ${data.message}` },
        });
        break;
    }
  };

  const startRecording = async () => {
    try {
      // Start a new session on backend (this will clear old messages)
      const backendUrl4 = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      await fetch(`${backendUrl4}/session/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_lang: state.sourceLanguage,
          target_lang: state.targetLanguage,
        }),
      });
      
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
      processorRef.current = audioContextRef.current.createScriptProcessor(8192, 1, 1);

      // Create closure variables for the audio processing
      const websocket = state.websocket;
      const transcriptionService = state.transcriptionService;
      const translationService = state.translationService;

      processorRef.current.onaudioprocess = (event) => {
        // Check if we're still recording and have a websocket connection
        if (websocket?.readyState === WebSocket.OPEN) {
          const inputBuffer = event.inputBuffer.getChannelData(0);
          const pcmData = new Int16Array(inputBuffer.length);

          for (let i = 0; i < inputBuffer.length; i++) {
            pcmData[i] = Math.max(-32768, Math.min(32767, inputBuffer[i] * 32768));
          }

          const audioBytes = new Uint8Array(pcmData.buffer);
          const base64Data = btoa(String.fromCharCode.apply(null, Array.from(audioBytes)));

          websocket.send(
            JSON.stringify({
              type: 'audio_data',
              data: base64Data,
              transcription_service: transcriptionService,
              translation_service: translationService,
            })
          );
        }
      };

      microphoneRef.current.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);

      dispatch({ type: 'SET_RECORDING', payload: true });

      if (websocket?.readyState === WebSocket.OPEN) {
        websocket.send(JSON.stringify({ type: 'start' }));
      }
    } catch (error) {
      dispatch({
        type: 'SET_CONNECTION',
        payload: { status: 'error', message: 'Microphone access denied' },
      });
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (state.isRecording) {
      dispatch({ type: 'SET_RECORDING', payload: false });

      if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
      }

      if (microphoneRef.current) {
        microphoneRef.current.disconnect();
        microphoneRef.current = null;
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      if (state.websocket?.readyState === WebSocket.OPEN) {
        state.websocket.send(JSON.stringify({ type: 'stop' }));
      }
    }
  };

  const clearMessages = async () => {
    // Clear frontend messages
    dispatch({ type: 'CLEAR_MESSAGES' });
    
    // Clear backend live session
    try {
      const backendUrl5 = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      const response = await fetch(`${backendUrl5}/session/clear`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        console.log('Live session cleared');
      }
    } catch (error) {
      console.error('Error clearing live session:', error);
    }
  };

  // Save settings to localStorage whenever they change
  useEffect(() => {
    saveSettings();
  }, [state.sourceLanguage, state.targetLanguage, state.transcriptionService, state.translationService, state.logoIcon, state.logoType, state.customLogoUrl]);

  // Reconnect WebSocket when language settings change
  useEffect(() => {
    if (state.websocket) {
      disconnectWebSocket();
      setTimeout(connectWebSocket, 100);
    }
  }, [state.sourceLanguage, state.targetLanguage]);

  // Check backend health on mount
  useEffect(() => {
    const checkBackendHealth = async () => {
      try {
        const backendUrl6 = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
        const response = await fetch(`${backendUrl6}/health`);
        if (response.ok) {
          connectWebSocket();
        } else {
          dispatch({
            type: 'SET_CONNECTION',
            payload: { status: 'error', message: 'Backend not available' },
          });
        }
      } catch (error) {
        dispatch({
          type: 'SET_CONNECTION',
          payload: { status: 'error', message: 'Backend not running on port 8000' },
        });
      }
    };

    checkBackendHealth();

    return () => {
      disconnectWebSocket();
      if (state.isRecording) {
        stopRecording();
      }
    };
  }, []);

  const value: TranslatorContextType = {
    state,
    dispatch,
    connectWebSocket,
    disconnectWebSocket,
    startRecording,
    stopRecording,
    clearMessages,
  };

  return <TranslatorContext.Provider value={value}>{children}</TranslatorContext.Provider>;
};