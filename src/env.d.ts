type Theme = 'light' | 'dark';

interface Window {
  /** Set by ThemeScript.astro before the first paint. */
  memdbgTheme: {
    get(): Theme;
    set(theme: Theme): void;
    toggle(): void;
  };
}
