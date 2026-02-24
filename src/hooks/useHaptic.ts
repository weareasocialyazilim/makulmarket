// src/hooks/useHaptic.ts
/**
 * Mobil Dokunsal Geri Bildirim (Haptic Feedback)
 * iOS/Android uyumlu
 */

'use client';

import { useCallback } from 'react';

type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

interface HapticOptions {
  enabled?: boolean;
}

export function useHaptic(options: HapticOptions = {}) {
  const { enabled = true } = options;

  const trigger = useCallback((type: HapticType = 'light') => {
    if (!enabled || typeof window === 'undefined') return;

    // iOS 10+ için Haptic Feedback
    if ('ontouchstart' in window) {
      // navigator.vibrate için
      if ('vibrate' in navigator) {
        const patterns: Record<HapticType, number | number[]> = {
          light: 10,
          medium: 20,
          heavy: 30,
          success: [10, 50, 10],
          warning: [20, 30, 20],
          error: [30, 50, 30],
          selection: 5
        };

        navigator.vibrate(patterns[type]);
      }

      // iOS için haptic feedback (UIImpactFeedbackGenerator)
      // @ts-ignore - iOS specific
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.haptic) {
        const impactStyles: Record<HapticType, string> = {
          light: 'light',
          medium: 'medium',
          heavy: 'heavy',
          success: 'success',
          warning: 'warning',
          error: 'error',
          selection: 'selection'
        };
        // @ts-ignore - iOS specific
        window.webkit.messageHandlers.haptic.postMessage(impactStyles[type]);
      }
    }

    // Fallback: Audio feedback
    // Bu ses dosyası yoksa sessiz çalışır
    try {
      const audio = new Audio('/sounds/haptic.mp3');
      audio.volume = 0;
      audio.play().catch(() => {});
    } catch {
      // Ignore audio errors
    }
  }, [enabled]);

  const impactLight = useCallback(() => trigger('light'), [trigger]);
  const impactMedium = useCallback(() => trigger('medium'), [trigger]);
  const impactHeavy = useCallback(() => trigger('heavy'), [trigger]);
  const notificationSuccess = useCallback(() => trigger('success'), [trigger]);
  const notificationWarning = useCallback(() => trigger('warning'), [trigger]);
  const notificationError = useCallback(() => trigger('error'), [trigger]);
  const selection = useCallback(() => trigger('selection'), [trigger]);

  return {
    trigger,
    impactLight,
    impactMedium,
    impactHeavy,
    notificationSuccess,
    notificationWarning,
    notificationError,
    selection
  };
}

/**
 * Simple haptic trigger for React components
 */
export const haptic = (type: HapticType = 'light') => {
  if (typeof window === 'undefined') return;

  if ('vibrate' in navigator) {
    const patterns: Record<HapticType, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: 30,
      success: [10, 50, 10],
      warning: [20, 30, 20],
      error: [30, 50, 30],
      selection: 5
    };
    navigator.vibrate(patterns[type]);
  }
};

/**
 * Haptic wrapper for click handlers
 */
export const withHaptic = <T extends (...args: any[]) => any>(
  onClick: T,
  type: HapticType = 'light'
): (() => void) => {
  return () => {
    haptic(type);
    onClick();
  };
};

export default useHaptic;
