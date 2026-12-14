const MARKDOWN_KEY = 'md2wpconv.markdown';
const CSS_PREFIX_KEY = 'md2wpconv.cssPrefix';
const CSS_PREFIX_ENABLED_KEY = 'md2wpconv.cssPrefixEnabled';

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

export function loadCssPrefixEnabled(defaultValue = false): boolean {
  const value = localStorage.getItem(CSS_PREFIX_ENABLED_KEY);
  if (value === null) {
    return defaultValue;
  }
  return value === 'true';
}

export function saveCssPrefixEnabled(value: boolean): void {
  localStorage.setItem(CSS_PREFIX_ENABLED_KEY, String(value));
}
