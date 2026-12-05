/**
 * R1-A4 — reviewer-harness plumbing for PRIVATE historical-glyph SVGs (licence unresolved).
 * Nothing here is served by the app: the files live under docs/artifacts/*-staging/ and are only
 * fulfilled by the Playwright review harness. Original bytes (and SHA-256) are never modified;
 * `deriveReviewSvg` produces a derived, strictly allow-listed copy for display only.
 */
export const PRIVATE_BASE = '/hanzi-discovery-private/';

const ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'defs',
  'clipPath',
  'title',
  'desc',
]);
const PAINT_PROPS = new Set([
  'fill',
  'stroke',
  'stroke-width',
  'fill-rule',
  'clip-rule',
  'fill-opacity',
  'stroke-opacity',
  'opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'shape-rendering',
  'clip-path',
]);
/** Non-glyph presentation properties (text/marker/layout/hint) that are dropped from the derived copy, never rendered. */
const IGNORED_PROPS =
  /^(overflow|font-[\w-]+|word-spacing|letter-spacing|line-height|text-[\w-]+|marker(-[\w-]+)?|image-rendering|color-[\w-]+|display|visibility|writing-mode|direction)$/;
const ATTRS = new Set([
  ...PAINT_PROPS,
  'd',
  'points',
  'transform',
  'x',
  'y',
  'x1',
  'x2',
  'y1',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'viewBox',
  'preserveAspectRatio',
  'version',
  'id',
  'class',
  'style',
  'xml:space',
  'clipPathUnits',
  'xmlns',
]);
/** Namespace declarations and editor/RDF noise that is dropped (never copied) in the derived copy. */
const DROP_ATTR =
  /^(xmlns:\w+|xml:\w+|(sodipodi|inkscape|rdf|cc|dc|svg):[\w-]+|enable-background|baseProfile|x?link:[\w-]+|data-[\w-]+|aria-[\w-]+|role)$/;
/** A paint value: keyword, #hex, number/length, comma/space lists. No url(), no functions, no @. */
const SAFE_VALUE = /^[#\w.\s,%+-]*$/;

/** The only url() allowed: a same-document fragment reference (clip-path). */
const LOCAL_URL = /^url\(#[\w-]+\)$/;

function fail(msg: string): never {
  throw new Error(`unsafe staged SVG: ${msg}`);
}

function parseDecls(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of css.split(';')) {
    if (!d.trim()) continue;
    const m = /^\s*([a-z-]+)\s*:\s*([^;]+?)\s*$/i.exec(d);
    if (!m) fail(`bad declaration "${d.trim().slice(0, 40)}"`);
    const [, k, val] = m as unknown as [string, string, string];
    if (IGNORED_PROPS.test(k)) continue;
    if (!PAINT_PROPS.has(k)) fail(`style property ${k}`);
    if (k === 'clip-path' ? !LOCAL_URL.test(val) : !SAFE_VALUE.test(val)) fail(`style value ${k}`);
    out[k] = val;
  }
  return out;
}

/**
 * Strict allow-list. Rejects: internal DTD subset / ENTITY / custom entities, any element or attribute
 * outside the allow-list, url()/@import/javascript:/data:/http refs in values, unparsable markup.
 * Normalises exact-safe `<style>.cls{fill:black}</style>` and `style="…"` into presentation attributes.
 * Drops comments, XML PI, simple `<!DOCTYPE svg …>` (no `[`), <metadata> and sodipodi:namedview blocks.
 */
export function deriveReviewSvg(raw: string): string {
  if (/<!ENTITY|<!ELEMENT|<!ATTLIST/i.test(raw)) fail('entity/DTD declaration');
  if (/<!DOCTYPE[^>]*\[/i.test(raw)) fail('DOCTYPE internal subset');
  let s = raw
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!DOCTYPE\s+svg\b[^>[]*>/i, '')
    .replace(/<metadata\b[^>]*\/>/gi, '')
    .replace(/<metadata\b[\s\S]*?<\/metadata>/gi, '')
    .replace(/<sodipodi:namedview\b[^>]*\/>/gi, '')
    .replace(/<sodipodi:namedview\b[\s\S]*?<\/sodipodi:namedview>/gi, '')
    // Non-glyph content (text labels, markers) is dropped from the derived copy.
    .replace(/<(text|marker)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(text|marker)\b[^>]*\/>/gi, '');
  if (/<!/.test(s.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, ''))) fail('declaration');

  // <style> blocks: only plain `.cls{allow-listed declarations}` rules, folded into attributes.
  const classes: Record<string, Record<string, string>> = {};
  s = s.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_m, body: string) => {
    const css = body.replace(/^\s*<!\[CDATA\[/, '').replace(/\]\]>\s*$/, '');
    const rules = css.trim();
    const re = /\.([\w-]+)\s*\{([^{}]*)\}\s*/gy;
    let pos = 0;
    let m: RegExpExecArray | null;
    while (pos < rules.length && (m = ((re.lastIndex = pos), re.exec(rules)))) {
      classes[m[1]!] = parseDecls(m[2]!);
      pos = re.lastIndex;
    }
    if (pos < rules.length) fail('style rule outside `.class{…}` allow-list');
    return '';
  });

  // Entities: only the five XML ones and numeric refs.
  if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(s)) fail('custom entity');

  let leftover = s;
  const out = s.replace(
    /<(\/?)([A-Za-z][\w:.-]*)([^<>]*?)(\/?)>/g,
    (full, close: string, name: string, attrs: string, selfClose: string) => {
      leftover = leftover.replace(full, '');
      if (!ELEMENTS.has(name)) fail(`element <${name}>`);
      if (close) return `</${name}>`;
      const kept: Record<string, string> = {};
      const classNames: string[] = [];
      const rest = attrs.replace(
        /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
        (_a, k: string, v1?: string, v2?: string) => {
          const v = v1 ?? v2 ?? '';
          if (DROP_ATTR.test(k)) return '';
          if (!ATTRS.has(k)) fail(`attribute ${k}`);
          if (k === 'class') classNames.push(...v.split(/\s+/).filter(Boolean));
          else if (k === 'style') Object.assign(kept, parseDecls(v));
          else if (k === 'xmlns') {
            if (v !== 'http://www.w3.org/2000/svg') fail('xmlns');
          } else {
            if (k === 'clip-path') {
              if (!LOCAL_URL.test(v)) fail('clip-path');
            } else if (/url\(|@import|javascript:|data:|https?:|expression\(/i.test(v))
              fail(`value of ${k}`);
            kept[k] = v;
          }
          return '';
        },
      );
      if (rest.trim() !== '') fail('unparsable attributes');
      for (const c of classNames) if (classes[c]) Object.assign(kept, { ...classes[c], ...kept });
      const a = Object.entries(kept)
        .map(([k, v]) => ` ${k}="${v.replace(/"/g, '&quot;')}"`)
        .join('');
      const ns = name === 'svg' ? ' xmlns="http://www.w3.org/2000/svg"' : '';
      return `<${name}${ns}${a}${selfClose}>`;
    },
  );
  if (/[<>]/.test(leftover.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, ''))) fail('unparsable markup');
  if (!/^\s*<svg\b/.test(out)) fail('not an <svg> document');
  return out;
}
