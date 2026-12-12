// src/context/ThemeContext.tsx
import React, { createContext, useState, useEffect, useLayoutEffect, ReactNode } from 'react';

export interface ThemeContextType {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

interface ThemeProviderProps {
    children: ReactNode;
}

const KEY = 'wyszywanko-theme';
const query = window.matchMedia('(prefers-color-scheme: dark)');
const readChoice = () => {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
    // `choice` is set only when the user presses the switch; until then the browser/OS setting decides, live
    const [choice, setChoice] = useState<'light' | 'dark' | null>(readChoice);
    const [system, setSystem] = useState<'light' | 'dark'>(query.matches ? 'dark' : 'light');
    const theme = choice ?? system;

    useEffect(() => {
        const onChange = (e: MediaQueryListEvent) => setSystem(e.matches ? 'dark' : 'light');
        query.addEventListener('change', onChange);
        return () => query.removeEventListener('change', onChange);
    }, []);

    // layout effect: set data-theme before the first paint, so dark users get no light flash
    useLayoutEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        const next = theme === 'light' ? 'dark' : 'light';
        localStorage.setItem(KEY, next);
        setChoice(next);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextType {
    const context = React.useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
}
