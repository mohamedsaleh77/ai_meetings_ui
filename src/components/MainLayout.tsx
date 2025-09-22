import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useConfig } from '../contexts/ConfigContext';
import { Settings, Mic, Monitor, FileText } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { config } = useConfig();
  const location = useLocation();

  const renderLogo = (logo: typeof config.logos.left | typeof config.logos.right) => {
    switch (logo.type) {
      case 'emoji':
        return <span className="text-3xl">{logo.content}</span>;
      case 'image':
        return <img src={logo.content} alt="Logo" className="h-10 w-auto" />;
      case 'text':
        return <span className="text-xl font-bold">{logo.content}</span>;
      case 'none':
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left Logo */}
            <div className="flex items-center space-x-4">
              {renderLogo(config.logos.left)}
              <div>
                <h1 className="text-xl font-bold text-gray-900">{config.ui.headerTitle}</h1>
                <p className="text-xs text-gray-500">{config.ui.headerSubtitle}</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex items-center space-x-4">
              <Link
                to="/transcribe"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  location.pathname === '/transcribe'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>Transcribe</span>
              </Link>

              <Link
                to="/"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  location.pathname === '/'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Mic className="h-4 w-4" />
                <span>Translator</span>
              </Link>
              
              {config.features.enableLiveDisplay && (
                <a
                  href="/live"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Monitor className="h-4 w-4" />
                  <span>Live Display</span>
                </a>
              )}

              <Link
                to="/settings"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  location.pathname === '/settings'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </nav>

            {/* Right Logo */}
            <div className="flex items-center">
              {renderLogo(config.logos.right)}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      {config.ui.showWatermark && (
        <footer className="fixed bottom-4 right-4 text-xs text-gray-500">
          {config.ui.watermarkText}
        </footer>
      )}
    </div>
  );
};

export default MainLayout;