import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { parse } from 'parse5';

function nodes(root) {
  return [root, ...(root.childNodes ?? []).flatMap(nodes)];
}

function attribute(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

function text(node) {
  return nodes(node).filter((item) => item.nodeName === '#text').map((item) => item.value).join(' ').replace(/\s+/g, ' ').trim();
}

for (const locale of ['en', 'es']) {
  test(`static ${locale} page contains the translated portfolio and language links`, async () => {
    const path = locale === 'en' ? 'dist/index.html' : 'dist/es/index.html';
    const document = parse(await readFile(path, 'utf8'));
    const all = nodes(document);
    const html = all.find((node) => node.tagName === 'html');
    const section = all.find((node) => attribute(node, 'id') === 'football');
    assert.equal(attribute(html, 'lang'), locale);
    assert.equal(attribute(section, 'lang'), locale);

    const sectionText = text(section);
    assert.ok(sectionText.includes(locale === 'es' ? 'Del dato al juego.' : 'From data to the game.'));
    assert.ok(sectionText.includes(locale === 'es' ? 'Scouting y análisis de vídeo' : 'Scouting and video analysis'));
    assert.ok(sectionText.includes(locale === 'es' ? 'Ver el canal en YouTube' : 'Watch the YouTube channel'));
    const about = all.find((node) => attribute(node, 'id') === 'about');
    assert.ok(text(about).includes(locale === 'es' ? 'Sobre mí' : 'About Me'));

    const switchLinks = all.filter((node) => attribute(node, 'data-language'));
    assert.equal(switchLinks.length, 2);
    assert.equal(attribute(switchLinks.find((node) => attribute(node, 'data-language') === 'es'), 'href'), '/es/');
    assert.equal(attribute(switchLinks.find((node) => attribute(node, 'data-language') === 'en'), 'href'), '/');
    assert.equal(attribute(switchLinks.find((node) => attribute(node, 'data-language') === locale), 'aria-current'), 'page');

    const images = nodes(section).filter((node) => node.tagName === 'img').map((node) => attribute(node, 'src'));
    assert.deepEqual(images.sort(), ['/images/greenpredictor.png', '/images/jugada-preparada.png']);
    const links = nodes(section).filter((node) => node.tagName === 'a').map((node) => attribute(node, 'href'));
    assert.ok(links.includes('https://greenpredictor.com/'));
    assert.ok(links.includes('https://www.youtube.com/@jugadapreparada2161'));
  });
}
