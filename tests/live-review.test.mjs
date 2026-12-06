import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { gameFrom } from '../dist/game-core.js';

const app = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const slice = (start, end) => app.slice(app.indexOf('function ' + start), app.indexOf('function ' + end));

test('live analysis saves each position for review, including an already recorded game', () => {
  const match = {id:1, moves:['e4'], clock:{w:300,b:300}};
  const state = {match, games:[]};
  const requests = [];
  let worker;
  const context = vm.createContext({
    state, gameFrom, view:'game', thinking:false, document:{hidden:false},
    setTimeout:() => 1, clearTimeout(){}, scheduleSave(){},
    Worker: class {
      constructor() { worker = this; }
      postMessage(data) { requests.push(data); }
      terminate() {}
    },
  });
  const modes = app.slice(app.indexOf('const reviewModes ='), app.indexOf('let premovesEnabled='));
  vm.runInContext(modes + slice('gameAnalysisAt', 'puzzleAttempts') + slice('readyReviewPosition', 'reviewAnalysisTarget'), context);
  const tick = () => vm.runInContext('prepareLiveReview()', context);
  const reply = score => worker.onmessage({data:{id:requests.at(-1).id, score, reviewVersion:3}});
  tick();
  assert.deepEqual(requests[0].history, []);
  reply(20);
  assert.equal(match.startingAnalysis.score, 20);
  tick();
  assert.deepEqual(requests[1].history, ['e4']);
  match.recorded = true;
  state.games.push({...match});
  reply(-10);
  assert.equal(state.games[0].analysis[0].score, -10);
  assert.equal(match.analysis[0].score, -10);
  tick();
  assert.equal(requests.length, 2);
});
