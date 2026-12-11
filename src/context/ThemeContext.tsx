import React, { useEffect, useState } from 'react';
import { getUserPreferences, setUserPreferences } from '../auth/preferences';
import { ThemeContext } from './ThemeContextStore';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
        const savedTheme = getUserPreferences().theme;
        if (savedTheme) {
            return savedTheme === "dark";
        }
        // Claro por defecto, igual que el resto de apps de Balfour; el oscuro queda como opción del usuario
        return false;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (isDarkMode) {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
        setUserPreferences({
            ...getUserPreferences(),
            theme: isDarkMode ? 'dark' : 'light',
        });
    }, [isDarkMode]);

    const toggleDarkMode = () => {
        setIsDarkMode((prev) => !prev);
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
            {children}
        </ThemeContext.Provider>
    );
};