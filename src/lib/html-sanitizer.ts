/**
 * The ONE sanitizer for HTML an author, an import or an AI wrote and a customer
 * site renders raw: blog posts, legal pages, FAQ answers (tyashin-platform#225).
 *
 * Runs where the HTML leaves the platform, not where it is saved, so every
 * stored post is covered (old imports too) and nothing stored is rewritten.
 *
 * How it stays safe: the input is parsed (htmlparser2), never pattern-matched,
 * and the output is built from scratch. A tag, attribute or style property is
 * written only if it is on a list below; every attribute is re-quoted and
 * re-escaped; tags always balance, so a body cannot close the element the site
 * put it in. To allow something new, add it to a list.
 *
 * This is a copy of tyashin-platform `aapastech-backend/src/lib/html-sanitizer.ts`
 * (tyashin-platform#225). Change both.
 */
import { Parser } from 'htmlparser2';
import { decodeHTMLAttribute } from 'entities';

const words = (s: string) => new Set(s.trim().split(/\s+/));

const HTML_TAGS = words(`
  a abbr address article aside b bdi bdo blockquote br caption cite code col colgroup dd del details
  dfn div dl dt em figcaption figure footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd li main mark nav
  ol p picture pre q rp rt ruby s samp section small source span strong sub summary sup table tbody
  td tfoot th thead time tr track u ul var video audio wbr iframe
`);

/** Static drawing only: no use, image, foreignObject, animate or style. */
const SVG_TAGS = words(`
  svg g defs path rect circle ellipse line polyline polygon text tspan title desc marker
  lineargradient radialgradient stop clippath
`);
/** The parser lower-cases tag names; SVG spells these with a capital. */
const SVG_CASE: Record<string, string> = {
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  clippath: 'clipPath',
};

const VOID_TAGS = words('br hr img source track col wbr');

/** Dropped together with everything inside. Any other unknown tag loses only the tag. */
const DROP_WITH_CONTENT = words(`
  script style noscript template textarea select title head math xmp noembed noframes plaintext
  object embed applet frameset
`);

const GLOBAL_ATTRS = words('class id title lang dir role tabindex');
const TAG_ATTRS: Record<string, Set<string>> = {
  a: words('href target rel download hreflang'),
  img: words('src srcset sizes alt width height loading decoding fetchpriority'),
  source: words('src srcset sizes type media width height'),
  video: words('src poster controls width height preload loop muted autoplay playsinline'),
  audio: words('src controls preload loop muted'),
  track: words('src kind srclang label default'),
  iframe: words('src width height allow allowfullscreen loading referrerpolicy frameborder'),
  td: words('colspan rowspan headers align valign'),
  th: words('colspan rowspan headers scope abbr align valign'),
  table: words('border cellpadding cellspacing summary'),
  col: words('span'),
  colgroup: words('span'),
  ol: words('start type reversed'),
  li: words('value'),
  blockquote: words('cite'),
  q: words('cite'),
  del: words('cite datetime'),
  ins: words('cite datetime'),
  time: words('datetime'),
  details: words('open'),
};
const SVG_ATTRS = words(`
  viewbox xmlns width height x y x1 y1 x2 y2 cx cy r rx ry dx dy d points transform fill fill-opacity
  fill-rule stroke stroke-width stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap
  stroke-linejoin opacity text-anchor dominant-baseline font-family font-size font-weight font-style
  letter-spacing marker-start marker-mid marker-end markerwidth markerheight markerunits refx refy
  orient preserveaspectratio offset stop-color stop-opacity gradientunits gradienttransform
  clip-path clip-rule clippathunits
`);
const URL_ATTRS = words('href src poster cite');

/** No position, z-index or anything that lets a post draw over the page around it. */
const STYLE_PROPS =
  /^(?:color|background(?:-color)?|opacity|fill(?:-opacity)?|stroke(?:-[a-z]+)?|font(?:-[a-z]+)?|line-height|letter-spacing|text-(?:align|decoration|transform|indent|anchor)|vertical-align|white-space|word-break|overflow-wrap|list-style(?:-type)?|(?:margin|padding)(?:-(?:top|right|bottom|left))?|border(?:-[a-z]+){0,2}|(?:min-|max-)?(?:width|height)|aspect-ratio|object-fit|display|flex(?:-[a-z]+)?|gap|align-items|justify-content|grid-template-columns|float|clear|overflow(?:-[xy])?|table-layout|box-sizing)$/;
const STYLE_FUNCTIONS = words(`
  rgb rgba hsl hsla oklch color-mix var calc min max clamp minmax repeat linear-gradient
  radial-gradient
`);

/** Players and maps an author may embed. Anything else is removed. */
const IFRAME_HOSTS =
  /^(?:(?:www\.)?youtube(?:-nocookie)?\.com|player\.vimeo\.com|www\.google\.com|maps\.google\.com|www\.loom\.com|fast\.wistia\.(?:net|com)|open\.spotify\.com|w\.soundcloud\.com|calendly\.com|www\.linkedin\.com|www\.instagram\.com|www\.facebook\.com|platform\.twitter\.com|(?:[a-z0-9-]+\.)*thridify\.com)$/;

// Browsers ignore control characters and whitespace when they read a scheme.
// eslint-disable-next-line no-control-regex
const IGNORED_IN_URL = /[\u0000-\u0020\u007f-\u00a0\u00ad\u200b-\u200f\u2028-\u202f\u2060\ufeff]/g;

function schemeOf(url: string): string | null {
  const bare = url.replace(IGNORED_IN_URL, '');
  return /^([a-z][a-z0-9+.-]*):/i.exec(bare)?.[1].toLowerCase() ?? null;
}

const LINK_SCHEMES = words('http https mailto tel sms whatsapp');

function safeLink(url: string): boolean {
  const scheme = schemeOf(url);
  return scheme === null ? !/^[^/?#]*:/.test(url) : LINK_SCHEMES.has(scheme);
}

function safeMedia(url: string): boolean {
  const scheme = schemeOf(url);
  if (scheme === null) return !/^[^/?#]*:/.test(url);
  if (scheme === 'http' || scheme === 'https') return true;
  return /^\s*data:image\/(?:png|jpe?g|gif|webp|avif);base64,/i.test(url);
}

function safeFrame(url: string): boolean {
  try {
    const u = new URL(url.trim().replace(/^\/\//, 'https://'));
    if (u.protocol !== 'https:' || u.username || u.port) return false;
    if (!IFRAME_HOSTS.test(u.hostname)) return false;
    // www.google.com is more than Maps.
    return u.hostname !== 'www.google.com' || u.pathname.startsWith('/maps');
  } catch {
    return false;
  }
}

function safeStyle(style: string): string {
  return style
    .split(';')
    .map((decl) => {
      const at = decl.indexOf(':');
      if (at < 0) return '';
      const prop = decl.slice(0, at).trim().toLowerCase();
      const value = decl.slice(at + 1).trim();
      if (!STYLE_PROPS.test(prop)) return '';
      if (!/^[\w\s#%.,()'"!+*/-]+$/.test(value) || value.includes('/*')) return '';
      const functions = value.toLowerCase().match(/[\w-]*(?=\()/g) ?? [];
      if (functions.some((fn) => fn && !STYLE_FUNCTIONS.has(fn))) return '';
      return `${prop}:${value}`;
    })
    .filter(Boolean)
    .join(';');
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * `<` that cannot start a tag ("a < b") stays as written. A `<` at the END of a
 * chunk is always escaped: the tag after it may be dropped, and the text after
 * that would then complete it (`<<x>img onerror=…`).
 */
const escapeText = (s: string) => s.replace(/<(?![\s\d=])/g, '&lt;');

function attribute(tag: string, inSvg: boolean, rawName: string, rawValue: string): string {
  const name = rawName.toLowerCase();
  const value = decodeHTMLAttribute(rawValue);
  const write = (v: string) => ` ${rawName}="${escapeAttr(v)}"`;

  if (name === 'style') {
    const style = safeStyle(value);
    return style ? write(style) : '';
  }
  if (/^(?:data|aria)-[a-z0-9_.-]+$/.test(name)) return write(value);
  if (name === 'id') return /^[A-Za-z][\w:.-]*$/.test(value) ? write(value) : '';
  if (inSvg && SVG_ATTRS.has(name)) {
    // A paint or marker may point at an id in the same drawing, nowhere else.
    return /url\s*\(/i.test(value) && !/^\s*url\(\s*["']?#[\w:.-]+["']?\s*\)\s*$/i.test(value)
      ? ''
      : write(value);
  }
  if (!GLOBAL_ATTRS.has(name) && !TAG_ATTRS[tag]?.has(name)) return '';
  if (tag === 'iframe' && name === 'src') return safeFrame(value) ? write(value) : '';
  if (name === 'srcset') {
    const ok = value.split(/,\s+/).every((part) => safeMedia(part.trim()));
    return ok ? write(value) : '';
  }
  if (URL_ATTRS.has(name)) {
    const ok = name === 'href' || name === 'cite' ? safeLink(value) : safeMedia(value);
    return ok ? write(value) : '';
  }
  return write(value);
}

/** Structured data an author put in the body: kept if it is JSON, re-written so it cannot end the script. */
function jsonLd(text: string): string {
  try {
    const json = JSON.stringify(JSON.parse(text)).replace(/</g, '\\u003c');
    return `<script type="application/ld+json">${json}</script>`;
  } catch {
    return '';
  }
}

export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return '';
  if (!html.includes('<')) return html;

  let out = '';
  /** Open elements; `written` = the tag is in the output. */
  const stack: Array<{ tag: string; written: boolean }> = [];
  let svgDepth = 0;
  /** > 0 while inside an element dropped with its content. */
  let dropping = 0;
  let ldJson: string | null = null;

  const parser = new Parser(
    {
      onopentag(tag, attribs) {
        if (dropping) {
          dropping++;
          return;
        }
        const inSvg = tag === 'svg' || svgDepth > 0;
        const svgTag = inSvg && SVG_TAGS.has(tag);
        // Inside a drawing only drawing tags are written; browsers and parsers
        // disagree about HTML in there.
        if (tag === 'script' && /^\s*application\/ld\+json\s*$/i.test(attribs.type ?? '')) {
          ldJson = '';
          dropping = 1;
          return;
        }
        if (!svgTag && DROP_WITH_CONTENT.has(tag)) {
          dropping = 1;
          return;
        }
        let written = svgTag || (!inSvg && HTML_TAGS.has(tag));
        if (written) {
          const attrs = Object.entries(attribs)
            .map(([name, value]) => attribute(tag, svgTag, name, value))
            .join('');
          // An iframe with no allowed address is an empty box.
          if (tag === 'iframe' && !/ src="/i.test(attrs)) written = false;
          else out += `<${SVG_CASE[tag] ?? tag}${attrs}>`;
        }
        if (tag === 'iframe') {
          // Text inside an iframe is never shown and is not parsed as text.
          if (written) out += '</iframe>';
          dropping = 1;
          return;
        }
        if (tag === 'svg') svgDepth++;
        stack.push({ tag, written });
      },
      ontext(text) {
        if (ldJson !== null) ldJson += text;
        else if (!dropping) out += escapeText(text);
      },
      onclosetag(tag) {
        if (dropping) {
          dropping--;
          if (!dropping && ldJson !== null) {
            out += jsonLd(ldJson);
            ldJson = null;
          }
          return;
        }
        const top = stack.pop();
        if (!top) return;
        if (top.tag === 'svg') svgDepth--;
        if (top.written && !VOID_TAGS.has(tag)) out += `</${SVG_CASE[tag] ?? tag}>`;
      },
    },
    { decodeEntities: false, lowerCaseTags: true, lowerCaseAttributeNames: false }
  );
  parser.write(html);
  parser.end();
  return out;
}

/**
 * Markdown is sanitized too: some renderers pass raw HTML through. Code samples
 * keep their text (as entities), `<https://…>` stays a link, and a Markdown
 * link gets the same address check as an `<a href>`.
 */
export function sanitizeMarkdown(markdown: string | null | undefined): string {
  if (!markdown) return '';
  const badLink = (url: string) => !safeLink(decodeHTMLAttribute(url));
  return markdown
    .split(/(```[\s\S]*?(?:```|$)|`[^`\n]+`)/)
    .map((part, i) => {
      if (i % 2) return part.replace(/<(?![\s\d=])/g, '&lt;');
      return sanitizeHtml(part.replace(/<((?:https?:\/\/|mailto:)[^\s<>"]+)>/gi, '[$1]($1)'));
    })
    .join('')
    .replace(/(\]\(\s*<?)([^)\s>]+)/g, (m, open, url) => (badLink(url) ? `${open}#` : m))
    .replace(/^(\s{0,3}\[[^\]]+\]:\s*<?)(\S+)/gm, (m, open, url) =>
      badLink(url) ? `${open}#` : m
    );
}

/** The body of a post, as every public surface sends it. */
export function publicPostContent<T extends string | null | undefined>(
  content: T,
  format?: string | null
): T {
  if (typeof content !== 'string') return content;
  return (format === 'markdown' ? sanitizeMarkdown(content) : sanitizeHtml(content)) as T;
}
