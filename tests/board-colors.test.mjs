import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Chess} from '../dist/vendor/chess.js';
import {pieceHTML,pieceImageSource} from '../dist/piece-assets.js';

const source = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../dist/style.css', import.meta.url), 'utf8');
const game = new Chess(), preview = {innerHTML: ''};
const context = vm.createContext({
  Chess, game, $: () => preview, esc: s => s, selectedSquare: null,
  names: {k: 'king', q: 'queen', p: 'pawn', n: 'knight', r: 'rook', b: 'bishop'},
  pieceHTML,pieceImageSource,pieceURL: () => '#', effectivePieceTheme: () => 'classic',
});
for (const name of ['boardHTML', 'updateSettingsPreview']) {
  const line = source.split('\n').find(line => line.startsWith('function ' + name + '('));
  vm.runInContext(line, context);
}

test('both board orientations render all 64 squares with standard colors and correct starting kings and queens', () => {
  for (const black of [false, true]) {
    const html = vm.runInContext(`boardHTML(game, {black: ${black}})`, context);
    const squares = [...html.matchAll(/<button class="square ([^"]*)"\s+aria-label="([a-h][1-8]), ([^"]+)"/g)]
      .map(([, classes, square, piece]) => ({square, piece, dark: classes.split(' ').includes('dark')}));
    assert.equal(squares.length, 64);
    const expected = Array.from({length: 64}, (_, i) => {
      const j = black ? 63 - i : i;
      return 'abcdefgh'[j % 8] + (8 - Math.floor(j / 8));
    });
    assert.deepEqual(squares.map(({square}) => square), expected);
    for (const [i, {square, dark}] of squares.entries()) {
      assert.equal(dark, (Math.floor(i / 8) + i % 8) % 2 === 1, square);
    }
    for (const [square, piece, dark] of [
      ['e1', 'White king', true], ['e8', 'Black king', false],
      ['d1', 'White queen', false], ['d8', 'Black queen', true],
    ]) assert.deepEqual(squares.find(s => s.square === square), {square, piece, dark});
  }
});

test('settings preview uses the same light-top-left checkerboard', () => {
  vm.runInContext('updateSettingsPreview()', context);
  const squares = [...preview.innerHTML.matchAll(/<span class="square ([^"]*)"/g)];
  assert.equal(squares.length, 64);
  for (const [i, [, shade]] of squares.entries()) {
    assert.equal(shade, (Math.floor(i / 8) + i % 8) % 2 ? 'dark' : '', String(i));
  }
});

test('every light and dark appearance gives light squares the brighter palette color', () => {
  function luminance(hex) {
    return hex.match(/../g).map(pair => {
      const c = parseInt(pair, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  }
  for (const prefix of ['', 'body.dark-mode']) {
    for (const theme of ['', 'green', 'blue', 'slate', 'walnut', 'sandstone', 'forest']) {
      const board = (theme ? (prefix || 'body') + `[data-board-theme=${theme}] ` : (prefix ? prefix + ' ' : '')) + '.square';
      const color = selector => {
        const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return css.match(new RegExp(`(?:^|[}\\n])\\s*${escaped}\\s*\\{[^}]*?background:\\s*#([0-9a-f]{6})(?=[;}])`, 'i'))?.[1];
      };
      const light = color(board), dark = color(board + '.dark');
      assert.ok(light && dark, board);
      assert.ok(luminance(light) > luminance(dark), board);
    }
  }
});

test('the three themed bots have complete custom piece sets for both sides', async () => {
  const { LEVELS } = await import('../dist/game-core.js');
  const { pieceURL } = await import('../dist/piece-assets.js');
  const matchPieces = vm.createContext({ LEVELS, pieceURL, botBoardsEnabled: true, effectivePieceTheme: () => 'classic' });
  const lookup = source.slice(source.indexOf('function matchPieceImage('), source.indexOf('function materialHTML('));
  const image = vm.runInContext(lookup + '\nmatchPieceImage', matchPieces);
  for (const [level, theme] of [[20, 'ghost-reef'], [21, 'ink-cloud'], [22, 'storm-tide']]) {
    for (const color of ['w', 'b']) {
      for (const piece of 'pnbrqk') {
        const path = image(level, color, piece).split('?')[0];
        assert.equal(path, `pieces/${theme}/${color}${piece.toUpperCase()}.svg`);
        assert.match(readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8'), /^<svg /);
        assert.equal(image(3, color, piece), pieceURL('classic', color, piece));
      }
    }
  }
});

test('the Play preview switches opponent themes and restores the default board and pieces', async () => {
  const { LEVELS } = await import('../dist/game-core.js');
  const { pieceURL } = await import('../dist/piece-assets.js');
  const preview = { dataset: {}, innerHTML: '', querySelector: () => null };
  const scope = vm.createContext({
    LEVELS, pieceURL, Chess, state: {}, botBoardsEnabled: true, effectivePieceTheme: () => 'wood', $: () => preview,
    boardHTML: (_, options) => options.pieceImage('w', 'r'),
  });
  const helpers = [
    source.slice(source.indexOf('function matchPieceImage('), source.indexOf('function materialHTML(')),
    source.slice(source.indexOf('function gameSetupPreviewBoard('), source.indexOf('function gamePage()')),
  ];
  vm.runInContext(helpers.join('\n'), scope);
  for (const [level, theme, pieces] of [[20, 'ghost-reef', 'ghost-reef'], [21, 'ink-cloud', 'ink-cloud'], [22, 'storm-tide', 'storm-tide'], [3, undefined, 'wood']]) {
    vm.runInContext(`updateGameSetupPreview(${level})`, scope);
    assert.equal(preview.dataset.botBoard, theme);
    assert.equal(preview.innerHTML, pieceURL(pieces, 'w', 'r'));
  }
  scope.botBoardsEnabled = false;
  vm.runInContext('updateGameSetupPreview(20)', scope);
  assert.equal(preview.dataset.botBoard, undefined);
  assert.equal(preview.innerHTML, pieceURL('wood', 'w', 'r'));
  scope.botBoardsEnabled = true;
  vm.runInContext('updateGameSetupPreview(20)', scope);
  assert.equal(preview.dataset.botBoard, 'ghost-reef');
  assert.equal(preview.innerHTML, pieceURL('ghost-reef', 'w', 'r'));
});
