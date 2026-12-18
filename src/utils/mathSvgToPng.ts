import { setPngBlobDpi } from './pngDpi';

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const PNG_COLOR = '#000000';
const PNG_PADDING = 2;
const PNG_SCALE = 5;
const PNG_DPI = 350;

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'defs',
  'path',
  'use',
  'rect',
  'line',
  'circle',
  'ellipse',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'title',
  'desc',
  'clippath',
  'mask',
  'lineargradient',
  'radialgradient',
  'stop',
  'pattern',
  'marker',
  'symbol',
  'a',
]);

const MATHJAX_SVG_CSS = `svg {
  overflow: visible;
  min-height: 1px;
  min-width: 1px;
}
g[data-mml-node="merror"] > g {
  fill: red;
  stroke: red;
}
g[data-mml-node="merror"] > rect[data-background] {
  fill: yellow;
  stroke: none;
}
g[data-mml-node="mtable"] > line[data-line], svg[data-table] > g > line[data-line] {
  stroke-width: 70px;
  fill: none;
}
g[data-mml-node="mtable"] > rect[data-frame], svg[data-table] > g > rect[data-frame] {
  stroke-width: 70px;
  fill: none;
}
g[data-mml-node="mtable"] > .mjx-dashed, svg[data-table] > g > .mjx-dashed {
  stroke-dasharray: 140;
}
g[data-mml-node="mtable"] > .mjx-dotted, svg[data-table] > g > .mjx-dotted {
  stroke-linecap: round;
  stroke-dasharray: 0,140;
}
g[data-mml-node="mtable"] > g > svg {
  overflow: visible;
}`;

/**
 * Take the first MathJax SVG from preview HTML and drop dangerous attributes.
 */
export function extractSanitizedMathSvg(
  previewHtml: string,
): SVGSVGElement | null {
  const parsed = new DOMParser().parseFromString(previewHtml, 'text/html');
  const svg = parsed.querySelector('svg');
  if (!(svg instanceof SVGSVGElement)) {
    return null;
  }

  const clone = svg.cloneNode(true);
  if (!(clone instanceof SVGSVGElement)) {
    return null;
  }

  sanitizeSvgTree(clone);
  clone.style.overflow = 'visible';
  return clone;
}

export function mathJaxSvgCss(): string {
  return MATHJAX_SVG_CSS;
}

/**
 * Draw a laid-out SVG onto a transparent canvas and return a PNG blob.
 * `currentColor` is replaced with `#000000`.
 */
export async function svgElementToPngBlob(svg: SVGSVGElement): Promise<Blob> {
  const rect = svg.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(rect.width)) * PNG_SCALE;
  const height = Math.max(1, Math.ceil(rect.height)) * PNG_SCALE;
  const padding = PNG_PADDING * PNG_SCALE;

  const clone = svg.cloneNode(true);
  if (!(clone instanceof SVGSVGElement)) {
    throw new Error('Failed to clone math SVG');
  }

  clone.setAttribute('xmlns', SVG_NS);
  clone.setAttribute('xmlns:xlink', XLINK_NS);
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.style.width = `${width}px`;
  clone.style.height = `${height}px`;
  replaceCurrentColor(clone);
  prependMathJaxStyle(clone);

  const xml = new XMLSerializer()
    .serializeToString(clone)
    .replaceAll('currentColor', PNG_COLOR);
  const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = width + padding * 2;
    canvas.height = height + padding * 2;
    const context = canvas.getContext('2d');
    if (context === null) {
      throw new Error('Failed to create canvas context');
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, padding, padding, width, height);
    const pngBlob = await canvasToPngBlob(canvas);
    return await setPngBlobDpi(pngBlob, PNG_DPI);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function sanitizeSvgTree(root: Element): void {
  const elements = [root, ...root.querySelectorAll('*')];
  for (const element of elements) {
    if (!ALLOWED_SVG_TAGS.has(element.tagName.toLowerCase())) {
      element.remove();
      continue;
    }
    sanitizeAttributes(element);
  }
}

function sanitizeAttributes(element: Element): void {
  for (const attribute of [...element.attributes]) {
    const name = attribute.name.toLowerCase();
    const value = attribute.value.trim();

    if (name.startsWith('on') || name === 'src' || name === 'srcset') {
      element.removeAttribute(attribute.name);
      continue;
    }

    if (isUrlAttribute(name) && !isSafeFragmentUrl(value)) {
      element.removeAttribute(attribute.name);
      continue;
    }

    if (name === 'style' && isDangerousCss(value)) {
      element.removeAttribute(attribute.name);
    }
  }
}

function isUrlAttribute(name: string): boolean {
  return (
    name === 'href' ||
    name === 'xlink:href' ||
    name.endsWith(':href') ||
    name === 'xlinkhref'
  );
}

function isSafeFragmentUrl(value: string): boolean {
  return value.startsWith('#') && !value.toLowerCase().includes('javascript:');
}

function isDangerousCss(value: string): boolean {
  return /url\s*\(|expression|javascript:|@import|behavior\s*:/i.test(value);
}

function replaceCurrentColor(root: Element): void {
  const elements = [root, ...root.querySelectorAll('*')];
  for (const element of elements) {
    for (const attribute of [...element.attributes]) {
      if (attribute.value.includes('currentColor')) {
        element.setAttribute(
          attribute.name,
          attribute.value.replaceAll('currentColor', PNG_COLOR),
        );
      }
    }
  }
}

function prependMathJaxStyle(svg: SVGSVGElement): void {
  const style = document.createElementNS(SVG_NS, 'style');
  style.textContent = MATHJAX_SVG_CSS;
  svg.insertBefore(style, svg.firstChild);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load math SVG'));
    image.src = url;
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error('Failed to encode PNG'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}
