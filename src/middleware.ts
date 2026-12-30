import { defineMiddleware } from 'astro:middleware';
import { parse, serialize } from 'parse5';
import { english, spanish } from './i18n/translations';

type HtmlNode = {
  nodeName: string;
  tagName?: string;
  value?: string;
  attrs?: { name: string; value: string }[];
  childNodes?: HtmlNode[];
};

function setAttribute(node: HtmlNode, name: string, value: string) {
  const attributes = node.attrs ?? [];
  const attribute = attributes.find((item) => item.name === name);
  if (attribute) attribute.value = value;
  else attributes.push({ name, value });
  node.attrs = attributes;
}

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!['/', '/es', '/es/'].includes(url.pathname) || !response.ok) return response;
  if (!response.headers.get('content-type')?.includes('text/html')) return response;

  const locale = url.pathname.startsWith('/es') ? 'es' : 'en';
  const dictionary = locale === 'es' ? spanish : english;
  const document = parse(await response.text()) as unknown as HtmlNode;

  function visit(node: HtmlNode) {
    if (node.tagName === 'script' || node.tagName === 'style') return;
    if (node.nodeName === '#text' && node.value) {
      const key = node.value.trim().replace(/\s+/g, ' ');
      const translated = dictionary[key];
      if (translated) {
        const leading = node.value.match(/^\s*/)?.[0] ?? '';
        const trailing = node.value.match(/\s*$/)?.[0] ?? '';
        node.value = `${leading}${translated}${trailing}`;
      }
    }

    const attributes = node.attrs ?? [];
    if (node.tagName === 'html') setAttribute(node, 'lang', locale);
    if (attributes.some((item) => item.name === 'id' && item.value === 'football')) {
      setAttribute(node, 'lang', locale);
    }
    const language = attributes.find((item) => item.name === 'data-language')?.value;
    if (language === locale) setAttribute(node, 'aria-current', 'page');
    if (locale === 'es') {
      for (const attr of attributes) {
        if (attr.name === 'aria-label' && attr.value === 'Language') attr.value = 'Idioma';
        if (attr.name === 'aria-label' && attr.value === 'Open menu') attr.value = 'Abrir menú';
        if (attr.name === 'aria-label' && attr.value === 'Toggle theme') attr.value = 'Cambiar tema';
        if (attr.name === 'placeholder' && attr.value === 'enter secret code...') attr.value = 'introduce el código secreto...';
        if (attr.name === 'content' && attributes.some((a) => ['description', 'og:description'].includes(a.value))) {
          attr.value = 'Analista de fútbol freelance para clubes y equipos. Análisis de vídeo, informes y webs de scouting a distancia. Arquitecto DevOps y cloud con más de 10 años de experiencia técnica.';
        }
        if (attr.name === 'content' && attributes.some((a) => a.name === 'property' && a.value === 'og:title')) {
          attr.value = 'Alejandro Ruiz del Aguila — Analista de fútbol freelance | Arquitecto DevOps y Cloud';
        }
      }
    } else {
      for (const attr of attributes) {
        if (attr.name === 'aria-label' && attr.value === 'Áreas de análisis de GreenPredictor') attr.value = 'GreenPredictor analysis areas';
      }
    }
    node.childNodes?.forEach(visit);
  }

  visit(document);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return new Response(serialize(document as never), { status: response.status, headers });
});
