import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const slice = (start, end) => app.slice(app.indexOf('function ' + start), app.indexOf('function ' + end));

function fixture(member) {
  const notices = [];
  const context = vm.createContext({
    view: 'dashboard', hasPlan: () => member, toast: text => notices.push(text),
    pauseRatingAnalysis() {}, requestReviewExit: () => false, flushTime() {}, render() {}, window: {scrollTo() {}},
  });
  vm.runInContext(slice('go(v,', 'render()') + slice('membershipPage()', 'coinsPage()'), context);
  vm.runInContext(app.split('\n').find(line => line.startsWith('function startArena()')), context);
  return {context, run: code => vm.runInContext(code, context), notices};
}

test('Standard players go to the Pro benefits from either Arena view or the start action', () => {
  const f = fixture(false);
  for (const action of ["go('arena')", "go('arena-live')", 'startArena()']) {
    f.run(action);
    assert.equal(f.context.view, 'membership');
  }
  assert.match(f.run('membershipPage()'), /Why upgrade to Pro\?/);
  assert.equal(f.notices.length, 3);
});

test('Pro players can open the Arena from their plan', () => {
  const f = fixture(true);
  f.run("go('arena')");
  assert.equal(f.context.view, 'arena');
  assert.match(f.run('membershipPage()'), /Open Bot Arena/);
  assert.deepEqual(f.notices, []);
});
