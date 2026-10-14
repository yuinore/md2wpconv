const MARKDOWN_KEY = 'md2wpconv.markdown';
const CSS_PREFIX_KEY = 'md2wpconv.cssPrefix';

export function loadMarkdown(defaultValue: string): string {
  const value = localStorage.getItem(MARKDOWN_KEY);
  return value === null ? defaultValue : value;
}

export function saveMarkdown(value: string): void {
  localStorage.setItem(MARKDOWN_KEY, value);
}

export function loadCssPrefix(defaultValue: string): string {
  const value = localStorage.getItem(CSS_PREFIX_KEY);
  return value === null ? defaultValue : value;
}

export function saveCssPrefix(value: string): void {
  localStorage.setItem(CSS_PREFIX_KEY, value);
}
