import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const song = new URL('../public/replicas/song-maker/client/', import.meta.url);
const editor = readFileSync(new URL('build/Main.js', song), 'utf8');

test('Song Maker serves SVG images as plain markup, including the loader and settings icons', () => {
  const root = new URL('images/', song);
  const files = readdirSync(root, { recursive: true }).filter(name => name.endsWith('.svg'));
  for (const name of ['animated-loader', 'icon-x', 'icon-quantity-add', 'icon-quantity-minus', 'icon-down-caret']) {
    assert.ok(files.includes(name + '.svg'), name);
  }
  for (const file of files) {
    const svg = readFileSync(new URL(file, root), 'utf8');
    assert.match(svg, /<svg\b[^>]*>/, file);
    assert.match(svg, /<\/svg>\s*$/, file);
  }
  assert.doesNotMatch(editor, /src=["']?\/(?:replicas\/song-maker\/client\/)?images\//);
  for (const [, path] of editor.matchAll(/(?:src=|")images\/([\w/-]+\.svg)/g)) {
    assert.ok(files.includes(path), path);
  }
});

test('Silk and Song Maker stay local and have no promotion or cloud navigation', () => {
  const silk = new URL('../public/replicas/silk/', import.meta.url);
  const drawing = ['index.html', 'js/site.js', 'css/site.css'].map(file => readFileSync(new URL(file, silk), 'utf8')).join('\n');
  assert.doesNotMatch(drawing, /https?:\/\/|btn-share|app[ -]?store|mailto:|facebook|twitter/i);
  assert.doesNotMatch(editor, /window\.open\(|dataLayer|\/song-maker\/(?:save|data|embed)|id=(?:about|share)-modal|header-about["']/);
  for (const root of [silk, new URL('../', song)]) {
    const html = readFileSync(new URL('index.html', root), 'utf8');
    assert.match(html, /lang="zh-CN"/);
    assert.doesNotMatch(html, /(?:href|src)="(?:\/|https?:|mailto:)/);
  }
});
