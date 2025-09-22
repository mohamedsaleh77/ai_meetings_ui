import React, { useState, useEffect, useRef } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { useTranslator } from '../contexts/TranslatorContext';
import { Mic, MicOff, Trash2, QrCode, Download } from 'lucide-react';
import QRCode from 'qrcode';

const LiveTranslator: React.FC = () => {
  const { config } = useConfig();
  const { state, startRecording, stopRecording, clearMessages } = useTranslator();
  const [showQR, setShowQR] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  // Filter to show only translations
  const translationMessages = state.messages.filter(msg => msg.type === 'translation');

  const handleMicToggle = () => {
    if (state.isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const generateQRCode = async () => {
    const url = `${window.location.origin}/live`;
    const dataUrl = await QRCode.toDataURL(url, {
      width: 256,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      }
    });
    setQrDataUrl(dataUrl);
    setShowQR(true);
  };

  const downloadTranscript = () => {
    const transcript = translationMessages.map(msg => 
      `[${msg.timestamp.toLocaleTimeString()}] Translation: ${msg.text}${msg.original ? `\nOriginal: ${msg.original}` : ''}`
    ).join('\n\n');
    
    const fullTranscript = `${config.appName} - Translation Transcript
Generated: ${new Date().toLocaleString()}
Language: ${config.defaults.sourceLanguage.toUpperCase()} → ${config.defaults.targetLanguage.toUpperCase()}

${transcript}`;
    
    const blob = new Blob([fullTranscript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.appName}-translations-${new Date().toISOString().slice(0,16).replace(/:/g,'-')}.txt`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Status Bar */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`h-3 w-3 rounded-full ${
              state.connection.status === 'connected' ? 'bg-green-500' : 
              state.connection.status === 'connecting' ? 'bg-yellow-500 animate-pulse' : 
              'bg-red-500'
            }`} />
            <span className="text-sm font-medium">{state.connection.message}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">
              {config.defaults.sourceLanguage.toUpperCase()} → {config.defaults.targetLanguage.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={handleMicToggle}
            className={`p-6 rounded-full transition-all duration-200 ${
              state.isRecording 
                ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {state.isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </button>
          
          {config.features.enableQRCode && (
            <button
              onClick={generateQRCode}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center"
            >
              <QrCode className="mr-2 h-4 w-4" />
              Generate QR
            </button>
          )}
          
          <button
            onClick={clearMessages}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear
          </button>
          
          <button
            onClick={downloadTranscript}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center"
          >
            <Download className="mr-2 h-4 w-4" />
            Download
          </button>
        </div>
      </div>

      {/* Messages Display - Expanded and Translation Only */}
      <div className="bg-white rounded-lg shadow-md p-6 min-h-96 max-h-[600px] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">Live Translation</h3>
        {translationMessages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {state.isRecording ? 'Listening for speech to translate...' : 'Click the microphone to start translation'}
          </p>
        ) : (
          <div className="space-y-3">
            {translationMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-4 rounded-lg bg-green-50 border-l-4 border-green-500 animate-fade-in"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-green-700">
                    Translation
                  </span>
                  <span className="text-xs text-gray-500">
                    {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-base text-gray-800 leading-relaxed">{msg.text}</p>
                {msg.original && (
                  <p className="text-xs text-gray-500 mt-2 italic">
                    Original: {msg.original}
                  </p>
                )}
              </div>
            ))}
            {/* Auto-scroll anchor */}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowQR(false)}>
          <div className="bg-white p-6 rounded-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4 text-center">Scan for Live Display</h3>
            <img src={qrDataUrl} alt="QR Code" className="mb-4" />
            <p className="text-sm text-gray-600 text-center">{window.location.origin}/live</p>
            <button
              onClick={() => setShowQR(false)}
              className="mt-4 w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveTranslator;