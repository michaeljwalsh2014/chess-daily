import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { rewardDate } from '../dist/daily-lineup.js';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const notes = app.slice(app.indexOf('const RELEASE_NOTES_URL'), app.indexOf('function welcomePro()'));
const date = '2026-12-05';

function fixture(state = {profile: {}}) {
  const dialog = {open: false, showModal() { this.open = true; }};
  const status = {};
  const list = {replaceChildren(...items) { this.items = items.map(i => i.textContent); }};
  let modalOpen = false;
  let saved = 0;
  let now = new Date('2026-12-05T22:00:00Z');
  let entry = {date, revision: 1, items: ['Today only']};
  let fetchNote = async () => ({ok:true, json:async () => entry});
  const context = vm.createContext({
    state, $: selector => ({
      '#release-notes-dialog': dialog,
      '#release-notes-status': status,
      '#release-notes-items': list,
      'dialog[open]': modalOpen,
    })[selector],
    save: () => { saved++; },
    fetch: (...args) => fetchNote(...args),
    rewardDate: () => rewardDate(now),
    view: 'dashboard',
    document: {createElement: () => ({})},
  });
  vm.runInContext(notes, context);
  return {
    dialog, status, list,
    open: (automatic = true) => vm.runInContext(`openReleaseNotes(${automatic})`, context),
    saves: () => saved,
    setOtherModal: value => { modalOpen = value; },
    setEntry: value => { entry = value; },
    setTime: value => { now = new Date(value); },
    setView: value => { context.view = value; },
    setFetch: value => { fetchNote = value; },
  };
}

test('shows one daily note once per revision, with same-day revisions replacing the rendered list', async () => {
  const state = {profile: {}};
  const f = fixture(state);
  await Promise.all([f.open(), f.open()]);
  assert.equal(f.dialog.open, true);
  assert.equal(f.status.textContent, 'December 5, 2026');
  assert.equal(f.list.items.join(), 'Today only');
  assert.equal(state.seenReleaseNotes, date + '-r1');
  f.dialog.open = false;
  await f.open();
  assert.equal(f.dialog.open, false);
  f.setEntry({date, revision: 2, items: ['Updated list']});
  await f.open();
  assert.equal(f.dialog.open, true);
  assert.equal(f.saves(), 2);
  assert.equal(f.list.items.join(), 'Updated list');
});

test('Central midnight retires the old note; next day only shows a fresh note', async () => {
  const f = fixture();
  f.setTime('2026-12-06T05:59:59Z');
  await f.open();
  assert.equal(f.dialog.open, true);
  f.dialog.open = false;
  f.setTime('2026-12-06T06:00:00Z');
  await f.open();
  assert.equal(f.dialog.open, false);
  await f.open(false);
  assert.equal(f.status.textContent, 'No new updates today.');
  assert.equal(f.list.hidden, true);
  assert.equal(f.list.items.length, 0);
  assert.equal(f.saves(), 1);
  f.dialog.open = false;
  f.setEntry({date:'2026-12-06', revision:1, items:['Tomorrow only']});
  await f.open();
  assert.equal(f.dialog.open, true);
  assert.equal(f.list.items.join(), 'Tomorrow only');
});

test('respects the off switch, but Settings can open today’s note', async () => {
  const f = fixture({profile: {}, showReleaseNotes: false});
  await f.open();
  assert.equal(f.dialog.open, false);
  await f.open(false);
  assert.equal(f.dialog.open, true);
});

test('defers automatic notes during an active match, away from Home, or with another modal', async () => {
  const state = {profile: {}, match: {}};
  const f = fixture(state);
  await f.open();
  assert.equal(f.dialog.open, false);
  state.match.result = 'win';
  f.setView('games');
  await f.open();
  assert.equal(f.dialog.open, false);
  f.setView('dashboard');
  f.setOtherModal(true);
  await f.open();
  assert.equal(f.dialog.open, false);
  f.setOtherModal(false);
  await f.open();
  assert.equal(f.dialog.open, true);
});

test('missing, invalid, future-dated and empty notes never trigger a popup', async () => {
  const f = fixture();
  for (const entry of [null, {date}, {date, revision:1, items:[]},
    {date:'2026-12-06', revision:1, items:['Not yet']}, {date, revision:1, items:[' ']}]) {
    f.setEntry(entry);
    await f.open();
    assert.equal(f.dialog.open, false);
  }
  f.setFetch(async () => { throw Error('offline'); });
  await f.open();
  assert.equal(f.dialog.open, false);
  assert.equal(f.saves(), 0);
});

test('shipped announcement has a valid day, revision, and short bullet list', () => {
  const note = JSON.parse(readFileSync(new URL('../dist/release-notes.json', import.meta.url), 'utf8'));
  const atNoon = new Date(note.date + 'T12:00:00Z');
  assert.equal(rewardDate(atNoon), note.date);
  assert.ok(Number.isSafeInteger(note.revision) && note.revision > 0);
  assert.ok(Array.isArray(note.items) && note.items.length > 0 && note.items.length <= 7);
  assert.ok(note.items.every(item => typeof item === 'string' && item.trim() && item.length <= 220));
  assert.equal(new Set(note.items).size, note.items.length);
});
