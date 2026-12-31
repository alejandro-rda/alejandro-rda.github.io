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
    const hero = all.find((node) => attribute(node, 'id') === 'hero');
    assert.ok(text(hero).includes(locale === 'es' ? 'Analista de fútbol freelance' : 'Freelance Football Analyst'));
    assert.ok(text(hero).includes(locale === 'es' ? 'Más de 10 años de experiencia tecnológica' : '10+ years of technology experience'));
    assert.ok(!text(hero).includes('Open to hybrid/remote'));
    const contact = all.find((node) => attribute(node, 'id') === 'contact');
    assert.ok(text(contact).includes(locale === 'es' ? 'consultoría freelance' : 'freelance consulting'));
    assert.ok(text(contact).includes(locale === 'es' ? 'webs de scouting a medida' : 'custom scouting websites'));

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

for (const [locale, section, directory, counterpart, heading] of [
  ['es', 'football', 'es/futbol', '/football/', 'El juego primero. Los datos, con contexto.'],
  ['en', 'football', 'football', '/es/futbol/', 'The game first. Data in context.'],
  ['es', 'projects', 'es/proyectos', '/projects/', 'Ideas que se convierten en herramientas.'],
  ['en', 'projects', 'projects', '/es/proyectos/', 'Ideas turned into tools.'],
  ['es', 'articles', 'es/articulos', '/articles/', 'Notas desde el campo y el código.'],
  ['en', 'articles', 'articles', '/es/articulos/', 'Notes from the pitch and the code.'],
]) {
  test(`${locale} ${section} has working localised navigation and metadata`, async () => {
    const document = parse(await readFile(`dist/${directory}/index.html`, 'utf8'));
    const all = nodes(document);
    assert.equal(attribute(all.find((node) => node.tagName === 'html'), 'lang'), locale);
    assert.equal(text(all.find((node) => node.tagName === 'h1')), heading);
    const other = locale === 'es' ? 'en' : 'es';
    const switchLink = all.find((node) => attribute(node, 'data-language') === other);
    assert.equal(attribute(switchLink, 'href'), counterpart);
    const alternate = all.find((node) => attribute(node, 'hreflang') === other);
    assert.equal(attribute(alternate, 'href'), `https://alejandro-rda.github.io${counterpart}`);
    const canonical = all.find((node) => attribute(node, 'rel') === 'canonical');
    assert.equal(attribute(canonical, 'href'), `https://alejandro-rda.github.io/${directory}/`);
    if (section === 'football') {
      assert.ok(text(document).includes('El Mundial de los Datos 2026'));
      assert.ok(text(document).includes('Sports Data Campus'));
    }
    if (section === 'articles') {
      assert.ok(all.some((node) => attribute(node, 'href') === 'https://alejandror-da.medium.com/'));
    }
  });
}

for (const locale of ['es', 'en']) {
  test(`${locale} career includes the supplied profile while keeping the current role discreet`, async () => {
    const path = locale === 'es' ? 'dist/es/index.html' : 'dist/index.html';
    const document = parse(await readFile(path, 'utf8'));
    const all = nodes(document);
    const experience = all.find((node) => attribute(node, 'id') === 'experience');
    const cards = nodes(experience).filter((node) => node.tagName === 'article');
    assert.equal(cards.length, 20);
    for (const company of ['Sabadell Digital', 'Trilogy', 'Right People Group', 'Potrero Digital', 'New Horizons Computer Learning Centers']) {
      assert.ok(cards.some((card) => attribute(card, 'data-company') === company), company);
    }
    const current = cards.find((card) => attribute(card, 'data-company') === 'Sabadell Digital');
    assert.equal(text(current), locale === 'es' ? 'Sabadell Digital Arquitecto DevOps May 2026 – Actualidad Provincia de Madrid' : 'Sabadell Digital DevOps Architect May 2026 – Present Madrid area');
    const education = all.find((node) => attribute(node, 'id') === 'education');
    assert.ok(text(education).includes(locale === 'es' ? 'En curso' : 'In progress'));
    const fullText = text(document);
    assert.ok(!fullText.includes('500k'));
    assert.ok(!fullText.includes('500.000'));
    assert.ok(fullText.includes('50k+'));
  });
}
