import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const notes = app.slice(app.indexOf('const releaseNotesVersion'), app.indexOf('function welcomePro()'));

function fixture(state = {profile: {}}) {
  const dialog = {open: false, showModal() { this.open = true; }};
  let modalOpen = false;
  let saved = 0;
  const context = vm.createContext({
    state, $: selector => selector === '#release-notes-dialog' ? dialog : modalOpen,
    save: () => { saved++; },
  });
  vm.runInContext(notes, context);
  return {
    dialog,
    open: automatic => vm.runInContext(`openReleaseNotes(${automatic})`, context),
    saves: () => saved,
    setOtherModal: value => { modalOpen = value; },
  };
}

test('automatic release notes appear once per release', () => {
  const f = fixture();
  f.open(true);
  assert.equal(f.dialog.open, true);
  assert.equal(f.saves(), 1);
  f.dialog.open = false;
  f.open(true);
  assert.equal(f.dialog.open, false);
});

test('the off switch suppresses announcements but allows opening them from Settings', () => {
  const f = fixture({profile: {}, showReleaseNotes: false});
  f.open(true);
  assert.equal(f.dialog.open, false);
  f.open(false);
  assert.equal(f.dialog.open, true);
});

test('an active match or another modal defers automatic notes', () => {
  const state = {profile: {}, match: {}};
  const f = fixture(state);
  f.open(true);
  assert.equal(f.dialog.open, false);
  delete state.match;
  f.setOtherModal(true);
  f.open(true);
  assert.equal(f.dialog.open, false);
  f.setOtherModal(false);
  f.open(true);
  assert.equal(f.dialog.open, true);
});
