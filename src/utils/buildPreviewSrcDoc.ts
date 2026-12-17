import { buildPreviewCsp, buildPreviewCspMeta } from './previewSecurity';

export const PREVIEW_LAYOUT_CSS = `html,body{margin:0;padding:0;background:#F8F8F8;color:#111;}
body{box-sizing:border-box;padding:12px;overflow:auto;font-family:"Noto Sans JP",sans-serif;font-size:0.875rem;line-height:1.6;}
pre,table,mjx-container{max-width:100%;overflow:auto;}
`;

export function buildPreviewSrcDoc(bodyHtml: string): string {
  const csp = buildPreviewCsp();

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
${buildPreviewCspMeta(csp)}
<style>${PREVIEW_LAYOUT_CSS}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
