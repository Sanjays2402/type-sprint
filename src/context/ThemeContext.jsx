import { useState, useEffect, useCallback } from 'react';
import { ThemeContext } from './theme-context';
import { themes } from '../data/themes';
import { readStoredChoice, writeStored } from '../lib/storage';

export function ThemeProvider({ children }) {
  const [themeName, setThemeNameState] = useState(() =>
    readStoredChoice('ts-theme', Object.keys(themes), 'dark'));
  const setThemeName = useCallback((name) => {
    if (Object.hasOwn(themes, name)) setThemeNameState(name);
  }, []);

  const theme = themes[themeName] || themes.dark;

  useEffect(() => {
    writeStored('ts-theme', themeName);
    document.body.style.backgroundColor = theme.bg;
    document.body.style.color = theme.textActive;
  }, [themeName, theme]);

  return (
    <ThemeContext.Provider value={{ theme, themeName, setThemeName, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

