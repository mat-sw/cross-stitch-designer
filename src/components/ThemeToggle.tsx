import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import '../styling/ThemeToggle.scss';

export const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const { t } = useTranslation();
    const isDark = theme === 'dark';

    const handleToggle = () => {
        console.log('Toggle clicked, current theme:', theme);
        toggleTheme();
    };

    return (
        <label className="switch">
            <input id="input" type="checkbox" checked={isDark} onChange={handleToggle} />
            <div className="slider round">
                <div className="sun-moon">
                    <svg id="moon-dot-1" className="moon-dot" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="moon-dot-2" className="moon-dot" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="moon-dot-3" className="moon-dot" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="light-ray-1" className="light-ray" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="light-ray-2" className="light-ray" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="light-ray-3" className="light-ray" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>

                    <svg id="cloud-1" className="cloud-dark" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="cloud-2" className="cloud-dark" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="cloud-3" className="cloud-dark" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="cloud-4" className="cloud-light" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="cloud-5" className="cloud-light" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                    <svg id="cloud-6" className="cloud-light" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="50"></circle>
                    </svg>
                </div>
                <div className="stars">
                    <svg id="star-1" className="star" viewBox="0 0 20 20">
                        <path
                        d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"
                        ></path>
                    </svg>
                    <svg id="star-2" className="star" viewBox="0 0 20 20">
                        <path
                        d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"
                        ></path>
                    </svg>
                    <svg id="star-3" className="star" viewBox="0 0 20 20">
                        <path
                        d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"
                        ></path>
                    </svg>
                    <svg id="star-4" className="star" viewBox="0 0 20 20">
                        <path
                        d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z"
                        ></path>
                    </svg>
                </div>
            </div>
        </label>

        // <button
        //     type="button"
        //     className={`theme-toggle ${isDark ? 'theme-toggle--dark' : 'theme-toggle--light'}`}
        //     role="switch"
        //     aria-checked={isDark}
        //     aria-label={t(`theme.${isDark ? 'light' : 'dark'}`)}
        //     onClick={handleToggle}
        //     title={t(`theme.${isDark ? 'light' : 'dark'}`)}
        // >
        //     <span className="theme-toggle__icon theme-toggle__icon--sun" aria-hidden="true"><Sun size={16} /></span>
        //     <span className="theme-toggle__icon theme-toggle__icon--moon" aria-hidden="true"><Moon size={16} /></span>
        //     <span className="theme-toggle__thumb" aria-hidden="true" />
        // </button>
    );
};