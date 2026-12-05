import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const source = (start, end) => app.slice(app.indexOf(start), app.indexOf(end));

test('settings deep links and arrow navigation show only the selected panel', () => {
  const ids = ['pieces', 'victory', 'gameplay', 'ranking', 'puzzles', 'layout'];
  const tabs = ids.map(id => ({
    id: 'settings-tab-' + id,
    getAttribute: () => 'settings-panel-' + id,
    setAttribute(name, value) { this[name] = value; },
    focus() { this.focused = true; },
  }));
  const panels = ids.map(id => ({id: 'settings-panel-' + id, querySelectorAll: () => []}));
  const dialog = {querySelectorAll: selector => selector === '[role="tab"]' ? tabs : panels};
  const context = vm.createContext({});
  vm.runInContext(source('function bindSettingsTabs', 'function openGameSettings'), context);

  assert.equal(context.bindSettingsTabs(dialog, 'victory'), tabs[1]);
  assert.deepEqual(panels.filter(panel => !panel.hidden), [panels[1]]);
  tabs[1].onkeydown({key: 'ArrowRight', preventDefault() {}});
  assert.deepEqual(panels.filter(panel => !panel.hidden), [panels[2]]);
  assert.equal(tabs[2].focused, true);
  assert.deepEqual(tabs.filter(tab => tab.tabIndex === 0 && tab['aria-selected'] === 'true'), [tabs[2]]);
  tabs[5].onclick();
  assert.deepEqual(panels.filter(panel => !panel.hidden), [panels[5]]);
});
