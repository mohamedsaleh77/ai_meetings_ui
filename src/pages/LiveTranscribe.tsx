import React, { useState, useEffect, useRef } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { useTranslator } from '../contexts/TranslatorContext';
import { Mic, MicOff, Trash2, QrCode, Download, Brain } from 'lucide-react';
import QRCode from 'qrcode';

const LiveTranscribe: React.FC = () => {
  const { config } = useConfig();
  const { state, startRecording, stopRecording, clearMessages } = useTranslator();
  const [showQR, setShowQR] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  // Filter to show only transcriptions
  const transcriptionMessages = state.messages.filter(msg => msg.type === 'transcription');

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
    const transcript = transcriptionMessages.map(msg =>
      `[${msg.timestamp.toLocaleTimeString()}] ${msg.text}`
    ).join('\n\n');

    const fullTranscript = `${config.appName} - Transcription
Generated: ${new Date().toLocaleString()}
Language: ${config.defaults.sourceLanguage.toUpperCase()}

${transcript}`;

    const blob = new Blob([fullTranscript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.appName}-transcription-${new Date().toISOString().slice(0,16).replace(/:/g,'-')}.txt`;
    a.click();
  };

  const generateAISummary = async () => {
    if (transcriptionMessages.length === 0) {
      alert('No transcription available to summarize.');
      return;
    }

    setIsGeneratingSummary(true);

    try {
      const transcript = transcriptionMessages.map(msg => msg.text).join(' ');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are Altureon AI, a legal documentation assistant specializing in Malaysian court proceedings. Provide professional court session summaries in Bahasa Malaysia without using hashtags, special characters, or mentioning other AI systems. Format as a formal legal summary with clear structure covering the nature of proceedings, parties involved, key arguments, and judicial outcomes.'
            },
            {
              role: 'user',
              content: `Sila berikan ringkasan profesional mengenai transkrip sesi mahkamah ini dalam Bahasa Malaysia. Struktur ringkasan hendaklah merangkumi:

1. Jenis kes dan pihak-pihak yang terlibat
2. Tujuan kehadiran dan isu yang dibangkitkan
3. Hujah-hujah utama yang dikemukakan
4. Keputusan atau perintah mahkamah
5. Kesimpulan dan implikasi keputusan

Maksimum setengah muka surat. Gunakan format dan bahasa undang-undang yang profesional.

Transkrip sesi mahkamah:
${transcript}`
            }
          ],
          max_tokens: 800,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const aiSummary = data.choices[0]?.message?.content || 'Unable to generate summary.';

      // Clean the summary of any remaining special characters
      const cleanSummary = aiSummary.replace(/[#*_~`]/g, '');

      setSummary(cleanSummary);
      setShowSummary(true);
    } catch (error) {
      console.error('Error generating AI summary:', error);
      alert('Failed to generate AI summary. Please try again.');
    } finally {
      setIsGeneratingSummary(false);
    }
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
              {config.defaults.sourceLanguage.toUpperCase()}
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

          <button
            onClick={generateAISummary}
            disabled={isGeneratingSummary || transcriptionMessages.length === 0}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGeneratingSummary ? (
              <>
                <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Generating...
              </>
            ) : (
              <>
                <Brain className="mr-2 h-4 w-4" />
                AI Summary
              </>
            )}
          </button>
        </div>
      </div>

      {/* Messages Display - Transcription Only */}
      <div className="bg-white rounded-lg shadow-md p-6 min-h-96 max-h-[600px] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">Live Transcription</h3>
        {transcriptionMessages.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {state.isRecording ? 'Listening for speech to transcribe...' : 'Click the microphone to start transcription'}
          </p>
        ) : (
          <div className="space-y-3">
            {transcriptionMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-4 rounded-lg bg-blue-50 border-l-4 border-blue-500 animate-fade-in"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-blue-700">
                    Transcription
                  </span>
                  <span className="text-xs text-gray-500">
                    {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-base text-gray-800 leading-relaxed">{msg.text}</p>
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

      {/* AI Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowSummary(false)}>
          <div className="bg-white p-6 rounded-lg max-w-2xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Brain className="mr-2 h-5 w-5 text-orange-500" />
                Ringkasan Sesi Mahkamah - Altureon™ AI
              </h3>
              <button
                onClick={() => setShowSummary(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="prose max-w-none">
              <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-orange-500">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{summary}</p>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(summary);
                  alert('Summary copied to clipboard!');
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => setShowSummary(false)}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveTranscribe;