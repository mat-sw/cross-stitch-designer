import { useSyncExternalStore } from 'react';

export function useMedia(query: string): boolean {
    return useSyncExternalStore(
        (notify) => {
            const m = window.matchMedia(query);
            m.addEventListener('change', notify);
            return () => m.removeEventListener('change', notify);
        },
        () => window.matchMedia(query).matches,
    );
}

export type Layout = 'desktop' | 'tablet' | 'phone';

/** Phone < 768 px; tablet 768–1199 px, plus touch-first devices up to 1499 px (iPad Pro landscape); desktop otherwise. */
export function useLayout(): { layout: Layout; touch: boolean } {
    const touch = useMedia('(pointer: coarse)');
    const phone = useMedia('(max-width: 767px)');
    const tablet = useMedia('(max-width: 1199px)');
    const touchTablet = useMedia('(max-width: 1499px)') && touch;
    return { layout: phone ? 'phone' : tablet || touchTablet ? 'tablet' : 'desktop', touch };
}

export const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
