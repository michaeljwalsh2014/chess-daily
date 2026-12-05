import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');

test('Victory FX previews a choice while off and applies it after enabling', () => {
  const picker = {value: 'ocean'}, preview = {}, previewButton = {}, toggle = {}, status = {};
  const controls = {
    '#settings-victory-effect': picker,
    '.victory-preview': preview,
    '#preview-victory-effect': previewButton,
    '#toggle-victory-effects': toggle,
    '#victory-effect-status': status,
  };
  const saved = new Map(), previews = [];
  const context = vm.createContext({
    victoryEffect: 'off', victoryStyle: 'confetti',
    victoryEffects: {confetti: 'Confetti', gold: 'Gold sparks', ocean: 'Ocean spray'},
    localStorage: {setItem: (key, value) => saved.set(key, value)},
    celebrateVictory(style, target) {
      assert.equal(target, preview);
      previews.push(style);
      return true;
    },
  });
  vm.runInContext(app.slice(app.indexOf('function bindVictorySettings'), app.indexOf('function openGameSettings')), context);
  context.bindVictorySettings({querySelector: selector => controls[selector]});

  picker.onchange();
  assert.deepEqual(previews, ['ocean']);
  assert.equal(saved.get('chess-victory-effect'), 'off');
  assert.equal(toggle.textContent, 'Turn on Victory FX');
  toggle.onclick();
  assert.equal(status.textContent, 'Ocean spray is on.');
  assert.equal(saved.get('chess-victory-effect'), 'ocean');
  picker.value = 'gold';
  picker.onchange();
  assert.equal(saved.get('chess-victory-effect'), 'gold');
  toggle.onclick();
  assert.equal(saved.get('chess-victory-effect'), 'off');
  assert.equal(saved.get('chess-victory-style'), 'gold');
});

test('only a successful Victory FX purchase opens its settings', async () => {
  const handlers = [];
  const calls = [];
  const buttons = ['victory_effects', 'haunted_reef'].map(buyUnlock => ({dataset: {buyUnlock}}));
  let bought = true;
  const context = vm.createContext({
    $$: () => buttons, STORE_UNLOCKS: {victory_effects: {name: 'Victory Effects'}, haunted_reef: {name: 'Haunted Reef'}},
    updateWallet: async () => bought, view: 'store',
    openGameSettings: section => calls.push(section), render: () => calls.push('render'),
    toast: message => calls.push(message),
  });
  vm.runInContext(app.slice(app.indexOf("$$('[data-buy-unlock]')"), app.indexOf("$$('[data-buy-bot]')")), context);
  handlers.push(...buttons.map(button => button.onclick));
  await handlers[0]();
  assert.deepEqual(calls.splice(0), ['render', 'victory']);
  await handlers[1]();
  assert.deepEqual(calls.splice(0), ['Haunted Reef unlocked!', 'render']);
  bought = false;
  await handlers[0]();
  assert.deepEqual(calls, ['This unlock could not be purchased.', 'render']);
});
