import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { FrameProvider } from './contexts/FrameProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FrameProvider>
      <App />
    </FrameProvider>
  </StrictMode>,
);
