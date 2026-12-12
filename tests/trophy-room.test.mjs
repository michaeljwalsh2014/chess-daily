import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../dist/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const art = readFileSync(new URL('../dist/images/trophy-cups.svg', import.meta.url), 'utf8');

function room(entries = []) {
  const wallet = { entries: [...entries] };
  const starting = source.slice(source.indexOf('const trophyFact'),source.indexOf('function startTrophyAction'));
  const page = source.slice(source.indexOf('function trophiesPage'),source.indexOf('async function buyChallengePack'));
  const complete = source.slice(source.indexOf('function collectionComplete'),source.indexOf('function activityStoreHTML'));
  const context = vm.createContext({
    wallet, readWallet: () => wallet, hasPlan: () => false, view: 'game',
    updateWallet: async action => action(wallet), rewardDate: () => '2026-12-11',
    state: { games: [{level:8,result:'win'}], endgamesDone:['rook-box'], trophyFivePuzzles:true },
    LEVELS: { 2:{name:'Little Fish'},3:{name:'Big Fish'},4:{name:'Razor Teeth'} },
  });
  vm.runInContext(starting+complete+page+'\ntrophyNoticeOpen=true;',context);
  return {wallet, exec: str=>vm.runInContext(str,context)};
}
test('the dedicated tab ignores the old history and old automatic awards', async () => {
  const {wallet,exec}=room([
    {kind:'review',id:'old',coins:2},
    {kind:'trophy-earned',id:'explorer:auto',coins:0},
    {kind:'trophy-collection',id:'explorer',coins:5},
  ]);
  const initial=exec('trophiesPage()');
  assert.match(html, /data-nav-group="trophies"[^>]*>Trophies/);
  assert.match(initial, /0 of 12 earned/);
  assert.match(initial, /Auto Challenger/);
  assert.match(initial, /Coin reward already claimed/);
  assert.equal(wallet.entries.reduce((sum,e)=>sum+e.coins,0),7);
  await exec('checkTrophies()');
  assert.equal(wallet.entries.length,3);
});
test('a new win earns a trophy once and removes its challenge card', async () => {
  const {wallet,exec}=room();
  await exec("checkTrophies({type:'game',record:{kind:'game',level:8,result:'loss'}})");
  assert.equal(wallet.entries.length,0);
  for(let i=0;i<2;i++) await exec("checkTrophies({type:'game',record:{kind:'game',level:8,result:'win'}})");
  assert.equal(wallet.entries.filter(e=>e.kind==='trophy-earned-v2').length,1);
  const page=exec('trophiesPage()');
  assert.match(page,/1 of 12 earned/);
  assert.doesNotMatch(page,/Auto Challenger/);
  assert.match(page,/Puzzle Solver/);
});
test('only new qualified actions complete a collection; trophy artwork exists for every card and celebration', async () => {
  const {wallet,exec}=room();
  for (const id of exec("Object.values(trophyCollections).flatMap(c=>c.trophies.map(t=>t.art)).concat('collection')"))
    assert.ok(art.includes('id="'+id+'"'),id);
  await exec("checkTrophies({type:'puzzle',skill:'forks',revealed:true,streak:false})");
  assert.equal(wallet.entries.length,0);
  await exec("checkTrophies({type:'puzzle',skill:'forks',revealed:false,streak:false})");
  await exec("checkTrophies({type:'review'})");
  await exec("checkTrophies({type:'game',record:{kind:'game',level:8,result:'win'}})");
  assert.equal(exec('collectionComplete(trophyCollections.explorer,wallet)'),true);
  assert.match(exec('trophiesPage()'),/data-collection-claim="explorer"/);
  assert.equal(wallet.entries.filter(e=>e.kind==='trophy-celebration-v2').length,1);
});
