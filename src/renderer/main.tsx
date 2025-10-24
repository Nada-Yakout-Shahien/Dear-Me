import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import './styles/base.css';
import './styles/modern-design.css';
import './styles/modern-cute.css';
import './styles/mobile-frame.css';
import './styles/improved-ui.css';
import './styles/pink-theme.css';
import './styles/header-improvements.css';
import './styles/footer-improvements.css';
import './styles/sidebar-fresh.css';
import './styles/unified-radius.css';
import { mockElectronAPI } from './utils/mockElectronAPI';

// Check if we're in Electron environment
const isElectron = window.electronAPI !== undefined;

if (!isElectron) {
  console.warn('Running in browser development mode - using mock Electron API');
  // Install mock API for development
  (window as any).electronAPI = mockElectronAPI;
}

// Render app
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
