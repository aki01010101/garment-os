import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installCameraGuardian, stopAllCameraHardware } from './utils/cameraManager';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Install hardware camera stream tracker and ensure hardware shutoff on page exit
installCameraGuardian();
window.addEventListener('beforeunload', stopAllCameraHardware);
window.addEventListener('pagehide', stopAllCameraHardware);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
