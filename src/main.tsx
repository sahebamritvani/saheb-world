import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { offlineScriptureCache } from './services/offlineScriptureCache';
import {
  SW_RELOAD_GUARD_KEY,
  clearStaleStaticCaches,
  getCurrentBuildId,
  performGuardedReload,
  setActiveSwRegistration,
  warmAppShellOfflineFallback,
} from './utils/appUpdateManager';

// Global safety catchers registered BEFORE any SW/audio initialization
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const msg = String(event.reason?.message || event.reason || '');
    const name = String(event.reason?.name || '');
    if (
      name === 'NotAllowedError' ||
      name === 'SecurityError' ||
      msg.includes('user gesture') ||
      msg.includes('IndexedDB') ||
      msg.includes('ServiceWorker') ||
      msg.includes('service worker')
    ) {
      event.preventDefault();
    }
  });

  window.addEventListener('error', (event) => {
    const msg = String(event.message || '');
    if (msg.includes('SecurityError') || msg.includes('ServiceWorker') || msg.includes('service worker')) {
      event.preventDefault();
    }
  });

  // Clean recovery if a dynamic Vite chunk fails to load after a new deployment (production non-preview only)
  window.addEventListener('vite:preloadError', (event: Event) => {
    const isPreviewHost =
      window.location.hostname.startsWith('ais-dev-') ||
      window.location.hostname.startsWith('ais-pre-');
    if (!import.meta.env.PROD || isPreviewHost) return;
    const payload = (event as Event & { payload?: unknown })?.payload;
    const msg = String((payload as { message?: unknown })?.message || payload || '');
    if (/\b429\b|rate exceeded|too many requests|rate limit/i.test(msg)) return;
    clearStaleStaticCaches({ includeScriptureCache: false })
      .catch(() => {})
      .finally(() => {
        performGuardedReload('sahebworld_preload_reloaded', getCurrentBuildId());
      });
  });
}

const isAiStudioPreview =
  typeof window !== 'undefined' &&
  (window.location.hostname.startsWith('ais-dev-') ||
    window.location.hostname.startsWith('ais-pre-') ||
    !import.meta.env.PROD);

// In dev/shared AI Studio preview proxy hosts (ais-dev-*, ais-pre-*), never register /sw.js
// and unregister any stale previously-installed Service Workers so preview stays fast and free of rate limits.
if (typeof window !== 'undefined' && isAiStudioPreview) {
  try {
    clearStaleStaticCaches({ includeScriptureCache: false }).catch(() => {});
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          regs.forEach((reg) => {
            reg.unregister().catch(() => {});
          });
        })
        .catch(() => {});
    }
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          keys
            .filter((k) => k.startsWith('saheb-world-'))
            .forEach((k) => {
              caches.delete(k).catch(() => {});
            });
        })
        .catch(() => {});
    }
  } catch {}
}

// Initialize persistent PWA Service Worker cleanly in production/shared hosts with automatic silent update reload
if (typeof window !== 'undefined' && !isAiStudioPreview && import.meta.env.PROD && 'serviceWorker' in navigator) {
  try {
    let hadController = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Ignore the initial controller claim on a brand-new first visit
      if (!hadController) {
        hadController = true;
        return;
      }
      // A newer Service Worker activated via skipWaiting + clientsClaim: reload cleanly once
      performGuardedReload(SW_RELOAD_GUARD_KEY, getCurrentBuildId());
    });

    const updateSW = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        setActiveSwRegistration(registration);
        warmAppShellOfflineFallback().catch(() => {});
        if (registration && navigator.onLine) {
          registration.update().catch(() => {});
        }
      },
      onOfflineReady() {
        try {
          localStorage.setItem('sahebworld_sw_offline_ready', '1');
          localStorage.setItem('sahebworld_offline_cached_at', new Date().toISOString());
        } catch {}
        window.dispatchEvent(new CustomEvent('sahebworld:pwa-offline-ready', { detail: { ready: true } }));
      },
      onNeedRefresh() {
        try {
          updateSW(true).catch(() => {});
        } catch {}
      },
      onRegisterError() {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/' })
          .then((reg) => setActiveSwRegistration(reg))
          .catch(() => {});
      },
    });
  } catch {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  }
}

// Pre-warm offline scripture manifest cache on boot
if (typeof window !== 'undefined') {
  offlineScriptureCache.initializeCache().catch(() => {});
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
 <StrictMode>
 <ErrorBoundary>
 <App />
 </ErrorBoundary>
 </StrictMode>,
  );
}
