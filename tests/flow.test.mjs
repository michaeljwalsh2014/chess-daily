import fs from 'node:fs';import {test} from 'node:test';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const annotationMarkup=src.slice(src.indexOf("function reviewDrawingKey("),src.indexOf("function cancelArrowGesture("));
const harness=src.slice(0,src.indexOf("$$('nav button').forEach(b=>b.onclick"))+annotationMarkup+`\nconst realSave=save;
render=()=>{};save=()=>true;flushTime=()=>{};
export function resignationAtStorageLimit() {
  const storage=globalThis.localStorage, previousSave=save, previousMode=saveWithoutCachedAnalysis;
  let persisted, attempts=0;
  state=normalize(null);
  const cached={reviewVersion:3,score:0};
  state.games=[{id:1,moves:['d4'],level:23,result:'loss',analysis:[cached]}];
  state.match={id:2,moves:['e4'],level:23,kind:MONTHLY_GAME,paused:true,analysis:[cached]};
  globalThis.localStorage={...storage,setItem(key,value){
    attempts++;
    if (value.includes('"analysis"')) throw new DOMException('Storage full','QuotaExceededError');
    persisted=JSON.parse(value);
  }};
  save=realSave;
  try {
    resignGame();
    return {persisted,attempts,inMemoryAnalysis:state.games[0].analysis};
  } finally {
    globalThis.localStorage=storage;
    save=previousSave;
    saveWithoutCachedAnalysis=previousMode;
  }
}
export function progressForReviewedWin(level,autoState){
  state=normalize(null);state.profile={startRating:1200};
  state.games=[{id:1,level,autoState,result:'win',moves:['e4','e5','Nf3'],
    startingAnalysis:{reviewVersion:3,move:{from:'e2',to:'e4'}},
    analysis:[{reviewVersion:3},{reviewVersion:3,move:{from:'b1',to:'c3'}},{reviewVersion:3}]}];
  recalculateAutoRating();
  return state.autoRating;
}
export function progressWithStaleEstimate() {
  state=normalize(null);
  state.profile={currentRating:1800,startRating:1800,goal:2200};
  state.autoRating={start:700,current:697,history:[]};
  state.games=[
    {id:1,kind:'game',level:16,result:'win',moves:['e4','e5']},
    {id:2,kind:'game',level:11,result:'loss',moves:['d4','d5']},
  ];
  recalculateAutoRating();
  return state.autoRating;
}
export function progressUsingBackgroundAnalysis() {
  state=normalize(null);
  state.profile={startRating:1800,goal:2200};
  const moves=['e4','e5','Nf3','Nc6','Bb5','a6','Ba4','Nf6','O-O','Be7','Re1','b5','Bb3','d6','c3','O-O'];
  const game={id:3,kind:'game',level:16,result:'win',moves};
  state.games=[game];
  recalculateAutoRating();
  const before=state.autoRating;
  game.startingAnalysis={reviewVersion:3,score:0};
  game.analysis=moves.slice(1).map(()=>({reviewVersion:3,score:0}));
  const pending=nextRatingAnalysisJob()?.step;
  game.analysis.push({reviewVersion:3,score:0});
  recalculateAutoRating();
  return {before,after:state.autoRating,pending,remaining:nextRatingAnalysisJob()};
}
export async function monthlyBotFlow() {
  state=normalize(null);
  globalThis.window = {scrollTo:()=>{}};
  inviteMembership=false;
  view=MONTHLY_GAME;
  const page=monthlyBotPage();
  startMonthlyBot();
  const firstGame=state.match;
  commitMove(firstGame, 'e4');
  startMonthlyBot(true);
  const restarted=state.match;
  for(const move of ['e4','f6','d4','g5','Qh5#']) commitMove(restarted,move);
  recordGame();
  const celebration = gamePage();
  await new Promise(resolve => setTimeout(resolve, SANTA_CELEBRATION_MS));
  const resultScreen = gamePage();
  inviteMembership=false;
  return {
    celebration, resultScreen, page, firstGame, restarted, games:state.games, checks:state.checks,
    rated:ratedGames(), backupValid:validBackup(state,new Set()),
  };
}
export function monthlyRapidFlow() {
  state=normalize(null);
  globalThis.window={scrollTo(){}};
  inviteMembership=true;
  view=MONTHLY_GAME;
  const page=monthlyBotPage();
  startMonthlyBot(false,null,'10');
  const first=state.match;
  const initialClock={...first.clock};
  commitMove(first,'e4');
  startMonthlyBot(true);
  const restarted=state.match;
  const restartClock={...restarted.clock};
  for(const move of ['e4','f6','d4','g5','Qh5#']) commitMove(restarted,move);
  recordGame();
  recordGame();
  const checked=todayGoals(state,dailyChecklistKey()).rapid;
  const day=dailyChecklistKey();
  delete state.checks[day].rapid;
  state.dailyActivity=null;
  restoreChecklist();
  inviteMembership=false;
  return {page,first,restarted,initialClock,restartClock,checked,recovered:todayGoals(state,day).rapid,
    games:state.games,rated:ratedGames()};
}
export function practiceBotClickFlow(puzzles) {
  state=normalize(null);
  state.profile={goal:1500,startRating:900};
  state.coach=newCoach(900);
  state.lastHomeBotLevel=2;
  view='training';
  bank=puzzles;
  puzzleMap=new Map(puzzles.map(p=>[p.id,p]));
  const p=puzzles[0], key=dailyChecklistKey();
  state.active={skill:p.skill,stage:'puzzles',results:[],puzzle:{id:p.id,cursor:0,seconds:10,mistakes:[],hints:0,done:false,moves:[],targetBefore:950}};
  state.dailyActivity={day:key,solved:['prior-1','prior-2'],earned:{},announced:{}};
  finishPuzzle(false);
  const rand=Math.random;
  globalThis.window={scrollTo(){}};
  try {
    Math.random=()=>0;
    const level=Number(activePage().match(/data-practice-bot="([0-9]+)"/)[1]);
    Math.random=()=>0.999;
    const rerolled=homeBotLevel();
    startPracticeBot(level);
    return {level,rerolled,view,match:state.match,pending:puzzleGoalChoicePending(),goal:todayGoals(state,key).puzzles};
  } finally { Math.random=rand;delete globalThis.window; }
}
export function practiceGoalFlow(puzzles) {
  state=normalize(null);
  state.profile={goal:1500,startRating:850};
  state.coach=newCoach(850);
  view='training';
  puzzleDelaySeconds=0;
  bank=puzzles;
  puzzleMap=new Map(puzzles.map(p=>[p.id,p]));
  const prompts=[];
  for(const [i,p] of puzzles.entries()){
    state.active={skill:p.skill,stage:'puzzles',results:[],puzzle:{id:p.id,cursor:0,seconds:10,mistakes:[],hints:0,done:false,moves:[],targetBefore:950}};
    finishPuzzle(i===1);
    prompts.push(puzzleGoalChoicePending());
    if(puzzleGoalChoicePending())ensurePuzzleAdvance();
  }
  const puzzlePage=activePage();
  const pendingTimer=puzzleAdvanceTimer;
  const puzzleGoal=todayGoals(state,dailyChecklistKey()).puzzles;
  globalThis.window={scrollTo(){}};
  try {
    chooseAfterPuzzleGoal(false);
    const exitView=view;
    view='learn';
    lessonState={index:0,phase:'complete',message:'You completed the skill!',attempt:[]};
    commitSkillCompletion(lessonState,lessonCurrent().lesson.id);
    const skillPage=lessonPage();
    const level=homeBotLevel();
    startPracticeBot(level);
    return {prompts,pendingTimer,puzzleGoal,puzzlePage,exitView,skillPage,level,match:state.match};
  } finally { delete globalThis.window; }
}
export function storeOwnershipFlow(){
  const wallet=newWallet(),date=rewardDate();
  wallet.entries.push({kind:'streak',date,coins:100});
  const read=readWallet,previousPlan=inviteMembership,previousTab=storeTab,previousTier=storeBotTier;
  readWallet=()=>wallet;
  inviteMembership=false;
  try {
    storeTab='bots';
    const allBotPages=()=>storeBotTiers.map(({id})=>{storeBotTier=id;return storePage()});
    const firstBotPages=allBotPages(),firstBots=firstBotPages.join('');
    storeTab='extras';
    const firstExtras=storePage();
    const offered=lineup(date).offers.filter(([level])=>!FREE_BOTS.includes(level));
    const level=offered[0][0], other=offered[1][0];
    const boughtBot=buyBot(wallet,{level,date});
    const boughtClock=buyUnlock(wallet,{id:'custom_clocks',date});
    const freeExtras=storePage(),botUsable=playableBot(level);
    storeTab='bots';
    const freeBots=allBotPages().join('');
    storeTab='boards';
    const freeBoards=storePage();
    const boughtFreeTheme=buyUnlock(wallet,{id:'storm-tide',date});
    const freeThemeUsable=allowedThemes(boardThemes,FREE_BOARDS)['storm-tide'];
    inviteMembership=true;
    const boughtTheme=buyUnlock(wallet,{id:'haunted_reef',date,membership:true});
    const proBoards=storePage(),themeUsable=allowedThemes(pieceThemes,FREE_PIECES)['ghost-reef'];
    storeTab='bots';
    const proBots=allBotPages().join('');
    storeTab='extras';
    const proExtras=storePage();
    return {firstBotPages,firstBots,firstExtras,freeBots,freeExtras,freeBoards,proBoards,proBots,proExtras,level,other,boughtBot,boughtClock,boughtTheme,botUsable,themeUsable,boughtFreeTheme,freeThemeUsable};
  } finally {
    readWallet=read;inviteMembership=previousPlan;storeTab=previousTab;storeBotTier=previousTier;
  }
}
export function boardFocusFlow(){
  state=normalize(null);state.profile={startRating:900,goal:1500};
  view='dashboard';boardFocus=false;
  const home=boardHomePage();
  globalThis.window={scrollTo(){}};
  toggleBoardFocus();
  const focusedHome=boardHomePage();
  beginMatch(makeMatch(2,'10'));
  commitMove(state.match,{from:'e2',to:'e4'},state.match.runningSince);
  const focusedGame=gamePage();
  const before=state.match;
  liveHistoryStep=0;
  toggleBoardFocus();
  toggleBoardFocus();
  const latest=liveHistoryStep;
  toggleBoardFocus();
  const regularGame=gamePage();
  return {home,focusedHome,focusedGame,regularGame,latest,sameGame:before===state.match,moves:state.match.moves};
}
export function resignationFlow(){state=normalize(null);state.match={moves:['e4'],level:2,paused:true,clock:{w:600,b:600},turn:'b'};resignGame();resignGame();return state;}export function challengeFlow(puzzles){state=normalize(null);state.coach=newCoach(800);state.profile={goal:1500};bank=puzzles;puzzleMap=new Map(bank.map(p=>[p.id,p]));toast=()=>{};adjustChallenge(100);const target=trainingCoach().target;const choices=Object.keys(SKILLS).map(k=>chooseTrainingPuzzle(k));selectedSkill='checkmates';beginSession();let p=puzzleMap.get(state.active.puzzle.id);for(let i=0;i<p.moves.length;i+=2){submitMove(uci(p.moves[i]));if(state.active.puzzle.done)break;}return {target,choices,next:trainingCoach().target};}export function run(p,moves=p.moves){replayStep=null;state=normalize(null);state.coach=newCoach(800);puzzleMap=new Map([[p.id,p]]);state.active={skill:p.skill,results:[],puzzle:{id:p.id,cursor:0,seconds:10,mistakes:[],hints:0,done:false,moves:[],targetBefore:950}};for(let i=0;i<moves.length;i+=2){submitMove(uci(moves[i]));if(state.active.puzzle.done)break;}return state.active;}export function practiceEndgame(id,moves,replies,attempt=[]){
  state=normalize(null);
  endgameDemo={id,phase:'try',attempt:[...attempt]};
  for(const [index,move] of moves.entries()){
    endgameTrySquare(move.slice(0,2));
    endgameTrySquare(move.slice(2,4));
    if(endgameWorker&&replies[index])endgameWorker.onmessage({data:{move:uci(replies[index])}});
  }
  return {demo:endgameDemo,board:endgamePracticeBoard(),completed:state.endgamesDone};
}
${src.slice(src.indexOf('function handleOpeningSquare('),src.indexOf('function handleBoardSquare('))}
function effectivePieceTheme(){return 'classic'}
export function setupQuickPlayFlow({ enabled, from = 'e2', to = 'e4', drag = false, manual = false }) {
  state=normalize(null);
  state.homeQuickPlay=enabled;
  state.match=null;
  readWallet=()=>newWallet();
  toast=()=>{};
  view='game';
  selectedSquare=null;
  const select = document.querySelector;
  document.querySelector = selector => ({
    '#game-level': { value: '3' },
    '#time-control': { value: '5' },
  })[selector] ?? null;
  try {
    const board = gameSetupPreviewBoard(3);
    if (drag) {
      selectedSquare=from;
      dragDropInProgress=true;
    } else handleOpeningSquare(from);
    const beforeMove = state.match;
    handleOpeningSquare(to);
    if (manual) startMatch();
    return { board, beforeMove, match: state.match, lastSetup: state.lastGameSetup };
  } finally {
    document.querySelector=select;
    dragDropInProgress=false;
  }
}
export function monthlyQuickPlayFlow({ enabled = true, member = true, drag = false, saved = false, active = false, to = 'e4' } = {}) {
  state = normalize(null);
  state.homeQuickPlay = enabled;
  state.match = null;
  inviteMembership = member;
  view = MONTHLY_GAME;
  selectedSquare = null;
  toast = () => {};
  if (saved) state.savedMonthlyMatch = {moves:['d4']};
  if (active) state.match = {moves:['Nf3']};
  const page = monthlyBotPage();
  if (drag) {
    selectedSquare = 'e2';
    dragDropInProgress = true;
  } else handleOpeningSquare('e2');
  const beforeMove = state.match;
  try {
    handleOpeningSquare(to);
    return {page, beforeMove, match:state.match, saved:state.savedMonthlyMatch};
  } finally {
    dragDropInProgress = false;
  }
}
export async function streakRewardFlow() {
  state = normalize(null);
  const now = new Date();
  const date = day => localDate(new Date(now.getFullYear(), now.getMonth() - 1, day));
  for (let day = 4; day <= 18; day++) {
    if (day !== 10) state.checks['daily:' + date(day)] = { puzzles: true };
  }
  const wallet = newWallet();
  wallet.entries.push({ kind: 'streak-redeem-purchase', date: date(4), coins: -7 });
  wallet.entries.push({ kind: 'streak-redeem-use', date: date(10), coins: 0 });
  readWallet = () => wallet;
  let saved;
  updateWallet = change => {
    saved = change(wallet);
    return Promise.resolve(saved);
  };
  toast = () => {};
  view = 'streak';
  streakScale = 'Days';
  streakOffset = -1;
  checkStreakReward();
  await new Promise(resolve => setImmediate(resolve));
  checkStreakReward();
  const oldTab=storeTab;
  storeTab='extras';
  const store=storePage();
  storeTab=oldTab;
  return { page: streakPage(), store, saved, entries: wallet.entries };
}
\n`;
// A temporary sibling module exercises the actual application move handler.
const file=new URL('../dist/.flow-harness.mjs',import.meta.url);fs.writeFileSync(file,harness);globalThis.document={addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[]};globalThis.localStorage={getItem:()=>null};const {run,challengeFlow,resignationFlow,resignationAtStorageLimit,boardFocusFlow,storeOwnershipFlow,practiceEndgame,progressForReviewedWin,progressWithStaleEstimate,progressUsingBackgroundAnalysis,setupQuickPlayFlow,monthlyQuickPlayFlow,streakRewardFlow,monthlyBotFlow,monthlyRapidFlow,practiceGoalFlow,practiceBotClickFlow}=await import(file.href);fs.unlinkSync(file);
test('every puzzle completes through the actual move handler, exactly once',()=>{const bank=JSON.parse(fs.readFileSync(new URL('../dist/puzzles.json',import.meta.url)));for(const p of bank){const d=run(p);assert.equal(d.puzzle.done,true,p.id);assert.equal(d.results.length,1,p.id);assert.equal(d.results[0].moves.filter((_,i)=>i%2===0).length,Math.ceil(p.moves.length/2),p.id)}});

test("Harder carries across all skills and clean solves still adapt",()=>{const bank=JSON.parse(fs.readFileSync(new URL("../dist/puzzles.json",import.meta.url)));const r=challengeFlow(bank);assert.equal(r.target,1050);for(const p of r.choices)assert.ok(p.rating>=r.target);assert.ok(r.next>r.target);});

test("resigning ends a paused game as a loss and saves it exactly once",()=>{const s=resignationFlow();assert.equal(s.match.result,"loss");assert.equal(s.match.reason,"You resigned");assert.equal(s.match.paused,false);assert.equal(s.games.length,1);assert.equal(s.games[0].result,"loss");assert.deepEqual(s.games[0].moves,["e4"]);});


test('a puzzle accepts a different forced mate in three that rejoins the original line',()=>{
  const puzzle={id:'alternate-mate',skill:'checkmates',fen:'7k/8/5K2/8/4Q3/8/8/8 w - - 0 1',rating:950,
    moves:['e4d5','h8h7','d5b7','h7g8','b7g7']};
  const alternative=['e4c6','h8h7','c6b7','h7g8','b7g7'];
  const result=run(puzzle,alternative);
  assert.equal(result.puzzle.done,true);
  assert.deepEqual(result.results[0].solution,alternative);
  assert.equal(result.results[0].clean,true);
  const stalemate=run(puzzle,['e4g6']);
  assert.equal(stalemate.puzzle.done,false);
  assert.equal(stalemate.puzzle.mistakes.length,1);
});

test('Queen and king teamwork accepts a different line and records actual checkmate',()=>{
  globalThis.Worker=class {postMessage(){} terminate(){}};
  const result=practiceEndgame('finish-outside-passer',['g6g7','e3f4','g7h8'],['h4h5','h5h4']);
  assert.equal(result.demo.phase,'complete');
  assert.equal(result.board.isCheckmate(),true);
  assert.deepEqual(result.completed,['finish-outside-passer']);
  assert.deepEqual(result.demo.attempt,['g6g7','h4h5','e3f4','h5h4','g7h8']);
});

test('the opposition practice accepts d5 to d6 and keeps playing from the resulting board',()=>{
  globalThis.Worker=class {postMessage(){} terminate(){}};
  const setup=['e4d4','e6d6','e3e4','d6e6','e4e5','e6f7','d4d5','f7e7','e5e6','e7e8'];
  const result=practiceEndgame('pawn-opposition',['d5d6'],['e8f8'],setup);
  assert.equal(result.board.get('d6').type,'k');
  assert.equal(result.board.get('f8').type,'k');
  assert.equal(result.board.turn(),'w');
  assert.equal(result.demo.phase,'try');
});

test('Progress uses the picker ratings for Reef Stalker and Chromejaw',()=>{
  for(const [level,expected] of [[17,1220],[18,1221]]){
    const rating=progressForReviewedWin(level);
    assert.equal(rating.history.at(-1).quality,50);
    assert.equal(rating.gameRating,expected,'reviewed win against bot '+level);
  }
});

test('Progress still uses the saved Auto strength and falls back for unknown opponents',()=>{
  assert.equal(progressForReviewedWin(8,{playerRating:1600}).gameRating,1219);
  assert.equal(progressForReviewedWin(999).gameRating,1210);
});


test('the Streak page distinguishes redeemed days and keeps past rewards unmarked', async () => {
  const { page, store, saved, entries } = await streakRewardFlow();
  assert.equal(saved, 30);
  assert.match(page, /src="images[/]streak-redeem[.]svg" alt=""/);
  assert.match(page, /data-goto="store">Visit store/);

  assert.deepEqual(entries.filter(entry => entry.kind === 'streak').map(entry => [entry.date.slice(-2), entry.coins]), [['11', 15], ['18', 15]]);
  assert.deepEqual([...page.matchAll(/streak-milestone"[^>]*>\s*<span aria-hidden="true">(\d+) ★/g)]
    .map(match => match[1]), []);
  assert.equal((page.match(/earned 15 streak coins/g) || []).length, 0);
  assert.match(page, /↻ Redeem used/);
  const redeemed = entries.find(entry => entry.kind === 'streak-redeem-use');
  const month = new Date(redeemed.date + 'T12:00:00').toLocaleString('en-US', {month:'long'});
  assert.ok(page.includes(`${month} 10, streak redeem used`));
  assert.match(store, /data-buy-streak-redeem\s*>Buy for 7 coins/);
});

test('Play Computer Quick Play uses the selected bot and clock for a legal opening move', t => {
  const previousWindow = globalThis.window;
  globalThis.window = { scrollTo() {} };
  t.after(() => { globalThis.window = previousWindow; });

  for (const drag of [false, true]) {
    const { board, beforeMove, match, lastSetup } = setupQuickPlayFlow({ enabled: true, drag });
    assert.match(board, /data-square="e2"/);
    assert.equal(beforeMove, null);
    assert.deepEqual(lastSetup, { level: 3, control: '5' });
    assert.deepEqual(match.moves, ['e4']);
    assert.deepEqual(match.clock, { w: 300, b: 300 });
    assert.equal(match.turn, 'b');
  }
  assert.equal(setupQuickPlayFlow({ enabled: true, to: 'e5' }).match, null);
  const disabled = setupQuickPlayFlow({ enabled: false });
  assert.doesNotMatch(disabled.board, /data-square=/);
  assert.equal(disabled.match, null);
  const manual = setupQuickPlayFlow({ enabled: false, manual: true }).match;
  assert.deepEqual(manual.moves, []);
  assert.equal(manual.control, '5');
  assert.equal(manual.level, 3);
});

test('Bot of the Month resets the board and saves a win without progress rewards', async () => {
  const { monthlyBot } = await import('../dist/monthly-bot.js');
  const { LEVELS } = await import('../dist/game-core.js');
  const realDate = globalThis.Date;
  globalThis.Date = class extends realDate {
    constructor(...args) {
      super(...(args.length ? args : ['2026-12-05T18:00:00Z']));
    }
  };
  try {
    const result = await monthlyBotFlow();
    assert.match(result.page, /id="santa-difficulty" class="bot-picker-value"/);
    assert.match(result.page, /Play unlimited/);
    assert.doesNotMatch(result.page, /with Pro|· Pro/);
    assert.match(result.celebration, /Ho ho ho!/);
    assert.match(result.celebration, /santa-cookie-bitten/);
    assert.doesNotMatch(result.celebration, /Review game/);
    assert.match(result.resultScreen, /Review game/);
    assert.doesNotMatch(result.resultScreen, /santa-celebration/);
    assert.match(result.page, /Santa Claus/);
    assert.match(result.page, /<option value="easier" >Easier · 225 Elo<\/option>/);
    assert.match(result.page, /<option value="normal" selected>Normal · 620 Elo<\/option>/);
    assert.match(result.page, /<option value="harder" >Harder · 1,060 Elo<\/option>/);
    assert.match(result.page, /pieces\/christmas\/wK.svg/);
    assert.notEqual(result.firstGame, result.restarted);
    assert.deepEqual(result.firstGame.moves, ['e4']);
    assert.equal(result.restarted.clock, null);
    assert.equal(result.restarted.result, 'win');
    assert.deepEqual(result.checks, {});
    assert.deepEqual(result.rated, []);
    assert.equal(result.games.length, 1);
    assert.equal(result.backupValid, true);
    assert.equal(LEVELS[monthlyBot('2026-12-31').level].name, 'Santa Claus');
    assert.notEqual(monthlyBot('2027-01-01').level, monthlyBot('2026-12-31').level);
  } finally {
    globalThis.Date = realDate;
    delete globalThis.window;
  }
});

test('monthly Quick Play starts the monthly game with the first move and respects existing games', t => {
  const previousWindow = globalThis.window;
  globalThis.window = {scrollTo() {}};
  t.after(() => { globalThis.window = previousWindow; });
  for (const [drag,member] of [[false,true],[true,true],[false,false]]) {
    const { page, beforeMove, match } = monthlyQuickPlayFlow({drag,member});
    assert.match(page, /data-square="e2"/);
    assert.equal(beforeMove, null);
    assert.deepEqual(match.moves, ['e4']);
    assert.equal(match.kind, 'monthly-bot');
    assert.equal(match.control, '0');
    assert.equal(match.turn, 'b');
  }
  assert.equal(monthlyQuickPlayFlow({to:'e5'}).match, null);
  for (const options of [{enabled:false}, {saved:true}, {active:true}]) {
    const { page, beforeMove, match } = monthlyQuickPlayFlow(options);
    assert.doesNotMatch(page, /data-square=/);
    assert.equal(match, beforeMove);
  }
});

test('monthly rapid starts and restarts with two ten-minute clocks and credits a win', t=>{
  const previousWindow=globalThis.window;
  t.after(()=>{globalThis.window=previousWindow;});
  const {page,first,restarted,initialClock,restartClock,checked,recovered,games,rated}=monthlyRapidFlow();
  assert.match(page,/Play custom/);
  assert.match(page,/Play unlimited/);
  assert.equal(first.control,'10');
  assert.equal(restarted.control,'10');
  assert.deepEqual(initialClock,{w:600,b:600});
  assert.deepEqual(restartClock,{w:600,b:600});
  assert.equal(checked,true);
  assert.equal(recovered,true);
  assert.equal(games.length,1);
  assert.equal(games[0].kind,'monthly-bot');
  assert.equal(games[0].result,'win');
  assert.deepEqual(rated,[]);
});

test('daily puzzle and skill completions offer a choice and a rating-matched game',()=>{
  const bank=JSON.parse(fs.readFileSync(new URL('../dist/puzzles.json',import.meta.url)));
  const flow=practiceGoalFlow(bank.slice(0,4));
  assert.deepEqual(flow.prompts,[false,false,false,true]);
  assert.equal(flow.pendingTimer,null);
  assert.equal(flow.puzzleGoal,true);
  assert.match(flow.puzzlePage,/Goal complete!/);
  assert.match(flow.puzzlePage,/Continue puzzles/);
  assert.match(flow.puzzlePage,/Try something else/);
  assert.match(flow.puzzlePage,/data-practice-bot/);
  assert.equal(flow.exitView,'checklist');
  assert.match(flow.skillPage,/Goal complete!/);
  assert.match(flow.skillPage,/Learn another skill/);
  assert.match(flow.skillPage,/Back to Home/);
  assert.equal(flow.match.level,flow.level);
  assert.equal(flow.match.control,'10');
});

test('the post-puzzle shortcut opens the displayed bot even when a fresh recommendation differs',()=>{
  const bank=JSON.parse(fs.readFileSync(new URL('../dist/puzzles.json',import.meta.url)));
  const result=practiceBotClickFlow(bank.slice(0,4));
  assert.notEqual(result.level,result.rerolled);
  assert.equal(result.view,'game');
  assert.equal(result.match?.level,result.level);
  assert.equal(result.match?.control,'10');
  assert.equal(result.pending,false);
  assert.equal(result.goal,true);
});

test('full screen follows Home quick play and neither it nor move history can abandon a game',()=>{
  const r=boardFocusFlow();
  assert.match(r.home,/data-board-focus>Full screen/);
  assert.match(r.focusedHome,/data-board-focus>Exit full screen/);
  assert.match(r.focusedGame,/data-board-focus>Exit full screen/);
  assert.match(r.regularGame,/data-board-focus>Full screen/);
  assert.match(r.regularGame,/id="resign-game"/);
  assert.doesNotMatch(r.regularGame,/save-end-game|Save & finish game/);
  assert.equal(r.latest,null);
  assert.equal(r.sameGame,true);
  assert.deepEqual(r.moves,['e4']);
});

test('the Store removes purchased bots, clock unlocks, and themes without removing their access',()=>{
  const r=storeOwnershipFlow();
  const offersByTier=r.firstBotPages.map(page=>[...page.matchAll(/data-buy-bot="(\d+)"/g)].map(match=>match[1]));
  assert.equal(offersByTier.length,4);
  for(const page of r.firstBotPages){
    assert.match(page,/data-buy-unlock="mystery_elo"/);
    assert.match(page,/class="store-bot-preview" data-store-theme="mystery-vault"/);
    assert.doesNotMatch(page,/matches your level|matched to your playing level/i);
  }
  assert.equal(offersByTier.filter(offers=>offers.includes(String(r.level))).length,1);
  assert.ok(r.boughtBot&&r.boughtClock&&r.boughtTheme);
  assert.match(r.firstBots,new RegExp('data-buy-bot="'+r.level+'"'));
  assert.doesNotMatch(r.freeBots,new RegExp('data-buy-bot="'+r.level+'"'));
  assert.match(r.freeBots,new RegExp('data-buy-bot="'+r.other+'"'));
  assert.match(r.firstExtras,/data-buy-unlock="custom_clocks"/);
  assert.doesNotMatch(r.freeExtras,/Custom time control|Your unlocked bots/);
  assert.match(r.freeExtras,/data-buy-streak-redeem/);
  assert.deepEqual([...r.freeBoards.matchAll(/data-buy-unlock="([^"]+)"/g)].map(match=>match[1]).sort(),
    ['christmas','crab-reef','ink-cloud','kelp-forest','riptide','storm-tide']);
  assert.doesNotMatch(r.proBoards,/Haunted Reef/);
  assert.match(r.freeBots,/data-store-tab="bots"/);
  assert.doesNotMatch(r.proBoards,/data-store-tab="bots"/);
  assert.match(r.proBots,/data-store-tab="boards" aria-pressed="true"/);
  assert.doesNotMatch(r.proBots,/data-store-tab="bots"|data-practice-bot=/);
  assert.match(r.proBoards,/Puffer Fort/);
  for(const name of ['Move Sounds','Clock Skins','Checkmate Effects','Bot Banter']){
    assert.ok(r.proExtras.includes(name));
    assert.ok(!r.freeExtras.includes(name));
  }
  assert.ok(r.botUsable&&r.themeUsable&&r.boughtFreeTheme&&r.freeThemeUsable);
});

test('Progress repairs a stale beginner estimate and counts strong opponents before review finishes', () => {
  const rating = progressWithStaleEstimate();
  assert.equal(rating.start, 1800);
  assert.ok(rating.history[1].value >= 1820);
  assert.ok(rating.current >= 1820);
});

test('Progress uses saved background game estimates without opening Game Review', () => {
  const {before,after,pending,remaining} = progressUsingBackgroundAnalysis();
  assert.equal(before.performanceCount, 0);
  assert.equal(pending, 16);
  assert.equal(remaining, null);
  assert.equal(after.performanceCount, 1);
  assert.equal(after.performanceAverage, 2600);
  assert.ok(after.current > before.current && after.current - before.current < 10);
});

test('resignation survives a full browser cache without losing saved games', () => {
  const {persisted,attempts,inMemoryAnalysis} = resignationAtStorageLimit();
  assert.equal(persisted.match.result, 'loss');
  assert.deepEqual(persisted.games.map(game => game.moves), [['d4'], ['e4']]);
  assert.deepEqual(persisted.games.map(game => game.result), ['loss', 'loss']);
  assert.ok(persisted.games.every(game => game.analysis === undefined));
  assert.equal(inMemoryAnalysis.length, 1);
  assert.ok(attempts >= 2);
});
