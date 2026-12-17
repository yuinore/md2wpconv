const MARKDOWN_KEY = 'md2wpconv.markdown';
const CSS_PREFIX_KEY = 'md2wpconv.cssPrefix';
const CSS_PREFIX_VERSION_KEY = 'md2wpconv.cssPrefixVersion';
const CSS_PREFIX_ENABLED_KEY = 'md2wpconv.cssPrefixEnabled';
const INLINE_DOLLAR_MATH_KEY = 'md2wpconv.inlineDollarMath';
const TABLE_BLACKBORDER_KEY = 'md2wpconv.tableBlackborder';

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

export function saveCssPrefixVersion(version: string): void {
  localStorage.setItem(CSS_PREFIX_VERSION_KEY, version);
}

export function prepareCssPrefixVersion(currentVersion: string): boolean {
  const storedPrefix = localStorage.getItem(CSS_PREFIX_KEY);
  if (storedPrefix === null) {
    saveCssPrefixVersion(currentVersion);
    return false;
  }
  const storedVersion = localStorage.getItem(CSS_PREFIX_VERSION_KEY);
  return storedVersion === null || storedVersion !== currentVersion;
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

export function loadInlineDollarMath(defaultValue = false): boolean {
  const value = localStorage.getItem(INLINE_DOLLAR_MATH_KEY);
  if (value === null) {
    return defaultValue;
  }
  return value === 'true';
}

export function saveInlineDollarMath(value: boolean): void {
  localStorage.setItem(INLINE_DOLLAR_MATH_KEY, String(value));
}

export function loadTableBlackborder(defaultValue = false): boolean {
  const value = localStorage.getItem(TABLE_BLACKBORDER_KEY);
  if (value === null) {
    return defaultValue;
  }
  return value === 'true';
}

export function saveTableBlackborder(value: boolean): void {
  localStorage.setItem(TABLE_BLACKBORDER_KEY, String(value));
}
