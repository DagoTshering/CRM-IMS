import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: localStorage.getItem('theme') === 'dark',
  toggle: () => {
    const newTheme = localStorage.getItem('theme') !== 'dark' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    set({ isDark: newTheme === 'dark' });
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  },
}));
