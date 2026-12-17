export const PREVIEW_SANDBOX = 'allow-popups allow-popups-to-escape-sandbox';

export const PREVIEW_CDN_ORIGIN = 'https://cdn.jsdelivr.net';

export function buildPreviewCsp(): string {
  return [
    "default-src 'none'",
    "script-src 'none'",
    "style-src 'unsafe-inline'",
    "img-src 'none'",
    "font-src 'none'",
    "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

export function buildPreviewCspMeta(csp: string): string {
  return `<meta http-equiv="Content-Security-Policy" content="${csp}" />`;
}
