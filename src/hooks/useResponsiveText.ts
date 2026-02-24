// src/hooks/useResponsiveText.ts
/**
 * Cihaz Bazlı Metin Optimizasyonu
 * Mobil ve tablet için otomatik metin kısaltma
 */

'use client';

import { useEffect, useState } from 'react';

interface UseResponsiveTextOptions {
  mobileLength?: number;
  tabletLength?: number;
  desktopLength?: number;
}

export function useResponsiveText(
  fullText: string,
  options: UseResponsiveTextOptions = {}
) {
  const {
    mobileLength = 20,
    tabletLength = 35,
    desktopLength = 50
  } = options;

  const [text, setText] = useState(fullText);
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;

      let newSize: 'mobile' | 'tablet' | 'desktop';
      let maxLength: number;

      if (width < 640) {
        newSize = 'mobile';
        maxLength = mobileLength;
      } else if (width < 1024) {
        newSize = 'tablet';
        maxLength = tabletLength;
      } else {
        newSize = 'desktop';
        maxLength = desktopLength;
      }

      setScreenSize(newSize);

      if (fullText.length > maxLength) {
        setText(fullText.substring(0, maxLength - 3) + '...');
      } else {
        setText(fullText);
      }
    };

    // İlk kontrol
    checkScreenSize();

    // Resize listener
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, [fullText, mobileLength, tabletLength, desktopLength]);

  return {
    text,
    screenSize,
    isMobile: screenSize === 'mobile',
    isTablet: screenSize === 'tablet',
    isDesktop: screenSize === 'desktop'
  };
}

/**
 * Basit versiyon - sadece mobil kontrolü
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
    };

    check();
    window.addEventListener('resize', check);

    return () => window.removeEventListener('resize', check);
  }, []);

  return isMobile;
}

/**
 * Breakpoint kontrolü
 */
export function useBreakpoint(breakpoint: number): boolean {
  const [isAbove, setIsAbove] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsAbove(window.innerWidth >= breakpoint);
    };

    check();
    window.addEventListener('resize', check);

    return () => window.removeEventListener('resize', check);
  }, [breakpoint]);

  return isAbove;
}

export default useResponsiveText;
