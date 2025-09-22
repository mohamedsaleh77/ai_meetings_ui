import React, { useEffect, useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';

interface LiveMessage {
  id: string;
  type: 'transcription' | 'translation';
  text: string;
  timestamp: string;
}

const LiveDisplay: React.FC = () => {
  const { config } = useConfig();
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Fetch live session data
    const fetchSession = async () => {
      try {
        const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
        const response = await fetch(`${backendUrl}/live-session`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data.messages || []);
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Failed to fetch session:', error);
        setIsConnected(false);
      }
    };

    // Poll for updates
    const interval = setInterval(fetchSession, 1000);
    fetchSession();

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">{config.ui.headerTitle}</h1>
          <p className="text-xl text-gray-400">{config.ui.headerSubtitle}</p>
          <div className={`inline-block mt-4 px-3 py-1 rounded-full text-sm ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}>
            {isConnected ? 'Live' : 'Disconnected'}
          </div>
        </div>

        {/* Messages */}
        <div className="space-y-4">
          {(() => {
            // Filter messages based on the setting
            const filteredMessages = config.features.showTranslationsInLiveDisplay
              ? messages // Show both transcriptions and translations
              : messages.filter(msg => msg.type === 'transcription'); // Show only transcriptions

            return filteredMessages.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-2xl text-gray-500">
                  {config.features.showTranslationsInLiveDisplay
                    ? 'Waiting for translation...'
                    : 'Waiting for transcription...'}
                </p>
              </div>
            ) : (
              filteredMessages.slice(-5).map((msg) => (
                <div
                  key={msg.id}
                  className={`p-6 rounded-lg backdrop-blur-lg animate-fade-in ${
                    msg.type === 'translation'
                      ? 'bg-white/10 border border-white/20'
                      : 'bg-black/30 border border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-semibold ${
                      msg.type === 'translation' ? 'text-green-400' : 'text-blue-400'
                    }`}>
                      {msg.type === 'translation' ? 'Translation' : 'Transcription'}
                    </span>
                    <span className="text-xs text-gray-400">{msg.timestamp}</span>
                  </div>
                  <p className={`text-lg ${msg.type === 'translation' ? 'text-white' : 'text-gray-300'}`}>
                    {msg.text}
                  </p>
                </div>
              ))
            );
          })()}
        </div>

        {/* Footer */}
        {config.ui.showWatermark && (
          <div className="mt-12 text-center text-sm text-gray-500">
            {config.ui.watermarkText}
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveDisplay;