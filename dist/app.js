import {loadMembershipInvite} from './membership-invite.js?v=20261207-shareable-pro';
import {openProWelcome} from './pro-welcome.js';
import {santaCelebrationHTML,SANTA_CELEBRATION_MS} from './santa-celebration.js';
import {monthlyBot,MONTHLY_GAME,SANTA_LEVEL,SANTA_RATINGS,SANTA_GIFT_DATE,SANTA_GIFT_COINS,santaGiftClaimed,awardSantaGift} from './monthly-bot.js?v=20261209-santa-ratings';
import {christmasActive,halfPriceBots,BOT_OFFER_EXPIRATIONS,lineup,rewardDate} from './daily-lineup.js?v=20261227-carols';
import {CHECKLIST_REWARD, checklistRewardEarned, awardChecklist, FREE_BOTS,FREE_BOARDS,FREE_PIECES,FREE_REVIEW_LIMIT,newWallet,balance,reviewCount,reviewedForCoins,reviewQualifies,awardReview,startChallenge,awardChallenge,assignedChallengeBot,challengeBotFits,challengeNormalBot,rematchOpponent,wonChallenge,challengeCoinsEarned,triedChallenge,availableChallengeRound,boughtRematch,buyRematch,CHALLENGE_REWARDS,REMATCH_COST,REMATCH_REWARD,STREAK_REWARD,awardStreakMilestones,STREAK_REDEEM_PRICE,STREAK_REDEEM_LIMIT,streakRedeemCount,buyStreakRedeem,redeemedStreakDays,pendingStreakRedeems,applyStreakRedeems,buyBot,STORE_UNLOCKS,ownsUnlock,buyUnlock,dynamiteCount,dynamitePrice,buyDynamite,spendDynamite,awardMysteryBotWin,TOURNAMENT_ENTRY_COST,TOURNAMENT_ROUNDS,tournamentLineup,tournamentStatus,enterTournamentRun,settleTournamentRound} from './coins.js?v=20261227-carols';
import {recommendedBotsForClock, recommendationClockGroup, recommendationRatings, challengeBotForRating, dailyChallengeLineup, quickPlayBotLevel} from './bot-recommendations.js?v=20261227-carols';
import {CUSTOM_CLOCK_MIN_SECONDS,CUSTOM_CLOCK_MAX_MINUTES,CUSTOM_CLOCK_MAX_INCREMENT,customClockKey,customClockInfo} from './custom-clock.js?v=20261206';
import {botNewBadgeUntil,launchedBotKeys} from './bot-newness.js?v=20261227-carols';
import {todayGoals, recoverDailyGoals, awardGoal, undoGoal, countPuzzle, restorePuzzleSolves, rapidGameWon, rapidClockHint, celebrateGoal, celebrateVictory} from './daily-goals.js?v=20261212-rapid-clock-hint';
import {forcedMateLine} from './puzzle-mate.js';
import {learnGame,learnMoveChoice,positionKey as learningPositionKey} from './megalodon-learning.js?v=20261116-background-learning';
import {materialSummary} from './material.js?v=20261115-material';
import {patchGameView,syncBoard} from './game-view.js?v=20261228-visible-pieces';
import {pieceURL,preloadPieces,pieceHTML,pieceImageSource,pieceFallbackSource,markPieceReady,refreshPieceReadiness} from './piece-assets.js?v=20261228-visible-pieces';
// Image events do not bubble; catch them before the first board is rendered.
document.addEventListener('load',event=>markPieceReady(event.target),true);
document.addEventListener('error',event=>{if(event.target?.classList?.contains('piece-img'))event.target.removeAttribute('data-piece-ready')},true);
import {EXTRA_SKILLS} from './skill-lessons.js?v=100';
let arrowGesture=null,liveDrawing=null,puzzleDrawing=null;const reviewDrawings=new Map();
let liveHistoryStep=null, portraitMovesOpen=false;
let dragGesture=null,suppressBoardClick=false,dragDropInProgress=false;
let touchPress=null,handledTouchBoard=null;
import {autoStartingState} from './auto-profile.js?v=20261114-1';
let lessonStartMode='watch';try{lessonStartMode=localStorage.getItem('chess-lesson-start')==='practice'?'practice':'watch'}catch{}
let demonstrationSpeed=1;try{const speed=Number(localStorage.getItem('chess-demonstration-speed'));if([.5,1,1.5,2].includes(speed))demonstrationSpeed=speed}catch{}
import {ENDGAME_DEMOS} from './endgame-demos.js?v=20261122-endgame-plans';
import {moveGrade,evaluation,whiteScore,moveInsight,gamePerformance,reviewDisplayElo} from './review-core.js?v=20261217-strong-review';
import {Chess,DEFAULT_POSITION} from './vendor/chess.js';
import {LEVELS,CONTROLS,ENDGAMES,PRACTICAL_ENDGAMES,botTiming,resultMessage,executePremove,pendingPremoves,clearPremoves,queuePremove,premoveBoard,gameFrom,dynamitePosition,settleClock,commitMove,gameSummary,moveNotes} from './game-core.js?v=20261227-carols';
import {canSaveForLater,isTemporaryPause,savedGameSnapshot,resumeSavedGameSnapshot} from './save-game.js';
import {SKILLS,LESSONS,clamp,startingTarget,newCoach,adapt,recommendSkill,pickPuzzle,positionKey,lessonFor,weekKey,localDate,practiceDates,dailyStreak,streakHistory,nextStreakRewardDate,normalize,validBackup} from './core.js?v=20261213-save-later';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US'), duration=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'),clockDisplay=n=>n<10?'0:'+String(Math.floor(Math.max(0,n))).padStart(2,'0')+'.'+String(Math.floor(Math.max(0,n)%1*1000)).padStart(3,'0'):duration(Math.floor(n));
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},glyph={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
const tasks=[['puzzles','Solve three puzzles','10 min'],['rapid','Win a rapid game (try 10 min)','15 + 10'],['review','Review one game','10 min'],['endgame','Practice an endgame','10 min']];
let puzzleAdvanceTimer=null,puzzleAdvanceCount=3;
const storeThemes = Object.entries(STORE_UNLOCKS).filter(([, offer]) => offer.theme);
const isStoreTheme = key => storeThemes.some(([, offer]) => offer.theme === key);
const boardThemes={classic:'Classic',green:'Green',blue:'Ocean Blue',slate:'Slate',walnut:'Walnut',sandstone:'Sandstone',forest:'Forest'};
let appearanceMode='system';try{const saved=localStorage.getItem('chess-appearance');if(['system','light','dark'].includes(saved))appearanceMode=saved}catch{}
const pieceThemes={classic:'Classic',wood:'Wood',tournament:'Tournament',glass:'Glass',marble:'Marble',castle:'Castle Guard'};
let pieceTheme='classic';try{const saved=localStorage.getItem('chess-piece-theme');if(pieceThemes[saved]||isStoreTheme(saved))pieceTheme=saved}catch{}
const botListLabels = {
  recommended: 'Recommended', easy: 'Easy', advanced: 'Advanced',
  master: 'Master', new: 'New bots', custom: 'Custom', all: 'All bots',
};
let botListMode = 'recommended';
const favoriteBotLimit = 15;
let favoriteBots = [];
try {
  const saved = JSON.parse(localStorage.getItem('chess-favorite-bots'));
  if (Array.isArray(saved)) favoriteBots = [...new Set(saved.filter(key => typeof key === 'string'))].slice(0, favoriteBotLimit);
} catch {}
const botListDefaults = {recommended: 3, new: 3};
const botListSizes = {...botListDefaults};
function botListSize(mode) { return botListSizes[mode]; }
function setBotListSize(mode, raw) {
  const count = Number(raw);
  if (!Object.hasOwn(botListDefaults, mode) || !Number.isInteger(count) || count < 3 || count > 10) return;
  botListSizes[mode] = count;
}
try {
  const savedSizes = JSON.parse(localStorage.getItem('chess-bot-list-sizes'));
  for (const mode of Object.keys(botListDefaults)) setBotListSize(mode, savedSizes?.[mode]);
} catch {}

try {
  const savedMode = localStorage.getItem('chess-list-mode');
  if (Object.hasOwn(botListLabels, savedMode)) botListMode = savedMode;
} catch {}
preloadPieces(pieceTheme).catch(()=>{});
let pieceThemeRequest=0;
async function selectPieceTheme(theme){if(!allowedThemes(pieceThemes,FREE_PIECES)[theme])return;const request=++pieceThemeRequest;try{await preloadPieces(theme);if(request!==pieceThemeRequest)return;pieceTheme=theme;try{localStorage.setItem('chess-piece-theme',theme)}catch{}updateSettingsPreview();render()}catch{if(request!==pieceThemeRequest)return;const picker=$('#settings-pieces')||$('#piece-theme');if(picker){picker.value=pieceTheme;updateBotPicker(picker)}toast('The piece set could not finish loading. Please try again.')}}
let puzzleDelaySeconds=3;try{const saved=localStorage.getItem('chess-puzzle-delay-seconds');if(saved!==null&&/^[0-5]$/.test(saved))puzzleDelaySeconds=Number(saved);else if(saved===null&&localStorage.getItem('chess-skip-puzzle-delay')==='on')puzzleDelaySeconds=0}catch{}
const reviewModes = {
  quick: {label:'Quick', budget:180, liveBudget:180},
  normal: {label:'Normal', budget:400, liveBudget:350},
  hard: {label:'Think Hard', budget:1400, liveBudget:400},
};
function reviewMode() {
  return Object.hasOwn(reviewModes, state.reviewMode) ? state.reviewMode : 'normal';
}
let premovesEnabled=true;try{premovesEnabled=localStorage.getItem('chess-premoves')!=='off'}catch{}
let boardTheme='green';try{const saved=localStorage.getItem('chess-board-theme');if(boardThemes[saved]||isStoreTheme(saved))boardTheme=saved}catch{}
let randomThemesEnabled=false, dailyThemeChoice=null;
try { randomThemesEnabled=localStorage.getItem('chess-random-themes')==='on'; } catch {}
let dislikedThemePairs=[];
try { const saved=JSON.parse(localStorage.getItem('chess-disliked-theme-pairs')||'[]'); if(Array.isArray(saved))dislikedThemePairs=saved.filter(value=>typeof value==='string'); } catch {}
let lessonState=null,lessonTimer=null;
const GUIDED_LESSONS=[{id:'rook-box',title:'Checkmate with a rook',intro:'Use your rook and king together to trap the king at the edge.'},{id:'queen-box',title:'Checkmate with a queen',intro:'Use the queen to limit escape squares, with help from your king.'},{id:'two-bishops',title:'Checkmate with two bishops',intro:'Coordinate both bishops with your king to cover the escape squares.'},{id:'pawn-race',title:'Promote a pawn',intro:'Guide a pawn to the last rank and turn it into a queen.'},{"id": "two-rooks", "title": "Checkmate with two rooks", "intro": "Use your rooks like a ladder: cut off escape squares and finish along the edge."},{"id": "connected-pawns", "title": "Advance connected passed pawns", "intro": "Support two neighboring pawns with your king and help them promote together."},{"id": "queen-vs-pawn", "title": "Stop a pawn with your queen", "intro": "Use checks and your king to stop a dangerous pawn, then finish with checkmate."},{"id": "rook-and-pawn", "title": "Support a passed pawn with a rook", "intro": "Cut off the enemy king with your rook while your pawn advances safely."},{"id": "outside-passer", "title": "Win with an outside passed pawn", "intro": "Use a pawn far from the enemy king to win the promotion race."},{"id": "back-rank-mate", "title": "Spot a back-rank checkmate", "intro": "Look for a king trapped behind its own pawns, then bring your rook to the back rank."}];
GUIDED_LESSONS.push(...EXTRA_SKILLS.sort((a,b)=>a.rating-b.rating));
let endgameDemo=null,endgameDemoTimer=null,endgameWorker=null;
let inviteMembership=false;
let arenaMatch=null,arenaWorker=null,arenaTimer=null,arenaToken=0,state,bank=[],legacy=[],puzzleMap=new Map(),view='dashboard',layoutMode='auto',selectedSkill=null,selectedSquare=null,flipped=false,paused=false,feedback=null,replayStep=null,review=null,journalFilter='all',pendingPromotion=null,lastTick=Date.now(),toastTimeout;
try{state=normalize(JSON.parse(localStorage.getItem('chess-daily')))}catch{state=normalize(null)}
initializeAutoRating();
try{layoutMode=['auto','iphone','ipad','computer'].includes(localStorage.getItem('chess-layout'))?localStorage.getItem('chess-layout'):'auto'}catch{}
let pendingSave = null;
let audioContext=null;
let soundEffectsEnabled=true;try{soundEffectsEnabled=localStorage.getItem('chess-sound-effects')!=='off'}catch{}
let arenaThemes = true;
try { arenaThemes = localStorage.getItem('chess-arena-themes') !== 'off'; } catch {}
let botBoardsEnabled = true;
try { botBoardsEnabled = localStorage.getItem('chess-bot-boards') !== 'off'; } catch {}
let powerUpsEnabled = false, dynamiteArmed = false, dynamitePending = false;
try { powerUpsEnabled = localStorage.getItem('chess-power-ups') === 'on'; } catch {}
const heardGames=new WeakMap();
const victoryEffects = { confetti: 'Confetti', gold: 'Gold sparks', ocean: 'Ocean spray' };
let victoryEffect = 'off', victoryStyle = 'confetti';
try {
  const storedEffect = localStorage.getItem('chess-victory-effect');
  const storedStyle = localStorage.getItem('chess-victory-style');
  if (Object.hasOwn(victoryEffects, storedStyle)) victoryStyle = storedStyle;
  if (Object.hasOwn(victoryEffects, storedEffect)) victoryEffect = victoryStyle = storedEffect;
} catch {}
let santaVoice=null, santaCelebration=null;

function loadSantaVoice(context) {
  if (!santaVoice) {
    santaVoice = fetch(new URL('./audio/santa-ho-ho-ho.wav?v=20261205-cheerful-laugh', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error('Santa voice unavailable');
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .catch(() => { santaVoice = null; return null; });
  }
  return santaVoice;
}

function santaGiftReceiptHTML(coins) {
  return `<div class="santa-gift-receipt"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M8 21h32v22H8z" fill="#bd3538"/><path d="M21 21h6v22h-6z" fill="#f2ca68"/><path d="M5 15h38v8H5z" fill="#d74643"/><path d="M21 15h6v8h-6z" fill="#ffe29a"/><path d="M24 15c-7 0-15-2-14-8 1-5 10-4 14 8Zm0 0c7 0 15-2 14-8-1-5-10-4-14 8Z" fill="#f2ca68" stroke="#8d302d" stroke-width="2" stroke-linejoin="round"/><path d="M8 43h32" stroke="#822f30" stroke-width="3" stroke-linecap="round"/></svg><div class="santa-gift-copy"><strong>Santa gave you a gift!</strong><span>${coins} coins earned</span></div><b class="santa-gift-amount">+${coins}</b></div>`;
}

function stopSantaCelebration() {
  const celebration = santaCelebration;
  if (!celebration) return;
  santaCelebration = null;
  clearTimeout(celebration.timer);
  try { celebration.voice?.stop(); } catch {}
}

function startSantaCelebration(game) {
  const celebration = {game};
  santaCelebration = celebration;
  celebration.timer = setTimeout(() => {
    stopSantaCelebration();
    if (view === 'game' && state.match === game) {
      sound('win');
      render();
    }
  }, SANTA_CELEBRATION_MS);
  const context = audioContext;
  if (!soundEffectsEnabled || context?.state !== 'running') return;
  loadSantaVoice(context).then(buffer => {
    if (!buffer || santaCelebration !== celebration || !soundEffectsEnabled || context.state !== 'running') return;
    const voice = context.createBufferSource();
    voice.buffer = buffer;
    voice.connect(context.destination);
    celebration.voice = voice;
    voice.start();
  }).catch(()=>{});
}

function unlockSound(){if(!soundEffectsEnabled)return;try{audioContext||=new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});if(view==='game'&&state.match?.level===SANTA_LEVEL)loadSantaVoice(audioContext)}catch{}}
document.addEventListener('pointerdown',unlockSound,{passive:true});document.addEventListener('keydown',unlockSound);
function sound(kind='move',delay=0,preview=''){if(!soundEffectsEnabled||!audioContext||audioContext.state!=='running')return;try{const t=audioContext.currentTime+delay;const note=(hz,start,length,volume,type='sine')=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type=type;oscillator.frequency.setValueAtTime(hz,start);gain.gain.setValueAtTime(volume,start);gain.gain.exponentialRampToValueAtTime(.001,start+length);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(start);oscillator.stop(start+length)};if(kind==='move'&&playStoreMoveSound(preview||selectedStoreExtra('sound'),note,t))return;if(kind==='low-time'){note(880,t,.12,.1,'triangle');note(660,t+.16,.18,.1,'triangle')}else if(kind==='invalid'){note(160,t,.16,.08,'sawtooth')}else if(kind==='win'){note(100,t,.25,.22);[523,659,784,1047].forEach((hz,i)=>note(hz,t+.08+i*.10,.3,.10,'triangle'))}else if(kind==='end'){note(440,t,.18,.08);note(330,t+.12,.25,.08)}else{note(650,t,.035,.10,'triangle');note(180,t,.06,.16)}}catch{}}
function gameSounds(record,arena=false){if(!record)return;const previous=heardGames.get(record),count=record.moves.length;heardGames.set(record,{count,result:record.result});if(!previous)return;for(let i=0;i<Math.min(2,Math.max(0,count-previous.count));i++)sound('move',i*.07);if(record.result&&!previous.result&&santaCelebration?.game!==record){sound(record.result==='win'||arena&&record.winner?'win':'end',.12);if(!arena&&record.result==='win'&&view==='game'){
  const effect=record.reason==='Checkmate'&&selectedStoreExtra('mate');
  if(effect) showStoreMateEffect(effect,$('.game-board'));
  else if(victoryEffect!=='off'&&hasProExtra('victory_effects'))celebrateVictory(victoryEffect);
}}}
function applyAppearance(){const dark=appearanceMode==='dark'||(appearanceMode==='system'&&!!window.matchMedia?.('(prefers-color-scheme: dark)').matches);document.body.classList.toggle('dark-mode',dark);document.documentElement.style.colorScheme=dark?'dark':'light';document.querySelectorAll('meta[name="theme-color"]').forEach(meta=>{meta.media='all';meta.content=dark?'#111a15':'#254d3b'})}
const appearanceMedia=typeof window==='undefined'?null:window.matchMedia?.('(prefers-color-scheme: dark)');appearanceMedia?.addEventListener('change',()=>{if(appearanceMode==='system')applyAppearance()});
function applyLayoutMode() {
  if (randomThemesEnabled) dailyRandomTheme();
  applyAppearance();
  const width = document.documentElement.clientWidth || window.innerWidth;
  const device = globalThis.navigator;
  const iphone = /iPhone|iPod/i.test(device?.userAgent || '');
  const ipad = /iPad/i.test(device?.userAgent || '') ||
    (device?.platform === 'MacIntel' && device.maxTouchPoints > 1);
  const reviewingGame = view === 'games' && reviewGameIndex != null;
  const tabletBoardHome = view === 'dashboard' && state.profile && homePageStyle() === 'board';
  const gameSetup = view === 'game' && !state.match;
  const tabletGame = view === 'game' && !!state.match;
  const tabletMonthlyBot = view === MONTHLY_GAME;
  const useIpadLayout = ipad && (reviewingGame || (width >= 680 && (tabletBoardHome || tabletGame || tabletMonthlyBot)) || (width >= 680 && gameSetup));
  const automaticLayout = useIpadLayout ? 'ipad' :
    (iphone || width <= 760) ? 'iphone' : width <= 1150 ? 'ipad' : 'computer';
  const effectiveLayout = layoutMode === 'auto' ? automaticLayout : layoutMode;
  document.body.classList.toggle('ipad-home-fit', effectiveLayout === 'ipad' && (ipad || layoutMode === 'ipad'));
  document.body.dataset.boardTheme = effectiveBoardTheme();
  document.body.dataset.pieceTheme = effectivePieceTheme();
  document.body.classList.toggle('ipad-game', effectiveLayout === 'ipad' && view === 'game' && !!state.match);
  for (const mode of ['iphone', 'ipad', 'computer']) {
    document.body.classList.toggle('layout-' + mode, mode === effectiveLayout);
  }
  const desktopBotSearch = $('#desktop-bot-search');
  if (desktopBotSearch) desktopBotSearch.hidden = effectiveLayout !== 'computer';
  arrangeGameSetup();
  document.body.classList.toggle('computer-playing', (view === 'game' && !!state.match) || view === 'arena-live');
  $$('[data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === layoutMode)));
}
let saveWithoutCachedAnalysis = false;

function isStorageQuotaError(error) {
  return error?.name === 'QuotaExceededError' || error?.name === 'NS_ERROR_DOM_QUOTA_REACHED';
}

function writeTrainingState(next) {
  const omitAnalysis = ({analysis, startingAnalysis, ...game}) => game;
  const snapshot = saveWithoutCachedAnalysis ? {
    ...next,
    games: next.games?.map(omitAnalysis),
    match: next.match ? omitAnalysis(next.match) : next.match,
    savedMonthlyMatch: next.savedMonthlyMatch ? omitAnalysis(next.savedMonthlyMatch) : next.savedMonthlyMatch,
    savedGame: next.savedGame ? omitAnalysis(next.savedGame) : next.savedGame,
  } : next;
  localStorage.setItem('chess-daily', JSON.stringify(snapshot));
}

function save(next=state,errorMessage='Your browser could not save. Please export a backup before leaving.'){
  try {
    try {
      writeTrainingState(next);
    } catch (error) {
      if (!isStorageQuotaError(error) || saveWithoutCachedAnalysis) throw error;
      saveWithoutCachedAnalysis = true;
      writeTrainingState(next);
    }
    if (pendingSave !== null) clearTimeout(pendingSave);
    pendingSave = null;
    return true;
  } catch { toast(errorMessage,true); return false; }
}
function scheduleSave() {
  if (pendingSave !== null) return;
  pendingSave = setTimeout(() => {
    pendingSave = null;
    save();
  }, 4000);
}
function toast(message,persistent=false,placement='bottom'){
  clearTimeout(toastTimeout);
  const notice=$('#toast');
  notice.dataset.placement=placement;
  notice.textContent=message;
  notice.style.display='block';
  if(!persistent)toastTimeout=setTimeout(()=>notice.style.display='none',4500);
}
function enteredStartingRating() {
  return state.profile?.currentRating ?? state.profile?.startRating ?? state.ratings[0]?.value ?? null;
}
function currentRating() {
  const entered = enteredStartingRating();
  return entered != null && state.autoRating?.start !== entered ? entered
    : state.autoRating?.current ?? entered;
}
function ratingStartingPoint() {
  return enteredStartingRating() ?? state.autoRating?.start ?? null;
}
function initializeAutoRating(){const start=ratingStartingPoint();if(start==null)return;if(!state.autoRating)state.autoRating={start,current:start,history:[{date:'Starting point',value:start}]};}
function skillCoach(skill){state.coach||=newCoach(currentRating());return state.coach[skill]}
function progressPercent(){let r=currentRating(),start=ratingStartingPoint(),goal=state.profile?.goal||1500;return r==null||start==null||goal<=start?0:clamp((r-start)/(goal-start)*100,0,100)}
function relativeTime(seconds){return seconds<60?Math.round(seconds)+' sec':(seconds/60).toFixed(1)+' min'}
const NAV_GROUPS={home:{label:'Home',defaultView:'dashboard',items:[]},play:{label:'Play',defaultView:'game',items:[['streak','Streak'],['game','Play computer'],['training','Puzzles'],['arena','Bot Arena'],['games','Game review'],['challenge','Beat the Bot']]},learn:{label:'Learn',defaultView:'endgames',items:[['endgames','Endgames'],['progress','Progress']]},featured:{label:'Featured',defaultView:MONTHLY_GAME,items:[[MONTHLY_GAME,'Bot of the Month']]},buy:{label:'Buy',defaultView:'store',items:[['coins','Coins'],['store','Coin Store'],['membership','Your Plan']]},trophies:{label:'Trophies',defaultView:'trophies',items:[]}};
function currentNavigationGroup(){const route=view==='game'&&state.match?.kind===MONTHLY_GAME?MONTHLY_GAME:view;for(const [group,section] of Object.entries(NAV_GROUPS)){if(section.defaultView===route||section.items.some(([item])=>item===route)||group==='home'&&['dashboard','checklist','settings'].includes(route)||group==='learn'&&['journal','endgame-demo'].includes(route)||group==='play'&&['review','arena-live'].includes(route)||group==='buy'&&route==='challenge-pack')return group}return 'home'}
function currentSectionRoute(){if(view==='game'&&state.match?.kind===MONTHLY_GAME)return MONTHLY_GAME;if(view==='challenge-pack')return 'store';if(view==='review')return 'games';if(view==='arena-live')return 'arena';if(view==='endgame-demo')return 'endgames';return view}
function navigation(){const labels={dashboard:'YOUR DAILY WORKSPACE',checklist:'YOUR DAILY WORKSPACE',training:'TEN MINUTES, ONE SKILL',journal:'YOUR LEARNING JOURNAL',progress:'THE LONG GAME',streak:'PRACTICE HISTORY',settings:'A PLAN THAT FITS YOU',review:'LOOK BACK. LEARN SOMETHING.',game:'PLAY AT YOUR PACE',games:'YOUR GAME REVIEW',endgames:'ENDGAME PRACTICE',learn:'LEARN A SKILL','endgame-demo':'ENDGAME DEMONSTRATION',arena:'BOT ARENA', 'arena-live':'BOT ARENA',membership:'YOUR PLAN',challenge:'BEAT THE BOT',[MONTHLY_GAME]:'BOT OF THE MONTH',coins:'COINS',store:'STORE','challenge-pack':'CHALLENGE PACK',trophies:'THE TROPHY ROOM'};$('#page-label').textContent=labels[view];$('#today').textContent=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});const group=currentNavigationGroup(),selected=currentSectionRoute();$$('.primary-nav [data-nav-group]').forEach(button=>{const active=button.dataset.navGroup===group;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});$$('nav button[data-view]').forEach(button=>{const route=button.dataset.view,active=route===selected||view==='checklist'&&route==='dashboard'||view==='review'&&route==='journal'||view==='arena-live'&&route==='arena';button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')});const section=NAV_GROUPS[group],sectionNav=$('#section-nav');sectionNav.innerHTML=section.items.map(([route,label])=>`<button type="button" data-view="${route}">${label}</button>`).join('');sectionNav.hidden=!section.items.length;sectionNav.setAttribute('aria-label',`${section.label} pages`);const goal=state.profile?.goal||1500;$('#side-goal').innerHTML=`<div class="eyebrow">YOUR LONG-TERM GOAL</div><strong>${fmt(goal)} <small>rating</small></strong><div class="progress-track"><span style="width:${progressPercent()}%"></span></div><small>${currentRating()==null?'Let’s find your starting point.':fmt(currentRating())+' now · one move at a time'}</small>`}
let boardFocus = false;
const focusBoardSizes = [100, 85, 70];
let focusBoardSizeIndex = 0;
function boardFocusButton(){
  return `<button type="button" class="button secondary board-focus-toggle" data-board-focus>${boardFocus?'Exit full screen':'Full screen'}</button>${boardFocus?`<button type="button" class="button secondary" data-board-resize>Resize board · ${focusBoardSizes[focusBoardSizeIndex]}%</button>`:''}`;
}
function toggleBoardFocus(){
  boardFocus = !boardFocus;
  if (boardFocus && view === 'game' && liveHistoryStep != null) {
    liveHistoryStep = null;
    gameSelection = null;
  }
  render();
  $('[data-board-focus]')?.focus({preventScroll:true});
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !boardFocus || dragGesture || $('dialog[open]')) return;
  event.preventDefault();
  toggleBoardFocus();
});
let reviewExitTarget=null,reviewSkipExitPrompt=false;
function requestReviewExit(target, finishing = false){
  const activity=reviewActivity;
  const dialog=$('#review-exit-dialog');
  if(view!=='games'||!activity||activity.game.kind==='power-up'||activity.game.kind===MONTHLY_GAME||activity.game.moves.length<=20||!dialog)return false;
  tickReviewActivity();
  const details=reviewRewardDetails(activity),wallet=readWallet();
  if(reviewQualifies(details)||reviewedForCoins(wallet,details.id)||!details.membership&&reviewCount(wallet,details.date)>=FREE_REVIEW_LIMIT)return false;
  const seconds=Math.max(0,30-Math.floor(details.elapsed/1000));
  const explored=details.positions>=2||details.annotated;
  const missing=[];
  if(seconds)missing.push(`${seconds} more active second${seconds===1?'':'s'}`);
  if(!explored)missing.push('explore two positions or draw an arrow');
  $('#review-exit-message').textContent=`You’re ${missing.join(' and ')} away from earning 2 review coins. Leave now and you can return to this game review later.`;
  reviewExitTarget=target;
  $('#review-exit-stay').onclick=()=>{reviewExitTarget=null;dialog.close()};
  $('#review-exit-leave').onclick=()=>{const next=reviewExitTarget;reviewExitTarget=null;dialog.close();reviewActivity=null;if(next==='games-list'){cancelReviewAnalysis();resetReviewVariation();reviewGameIndex=null;go('games')}else{reviewSkipExitPrompt=true;go(next)}};
  $('#review-exit-leave').textContent=finishing?'Exit game review':target==='dashboard'?'Go home':target==='games-list'?'All games':'Exit game review';
  dialog.oncancel=()=>{reviewExitTarget=null};
  if(!dialog.open)dialog.showModal();
  return true;
}
function go(v){
  // Keep the focused board when a first move on Home starts a game.
  if (v !== view && !(view === 'dashboard' && v === 'game' && state.match)) boardFocus = false;
  if (v !== 'game' && view === 'game') stopLiveReview();
  if ((v === 'arena' || v === 'arena-live') && !hasPlan('bot_arena')) {
    v = 'membership';
    toast('Bot Arena is included with Pro.');
  }
  const skipReviewPrompt=typeof reviewSkipExitPrompt!=='undefined'&&reviewSkipExitPrompt;
  if(skipReviewPrompt)reviewSkipExitPrompt=false;
  if(!skipReviewPrompt&&v!=='games'&&typeof requestReviewExit==='function'&&requestReviewExit(v))return;
  if(v!=='games')reviewActivity=null;if(view==='review'&&v!=='review')stopPuzzleReviewAnalysis();if(['game','learn','training','challenge-pack','games','review','arena','arena-live','endgame-demo'].includes(v))pauseRatingAnalysis();if(v==='settings'&&state.profile){openGameSettings();return}if(view==='game'&&v!=='game'){liveHistoryStep=null;stopSantaCelebration()}if(view==='learn'&&v!=='learn'){lessonWorker?.terminate();lessonWorker=null;clearTimeout(lessonTimer);lessonTimer=null;lessonState=null}if(view==='endgame-demo'&&v!=='endgame-demo'){clearTimeout(endgameDemoTimer);endgameDemoTimer=null;stopEndgameSearch()}if(view==='arena-live'&&v!=='arena-live')stopArena();if(view==='games'&&v!=='games'){cancelReviewAnalysis();resetReviewVariation()}flushTime();const enteringLesson=v==='learn'&&view!=='learn';view=v;selectedSquare=null;feedback=null;if(v==='training')paused=false;lastTick=Date.now();if(enteringLesson)lessonStart();else render();const content=globalThis.document?.getElementById?.('content');if(content)content.scrollTop=0;window.scrollTo({top:0,behavior:'instant'});if(v==='dashboard')void openReleaseNotes(true)}
function render(){if(boardFocus&&!(view==='dashboard'&&state.profile&&homePageStyle()==='board'||view==='game'&&state.match))boardFocus=false;document.body.classList.toggle('board-focus',boardFocus);checkStreakReward();checkChecklistReward();document.body.classList.toggle('checklist-home-active',view==='checklist'||(view==='dashboard'&&!!state.profile&&homePageStyle()!=='board'));document.body.classList.toggle('board-home-active',view==='dashboard'&&!!state.profile&&homePageStyle()==='board');const retainedEval=$('.eval-white');const retainedBoard=$('.board');document.body.classList.toggle("reviewing-game",view==='games'&&reviewGameIndex!=null);document.body.classList.toggle("focus-training",view==='training'&&!!state.active&&state.active.stage==='puzzles');applyLayoutMode();navigation();let html;if(!state.profile&&(view==='dashboard'||view==='training'||view==='settings'))html=setupPage(true);else if(view==='dashboard')html=dashboardPage();else if(view==='checklist')html=dashboardPage(true);else if(view==='training')html=trainingPage();else if(view==='journal')html=journalPage();else if(view==='progress')html=progressPage();else if(view==='streak')html=streakPage();else if(view==='membership')html=membershipPage();else if(view==='challenge')html=challengePage();else if(view===MONTHLY_GAME)html=monthlyBotPage();else if(view==='coins')html=coinsPage();else if(view==='store')html=storePage();else if(view==='challenge-pack')html=challengePackPage();else if(view==='trophies')html=trophiesPage();else if(view==='settings')html=setupPage(false);else if(view==='review')html=reviewPage();else if(view==='game'){if(!state.match&&!$('.game-setup'))advanceBotVisit();html=gamePage();}else if(view==='games')html=gamesPage();else if(view==='learn')html=lessonPage();else if(view==='endgames')html=endgamesPage();else if(view==='endgame-demo')html=endgameDemoPage();else if(view==='arena')html=arenaPage();else if(view==='arena-live')html=arenaLivePage();const roomSelector=view==='game'&&state.match?'.game-room':view==='endgame-demo'?'.endgame-demo-room':view==='challenge-pack'?'.challenge-pack-room':view==='training'&&state.active?.stage==='puzzles'?'.focus-room':view==='learn'&&lessonState?.phase!=='rest'?'.lesson-room':view==='games'&&reviewGameIndex!=null?`.review-room[data-review-game="${reviewGameIndex}"]`:null;const currentRoom=roomSelector?$(roomSelector):null;let patchedGame=false;if(currentRoom){const template=document.createElement('template');template.innerHTML=html;const freshRoom=template.content.querySelector(roomSelector);if(freshRoom){const nextBoard=freshRoom.querySelector('.board'),slide=retainedBoard&&nextBoard?boardSlide(retainedBoard,nextBoard):null;patchGameView(currentRoom,freshRoom,syncBoard);if(dragGesture)hideDragSource(dragGesture);if(slide)animateBoardSlide(retainedBoard,slide);patchedGame=true}}if(!patchedGame)$('#content').innerHTML=html;const freshEval=$('.eval-white');if(retainedEval&&freshEval&&retainedEval!==freshEval){const target=freshEval.style.height;freshEval.replaceWith(retainedEval);requestAnimationFrame(()=>{if(retainedEval.isConnected)retainedEval.style.height=target})}const freshBoard=$('.board');if(!patchedGame&&retainedBoard&&freshBoard&&retainedBoard.children.length===64){const slide=boardSlide(retainedBoard,freshBoard);syncBoard(retainedBoard,freshBoard);freshBoard.replaceWith(retainedBoard);if(slide)animateBoardSlide(retainedBoard,slide)}refreshPieceReadiness($('#content'));bind();ensurePuzzleAdvance();gameSounds(state.match);gameSounds(arenaMatch,true);updateLowTimeWarning();queueRatingAnalysis();if(view==='progress')updateRatingAnalysisStatus();}
function setupPage(first){const p=state.profile||{},known=p.currentRating!=null||currentRating()!=null;return `<div class="setup"><div class="intro"><div class="eyebrow">${first?'A BETTER WAY TO PRACTICE':'YOUR TRAINING PLAN'}</div><h1 style="margin-top:13px">${first?'Start where you are.':'Make this your training room.'}</h1><p>${first?'Tell us a little about your chess. We’ll find the right challenge together.':'Your game rating and puzzle difficulty are separate. Your solves guide the training.'}</p></div><form id="profile-form" class="panel"><h2>${first?'First, your starting point':'Your rating & goal'}</h2><p class="fine">An Elo is a chess rating. It’s completely fine if you don’t have one yet.</p><div class="setup-choices"><label class="choice"><input type="radio" name="known" value="yes" ${known?'checked':''}>I know my rating</label><label class="choice"><input type="radio" name="known" value="no" ${known?'':'checked'}>I don’t know my rating</label></div><div class="form-grid"><label class="form-field">Current game rating<input id="current-rating" name="current" type="number" min="100" max="3500" step="1" value="${known ? enteredStartingRating() ?? currentRating() : ''}" placeholder="For example, 950" ${known?'required':'disabled'}><small>Use a rapid rating from the platform you play on.</small></label><label class="form-field">The rating I’m working toward<input name="goal" type="number" min="100" max="3500" step="1" value="${p.goal||1500}" required><small>A direction to work toward, without a deadline.</small></label><label class="form-field full">Chess platform / time control<input name="platform" value="${esc(p.platform||'')}" placeholder="For example, Chess.com rapid"><small>Optional. Keep rating updates comparable.</small></label></div>${!first?'<label class="inline-check section-space"><input type="checkbox" name="recalibrate">Start a fresh difficulty calibration from this rating</label><p class="fine muted">Your journal and used positions will be kept.</p>':''}<button class="button primary">${first?'Create my training plan':'Save training plan'}</button><p class="fine muted" style="margin:14px 0 0;text-align:center">${known?'We’ll start near your level and adjust with each puzzle.':'No rating? We start easy. Fast, accurate solves bring harder puzzles.'}</p></form>${first?'<div class="setup-benefits"><div><b>Real positions</b>Rated puzzles from real games.</div><div><b>Your pace</b>Difficulty follows your answers.</div><div><b>Fresh practice</b>No automatic position repeats.</div></div>':`<details class="panel section-space"><summary>Backups & help</summary><div hidden><h2>How your coach adjusts</h2><p class="fine">A clean solve means no incorrect moves, hints, or solution reveals. Two or more quick, clean solves raise difficulty more quickly. A thoughtful solve keeps the challenge manageable. Mistakes hold the level steady; repeated struggles bring a small step down.</p><p class="fine">Time is measured while the training room is visible and unpaused. Longer lines get more thinking time. Puzzle ratings are training difficulty, not an estimate of your game rating.</p><p class="fine">There are ${fmt(bank.length)} real positions. New sessions avoid both used IDs and used board positions. If a skill runs out, the app asks you to choose another skill.</p></div><div class="row wrap"><button class="button secondary" type="button" data-export>Export my backup</button><label class="button secondary" style="cursor:pointer">Restore a backup<input type="file" class="restore-file" accept="application/json" hidden></label></div><p class="fine muted" style="margin:15px 0 0">Your records live in this browser. Export a backup to move them to another device.</p></details>`}</div>`}
function homePageStyle() { return state.homeStyle === 'checklist' ? 'checklist' : 'board'; }
function dailyChecklistKey(){return 'daily:'+localDate()}
let displayedChecklistDay=dailyChecklistKey();
function restoreChecklist() {
  const date = localDate();
  const day = dailyChecklistKey();
  const playedToday = (state.games || []).filter(game => game.date === date);
  const activityRestored = restorePuzzleSolves(state, day, [...state.sessions, state.active]);

  const goalsRestored = recoverDailyGoals(state, day, {
    puzzles: state.dailyActivity?.day === day && (state.dailyActivity.solved?.length ?? 0) >= 3,
    rapid: playedToday.some(game => rapidGameWon(game, controlInfo(game.control))),
    review: (state.games || []).some(game => game.reviewedOn === date),
    lesson: Object.values(state.skillLessonReviews || {}).some(lesson =>
      lesson.solved === true && localDate(new Date(lesson.lastPracticedAt)) === date),
    endgame: playedToday.some(game => game.kind === 'endgame' && game.result === 'win'),
  });
  if (activityRestored || goalsRestored) save();
}
function completeDailyGoal(goal) {
  const day = dailyChecklistKey();
  const milestone = awardGoal(state, day, goal);
  if (milestone === null) return;
  save();
  if (milestone === 5) checkChecklistReward();
  const undoHost = $('#daily-goal-undo');
  if (!undoHost) return;
  showGoalUndo(undoHost, day, goal);
  if (milestone === 1) celebrateGoal(1, dailyStreakStatus().current);
}
function showGoalUndo(host, day, goal) {
  const notice = document.createElement('div');
  notice.className = 'daily-undo-notice';
  const label = document.createElement('span');
  label.setAttribute('role', 'status');
  label.textContent = (goal === 'rapid' ? 'Win a rapid game' : tasks.find(task => task[0] === goal)[1]) + ' completed';
  const undo = document.createElement('button');
  undo.type = 'button';
  undo.textContent = 'Undo';
  undo.onclick = () => {
    if (undoGoal(state, day, dailyChecklistKey(), goal)) {
      save();
      if (['dashboard', 'checklist', 'streak'].includes(view)) render();
    }
    notice.remove();
  };
  notice.append(label, undo);
  host.append(notice);
  setTimeout(() => notice.remove(), 30000);
}
function checklistStatus(goal, checks) {
  return `<span class="daily-goal-status ${checks[goal] ? 'earned' : ''}" role="img" aria-label="${checks[goal] ? 'Complete' : 'Incomplete'}">${checks[goal] ? '✓' : ''}</span>`;
}

function dailyStreakStatus(now = new Date()) {
  const protectedDays = redeemedStreakDays(readWallet(), state.streakRedemptions);
  return dailyStreak(state.checks, now, protectedDays);
}

function streakHTML({ navigable = true } = {}) {
  todayGoals(state, dailyChecklistKey());
  const { current, best, completedToday } = dailyStreakStatus();
  const message = completedToday ? 'Today’s goal is complete.' : 'Complete any daily goal to count today.';
  const card = navigable
    ? '<button type="button" class="panel daily-streak" data-goto="streak" aria-label="View streak history: ' + current + '-day streak">'
    : '<section class="panel daily-streak" aria-label="Daily streak">';
  return `${card}
    <span><strong><svg aria-hidden="true" focusable="false" width="1.3em" height="1.3em" viewBox="0 0 24 24" style="vertical-align:-.27em">
        <defs>
          <linearGradient id="daily-streak-heat" x2="0" y2="1">
            <stop stop-color="#e43609"/>
            <stop offset="1" stop-color="#ffb041"/>
          </linearGradient>
        </defs>
        <path fill="url(#daily-streak-heat)" d="M12 2c1 5-5 7-4 12-2-1-2.5-2.6-2-4-3 3-3.5 7-.7 9.8A9 9 0 0 0 21 14c0-3-1.5-5-3.3-6.5.5 2.2-.4 3.6-1.6 4.5C17 8 14.8 4 12 2Z"/>
        <path fill="#ffe59e" d="M13 11c.7 3-3.8 4.4-3.8 7.3a3.6 3.6 0 0 0 7.2 0c0-1.5-.7-2.7-1.7-3.5.1 1-.3 1.6-.9 1.9.4-2-.1-4.1-.8-5.7Z"/>
        <circle cx="6" cy="6.5" r="1" fill="#ffaf56"/>
        <circle cx="20" cy="4.5" r=".85" fill="#ff8620"/>
      </svg> ${current}-day streak</strong><span class="fine daily-streak-message">${message}</span></span>
    <span class="fine">Best: ${best} ${best === 1 ? 'day' : 'days'}</span>
  </${navigable ? 'button' : 'section'}>`;
}
let streakScale = 'Days';
let streakOffset = 0;

function streakPeriod() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  todayGoals(state, dailyChecklistKey());
  const dates = practiceDates(state.checks, today);
  const wallet = readWallet();
  const covered = new Set(redeemedStreakDays(wallet, state.streakRedemptions));
  const format = (date, options) => date.toLocaleDateString('en-US', options);
  const credited = streakCreditDates(wallet);
  const target = nextStreakRewardDate(state.checks, today, [...covered], credited);
  const nextReward = format(target, { month: 'long', day: 'numeric' });
  if (streakScale === 'Days') {
    const latestOffset = (target.getFullYear() - year) * 12 + target.getMonth() - month;
    streakOffset = Math.min(streakOffset, latestOffset);
    const start = new Date(year, month + streakOffset, 1);
    const length = new Date(year, month + streakOffset + 1, 0).getDate();
    const practiced = new Set(dates);
    const milestones = new Set(credited);
    const entries = Array.from({ length }, (_, index) => {
      const date = new Date(year, month + streakOffset, index + 1);
      const key = localDate(date);
      return { label: index + 1, description: format(date, { month: 'long', day: 'numeric' }),
        count: Number(practiced.has(key)), milestone: milestones.has(key) && key > localDate(today), upcomingReward: !milestones.has(key) && key === localDate(target), redeemed: !practiced.has(key) && covered.has(key) && key < localDate(today), future: key > localDate(today) };
    });
    return { title: format(start, { month: 'long', year: 'numeric' }), entries, leading: start.getDay(), latestOffset, nextReward };
  }

  const counts = new Map();
  const width = streakScale === 'Months' ? 7 : 4;
  for (const date of dates) {
    const key = date.slice(0, width);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  if (streakScale === 'Months') {
    const selectedYear = year + streakOffset;
    const entries = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(selectedYear, index, 1);
      return { label: format(date, { month: 'short' }), count: counts.get(localDate(date).slice(0, 7)) || 0,
        future: selectedYear === year && index > month };
    });
    return { title: selectedYear, entries, latestOffset: 0, nextReward };
  }
  counts.set(String(year), counts.get(String(year)) || 0);
  const entries = Array.from(counts, ([label, count]) => ({ label, count }));
  return { title: 'All years', entries, nextReward };
}

function streakPage() {
  const { title, entries, leading, latestOffset, nextReward } = streakPeriod();
  const daily = streakScale === 'Days';
  const redeems = streakRedeemCount(readWallet());
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `<div class="simple-home streak-page">
    <h1>Your streak</h1>
    ${streakHTML({ navigable: false })}
    <p class="fine">Practice each day to earn ${STREAK_REWARD} coins as early as ${nextReward}. Redeems protect your streak. Each reward takes seven practice days.</p>
    <section class="panel section-space row wrap streak-redeem-panel">
      <div class="streak-redeem-summary">
        <img class="streak-redeem-icon" src="images/streak-redeem.svg" alt="" width="58" height="58">
        <div><h2>Streak redeems</h2><p>${redeems} of ${STREAK_REDEEM_LIMIT} available. One is used automatically for each missed day while your streak is active.</p></div>
      </div>
      <button type="button" class="button secondary" data-goto="store">Visit store</button>
    </section>
    <section class="panel streak-history" aria-label="Practice history">
      <div class="streak-controls" role="group" aria-label="History view">
        ${['Days', 'Months', 'Years'].map(scale => `<button class="button secondary" data-streak-scale="${scale}" aria-pressed="${scale === streakScale}">${scale}</button>`).join('')}
      </div>
      <div class="streak-period">
        ${streakScale !== 'Years' ? '<button class="button secondary" data-streak-step="-1" aria-label="Previous period">←</button>' : ''}
        <h2>${title}</h2>
        ${streakScale !== 'Years' ? `<button class="button secondary" data-streak-step="1" aria-label="Next period" ${streakOffset >= latestOffset ? 'disabled' : ''}>→</button>` : ''}
      </div>
      ${daily ? `<div class="streak-weekdays" aria-hidden="true">${weekdays.map(day => `<span>${day}</span>`).join('')}</div>` : ''}
      <ul class="streak-entries ${daily ? 'streak-calendar' : ''}">
        ${entries.map(({ label, description, count, milestone, upcomingReward, redeemed, future }, index) => `<li class="${(count || redeemed) ? 'practiced' : ''} ${future ? 'future' : ''} ${milestone ? 'streak-milestone' : upcomingReward ? 'streak-target' : ''}" ${daily && index === 0 ? `style="grid-column-start:${leading + 1}"` : ''}>
          ${daily ? `<span aria-hidden="true">${label}${milestone ? ' ★' : upcomingReward ? ' ☆' : count ? ' ✓' : redeemed ? ' ↻' : ''}</span>${redeemed ? '<span class="streak-day-status" aria-hidden="true">↻ Redeem used</span>' : ''}<span class="streak-sr">${description}, ${count ? 'practiced' : redeemed ? 'streak redeem used' : future ? 'upcoming' : 'no practice'}${milestone ? `, earned ${STREAK_REWARD} streak coins` : upcomingReward ? `, next ${STREAK_REWARD}-coin streak reward if you keep your streak` : ''}</span>` : `<strong>${label}</strong><span>${future ? 'Upcoming' : `${count} practice ${count === 1 ? 'day' : 'days'}`}</span>`}
        </li>`).join('')}
      </ul>
    </section>
  </div>`;
}

function bindStreak() {
  $$('[data-streak-scale]').forEach(button => button.onclick = () => {
    if (streakScale === button.dataset.streakScale) return;
    streakScale = button.dataset.streakScale;
    streakOffset = 0;
    render();
    $(`[data-streak-scale="${streakScale}"]`).focus();
  });
  $$('[data-streak-step]').forEach(button => button.onclick = () => {
    const step = button.dataset.streakStep;
    streakOffset += Number(step);
    render();
    const next = $(`[data-streak-step="${step}"]`);
    (next.disabled ? $('[data-streak-step="-1"]') : next).focus();
  });
}

function canQuickPlayFromHome() {
 return state.homeQuickPlay !== false && (!state.match || !!state.match.result);
}
const siteFeedbackEndpoint = "https://formspree.io/f/meakekdb";

function boardHomePage(){const activeGame=state.match&&!state.match.result,quickPlay=canQuickPlayFromHome();const checks=todayGoals(state,dailyChecklistKey()),done=tasks.filter(t=>checks[t[0]]).length;return `<div class="simple-home board-home"><div class="board-home-layout"><div class="board-home-board">${boardHTML(new Chess(),{interactive:quickPlay,staticBoard:!quickPlay})}</div><div class="board-home-side"><div class="board-home-heading"><div><div class="eyebrow">CHESS, DAILY</div><h1>Ready for a game?</h1><p>${quickPlay?'Move a white piece to start a 10-minute game against a bot near your level.':activeGame?'Your current game is waiting in Play.':'Choose Play computer to set up a game.'}</p></div><div class="board-home-heading-actions"><button class="button secondary" data-goto="checklist">Open checklist</button>${boardFocusButton()}${boardFocus ? '' : '<button type="button" class="button secondary" data-site-feedback aria-label="Send feedback"><span aria-hidden="true"><svg class="feedback-envelope" viewBox="0 0 24 24" focusable="false"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></svg></span> Feedback</button>'}</div></div>${streakHTML()}<section class="panel board-home-actions"><div class="board-home-progress"><div><div class="eyebrow">YOUR DAY</div><h2>${done} of ${tasks.length} goals complete</h2></div><span class="board-home-count" aria-hidden="true">${done}/${tasks.length}</span></div><div class="board-home-buttons"><button class="button primary" data-goto="game">${activeGame?'Continue game':'Play computer'}</button><button class="button secondary" data-goto="training">Practice puzzles</button><button class="button secondary" data-goto="games">Review a game</button></div><div class="board-home-checklist" aria-label="Today's goals">${tasks.map(t=>`<span class="daily-goal-label">${checklistStatus(t[0],checks)}<span>${t[1]}</span></span>`).join('')}</div><button class="text-button" data-goto="checklist">View full checklist →</button></section></div></div></div>`}
function dashboardPage(forceChecklist=false){if(!forceChecklist&&homePageStyle()==='board')return boardHomePage();const checks=todayGoals(state,dailyChecklistKey());return `<div class="simple-home"><div class="eyebrow">CHESS, DAILY</div><h1>Your chess checklist.</h1><p>Choose one thing. We’ll take it from here.</p><div class="simple-rating">${currentRating()==null?'No rating needed':fmt(currentRating())+' rating'} <span>Goal ${fmt(state.profile.goal)}</span><button class="text-button" data-goto="settings">Change</button></div>${streakHTML()}<div class="panel simple-list">${tasks.map((t,i)=>`<div class="simple-task"><span class="daily-goal-label">${checklistStatus(t[0],checks)}<b>${t[1]}</b></span>${i===0?`<button class="button primary" id="quick-puzzles">${state.active?'Continue puzzles':'Play puzzles'}</button>`:`${i===1?'<button class="button secondary" data-goto="game">Play computer</button>':`<button class="button secondary" data-goto="${i===2?'games':'endgames'}">${i===2?'Review games':'Practice endgames'}</button>`}`}</div>`).join('')}</div></div>`}
function trainingPage(){if(!bank.length)return '<div class="panel empty"><h1>Puzzles couldn’t load.</h1><button class="button primary" id="retry-puzzles">Retry puzzles</button></div>';if(state.active)return activePage();let skill=selectedSkill||recommendSkill(state),c=trainingCoach(),p=chooseTrainingPuzzle(skill),lesson=p?lessonFor(state,skill,p):null;return `<div class="training-start"><div class="intro"><div class="eyebrow">YOUR NEXT TEN MINUTES</div><h1 style="margin-top:10px">Train at your edge.</h1><p>Pick one skill. Solve three real positions. Leave with one useful idea.</p></div><div class="skill-picker">${Object.entries(SKILLS).map(([k,s])=>`<button class="skill-choice ${skill===k?'active':''}" data-skill="${k}" aria-pressed="${skill===k}"><span>${k==='forks'?'<img class="knight-icon" src="pieces/bN.svg" alt="">':s.icon}</span><b>${s.name}</b><small>${s.description}</small>${k===recommendSkill(state)?'<div class="badge" style="margin-top:10px">Recommended</div>':''}</button>`).join('')}</div><div class="panel"><div class="row wrap"><div><div class="eyebrow">TODAY’S FOCUS · ${SKILLS[skill].name.toUpperCase()}</div><h2 style="margin-top:12px">${lesson?esc(lesson.title):'You’ve used every position in this skill.'}</h2></div><span class="badge">Difficulty target ${fmt(c.target)}</span></div><p>${lesson?esc(lesson.body):'Choose another skill for fresh positions. We won’t automatically repeat a board you’ve seen.'}</p><div class="instruction"><b>Your pace sets the challenge.</b> ${esc(c.reason)} ${p&&Math.abs(p.rating-c.target)>175?'The closest fresh puzzle in this skill is rated '+p.rating+'.':''}</div><button id="begin-session" class="button primary" ${p?'':'disabled'}>Start my session</button><p class="fine muted" style="margin:15px 0 0">2 minutes: learn the idea · 6 minutes: puzzles · 2 minutes: reflect<br>Click a piece, then its destination. Your opponent’s replies play automatically.</p></div></div>`}
function beginSession(){if(!bank.length){go('training');return;}let skill=selectedSkill||recommendSkill(state),p=chooseTrainingPuzzle(skill);if(!p)return toast('No fresh puzzles remain in this skill. Choose another.');let lesson=lessonFor(state,skill,p);state.active={id:Date.now(),version:2,date:localDate(),skill,lessonId:lesson.id,lessonTitle:lesson.title,lessonBody:lesson.body,seconds:0,results:[],puzzle:null,mistakes:'',tip:SKILLS[skill].tip,targetStart:trainingCoach().target,stage:'puzzles'};newPuzzle(p);paused=false;lastTick=Date.now();save();render()}
function newPuzzle(preselected){const d=state.active,p=preselected||chooseTrainingPuzzle(d.skill);if(!p){d.stage='notes';save();toast('No fresh positions remain for this skill. Save your session, then choose another.');return}state.seen.push(p.id);state.seenPositions.push(positionKey(p.fen));d.puzzle={id:p.id,cursor:0,seconds:0,mistakes:[],hints:0,done:false,revealed:false,moves:[],targetBefore:trainingCoach().target};selectedSquare=null;replayStep=null;feedback=null;save()}
function stopPuzzleAdvance(){clearInterval(puzzleAdvanceTimer);puzzleAdvanceTimer=null}
function practiceBotAction() {
  if (state.match && !state.match.result) {
    return '<button class="button secondary" data-practice-bot>Continue current game</button>';
  }
  if ((currentRating() ?? ratingStartingPoint()) == null) return '';
  const level = homeBotLevel();
  return `<button class="button secondary" data-practice-bot="${level}">Play ${esc(LEVELS[level].name)} · 10 min</button>`;
}
function startPracticeBot(level) {
  settleMatch();
  const active = state.match && !state.match.result;
  // The recommendation may be randomized. Start the bot on the clicked
  // button, not a fresh recommendation, unless it is no longer available.
  if (!active && !(LEVELS[level] && playableBot(level) && megalodonClockAllowed(level, '10') && ![6, 7].includes(level))) {
    level = homeBotLevel();
  }
  if (view === 'training' && puzzleGoalChoicePending()) delete state.active.puzzle.goalCompletedOn;
  if (active) {
    save();
    return go('game');
  }
  beginMatch(makeMatch(level, '10'));
}
function puzzleGoalChoicePending() {
  const day = state.active?.puzzle?.goalCompletedOn;
  return !!day && day === dailyChecklistKey();
}
function chooseAfterPuzzleGoal(keepPlaying) {
  if (!puzzleGoalChoicePending()) return;
  delete state.active.puzzle.goalCompletedOn;
  if (keepPlaying) {
    paused = false;
    advancePuzzle();
  } else {
    save();
    go('checklist');
  }
}
function advancePuzzle(){stopPuzzleAdvance();puzzleAdvanceCount=3;if(view!=='training'||!state.active?.puzzle?.done||paused||puzzleGoalChoicePending())return;flushTime();const d=state.active,keys=Object.keys(SKILLS);d.skill=keys[(keys.indexOf(d.skill)+1)%keys.length];d.mixed=true;newPuzzle();save();render();window.scrollTo({top:0,behavior:'instant'})}
function ensurePuzzleAdvance(){const done=view==='training'&&state.active?.stage==='puzzles'&&state.active.puzzle?.done;if(!done||puzzleGoalChoicePending()||puzzleReplayInProgress(state.active.puzzle)){stopPuzzleAdvance();return}if(puzzleAdvanceTimer||paused)return;if(puzzleDelaySeconds===0){puzzleAdvanceTimer=setTimeout(advancePuzzle,0);return}puzzleAdvanceCount=puzzleDelaySeconds;puzzleAdvanceTimer=setInterval(()=>{if(view!=='training'||!state.active?.puzzle?.done){stopPuzzleAdvance();return}if(paused)return;if(puzzleAdvanceCount<=1){advancePuzzle();return}puzzleAdvanceCount--;render()},1000)}
function currentPuzzle() {
  return view === 'challenge-pack' ? packRun?.puzzle : state.active?.puzzle;
}
function activeGame(p=state.active?.puzzle){if(!p)return null;const data=puzzleMap.get(p.id),game=new Chess(data.fen);const line=p.solution||(p.alternative?[p.alternative]:data.moves);const limit=replayStep??(p.done?line.length:p.cursor);for(const m of line.slice(0,limit))game.move(uci(m));if(p.preview&&!p.done&&replayStep==null)game.move(p.preview);return game}
const uci=m=>({from:m.slice(0,2),to:m.slice(2,4),...(m[4]?{promotion:m[4]}:{})});
function boardHTML(game,{interactive=false,black=false,last=null,hint=null,staticBoard=false,premoves=[],pieceImage,rankThemes}={}){if(!pieceImage){const theme=effectivePieceTheme();pieceImage=(color,type)=>pieceURL(theme,color,type)}let files=black?'hgfedcba':'abcdefgh',ranks=black?'12345678':'87654321',legals=interactive&&selectedSquare?game.moves({square:selectedSquare,verbose:true}).map(m=>m.to):[];return `<div class="board" data-fen="${esc(game.fen())}" data-before="${esc(last?.before||'')}" data-from="${esc(last?.from||'')}" data-to="${esc(last?.to||'')}" data-flags="${esc(last?.flags||'')}" role="group" aria-label="Chessboard. ${game.turn()==='w'?'White':'Black'} to move.">${[...ranks].flatMap((r,ri)=>[...files].map((f,fi)=>{let terrain=rankThemes?.[Number(r)>4?'b':'w'],sq=f+r,p=game.get(sq),dark=game.squareColor(sq)==='dark',isLast=last&&(sq===last.from||sq===last.to),isQueuedDestination=premoves.some(move=>move.to===sq),label=`${sq}${p?', '+(p.color==='w'?'White':'Black')+' '+names[p.type]:', empty'}${isQueuedDestination?', premove destination':''}${selectedSquare===sq?', selected':''}`;return `<button class="square ${dark?'dark':''} ${isLast?'last':''} ${premoves.some(move=>[move.from,move.to].includes(sq))?'premove':''} ${isQueuedDestination?'premove-destination':''} ${selectedSquare===sq&&interactive?'selected':''} ${hint&&(hint===sq||hint.slice(0,2)===sq||hint.slice(2,4)===sq)?'hint':''}" ${terrain?`data-store-theme="${esc(terrain)}"`:""} ${interactive?`data-square="${sq}"`:''} aria-label="${label}" ${staticBoard?'tabindex="-1"':''}>${p?pieceHTML(pieceImage(p.color,p.type),p.color,p.type):''}${legals.includes(sq)?'<span class="legal-dot" aria-hidden="true"></span>':''}${fi===0||ri===7?`<span class="coord" aria-hidden="true">${fi===0?r:''}${ri===7?f:''}</span>`:''}</button>`})).join('')}</div>`}
function sessionHeader(d){return `<div class="row session-top"><div><div class="eyebrow">${SKILLS[d.skill].name.toUpperCase()} · FOCUSED PRACTICE</div><h1>${d.stage==='notes'?'Keep the useful part.':esc(d.lessonTitle)}</h1><div class="session-steps" aria-label="${d.results.length} of 3 puzzles complete">${[0,1,2].map(i=>`<span class="step ${i<d.results.length?'done':i===d.results.length?'current':''}"></span>`).join('')}</div></div><div class="session-clock"><div class="clock"><small>SESSION TIME</small><span id="session-time">${duration(d.seconds)}</span></div>${d.stage==='puzzles'?`<button class="button secondary small" id="pause">${paused?'Resume':'Pause'}</button>`:'<span class="badge">Ready to log</span>'}</div></div>`}
function activePage(){const d=state.active;if(d.stage==='notes')return notesPage(d);const a=d.puzzle,p=puzzleMap.get(a.id),game=activeGame(),browsing=!a.done&&replayStep!=null,canExplain=!a.done&&!a.preview&&a.cursor>0&&a.cursor%2===0,black=(new Chess(p.fen).turn()==='b')!==flipped,turn=new Chess(p.fen).turn()==='w'?'White':'Black',last=game.history({verbose:true}).at(-1),done=a.done,goalComplete=puzzleGoalChoicePending(),moveCount=a.moves.filter((_,i)=>i%2===0).length,total=Math.ceil((a.solution||p.moves).length/2);const annotationKey=JSON.stringify([a.id,game.fen(),black]);if(puzzleDrawing?.key!==annotationKey)puzzleDrawing=null;return `<section class="focus-room"><div class="focus-toolbar"><button class="button secondary small" data-goto="dashboard">Save & exit</button><b>${SKILLS[d.skill].name} · Puzzle ${d.results.length+(done?0:1)}</b><div class="focus-clock"><button class="button secondary small" id="puzzle-settings" aria-label="Puzzle settings">⚙ Settings</button><span id="session-time">${duration(d.seconds)}</span><button class="button secondary small" id="pause">${paused?'Resume':'Pause'}</button></div></div><div class="focus-status" role="status" aria-live="polite">${goalComplete?'<div><strong>✓ Goal complete!</strong><span class="auto-next">You solved three puzzles today. Keep playing or try something else?</span></div>':done?`<div><strong>${a.revealed?'Solution reviewed':'✓ Puzzle completed!'}</strong><span class="auto-next">${puzzleReplayInProgress(a)?'Browsing the solution.':puzzleDelaySeconds===0?'Going to the next puzzle…':'Going to the next puzzle in '+puzzleAdvanceCount+'…'}</span></div>`:`<span><b>${turn} to move</b> · Winning moves: ${moveCount} / ${total}</span><span class="fine">Difficulty ${p.rating}</span>`}</div><div class="focus-challenge">${d.trophyRun?.valid?`<span><b>Trophy run · ${d.trophyRun.streak}/5</b><small>Automatic difficulty · revealing resets the streak</small></span>`:''}<span><b>Puzzle challenge</b><small>Auto · target ${fmt(trainingCoach().target)}</small></span><div class="puzzle-challenge-actions"><button class="button secondary small" data-adjust="-100" aria-label="Make puzzles easier">↓ Easier</button><button class="button secondary small" data-adjust="100" aria-label="Make puzzles harder">↑ Harder</button></div></div><div class="focus-board board-wrap" ${paused?'':`data-board-annotations="puzzle" data-annotation-key="${esc(annotationKey)}" data-annotation-black="${black}"`}>${boardHTML(game,{interactive:!done&&!paused&&!a.preview&&!browsing,black,last,hint:!browsing&&a.hints&&!done&&!a.preview?(a.solution||p.moves)[a.cursor]:null})}${paused?'':userArrowsHTML('puzzle',annotationKey,black)}${paused?'<div class="paused-overlay"><h2>Paused</h2><button class="button primary" id="resume-board">Resume puzzle</button></div>':''}</div><div class="focus-message" role="status">${browsing?`Reviewing move ${replayStep} of ${a.cursor}. Use Right Arrow to return to the puzzle.`:done?'Result saved. Target '+trainingCoach().target+'. '+trainingCoach().reason:feedback?esc(feedback.title)+' '+esc(feedback.text):a.hints?'Hint: '+p.moves[a.cursor].slice(0,2)+' → '+p.moves[a.cursor].slice(2,4):'Select a piece, then its destination.'}</div><div class="focus-controls">${goalComplete?`<div class="puzzle-goal-actions" role="group" aria-label="After completing the puzzle goal">${practiceBotAction()}<button class="button primary" id="continue-after-puzzle-goal">Continue puzzles</button><button class="button secondary" id="leave-after-puzzle-goal">Try something else</button></div>`:''}${!done?'<button class="button secondary small" id="review-current-puzzle">Review puzzle</button>':''}${browsing?'<button class="button primary" id="puzzle-live">Return to current move</button>':!done?`${a.preview?'<button class="button primary" id="try-again">Try again</button>':''}${canExplain?'<button class="button secondary" id="explain-reply" '+(paused?'disabled':'')+'>Explain reply</button>':''}<button class="button secondary" id="hint" ${paused?'disabled':''}>Hint: show next move</button><button class="button quiet" id="reveal" ${paused?'disabled':''}>Show solution</button>`:`<button class="button secondary" id="review-current-puzzle">Review puzzle</button><span class="fine muted">${a.moves.filter((_,i)=>i%2===0).length} player moves · ${relativeTime(a.seconds)}${a.hints?' · assisted':''}</span>`}</div></section>`}
function hintText(skill,game,p){if(game.inCheck())return 'Your king is in check. First look for a legal way to escape, block, or capture the checking piece.';return {forks:'Look for a move that attacks two targets. A check can make the first threat forcing.',pins:'Trace the lines of bishops, rooks, and queens. Which defender has a valuable piece behind it?',checkmates:'Start with checks. For each one, count the king’s safe squares, captures, and possible blocks.',calculation:'Compare checks and captures. Picture the opponent’s strongest reply, then your next move.'}[skill]}
function flushTime(){const now=Date.now(),delta=Math.min(3,Math.floor((now-lastTick)/1000));if(delta>0){lastTick+=delta*1000;const d=state.active;if(d&&d.stage==='puzzles'&&view==='training'&&!paused&&!document.hidden){let before=d.seconds;d.seconds+=delta;if(d.puzzle&&!d.puzzle.done)d.puzzle.seconds+=delta;if(before<600&&d.seconds>=600)toast('Ten minutes reached. Finish your current puzzles, then save your takeaway.');scheduleSave()}}}
function trySquare(sq){if(replayStep!=null)return;const a=currentPuzzle();if(!a||a.done||(view==='training'&&paused))return;if(a.preview){feedback={error:true,title:'Try again from the puzzle position.',text:'Use Try again or Hint to continue.'};render();return}const game=activeGame(a),piece=game.get(sq),solver=new Chess(puzzleMap.get(a.id).fen).turn();if(piece?.color===solver){selectedSquare=selectedSquare===sq?null:sq;if(selectedSquare&&!game.moves({square:sq}).length)feedback={title:'This '+names[piece.type]+' cannot move yet.',text:game.inCheck()?'Your king is in check: your next move must stop it.':'It is blocked or pinned. A move cannot leave your king in check.'};else feedback=null;render();return}if(!selectedSquare)return toast('Select one of your pieces first.');let from=selectedSquare;let candidates=game.moves({square:from,verbose:true}).filter(m=>m.to===sq);if(!candidates.length){feedback={error:true,title:'That move isn’t legal.',text:game.inCheck()?'Your king is in check. Choose a move that makes it safe.':'Choose a highlighted destination. Remember that your king must stay safe.'};selectedSquare=null;render();return}if(candidates.some(m=>m.promotion)){pendingPromotion={from,to:sq};$('#promotion .promotion-options').innerHTML=['q','r','b','n'].filter(t=>candidates.some(m=>m.promotion===t)).map(t=>`<button data-promote="${t}" aria-label="Promote to ${names[t]}">${glyph[t]}<small>${names[t]}</small></button>`).join('');$$('[data-promote]').forEach(b=>b.onclick=()=>{const move={...pendingPromotion,promotion:b.dataset.promote};pendingPromotion=null;$('#promotion').close();submitMove(move)});$('#promotion').showModal();return}submitMove({from,to:sq})}
function submitMove(move){
 flushTime();
 const a=currentPuzzle(),p=puzzleMap.get(a.id),game=activeGame(a);
 const chosen=game.move(move),code=chosen.from+chosen.to+(chosen.promotion||'');
 let line=a.solution||p.moves;
 const mate=game.isCheckmate(),alternate=code!==line[a.cursor];
 selectedSquare=null;
 if(alternate&&!mate){
  const remaining=line.length-a.cursor-1;
  const continuation=remaining>0&&remaining<=6?forcedMateLine(game,chosen.color,remaining):null;
  if(!continuation){
   a.preview=move;
   a.mistakes.push({move:chosen.san,ply:a.cursor,seconds:a.seconds});
   feedback={error:true,title:'Try another move.',text:'You played '+chosen.san+'. Look for a move that keeps the puzzle’s winning tactic.'};
   if(view==='training')save();
   render();return;
  }
  line=a.solution=[...a.moves.map(played=>played.uci),code,...continuation];
 }
 a.moves.push({san:chosen.san,uci:code});
 a.cursor++;
 sound('move');
 if(mate){
  a.solution=a.moves.map(played=>played.uci);
  a.alternative=p.moves.length===1?code:null;
 }
 if(mate||a.cursor>=line.length){
  if(view==='challenge-pack') void finishPackPuzzle(packRun);
  else finishPuzzle(false);
  return;
 }
 const reply=game.move(uci(line[a.cursor]));
 sound('move',.12);
 a.moves.push({san:reply.san,uci:line[a.cursor]});
 a.cursor++;
 feedback={title:alternate?'That also forces mate.':'Correct. Now think one move further.',text:'Your opponent played '+describeMove(reply)+'. Find your next move.'};
 if(view==='training')save();
 render();
}
function learnPuzzleData(p,a,revealed){try{const solution=new Chess(p.fen),moves=revealed?(a.solution||p.moves):a.moves.map(m=>m.uci);for(const code of moves){const fen=solution.fen(),move=solution.move(uci(code));if(!move)break;state.megalodonLearning=learnMoveChoice(state.megalodonLearning,fen,move.from+move.to+(move.promotion||''),1)}for(const mistake of a.mistakes||[]){const before=new Chess(p.fen);for(const code of (a.solution||p.moves).slice(0,mistake.ply))before.move(uci(code));const chosen=before.move(mistake.move);if(chosen)state.megalodonLearning=learnMoveChoice(state.megalodonLearning,before.fen(),chosen.from+chosen.to+(chosen.promotion||''),-1)}}catch{}}
function finishPuzzle(revealed){const d=state.active,a=d.puzzle;if(a.done)return;a.done=true;a.revealed=revealed;if(!revealed)sound('win',.12);const p=puzzleMap.get(a.id);learnPuzzleData(p,a,revealed);const result={id:p.id,solvedOn:localDate(),skill:d.skill,seconds:Math.max(1,a.seconds),clean:!revealed&&!a.mistakes.length&&!a.hints,mistakes:[...a.mistakes],hints:a.hints,revealed,playerMoves:Math.ceil((a.solution||p.moves).length/2),rating:p.rating,targetBefore:a.targetBefore,moves:[...a.moves],alternative:a.alternative||null,solution:a.solution||null};let c=adapt(trainingCoach(),result);state.trainingCoach=c;state.coach[d.skill]=adapt(skillCoach(d.skill),result);state.challengeDirection=null;result.targetAfter=c.target;result.reason=c.reason;d.results.push(result);let trophyStreak=false;if(d.trophyRun?.valid&&d.trophyRun.version===2){d.trophyRun.streak=revealed?0:d.trophyRun.streak+1;if(d.trophyRun.streak>=5){trophyStreak=true;d.trophyRun.valid=false}}if(!revealed){
  const day=dailyChecklistKey();
  if(countPuzzle(state,day,p.id)){
    if(state.dailyActivity.solved.length===3)a.goalCompletedOn=day;
    completeDailyGoal('puzzles');
  }
}replayStep=(a.solution||p.moves).length;feedback=null;save();if(typeof checkTrophies==='function')checkTrophies({type:'puzzle',skill:d.skill,revealed,streak:trophyStreak}).catch(()=>{});render()}
function describeMove(m){return `${names[m.piece]} ${m.from} to ${m.to}${m.captured?', capturing a '+names[m.captured]:''}${m.promotion?', promoting to a '+names[m.promotion]:''}${m.san.endsWith('#')?', checkmate':m.san.endsWith('+')?', giving check':''}`}
function explainPuzzleReply(reply){
 const before=new Chess(reply.before),after=new Chess(reply.after);
 const piece=names[reply.piece],relocation=`The ${piece} moves from ${reply.from} to ${reply.to}.`;
 if(after.isCheckmate())return relocation+' That delivers checkmate.';
 const reasons=[];
 if(before.inCheck()){
  if(before.moves().length===1){
   reasons.push('This was the opponent’s only legal move out of check.');
  }else if(reply.piece==='k'){
   reasons.push('The king moves to safety to get out of check.');
  }else{
   const king=before.board().flat().find(p=>p?.type==='k'&&p.color===reply.color);
   const checker=before.attackers(king.square,after.turn()).includes(reply.to)
    || (reply.flags.includes('e')&&before.attackers(king.square,after.turn()).includes(reply.to[0]+reply.from[1]));
   reasons.push(checker?'Capturing the checking piece gets the king out of check.':'Moving here blocks the check and protects the king.');
  }
 }
 if(reply.captured)reasons.push(`It takes your ${names[reply.captured]}.`);
 if(after.inCheck())reasons.push('It gives check, so your next move must make your king safe.');
 if(reply.promotion)reasons.push(`The pawn reaches the last rank and becomes a ${names[reply.promotion]}.`);
 if(reply.flags.includes('k')||reply.flags.includes('q'))reasons.push('Castling moves the king toward the edge and brings the rook toward the center.');
 const targets=after.board().flat().filter(p=>p&&p.color!==reply.color&&p.type!=='k'&&p.type!=='p'
  &&after.attackers(p.square,reply.color).includes(reply.to)
  &&!before.attackers(p.square,reply.color).includes(reply.from));
 if(targets.length)reasons.push('From there it attacks your '+targets.map(p=>names[p.type]+' on '+p.square).join(' and your ')+'.');
 if(!reasons.length&&before.attackers(reply.from,after.turn()).length&&!after.attackers(reply.to,after.turn()).length){
  reasons.push(`The ${piece} moves off a square you were attacking onto a square you don’t attack.`);
 }
 if(!reasons.length){
  const defended=after.board().flat().find(p=>p&&p.color===reply.color&&p.type!=='k'&&p.square!==reply.to
   &&after.attackers(p.square,after.turn()).length
   &&after.attackers(p.square,reply.color).includes(reply.to)
   &&!before.attackers(p.square,reply.color).includes(reply.from));
  if(defended)reasons.push(`From there it helps defend the ${names[defended.type]} on ${defended.square}, which you are attacking.`);
 }
 if(!reasons.length)reasons.push('This is a quiet move in the puzzle line. Its purpose may become clearer as you play through the position.');
 return [relocation,...reasons].join(' ');
}
function puzzleReplayInProgress(puzzle) {
  const original = puzzleMap.get(puzzle.id);
  const length = (puzzle.solution ?? (puzzle.alternative ? [puzzle.alternative] : original.moves)).length;
  return replayStep != null && replayStep < length;
}

function browsePuzzleMoves(delta) {
  const puzzle = state.active?.puzzle;
  if (!puzzle) return;
  const original = puzzleMap.get(puzzle.id);
  const end = puzzle.done ? (puzzle.solution ?? (puzzle.alternative ? [puzzle.alternative] : original.moves)).length : puzzle.cursor;
  const step = clamp((replayStep ?? end) + delta, 0, end);
  replayStep = step === end && !puzzle.done ? null : step;
  selectedSquare = null;
  stopPuzzleAdvance();
  render();
}

function puzzleCapturePunishments(fen, target) {
  if (!target) return [];
  const board = new Chess(fen);
  const punishments = [];
  for (const capture of board.moves({ verbose: true }).filter(move => move.to === target && move.captured)) {
    board.move(capture);
    const mate = board.moves().find(san => san.endsWith('#'));
    board.undo();
    if (mate) punishments.push(`${capture.san} allows ${mate}.`);
  }
  return punishments;
}

function openReplyExplanation() {
  const history = activeGame().history({verbose:true});
  const reply = history.at(-1);
  if (!reply || replayStep != null) return;
  const dialog = $('#puzzle-reply-dialog');
  dialog.querySelector('h2').textContent = 'Why ' + reply.san + '?';
  const alternatives = puzzleCapturePunishments(reply.before, history.at(-2)?.to);
  dialog.querySelector('p').textContent = [explainPuzzleReply(reply), ...alternatives].join(' ');
  dialog.querySelector('#explore-puzzle-replies').onclick = () => {
    dialog.close();
    openCurrentPuzzleReview(Math.max(0, history.length - 1));
  };
  dialog.showModal();
}
function annotations(p){let game=new Chess(p.fen),rows=[];const solver=game.turn();for(let i=0;i<p.moves.length;i++){const m=game.move(uci(p.moves[i]));let text=describeMove(m)+'.';if(i%2===0){if(game.isCheckmate())text+=' The king cannot escape, capture the attacker, or block the check.';else if(m.san.endsWith('+'))text+=' The opponent must answer the check before carrying out another threat.';if(p.skill==='forks'){let targets=[];for(const row of game.board())for(const pc of row)if(pc&&pc.color!==solver&&pc.type!=='p'&&game.attackers(pc.square,solver).includes(m.to))targets.push(names[pc.type]+' on '+pc.square);if(targets.length>=2)text+=' This piece attacks the '+targets.join(' and the ')+': a double attack.';}if(i===p.moves.length-1&&p.skill==='pins')text+=' The pinned defender is the key idea in this line. Check the piece behind it before judging a recapture.';if(i===p.moves.length-1&&p.skill==='calculation')text+=' Notice how the forcing moves lead to this position; calculate the reply before starting the sequence.';}
if(i%2===1)text=explainPuzzleReply(m);
rows.push({move:m.san,text,opponent:i%2===1,fen:game.fen(),from:m.from,to:m.to});}return rows}
function solutionHTML(p){return annotations(p).map((r,i)=>`<div class="solution-step ${r.opponent?'opponent':''}"><b>${r.opponent?'Opponent’s reply':'Your move'} · ${esc(r.move)}</b>${esc(r.text)}</div>`).join('')}
function automaticReview(d){const clean=d.results.filter(r=>r.clean).length,errors=d.results.reduce((n,r)=>n+r.mistakes.length,0),hints=d.results.reduce((n,r)=>n+r.hints,0),misses=d.results.flatMap(r=>r.mistakes.map(m=>m.move));return `You practiced ${d.results.length} ${new Set(d.results.map(r=>r.skill||d.skill)).size>1?"mixed":SKILLS[d.skill].name.toLowerCase()} puzzles in ${relativeTime(d.seconds)}. ${clean} solved without help. ${d.results.filter(r=>r.revealed).length} solutions reviewed. ${errors?errors+' attempted move'+(errors===1?'':'s')+' missed the winning line'+(misses.length?' ('+misses.slice(0,4).join(', ')+')':'')+'.':'No incorrect moves recorded.'} ${hints?hints+' hint'+(hints===1?'':'s')+' used. ':''}${SKILLS[d.skill].tip} ${trainingCoach().reason}`}
function notesPage(d){d.autoReview=automaticReview(d);d.mistakes=d.results.flatMap(r=>r.mistakes.map(m=>m.move)).join(', ')||'No incorrect moves recorded.';d.tip=SKILLS[d.skill].tip;return `<div class="simple-home"><div class="eyebrow">SESSION COMPLETE</div><h1>Here’s how you played.</h1><div class="panel"><p>${esc(d.autoReview)}</p><h3>Try this next time</h3><p>${esc(d.tip)}</p><form id="save-session"><button class="button primary">Save & return to checklist</button></form></div><p class="fine muted section-space">Review is based on your moves, hints, and solving time. No writing needed.</p></div>`}
function saveSession(){const d=state.active;state.sessions.push({...d,puzzle:undefined,targetEnd:trainingCoach().target});state.sessions.sort((a,b)=>a.date.localeCompare(b.date));state.active=null;selectedSkill=null;save();go('dashboard');toast('Session saved. Your next session will use fresh positions.')}
function journalPage(){const sessions=state.sessions.filter(s=>journalFilter==='all'||s.skill===journalFilter||s.version!==2&&legacy.find(l=>l.id===s.lesson)?.skill.toLowerCase()===journalFilter);return `<div class="intro"><div class="eyebrow">PROGRESS YOU CAN LOOK BACK ON</div><h1 style="margin-top:10px">Your session journal</h1><p>${state.sessions.length} session${state.sessions.length===1?'':'s'} recorded. Keep the patterns, the mistakes, and the small wins.</p></div><div class="filters" aria-label="Filter sessions">${[['all','All sessions'],...Object.entries(SKILLS).map(([k,s])=>[k,s.name])].map(([k,n])=>`<button data-filter="${k}" class="${journalFilter===k?'active':''}">${n}</button>`).join('')}</div>${state.draft?'<div class="coach-note"><b>Your unfinished session from the earlier app</b><p class="fine">Your previous answers and notes are preserved below. It has not been counted as a completed session.</p>'+legacyCard({...state.draft,previousDraft:true})+'</div>':''}${sessions.length?sessions.slice().reverse().map((s,i)=>journalCard(s)).join(''):`<div class="panel empty"><div class="empty-symbol"><img class="knight-icon" src="pieces/bN.svg" alt=""></div><h2>${state.sessions.length?'No sessions in this skill yet.':'Your first session starts the story.'}</h2><p>Practice one skill, solve three puzzles, and save your takeaway here.</p><button class="button primary" data-goto="training">Start training</button></div>`}`}
function journalCard(s){if(s.version!==2)return legacyCard(s);let clean=s.results.filter(r=>r.clean).length;return `<details class="panel journal-card"><summary><div><div class="eyebrow">${esc(s.date)} · ${relativeTime(s.seconds)}</div><h3>${s.mixed?"Mixed practice":SKILLS[s.skill].name} · ${s.mixed?"Fresh challenges":esc(s.lessonTitle)}</h3></div><span class="open-label">View session</span></summary><div class="journal-body"><p class="journal-note"><b>Mistakes I noticed</b>${esc(s.mistakes||'No extra mistakes noted.')}</p><p class="journal-note"><b>My practical tip</b>${esc(s.tip)}</p><div class="instruction">${clean} of ${s.results.length} clean solves · difficulty target ${s.targetStart} to ${s.targetEnd}</div><div class="journal-puzzles">${s.results.map((r,i)=>{let p=puzzleMap.get(r.id);return `<div class="journal-puzzle"><div class="row"><div><b>Puzzle ${i+1} · rated ${p.rating}</b><p class="fine" style="margin:5px 0 0">${r.clean?'Solved first try':r.revealed?'Solution reviewed':'Solved with help'} · ${relativeTime(r.seconds)} · ${r.hints} hints</p></div><button class="button secondary small" data-review="${s.id}:${i}">Review board</button></div>${r.mistakes.length?`<p class="fine" style="margin-top:12px">Moves to learn from: ${r.mistakes.map(m=>esc(m.move)).join(', ')}</p>`:''}</div>`}).join('')}</div></div></details>`}
function legacyBoard(p){let game=new Chess('8/8/8/8/8/8/8/8 w - - 0 1',{skipValidation:true});for(const [sq,c] of Object.entries(p.pos))game.put({type:c.toLowerCase(),color:c===c.toUpperCase()?'w':'b'},sq);return boardHTML(game,{staticBoard:true})}
function legacyCard(s){const l=legacy.find(l=>l.id===s.lesson);if(!l)return '';return `<details class="panel journal-card"><summary><div><div class="eyebrow">${esc(s.date)} · ${s.previousDraft?'unfinished draft':esc(s.minutes)+' minutes'} · previous app</div><h3>${esc(l.skill)} · ${esc(l.title)}</h3></div><span class="open-label">View session</span></summary><div class="journal-body"><p class="journal-note"><b>Mistakes I noticed</b>${esc(s.mistakes||'None noted.')}</p><p class="journal-note"><b>My practical tip</b>${esc(s.tip)}</p><div class="journal-puzzles">${l.p.map((p,i)=>`<div class="journal-puzzle"><b>Puzzle ${i+1}</b>${legacyBoard(p)}<p class="fine">Your move: ${esc(s.answers[i]||'Not recorded')} · ${esc(s.outcomes[i])}</p><div class="instruction"><b>${p.from} to ${p.to}</b><br>${esc(p.text)}</div></div>`).join('')}</div></div></details>`}
let puzzleReviewWorker = null;
let puzzleReviewTimer = null;
let puzzleReviewSearch = 0;
const puzzleReviewCache = new Map();

function stopPuzzleReviewAnalysis() {
  puzzleReviewSearch++;
  clearTimeout(puzzleReviewTimer);
  puzzleReviewTimer = null;
  puzzleReviewWorker?.terminate();
  puzzleReviewWorker = null;
}

function openCurrentPuzzleReview(step = replayStep ?? activeGame().history().length - Number(!!state.active.puzzle.preview)) {
  const puzzle = state.active.puzzle;
  stopPuzzleAdvance();
  replayStep = null;
  if (!puzzle.done) {
    puzzle.hints = Math.min(2, puzzle.hints + 1);
    save();
  }
  review = {id: puzzle.id, solution: puzzle.solution, alternative: puzzle.alternative, step, fromPuzzle: true};
  go('review');
}

function puzzleReviewLine() {
  const original = puzzleMap.get(review.id);
  return { ...original, moves: review.solution ?? (review.alternative ? [review.alternative] : original.moves) };
}

function puzzleReviewPosition() {
  const line = puzzleReviewLine();
  const board = new Chess(line.fen);
  for (const move of line.moves.slice(0, review.step)) board.move(uci(move));
  for (const move of (review.branch || []).slice(0, review.branchStep)) board.move(move);
  return board;
}

function changePuzzleReviewStep(delta) {
  if (!review) return;
  if (review.branch) review.branchStep = clamp(review.branchStep + delta, 0, review.branch.length);
  else review.step = clamp(review.step + delta, 0, puzzleReviewLine().moves.length);
  selectedSquare = null;
  stopPuzzleReviewAnalysis();
  render();
}

function tryPuzzleReviewMove(move) {
  const board = puzzleReviewPosition();
  let san;
  try { san = board.move(move).san; } catch { return; }
  review.branch = [...(review.branch || []).slice(0, review.branchStep), san];
  review.branchStep = review.branch.length;
  selectedSquare = null;
  stopPuzzleReviewAnalysis();
  render();
}

function updatePuzzleReviewEngine() {
  const status = $('#puzzle-review-engine');
  if (!status || !review) return;
  const arrow = $('#puzzle-review-arrow');
  arrow.innerHTML = '';
  const playBest = $('#puzzle-review-best');
  playBest.style.display = 'none';
  const board = puzzleReviewPosition();
  const fen = board.fen();
  if (board.isCheckmate() || board.isDraw()) {
    status.textContent = board.isCheckmate() ? 'Checkmate.' : 'Draw.';
    return;
  }
  const cached = puzzleReviewCache.get(fen);
  if (cached) {
    status.textContent = cached.san ? `Engine’s best move: ${cached.san}` : 'Analysis unavailable. Change positions to retry.';
    if (cached.san) {
      if (cached.move) arrow.innerHTML = reviewArrowShape(cached.move.from, cached.move.to, '#42a34f', arrow.dataset.black === 'true');
      playBest.style.display = '';
      playBest.onclick = () => tryPuzzleReviewMove(cached.san);
    }
    return;
  }
  status.textContent = 'Analyzing this position…';
  if (puzzleReviewWorker || puzzleReviewTimer !== null) return;
  puzzleReviewTimer = setTimeout(() => {
    puzzleReviewTimer = null;
    const id = ++puzzleReviewSearch;
    const receive = data => {
      if (id !== puzzleReviewSearch) return;
      stopPuzzleReviewAnalysis();
      if (puzzleReviewCache.size >= 100) puzzleReviewCache.delete(puzzleReviewCache.keys().next().value);
      puzzleReviewCache.set(fen, { san: data?.san, move: data?.move });
      if (view === 'review') updatePuzzleReviewEngine();
    };
    try {
      puzzleReviewWorker = new Worker('opponent.js?v=20261227-carols', {type:'module'});
      puzzleReviewWorker.onmessage = ({data}) => { if (data.id === id && !data.streaming) receive(data); };
      puzzleReviewWorker.onerror = () => receive(null);
      puzzleReviewWorker.postMessage({id, fen, review:true, level:7, budget:450});
    } catch { receive(null); }
  }, 100);
}

function reviewPage() {
  if (!review) return '<h1>Choose a puzzle to review.</h1><button class="button primary" data-goto="training">Go to puzzles</button>';
  const p = puzzleReviewLine(), board = puzzleReviewPosition();
  const rows = annotations(p), last = board.history({verbose:true}).at(-1);
  const step = review.branch ? review.branchStep : review.step;
  const length = review.branch ? review.branch.length : p.moves.length;
  const black = new Chess(p.fen).turn() === 'b';
  return `<div class="intro row puzzle-review-header"><div><h1>Puzzle Review</h1><p>Puzzle ${p.id} · rated ${p.rating}</p></div>
    <button class="button secondary" data-goto="${review.fromPuzzle?'training':'journal'}">${review.fromPuzzle?'Return to puzzle':'Return to journal'}</button></div>
    <div class="training-layout puzzle-review-layout"><div class="board-panel"><div class="puzzle-review-board">${boardHTML(board,{black,last,interactive:!board.isGameOver()})}<svg id="puzzle-review-arrow" class="review-arrows" viewBox="0 0 800 800" data-black="${black}" aria-hidden="true"></svg></div>
      <div class="replay-controls"><button class="button secondary" id="review-back" ${step===0?'disabled':''}>Previous move</button>
        <button class="button secondary" id="review-next" ${step>=length?'disabled':''}>Next move</button></div>
      <p class="fine">Move ${step} of ${length} · ${board.turn()==='w'?'White':'Black'} to move</p></div>
      <div class="panel"><h2>${review.branch?'Your variation':'Puzzle line'}</h2>
        <p id="puzzle-review-engine" role="status"></p>
        <div class="puzzle-review-actions"><button class="button secondary small" id="puzzle-review-best" style="display:none">Play engine move</button>
        ${review.branch ? '<button class="button secondary small" id="puzzle-review-main">Return to puzzle line</button>' : ''}</div>
        ${review.branch && step ? `<p>${esc(review.branch.slice(0, step).join(' · '))}</p>` : ''}
        ${!review.branch ? `<p>${esc(rows[review.step-1]?.text || 'Step through the line or try a different move.')}</p>` : ''}
        <p class="fine">Move either side on the board to explore a different line.</p>
        <div class="solution-line">${solutionHTML(p)}</div>
      </div></div>`;
}
function hasPlan() {
  return inviteMembership;
}

function canUseCustomClock() {
  return hasPlan() || ownsUnlock(readWallet(), 'custom_clocks');
}

function upgradeNudge() {
  toast('This feature is part of Membership. See Your Plan for details.');
}

const walletStorageKey = 'chess-daily-coins';
function readWallet() {
  try {
    const stored = JSON.parse(localStorage.getItem(walletStorageKey));
    if (Array.isArray(stored?.entries) && Array.isArray(stored.owned) && stored.challengeAttempts) return stored;
  } catch {}
  return newWallet();
}

function updateWallet(change) {
  const update = () => {
    const wallet = readWallet();
    const result = change(wallet);
    if (result) {
      const encoded = JSON.stringify(wallet);
      try {
        localStorage.setItem(walletStorageKey, encoded);
      } catch (error) {
        if (!isStorageQuotaError(error) || saveWithoutCachedAnalysis) throw error;
        saveWithoutCachedAnalysis = true;
        writeTrainingState(state);
        localStorage.setItem(walletStorageKey, encoded);
      }
    }
    return result;
  };
  return navigator.locks ? navigator.locks.request(walletStorageKey, update) : Promise.resolve().then(update);
}

function hasProExtra(id) {
  return hasPlan() && ownsUnlock(readWallet(), id);
}

function allowedThemes(themes, free) {
  const pro = hasPlan('premium_bots');
  const included = pro ? themes : Object.fromEntries(free.map(key => [key, themes[key]]));
  const wallet = readWallet();
  const unlocked = storeThemes.filter(([id, offer]) => (pro || !offer.proOnly) && ownsUnlock(wallet, id));
  return { ...included, ...Object.fromEntries(unlocked.map(([, offer]) => [offer.theme, offer.name])) };
}

function dailyRandomTheme(force=false) {
  const date=localDate();
  try {
    const saved=JSON.parse(localStorage.getItem('chess-daily-random-theme')||'null');
    const boards=Object.keys(allowedThemes(boardThemes,FREE_BOARDS));
    const pieces=Object.keys(allowedThemes(pieceThemes,FREE_PIECES));
    const storeThemeKeys=new Set(storeThemes.map(([,offer])=>offer.theme));
    const pairedBoard={classic:'classic',wood:'walnut',tournament:'green',glass:'blue',marble:'slate',castle:'sandstone'};
    const combinations=pieces.flatMap(piece=>{const board=storeThemeKeys.has(piece)?piece:pairedBoard[piece];return board&&boards.includes(board)?[{board,pieces:piece,key:`${board}|${piece}`}]:[]});
    if(!combinations.length)return;
    if(!force&&saved?.date===date&&combinations.some(item=>item.board===saved.board&&item.pieces===saved.pieces)){dailyThemeChoice=saved;return}
    const disliked=new Set(dislikedThemePairs);
    const pool=combinations.filter(item=>!disliked.has(item.key));
    const eligible=pool.length?pool:combinations;
    let history=Array.isArray(saved?.history)?saved.history.filter(entry=>eligible.some(item=>item.key===entry.key)):[];
    const unused=eligible.filter(item=>!history.some(entry=>entry.key===item.key));
    const next=unused.length?unused[Math.floor(Math.random()*unused.length)]:eligible[Math.floor(Math.random()*eligible.length)];
    if(!unused.length)history=[];
    history.push({key:next.key,date});
    dailyThemeChoice={date,board:next.board,pieces:next.pieces,history};
    localStorage.setItem('chess-daily-random-theme',JSON.stringify(dailyThemeChoice));
  } catch { dailyThemeChoice=null; }
}

function selectBoardTheme(theme) {
  if (!allowedThemes(boardThemes, FREE_BOARDS)[theme]) return;
  boardTheme = theme;
  try { localStorage.setItem('chess-board-theme', theme); } catch {}
  updateSettingsPreview();
  render();
}

function membershipPage() {
  const member = hasPlan();
  return `<div class="simple-home"><h1>Your Plan</h1><p>Current plan <strong>${member ? 'Pro' : 'Standard'}</strong></p>
    <section class="panel section-space"><h2>${member ? 'What’s included with Pro' : 'Why upgrade to Pro?'}</h2>
      <ul>
        <li><strong>Bot Arena.</strong> Pick two bots, set the clock, and watch them play.</li>
        <li><strong>More ways to play.</strong> Use every bot, every board, the Glass, Marble, and Castle Guard piece sets, and custom clocks.</li>
        <li><strong>More coins from game review.</strong> Earn 2 coins per qualifying review, with no daily cap.</li>
        <li><strong>Pro Store extras.</strong> Spend coins on exclusive board and piece packs, move sounds, clock skins, checkmate effects, and bot banter.</li>
      </ul>
      <p class="fine">${member ? 'Pro is active in this browser.' : 'Have a Pro invite? Open your invite link in this browser to activate it.'}</p>
      ${member ? '<button class="button primary" data-goto="arena">Open Bot Arena</button>' : ''}
    </section>
    <section class="panel section-space"><h2>Standard</h2>
      <p>Play starter bots, try Beat the Bot or Bot of the Month, and replay your games. Earn 2 coins each for up to two qualifying game reviews per day.</p>
    </section></div>`;
}

function coinsPage() {
  const wallet = readWallet();
  const date = rewardDate();
  const checklistDate = localDate();
  const round = availableChallengeRound(wallet, date);
  const member = hasPlan('unlimited_reviews');
  const reviewsToday = reviewCount(wallet, date);
  const reviewAvailable = member || (reviewsToday < FREE_REVIEW_LIMIT && (state.games || []).some(game =>
    game.kind !== MONTHLY_GAME && game.kind !== 'power-up' && game.moves?.length > 20 && !reviewedForCoins(wallet, reviewId(game))));
  const checklistAvailable = !checklistRewardEarned(wallet, checklistDate);
  const streakAvailable = !wallet.entries.some(entry => entry.kind === 'streak' && entry.date === checklistDate);
  const rematch = round === 'rematch';
  const santaGiftAvailable = date === SANTA_GIFT_DATE && !santaGiftClaimed(wallet);
  return `<div class="simple-home"><h1>Coins</h1>
    <section class="panel section-space row wrap"><h2>${fmt(balance(wallet))} coins</h2><button class="button primary" data-goto="store">Visit store</button></section>
    <section class="panel section-space"><h2>How to earn coins</h2>
      <div class="coin-earning-list">
        ${santaGiftAvailable ? `<div class="coin-earning-row row wrap"><div><h3>Santa’s gift <span class="badge">+${SANTA_GIFT_COINS} coins</span></h3>
          <p>Beat Santa Claus on any difficulty by midnight Central to claim your gift.</p></div>
          <button class="button secondary" data-goto="${MONTHLY_GAME}">Play Santa</button></div>` : ''}
        ${round ? `<div class="coin-earning-row row wrap"><div><h3>${rematch ? 'Beat the Bot rematch' : 'Beat the Bot'} <span class="badge">${rematch ? '+' + REMATCH_REWARD : '+3 to +8'} coins</span></h3>
          <p>${rematch ? 'Your rematch is ready. Win to earn another reward.' : 'Win the daily challenge. You can retry until you win.'}</p></div>
          <button class="button secondary" data-goto="challenge">${rematch ? 'Play rematch' : 'Play today’s bot'}</button></div>` : ''}
        ${reviewAvailable ? `<div class="coin-earning-row row wrap"><div><h3>Review a game <span class="badge">+2 coins</span></h3>
          <p>Spend 30 active seconds reviewing a game longer than 10 moves. ${member ? 'Unlimited qualifying reviews.' : `${reviewsToday} of ${FREE_REVIEW_LIMIT} rewards claimed today.`}</p></div>
          <button class="button secondary" data-review-games>Choose a game</button></div>` : ''}
        ${checklistAvailable ? `<div class="coin-earning-row row wrap"><div><h3>Complete all four daily goals <span class="badge">+${CHECKLIST_REWARD} coins</span></h3>
          <p>Finish every goal on today’s checklist to earn the bonus.</p></div>
          <button class="button secondary" data-goto="checklist">Open daily checklist</button></div>` : ''}
        ${streakAvailable ? `<div class="coin-earning-row row wrap"><div><h3>Keep a streak <span class="badge">+15 coins</span></h3>
          <p>Earn 15 coins for every seven days you practice within your streak.</p></div>
          <button class="button secondary" data-goto="checklist">Open daily checklist</button></div>` : ''}
        ${!santaGiftAvailable && !round && !reviewAvailable && !checklistAvailable && !streakAvailable ? '<p>No coin rewards available right now.</p>' : ''}
      </div>
    </section>
    </div>`;
}

function rematchOfferHTML(wallet, date) {
  if (boughtRematch(wallet, date)) return '';
  const eligible = wonChallenge(wallet, date);
  const affordable = balance(wallet) >= REMATCH_COST;
  return `<section class="panel section-space row wrap"><div><h2>Beat the Bot rematch</h2>
    <p>After your daily win, spend ${REMATCH_COST} coins to face today’s Normal opponent. A rematch win earns ${REMATCH_REWARD} coins.</p>
    <p class="fine">Good only today, until midnight Central time. Retry free after a loss.</p></div>
    <button class="button primary" data-buy-rematch="${date}" ${eligible && affordable ? '' : 'disabled'}>${!eligible ? 'Win today’s challenge first' : !affordable ? 'Not enough coins' : `Buy rematch for ${REMATCH_COST} coins`}</button>
    </section>`;
}

function storeUnlockHTML(id, offer, coins, wallet) {
  const owned = ownsUnlock(wallet,id);
  const selected = offer.extra && selectedStoreExtra(offer.extra) === id;
  const action = owned
    ? `<button class="button secondary" data-equip-extra="${id}" aria-pressed="${selected}">${selected?'Turn off':'Equip'}</button>`
    : `<button class="button primary" data-buy-unlock="${id}" ${coins < offer.price ? 'disabled' : ''}>${coins < offer.price ? 'Not enough coins' : 'Unlock for '+offer.price+' coins'}</button>`;
  const sample = ['sound','mate','banter'].includes(offer.extra)
    ? `<button class="button secondary" data-preview-extra="${id}">Preview</button>` : '';
  const preview = offer.theme ? `<div class="store-theme-preview" data-store-theme="${offer.theme}" aria-hidden="true">
    <span><img src="${pieceImageSource(pieceURL(offer.theme,'b','n'))}" alt=""></span>
    <span><img src="${pieceImageSource(pieceURL(offer.theme,'w','n'))}" alt=""></span>
  </div>` : offer.extra==='clock' ? `<div class="game-clock clock-sample" data-clock-skin="${id}" aria-hidden="true"><b>05:00</b></div>` : '';
  return `<section class="panel section-space row wrap ${offer.theme?'store-theme-card':''}">${preview}<div><h2>${offer.name}</h2><p>${offer.description ?? 'Matching board and pieces to equip in Settings.'}</p><p>${offer.price} coins · One-time unlock</p></div>
    <div class="store-card-actions">${action}${sample}</div></section>`;
}

function dynamiteOfferHTML(wallet) {
  if (!powerUpsEnabled) return '';
  const price = dynamitePrice(hasPlan());
  return `<section class="panel section-space row wrap"><div><h2>Dynamite</h2>
    <p>Remove one opposing piece in a casual bot game. One stick per game.</p>
    <p>${price} coins per stick · ${dynamiteCount(wallet)} in your inventory</p></div>
    <button class="button primary" id="buy-dynamite" ${balance(wallet) < price ? 'disabled' : ''}>Buy for ${price} coins</button></section>`;
}

const storeTabs = {boards:'Boards',bots:'Bots',extras:'Extras',packs:'Challenge packs',tournaments:'Tournaments'};

const challengePacks = {
  forks: {name:'Fork Finder', skill:'forks', price:5, reward:8},
  checkmates: {name:'Checkmate Hunt', skill:'checkmates', price:5, reward:8},
  pins: {name:'Pin Master', skill:'pins', price:5, reward:8}
};

// Only events recorded by the new Trophy Room are eligible. The old wallet
// markers and any coins already paid stay untouched.
const trophyFact = (wallet, id) => wallet.entries.some(e=>e.kind==='trophy-fact'&&e.id===id);
const trophyWonBot = (wallet, level) => trophyFact(wallet,'bot:'+level);
const trophyWonEndgame = (wallet, id) => trophyFact(wallet,'endgame:'+id);
const trophySolved = (wallet, skill) => trophyFact(wallet,skill?'puzzle:'+skill:'puzzle');
function trophyFactsFor(event) {
 if (!event) return [];
 if (event.type==='game' && event.record.result==='win') {
  const {kind,exercise,level}=event.record;
  if (kind==='endgame') return ['rook-box','queen-box','pawn-race','rook-and-pawn'].includes(exercise)?['endgame:'+exercise]:[];
  return [2,3,4,8].includes(Number(level))?['bot:'+Number(level)]:[];
 }
 if (event.type==='puzzle' && !event.revealed) {
  const facts=['puzzle'];
  if (['forks','pins','checkmates'].includes(event.skill)) facts.push('puzzle:'+event.skill);
  if (event.streak) facts.push('puzzle-streak');
  return facts;
 }
 return event.type==='review' ? ['review'] : [];
}
function trophyIllustration(art) {
 return `<svg class="trophy-illustration" viewBox="0 0 160 160" aria-hidden="true" focusable="false"><use href="images/trophy-cups.svg?v=1#${art}"></use></svg>`;
}
const trophyCollections={
 explorer:{name:'Chess Explorer',reward:5,trophies:[
  {id:'auto',name:'Auto Challenger',art:'auto',description:'Beat Auto in a game.',done:w=>trophyWonBot(w,8),action:'bot:8'},
  {id:'puzzle',name:'Puzzle Solver',art:'puzzle',description:'Solve a puzzle without revealing the solution.',done:w=>trophySolved(w),action:'puzzle'},
  {id:'review',name:'Game Reviewer',art:'review',description:'Complete a qualifying review for coins.',done:w=>trophyFact(w,'review'),action:'review'}]},
 dedication:{name:'Dedication',reward:20,trophies:[
  {id:'bots',name:'Three Challengers',art:'bots',description:'Beat Little Fish, Big Fish, and Razor Teeth once each.',done:w=>[2,3,4].every(level=>trophyWonBot(w,level)),action:'bots'},
  {id:'five',name:'Puzzle Streak',art:'five',description:'Solve five puzzles in a row without revealing a solution, using automatic difficulty.',done:w=>trophyFact(w,'puzzle-streak'),action:'five'},
  {id:'rook',name:'Rook Endgame',art:'rook',description:'Win the King & rook endgame.',done:w=>trophyWonEndgame(w,'rook-box'),action:'endgame:rook-box'}]},
 tactics:{name:'Tactical Trio',reward:5,trophies:[
  {id:'fork',name:'Fork Finder',art:'fork',description:'Solve a fork puzzle.',done:w=>trophySolved(w,'forks'),action:'skill:forks'},
  {id:'pin',name:'Pin Master',art:'pin',description:'Solve a pin puzzle.',done:w=>trophySolved(w,'pins'),action:'skill:pins'},
  {id:'mate',name:'Mate Hunter',art:'mate',description:'Solve a checkmate puzzle.',done:w=>trophySolved(w,'checkmates'),action:'skill:checkmates'}]},
 endgames:{name:'Endgame Journey',reward:8,trophies:[
  {id:'queen',name:'Queen Conductor',art:'queen',description:'Win the King & queen endgame.',done:w=>trophyWonEndgame(w,'queen-box'),action:'endgame:queen-box'},
  {id:'pawn',name:'Pawn Promoter',art:'pawn',description:'Win the Promote a pawn endgame.',done:w=>trophyWonEndgame(w,'pawn-race'),action:'endgame:pawn-race'},
  {id:'rookpawn',name:'Rook and Pawn',art:'rookpawn',description:'Win the Rook and passed pawn endgame.',done:w=>trophyWonEndgame(w,'rook-and-pawn'),action:'endgame:rook-and-pawn'}]}
};
let trophyNotices=[],trophyNoticeOpen=false;
function trophyIsEarned(id,trophy,wallet){return wallet.entries.some(e=>e.kind==='trophy-earned-v2'&&e.id===id+':'+trophy.id)}
function showTrophyNotice(){
 if(trophyNoticeOpen||!trophyNotices.length)return;
 const trophy=trophyNotices.shift(),dialog=document.createElement('dialog');
 dialog.setAttribute('aria-label','Trophy earned');
 dialog.classList.add('trophy-notice');
 dialog.style.cssText='border:1px solid #cad8bb;border-radius:20px;padding:30px;text-align:center;max-width:min(400px, calc(100% - 24px));box-shadow:0 15px 45px #0004';
 const icon=document.createElement('div'),heading=document.createElement('h2'),description=document.createElement('p');
 heading.tabIndex=-1;heading.setAttribute('autofocus','');
 icon.innerHTML=trophyIllustration(trophy.art);heading.textContent=trophy.collection?'Collection complete!':'You earned a trophy!';description.textContent=trophy.name+' — '+trophy.description;
 const actions=document.createElement('div');
 actions.className='trophy-notice-actions';
 const continueButton=document.createElement('button'),trophiesButton=document.createElement('button');
 continueButton.className='button primary';continueButton.textContent='Continue';continueButton.onclick=()=>dialog.close();
 trophiesButton.className='button secondary';trophiesButton.textContent='View trophies';trophiesButton.onclick=()=>dialog.close('trophies');
 actions.append(continueButton,trophiesButton);
 dialog.append(icon,heading,description,actions);document.body.append(dialog);trophyNoticeOpen=true;
 dialog.onclose=()=>{
  dialog.remove();
  trophyNoticeOpen=false;
  if(dialog.returnValue==='trophies')go('trophies');
  showTrophyNotice();
 };
 dialog.showModal();
}
async function checkTrophies(event){
 const facts=trophyFactsFor(event);
 if(!facts.length)return;
 const earned=await updateWallet(wallet=>{const found=[];let changed=false;
  for(const id of facts)if(!trophyFact(wallet,id)){
   wallet.entries.push({kind:'trophy-fact',id,date:rewardDate(),coins:0});changed=true;
  }
  for(const [id,collection] of Object.entries(trophyCollections))for(const trophy of collection.trophies){
   const key=id+':'+trophy.id;
   if(!wallet.entries.some(e=>e.kind==='trophy-earned-v2'&&e.id===key)&&trophy.done(wallet)){
    wallet.entries.push({kind:'trophy-earned-v2',id:key,date:rewardDate(),coins:0});found.push({name:trophy.name,art:trophy.art,description:trophy.description});
   }
  }
  for(const [id,collection] of Object.entries(trophyCollections)){
   const key='complete:'+id;
   if(collectionComplete(collection,wallet)&&!wallet.entries.some(e=>e.kind==='trophy-celebration-v2'&&e.id===key)){
    wallet.entries.push({kind:'trophy-celebration-v2',id:key,date:rewardDate(),coins:0});found.push({name:collection.name,art:'collection',description:wallet.entries.some(e=>e.kind==='trophy-collection'&&e.id===id)?'All trophies collected! Your previous coin reward is safe.':'All trophies collected! Visit Trophies to claim your reward.',collection:true});
   }
  }
  return found.length||changed?found:false;
 });
 if(earned?.length){if(view==='trophies')render();trophyNotices.push(...earned);showTrophyNotice()}
}
function startTrophyAction(action){
 if(action==='review')return go('games');
 if(action==='five'){
  if(state.active){go('training');return toast('Finish your current puzzle session before starting the trophy run.')}
  if(!bank.length)return go('training');
  state.challengeDirection=null;selectedSkill=recommendSkill(state);go('training');beginSession();
  if(state.active){state.active.trophyRun={streak:0,valid:true,version:2};save();render()}return;
 }
 if(action==='puzzle'||action.startsWith('skill:')){
  if(state.active){go('training');return toast('Finish your current puzzle session first.')}
  selectedSkill=action==='puzzle'?recommendSkill(state):action.split(':')[1];return go('training');
 }
 if(state.match&&!state.match.result)return toast('Finish or resign from your current game first.');
 if(action.startsWith('endgame:')){const exercise=ENDGAMES.find(e=>e.id===action.split(':')[1]);if(exercise)startMatch(exercise);return}
 if(action.startsWith('bot:')){const level=Number(action.split(':')[1]);if(!playableBot(level))return upgradeNudge();beginMatch(makeMatch(level,'10'))}
}
function collectionComplete(collection, wallet) {
  const id=Object.keys(trophyCollections).find(key=>trophyCollections[key]===collection);
  return collection.trophies.every(trophy=>trophyIsEarned(id,trophy,wallet));
}
function activityStoreHTML(wallet, tab) {
  if (tab === 'packs') {
    if (!hasPlan()) return '<section class="panel section-space"><h2>Challenge packs</h2><p>Challenge packs are included with Pro.</p><button class="button secondary" data-goto="membership">Your Plan</button></section>';
    return Object.entries(challengePacks).map(([id,pack]) => {
      const purchased = wallet.entries.some(e => e.kind === 'pack-purchase' && e.id === id);
      const solved = packSolves(wallet,id).size;
      const claimed = wallet.entries.some(e => e.kind === 'pack-reward' && e.id === id);
      return `<section class="panel section-space"><h2>${pack.name}</h2><p>Solve three different ${SKILLS[pack.skill].name.toLowerCase()} puzzles after unlocking. ${pack.price} coins · reward ${pack.reward} coins</p><p>${Math.min(3,solved)}/3 puzzles solved</p>${!purchased ? `<button class="button primary" data-pack-buy="${id}" ${balance(wallet)<pack.price?'disabled':''}>Unlock for ${pack.price} coins</button>` : solved>=3 && !claimed ? `<button class="button primary" data-pack-claim="${id}">Claim ${pack.reward} coins</button>` : claimed ? '<strong>Completed</strong>' : `<button class="button secondary" data-pack-play="${id}">Practice ${SKILLS[pack.skill].name}</button>`}</section>`;
    }).join('');
  }
  if (tab === 'tournaments') {
    if (!hasPlan()) return '<section class="panel section-space"><h2>Tournaments</h2><p>Tournaments are included with Pro.</p><button class="button secondary" data-goto="membership">Your Plan</button></section>';
    const run = tournamentStatus(wallet);
    const legacy = run?.next && !run.entry.opponents;
    const inProgress = run?.next && state.match?.kind === 'tournament' &&
      state.match.tournamentId === run.entry.id && !state.match.result;
    const summary = run ? `<p><strong>${run.wins} of ${run.opponents.length} bots beaten · ${tournamentCoins(run.coins)} earned</strong></p>` : '';
    const result = run?.result ? `<p>${tournamentEndMessage(run)}</p>` : '';
    const next = run?.next ? `<p>Round ${run.rounds.length + 1} · ${esc(LEVELS[run.next.level].name)}${legacy ? '' : ` · ${tournamentCoins(run.next.coins)} base for a win`}</p>` : '';
    const action = run?.next
      ? `<button class="button primary" data-tournament-play>${inProgress ? 'Resume round' : `Play round ${run.rounds.length + 1}`}</button>`
      : `<button class="button primary" data-tournament-enter ${balance(wallet) < TOURNAMENT_ENTRY_COST ? 'disabled' : ''}>${run ? 'Retry tournament' : 'Enter'} for ${TOURNAMENT_ENTRY_COST} coins</button>`;
    return `<section class="panel section-space"><h2>${legacy ? 'Three Bot Challenge' : 'Bot Tournament'}</h2>
      <p>${legacy ? 'Win all three games in your existing run to earn 12 coins. You can play every round.'
        : `Play ${TOURNAMENT_ROUNDS} rounds against bots starting near your rating. Wins earn up to 8 coins based on the bot’s difficulty and how much pressure it put on you. Losses, resignations, and draws earn 0 coins. You can play every round.`}</p>
      ${summary}${result}${next}${run ? tournamentRoundsHTML(run) : ''}${action}</section>`;
  }
  return '';
}

function trophiesPage() {
 const wallet=readWallet();
 const collections=Object.entries(trophyCollections);
 const remaining=collections.reduce((count,[id,c])=>count+c.trophies.filter(t=>!trophyIsEarned(id,t,wallet)).length,0);
 const total=collections.reduce((count,[,c])=>count+c.trophies.length,0);
 return `<div class="simple-home trophy-room">
  <header class="trophy-room-header">${trophyIllustration('collection')}<div><div class="eyebrow">YOUR NEXT CHALLENGE</div><h1>Trophies</h1><p>Earn trophies with new wins, puzzle solves, and reviews. Finished trophies leave this list.</p><strong>${total-remaining} of ${total} earned</strong></div></header>
  ${collections.map(([id,collection])=>{
   const open=collection.trophies.filter(t=>!trophyIsEarned(id,t,wallet));
   const claimed=wallet.entries.find(e=>e.kind==='trophy-collection'&&e.id===id);
   const reward=collection.reward;
   if(!open.length&&claimed)return '';
   return `<section class="trophy-collection"><div class="trophy-collection-heading"><h2>${collection.name}</h2><p>${collection.trophies.length-open.length}/${collection.trophies.length} earned · ${claimed ? `Coin reward already claimed${Number.isFinite(claimed.coins) ? ` (${claimed.coins} coins paid)` : ''}` : reward+' coins for completing the collection'}</p></div>
   ${open.length?`<div class="trophy-grid">${open.map(trophy=>`<article class="panel trophy-card">${trophyIllustration(trophy.art)}<h3>${trophy.name}</h3><p>${trophy.description}</p><div class="trophy-actions">${trophy.action==='bots'?[2,3,4].filter(level=>!trophyWonBot(wallet,level)).map(level=>`<button class="button secondary" data-trophy-action="bot:${level}">Play ${LEVELS[level].name}</button>`).join(''):`<button class="button secondary" data-trophy-action="${trophy.action}">Start</button>`}</div></article>`).join('')}</div>`:`<button class="button primary" data-collection-claim="${id}">Claim ${reward} coins</button>`}
   </section>`;
  }).join('')}
  ${!remaining?'<p class="panel trophy-all-done">You earned every trophy in this set.</p>':''}
 </div>`;
}

async function buyChallengePack(id) {
  const pack=challengePacks[id];
  if (!hasPlan() || !pack) return;
  const bought=await updateWallet(wallet=>{
    if (balance(wallet)<pack.price || wallet.entries.some(e=>e.kind==='pack-purchase'&&e.id===id)) return false;
    wallet.entries.push({kind:'pack-purchase',id,date:rewardDate(),coins:-pack.price}); return true;
  });
  if (bought && view==='store' && storeTab==='packs') openChallengePack(id);
  else {
    toast(bought?'Challenge pack unlocked.':'Could not unlock this pack.');
    render();
  }
}
async function claimActivityReward(kind,id) {
  const claimed=await updateWallet(wallet=>{
    if (kind==='pack') {
      const pack=challengePacks[id];
      if (!hasPlan() || !pack || !wallet.entries.some(e=>e.kind==='pack-purchase'&&e.id===id) ||
          packSolves(wallet,id).size<3 ||
          wallet.entries.some(e=>e.kind==='pack-reward'&&e.id===id)) return false;
      wallet.entries.push({kind:'pack-reward',id,date:rewardDate(),coins:pack.reward});
    } else {
      const collection=trophyCollections[id];
      if (!collection || !collectionComplete(collection,wallet) || wallet.entries.some(e=>e.kind==='trophy-collection'&&e.id===id)) return false;
      wallet.entries.push({kind:'trophy-collection',id,date:rewardDate(),coins:collection.reward});
    }
    return true;
  });
  toast(claimed?'Coins added!':'Reward is not available yet.'); render();
}
let packRun = null;

function packSolves(wallet, id) {
  return new Set(wallet.entries.filter(entry => entry.kind==='pack-solve' && entry.id===id)
    .map(entry => entry.puzzle));
}

function nextPackPuzzle(run) {
  const solved = packSolves(readWallet(), run.id);
  const skill = challengePacks[run.id].skill;
  const usedPositions = [...solved].map(id => puzzleMap.get(id))
    .filter(Boolean).map(puzzle => positionKey(puzzle.fen));
  const puzzle = solved.size<3
    ? pickPuzzle(bank, skill, trainingCoach().target, [...solved], usedPositions)
    : null;
  run.puzzle = puzzle ? {id:puzzle.id,cursor:0,seconds:0,mistakes:[],hints:0,done:false,moves:[]} : null;
  selectedSquare = null;
  replayStep = null;
  feedback = null;
}

function openChallengePack(id) {
  if (!hasPlan()) return upgradeNudge();
  if (!challengePacks[id] || !readWallet().entries.some(e => e.kind==='pack-purchase' && e.id===id)) return;
  packRun = {id,puzzle:null,saving:false,saveError:false};
  nextPackPuzzle(packRun);
  go('challenge-pack');
}

function challengePackPage() {
  const {id,puzzle:a,saving,saveError} = packRun;
  const solved = Math.min(3, packSolves(readWallet(), id).size);
  const complete = solved===3;
  const game = a ? activeGame(a) : null;
  const p = a ? puzzleMap.get(a.id) : null;
  const hint = a?.hints && !a.done && !a.preview ? (a.solution || p.moves)[a.cursor] : null;
  return `<section class="focus-room challenge-pack-room">
    <div class="focus-toolbar"><button class="button secondary small" id="pack-back">Challenge packs</button></div>
    <h1>${challengePacks[id].name}</h1>
    <div class="focus-status" role="status"><strong>${solved}/3 puzzles solved</strong>
      <progress value="${solved}" max="3" aria-label="Challenge pack progress"></progress></div>
    ${game ? `<div class="focus-board board-wrap">${boardHTML(game, {
      interactive:!complete&&!a.done&&!a.preview,black:(new Chess(p.fen).turn()==='b')!==flipped,
      last:game.history({verbose:true}).at(-1),hint
    })}</div>` : ''}
    <div class="focus-message" role="status">${saving ? 'Saving progress…' :
      saveError ? 'Progress couldn’t be saved. Try saving again.' :
      complete ? 'Challenge complete! Your reward is ready to claim in the store.' :
      !a ? 'No puzzles are available for this pack right now.' :
      a.done ? 'Puzzle solved!' :
      feedback ? esc(feedback.title)+' '+esc(feedback.text) :
      hint ? 'Hint: '+hint.slice(0,2)+' → '+hint.slice(2,4) :
      (game.turn()==='w'?'White':'Black')+' to move'}</div>
    <div class="focus-controls">${saving ? '' : saveError ?
      '<button class="button primary" id="pack-save">Retry saving progress</button>' : complete ?
      '<button class="button primary" id="pack-complete">Complete challenge</button>' : a?.done ?
      '<button class="button primary" id="pack-next">Next puzzle</button>' : a ?
      `${a.preview ? '<button class="button primary" id="pack-retry">Try again</button>' : ''}
      <button class="button secondary" id="pack-hint">Hint: show next move</button>` : ''}</div>
  </section>`;
}

function bindChallengePack() {
  const back = () => { storeTab = 'packs'; go('store'); };
  $('#pack-back').onclick = back;
  if ($('#pack-complete')) $('#pack-complete').onclick = back;
  if ($('#pack-save')) $('#pack-save').onclick = () => finishPackPuzzle(packRun);
  if ($('#pack-next')) $('#pack-next').onclick = () => { nextPackPuzzle(packRun); render(); };
  if ($('#pack-retry')) $('#pack-retry').onclick = () => {
    packRun.puzzle.preview = null;
    feedback = null;
    render();
  };
  if ($('#pack-hint')) $('#pack-hint').onclick = () => {
    packRun.puzzle.preview = null;
    packRun.puzzle.hints++;
    selectedSquare = null;
    feedback = null;
    render();
  };
}

async function finishPackPuzzle(run) {
  if (run.saving) return;
  const puzzle = run.puzzle;
  if (!puzzle.done) sound('win',.12);
  puzzle.done = true;
  run.saving = true;
  run.saveError = false;
  render();
  try {
    await updateWallet(wallet => {
      const solved = packSolves(wallet, run.id);
      if (solved.size>=3 || solved.has(puzzle.id) ||
          !wallet.entries.some(e => e.kind==='pack-purchase' && e.id===run.id)) return false;
      wallet.entries.push({kind:'pack-solve',id:run.id,puzzle:puzzle.id,date:rewardDate(),coins:0});
      return true;
    });
  } catch {
    run.saveError = true;
  } finally {
    run.saving = false;
    if (view==='challenge-pack' && packRun===run) render();
    else if (view==='store' && storeTab==='packs') render();
  }
}
async function enterTournament() {
  if (!hasPlan()) return upgradeNudge();
  try {
    await recoverTournamentResults();
    const tournamentBots = allBotKeys.filter(level => !['6', '7'].includes(level));
    const opponents = tournamentLineup(tournamentBots, currentRating() ?? ratingStartingPoint());
    const entered = await updateWallet(wallet => enterTournamentRun(wallet, crypto.randomUUID(), rewardDate(), opponents));
    toast(entered ? 'Tournament entered.' : 'Could not enter the tournament.');
    if (view === 'store') render();
  } catch {
    toast('Your browser could not save the tournament entry.');
  }
}
async function playTournamentRound() {
  if (!hasPlan()) return upgradeNudge();
  const currentView = view;
  const previousMatch = state.match;
  settleMatch();
  try {
    await recoverTournamentResults();
  } catch {
    return toast('Your browser could not save tournament progress.');
  }
  if (view !== currentView || state.match !== previousMatch) return;
  const run = tournamentStatus(readWallet());
  if (!run?.next) return render();
  const game = state.match;
  if (game && !game.result) {
    if (game.kind === 'tournament' && game.tournamentId === run.entry.id && game.tournamentRound === run.rounds.length) return go('game');
    return toast('Finish or resign from your current game first.');
  }
  beginMatch(makeMatch(run.next.level, '10', {kind: 'tournament', tournamentId: run.entry.id, tournamentRound: run.rounds.length}));
}
function recoverTournamentResults() {
  const run = tournamentStatus(readWallet());
  if (!run?.next) return;
  const pending = (state.games || []).filter(game => game.kind === 'tournament' &&
    game.tournamentId === run.entry.id && game.tournamentRound >= run.rounds.length)
    .sort((a, b) => a.tournamentRound - b.tournamentRound);
  if (!pending.length) return;
  return updateWallet(wallet => {
    let changed = false;
    for (const game of pending) {
      if (settleTournamentRound(wallet, game, rewardDate(), tournamentPressureBonus(game))) changed = true;
    }
    return changed;
  });
}
async function recordTournamentResult(game) {
  const round = await updateWallet(wallet => settleTournamentRound(wallet, game, rewardDate(), tournamentPressureBonus(game)));
  if (!round) return;
  if (view === 'store' || view === 'coins' || (view === 'game' && state.match?.id === game.id)) render();
}
function tournamentCoins(coins) {
  return `${coins} ${coins === 1 ? 'coin' : 'coins'}`;
}
function tournamentPressureBonus(game) {
  if (game.result !== 'win' || game.moves.length < 24) return 0;
  const values = {p:1, n:3, b:3, r:5, q:9, k:0};
  let pressureTurns = 0;
  let trailingTurns = 0;
  for (const move of gameFrom(game).history({verbose:true}).slice(16)) {
    if (move.color !== 'b') continue;
    const material = move.after.split(' ')[0];
    let lead = 0;
    for (const piece of material) {
      const value = values[piece.toLowerCase()] || 0;
      lead += piece === piece.toUpperCase() ? value : -value;
    }
    if (lead <= 0) pressureTurns++;
    if (lead <= -2) trailingTurns++;
  }
  return trailingTurns >= 4 ? 2 : pressureTurns >= 6 ? 1 : 0;
}
function tournamentEndMessage(run) {
  return `Tournament complete! You won ${run.wins} of ${run.opponents.length} rounds.`;
}
function tournamentRoundsHTML(run, game) {
  const upcoming = game && run.rounds.length <= game.tournamentRound
    ? run.opponents[game.tournamentRound + 1] : run.next;
  return `<aside class="tournament-rounds" aria-label="Tournament rounds">
    <strong>${upcoming ? 'Up next · ' + esc(LEVELS[upcoming.level].name) : 'Tournament rounds'}</strong>
    <ol>${run.opponents.map((bot, i) => {
      const round = run.rounds[i];
      const current = !round && i === game?.tournamentRound;
      const status = round ? ({win:'Won', loss:round.reason === 'You resigned' ? 'Resigned' : 'Lost', draw:'Draw'})[round.result]
        : current ? 'Current' : i === run.rounds.length ? 'Ready' : 'Upcoming';
      return `<li ${current ? 'aria-current="step"' : ''}><span>${esc(LEVELS[bot.level].name)}</span><small>${status}${round ? ' · ' + tournamentCoins(round.coins) : ''}</small></li>`;
    }).join('')}</ol></aside>`;
}
function tournamentSidebarHTML(game) {
  if (game.kind !== 'tournament') return '';
  const run = tournamentStatus(readWallet(), game.tournamentId);
  return run ? tournamentRoundsHTML(run, game) : '';
}
function tournamentResultHTML(game) {
  if (game.kind !== 'tournament') return '';
  const run = tournamentStatus(readWallet(), game.tournamentId);
  const round = run?.rounds[game.tournamentRound];
  if (!round) return '<p>Saving round result…</p>';
  if (round.gameId != null && round.gameId !== game.id) return '<p>This tournament round is already recorded.</p>';
  const latest = tournamentStatus(readWallet())?.entry.id === run.entry.id;
  const canContinue = latest && !!run.next && run.rounds.length === game.tournamentRound + 1;
  const earned = run.entry.opponents ? round.coins : run.result === 'complete' ? run.coins : 0;
  return `<p>${earned ? '+' : ''}${tournamentCoins(earned)} earned</p>
    ${run.result === 'complete' ? `<p>${tournamentEndMessage(run)}</p>` : ''}
    ${canContinue ? `<button class="button primary" data-tournament-play>Next round · ${esc(LEVELS[run.next.level].name)}</button>` : ''}`;
}
function openTournament() {
  storeTab = 'tournaments';
  go('store');
}

const storeExtraGroups = {sound:'Move Sounds',clock:'Clock Skins',mate:'Checkmate Effects',banter:'Bot Banter'};
const storeExtraStorage = 'chess-daily-store-extras';
let storeTab = 'boards';
let storeBotTier = null;
const storeBotTiers = [
  {id:'easy', label:'Easy', maxElo:999},
  {id:'intermediate', label:'Intermediate', maxElo:1499},
  {id:'hard', label:'Hard', maxElo:2199},
  {id:'master', label:'Master', maxElo:Infinity}
];

function recommendedStoreOffers(offers, rating, now = Date.now()) {
  if (!Number.isFinite(rating)) return [];
  const target = rating + 150;
  return offers.map(offer => {
    const [level] = offer;
    return {offer, rating: recommendationRatings[level] ?? LEVELS[level]?.elo,
      newUntil: botNewBadgeUntil(level, now) ?? 0};
  }).filter(bot => bot.rating >= rating && bot.rating <= rating + 400)
    .sort((a, b) => Number(b.newUntil > 0) - Number(a.newUntil > 0) ||
      Math.abs(a.rating - target) - Math.abs(b.rating - target) || b.newUntil - a.newUntil)
    .slice(0, 5)
    .map(bot => bot.offer);
}

function storeTierForBot(level) {
  const rating = recommendationRatings[level] ?? LEVELS[level]?.elo;
  return storeBotTiers.find(tier => rating <= tier.maxElo)?.id ?? 'intermediate';
}
let storeEquipped = {};
try { storeEquipped = JSON.parse(localStorage.getItem(storeExtraStorage)) || {}; } catch {}
function selectedStoreExtra(kind) {
  const id=storeEquipped[kind];
  return id && STORE_UNLOCKS[id]?.extra===kind && hasProExtra(id) ? id : '';
}
function equipStoreExtra(id) {
  const kind=STORE_UNLOCKS[id]?.extra;
  if(!kind || !hasProExtra(id)) return;
  if(storeEquipped[kind]===id) delete storeEquipped[kind];
  else storeEquipped[kind]=id;
  try { localStorage.setItem(storeExtraStorage,JSON.stringify(storeEquipped)); } catch {}
  render();
}

function playStoreMoveSound(id,note,time) {
  if(id==='wood_clicks'){
    note(156,time,.075,.13,'triangle');
    note(282,time,.033,.075,'triangle');
  } else if(id==='arcade_beeps'){
    note(392,time,.044,.055,'square');
    note(587,time+.035,.062,.045,'square');
  } else if(id==='soft_chimes'){
    note(784,time,.13,.065);
    note(1175,time+.04,.17,.035);
  } else return false;
  return true;
}

const botBanter = {
  friendly_banter: {check:'Keeping me on my toes!',capture:'Well spotted. Let’s see what’s next.',win:'Great game! You earned that one.',loss:'Good game. Up for another?',draw:'Well played. We held each other off.'},
  pirate_banter: {check:'Yo ho! Someone’s in check!',capture:'There goes a piece overboard!',win:'You’ve outsailed me, captain!',loss:'This round’s mine, matey!',draw:'A truce on the high seas!'},
};
function storeBanterHTML(game) {
  if (!['game',MONTHLY_GAME,'daily-challenge'].includes(game.kind ?? 'game')) return '';
  const lines=botBanter[selectedStoreExtra('banter')];
  if(!lines)return '';
  const move=game.moves.at(-1) || '';
  const line=lines[game.result] || (/[+#]$/.test(move) ? lines.check : move.includes('x') ? lines.capture : '');
  return line ? `<span class="bot-banter-line">${esc(LEVELS[game.level]?.name || 'Computer')}: ${esc(line)}</span>` : '';
}
function showStoreMateEffect(id, host) {
  if(!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  host.querySelector('.store-mate-effect')?.remove();
  const effect=document.createElement('div');
  effect.className='store-mate-effect';
  effect.dataset.mateEffect=id;
  effect.setAttribute('aria-hidden','true');
  host.append(effect);
  setTimeout(()=>effect.remove(),900);
  return true;
}
function previewStoreExtra(id, button) {
  const kind=STORE_UNLOCKS[id]?.extra;
  if(!hasPlan() || !kind)return;
  if(kind==='sound'){
    if(!soundEffectsEnabled)return toast('Turn on Sound effects in Settings to hear the preview.');
    unlockSound();
    Promise.resolve(audioContext?.resume()).then(()=>sound('move',0,id)).catch(()=>{});
  } else if(kind==='mate'){
    if(!showStoreMateEffect(id,button.closest('.panel')))toast('Animations are off in reduced-motion mode.');
  } else if(kind==='banter'){
    toast(botBanter[id].win);
  }
}

function storeBotPreviewHTML(level) {
  const {boardTheme, pieceTheme} = LEVELS[level];
  const pieces = pieceTheme ?? boardTheme ?? effectivePieceTheme();
  const theme = boardTheme ? ` data-store-theme="${boardTheme}"` : '';
  const squares = new Chess().board().flatMap((rank, row) =>
    rank.map((piece, file) => `<span class="square${(row + file) % 2 ? ' dark' : ''}">${piece
      ? `<img src="${pieceImageSource(pieceURL(pieces, piece.color, piece.type))}" alt="" loading="lazy" decoding="async">`
      : ''}</span>`)).join('');
  return `<div class="store-bot-preview"${theme} aria-hidden="true">${squares}</div>`;
}

function storePage() {
  const wallet = readWallet();
  const coins = balance(wallet);
  const redeems = streakRedeemCount(wallet);
  const redeemFull = redeems >= STREAK_REDEEM_LIMIT;
  const date = rewardDate();
  const pro = hasPlan();
  const tabs = Object.entries(storeTabs).filter(([key]) => key !== 'bots' || !pro);
  const tab = tabs.some(([key]) => key === storeTab) ? storeTab : 'boards';
  const available = Object.entries(STORE_UNLOCKS)
    .filter(([id, offer]) => !offer.bot && (pro || !offer.proOnly) && !(pro && offer.entitlement) && (offer.extra || !ownsUnlock(wallet,id)));
  const grid = offers => offers.length
    ? `<div class="pro-store-grid">${offers.map(([id,offer])=>storeUnlockHTML(id,offer,coins,wallet)).join('')}</div>`
    : '<p class="fine">You’ve unlocked everything in this section.</p>';
  const botOffers = tab!=='bots' ? [] : lineup(date).offers.filter(([level]) =>
    pro || (!wallet.owned.includes(level) && !FREE_BOTS.includes(level)));
  const botsByTier = Object.fromEntries(storeBotTiers.map(tier => [tier.id, []]));
  for (const offer of botOffers) botsByTier[storeTierForBot(offer[0])].push(offer);
  const holiday = !pro && christmasActive(date);
  const holidayOffers = botOffers.filter(([id])=>[52,53,54,55,56,...halfPriceBots].includes(id)).sort(([a],[b])=>Number(halfPriceBots.includes(a))-Number(halfPriceBots.includes(b)));
  const botTier = (storeBotTier==='holiday' && !holiday ? null : storeBotTier) ?? (holiday && holidayOffers.length ? 'holiday' : null) ?? storeBotTiers.find(tier => botsByTier[tier.id].length)?.id ?? 'easy';
  const mysteryBotIncluded = pro || ownsUnlock(wallet, 'mystery_elo');
  const mysteryOffer = [38, STORE_UNLOCKS.mystery_elo.price];
  const recommendationTab = botTier === 'recommended';
  const playerRating = tab==='bots' && recommendationTab ? currentRating() : null;
  const visibleBotOffers = tab!=='bots' ? [] : botTier==='holiday' ? holidayOffers : recommendationTab
    ? recommendedStoreOffers(botOffers, playerRating)
    : [...botsByTier[botTier], mysteryOffer];
  return `<div class="simple-home"><h1>Store</h1>
    ${holiday ? `<button type="button" class="xmas-sale" data-store-bot-tier="holiday"><strong>❄ 50% OFF select bots ❄</strong><span>Christmas specials · Limited time only through Dec 31 (Central)</span><b>See all deals &amp; 5 Christmas bots →</b></button>` : ''}<p>${fmt(coins)} coins available.</p>
    <div class="store-tabs" role="group" aria-label="Store sections">
      ${tabs.map(([key,label])=>
        `<button class="button secondary" data-store-tab="${key}" aria-pressed="${key===tab}">${label}</button>`).join('')}
    </div>
    ${['packs','tournaments'].includes(tab) ? activityStoreHTML(wallet, tab) : ''}
    ${tab==='boards' ? grid(available.filter(([,offer])=>offer.theme)) : ''}
    ${tab==='extras' ? `
    ${rematchOfferHTML(wallet, date)}
    ${dynamiteOfferHTML(wallet)}
    <section class="panel section-space row wrap"><div><h2>Streak redeem</h2>
      <p>Automatically protects your streak for one missed day. Only practice days count toward coins.</p>
      <p>${STREAK_REDEEM_PRICE} coins each · ${redeems} of ${STREAK_REDEEM_LIMIT} available</p></div>
      <button type="button" class="button primary" data-buy-streak-redeem ${redeemFull || coins < STREAK_REDEEM_PRICE ? 'disabled' : ''}>${redeemFull ? 'Limit reached' : coins < STREAK_REDEEM_PRICE ? 'Not enough coins' : 'Buy for '+STREAK_REDEEM_PRICE+' coins'}</button>
    </section>
    ${grid(available.filter(([,offer])=>!offer.theme&&!offer.extra))}
    ${pro ? Object.entries(storeExtraGroups).map(([kind,label])=>
      `<h2 class="section-space">${label}</h2>${grid(available.filter(([,offer])=>offer.extra===kind))}`).join('') : ''}
    ` : ''}
    ${tab==='bots' ? `<div class="store-tabs store-bot-tiers" role="group" aria-label="Bot difficulty">
      ${holiday ? `<button type="button" class="button secondary" data-store-bot-tier="holiday" aria-pressed="${botTier==='holiday'}">Christmas specials</button>` : ''}
      <button type="button" class="button secondary" data-store-bot-tier="recommended" aria-pressed="${recommendationTab}">Recommended</button>
      ${storeBotTiers.map(tier => `<button type="button" class="button secondary" data-store-bot-tier="${tier.id}" aria-pressed="${tier.id===botTier}">${tier.label} (${botsByTier[tier.id].length + 1})</button>`).join('')}
    </div>` : ''}
    ${tab==='bots' && recommendationTab ? `<p class="fine">${!Number.isFinite(playerRating)
      ? 'Play a few games or set your current Elo in Settings to get recommendations.'
      : visibleBotOffers.length
        ? `Based on your ${fmt(playerRating)} Elo. New bots near your level appear first.`
        : 'No available offers are close to your Elo right now. Browse the difficulty tabs for more bots.'}</p>` : ''}
    ${tab==='bots' && botTier==='holiday' && !holidayOffers.length ? '<p>You already own all the Christmas specials.</p>' : ''}
    ${visibleBotOffers.map(([level, price]) => {
      const cutoff = BOT_OFFER_EXPIRATIONS[level];
      const daysLeft = cutoff ? (Date.parse(cutoff) - Date.parse(date)) / 86400000 : 0;
      const preview = storeBotPreviewHTML(level);
      const mystery = level === mysteryOffer[0];
      const canPlay = pro || (mystery && mysteryBotIncluded);
      const priceLabel = pro ? 'Included with Pro' : canPlay ? 'Unlocked' : price+' coins';
      const purchaseAttributes = mystery ? 'data-buy-unlock="mystery_elo"' : `data-buy-bot="${level}" data-offer-date="${date}"`;
      return `<section class="panel section-space row wrap">${preview}<div><h2>${LEVELS[level].name} ${newBadge(level)}</h2><p>${holiday && halfPriceBots.includes(level) && !canPlay ? `<strong>50% OFF</strong> <s>${price*2} coins</s> → ` : ''}${priceLabel}${!mystery && recommendationRatings[level] ? ` · ${recommendationRatings[level]} Elo` : ''}</p>
        ${LEVELS[level].boardName ? `<p class="fine">${LEVELS[level].boardName} board${LEVELS[level].pieceTheme ? ' and themed pieces appear' : ' appears'} during matches against this bot.</p>` : ''}
        ${mystery ? `<p class="fine">${esc(STORE_UNLOCKS.mystery_elo.description)}</p>` : ''}
        ${LEVELS[level].playStyle ? `<p class="fine">${LEVELS[level].playStyle}</p>` : ''}
        ${!pro && daysLeft > 0 ? `<p class="fine">Offer expires in ${daysLeft === 1 ? '1 day' : `${daysLeft} days`}</p>` : ''}</div>
        ${canPlay ? `<button class="button primary" data-practice-bot="${level}">Play ${LEVELS[level].name}</button>` : `<button class="button primary" ${purchaseAttributes} ${coins < price ? 'disabled' : ''}>${coins < price ? 'Not enough coins' : 'Unlock bot'}</button>`}</section>`;
    }).join('')}
    </div>`;
}

let challengeDifficulty = 'normal';
const challengeDifficultyLabels = { easier: 'Easier', normal: 'Normal', harder: 'Harder' };
function canQuickPlayMonthlyBot() {
  return canQuickPlayFromHome() && !state.savedMonthlyMatch;
}

let santaDifficulty = 'normal';
const santaDifficultyLabels = Object.fromEntries(
  Object.entries(challengeDifficultyLabels).map(([difficulty, label]) =>
    [difficulty, `${label} · ${SANTA_RATINGS[difficulty].toLocaleString('en-US')} Elo`])
);

function monthlyBotPage() {
  const bot = monthlyBot();
  const santa = bot.level === SANTA_LEVEL;
  const giftToday = santa && rewardDate() === SANTA_GIFT_DATE;
  const giftClaimed = giftToday && santaGiftClaimed(readWallet());
  const quickPlay = canQuickPlayMonthlyBot();
  const active = state.match && !state.match.result;
  const current = active && state.match.kind === MONTHLY_GAME && state.match.monthlyDate === bot.month;
  const pendingGame = current ? state.match : state.savedMonthlyMatch;
  const difficulty = pendingGame ? pendingGame.santaDifficulty ?? 'normal' : santaDifficulty;
  const showSantaPicker = santa && !active && !state.savedMonthlyMatch;
  const rating = santa ? SANTA_RATINGS[difficulty] ?? bot.rating : bot.rating;
  return `<section class="simple-home monthly-bot-page">
    <div class="monthly-bot-preview" ${bot.theme&&botBoardsEnabled ? `data-bot-board="${bot.theme}"` : ''}>${boardHTML(new Chess(), {interactive:quickPlay,staticBoard:!quickPlay,pieceImage:(color,type)=>matchPieceImage(bot.level,color,type)})}</div>
    <div class="panel monthly-bot-panel">
      <div class="monthly-bot-identity">
        ${bot.theme === 'christmas' ? '<img class="monthly-bot-portrait" src="images/santa-portrait.jpg" alt="" width="480" height="480">' : ''}
        <div class="eyebrow">${bot.label}</div>
        <h1>${LEVELS[bot.level].name}</h1>
      </div>
      <div class="monthly-bot-controls">
        ${showSantaPicker ? settingsPicker('santa-difficulty', 'Difficulty', santaDifficultyLabels, santaDifficulty) : ''}
        ${!showSantaPicker ? `<p><strong>${santa ? rating.toLocaleString('en-US') : rating} Elo</strong></p>` : ''}
        ${giftToday ? `<p role="status">${giftClaimed ? 'You’ve claimed Santa’s gift!' : `Santa’s gift today: Win on any difficulty for ${SANTA_GIFT_COINS} coins. One gift per wallet through midnight Central.`}</p>` : ''}
        <p class="fine">Choose 10 minutes to play Rapid and count a win toward today’s goal. Untimed wins don’t count.</p>
        ${quickPlay ? '<p class="fine">Move a white piece to start an untimed game.</p>' : ''}
        ${current ? '<button class="button primary" data-goto="game">Continue game</button>'
          : active ? '<p role="status">Finish or resign from your current game to play this month’s bot.</p><button class="button secondary" data-goto="game">Continue current game</button>'
          : state.savedMonthlyMatch ? '<button class="button primary" id="start-monthly-bot">Resume saved monthly game</button>'
          : `<div class="row wrap">
            <button class="button secondary" id="start-monthly-bot">Play unlimited</button>
            <details class="monthly-custom-time">
              <summary class="button primary">Play custom</summary>
              <div class="monthly-custom-time-fields"><select id="monthly-control" hidden><option value="custom" selected>Custom</option></select>${customTimeHTML('monthly', '0', [10, 0, 0])}<button class="button primary" id="start-monthly-custom">Start custom game</button></div>
            </details>
          </div>`}
      </div>
    </div>
  </section>`;
}

function startMonthlyBot(restart = false, openingMove = null, control = '0') {
  if (openingMove && !canQuickPlayMonthlyBot()) return;
  if (state.match && !state.match.result && !(restart && state.match.kind === MONTHLY_GAME)) return;
  const saved = state.savedMonthlyMatch;
  if (saved && !restart) {
    delete state.savedMonthlyMatch;
    beginMatch(saved);
    return;
  }
  const bot = monthlyBot();
  if (bot.theme) preloadPieces(bot.theme).catch(()=>{});
  const gameControl = restart ? state.match?.control : control;
  const game = makeMatch(bot.level, gameControl, {kind: MONTHLY_GAME, monthlyDate: bot.month});
  if (bot.level === SANTA_LEVEL) {
    game.santaDifficulty = restart ? state.match?.santaDifficulty ?? 'normal' : santaDifficulty;
  }
  if (openingMove) commitMove(game, openingMove, game.runningSince);
  beginMatch(game);
}

function challengePage() {
  const date = rewardDate();
  const wallet = readWallet();
  const round = availableChallengeRound(wallet, date);
  const rematch = round === 'rematch';
  const rematchCoins = challengeCoinsEarned(wallet, date, 'rematch');
  const dailyCoins = challengeCoinsEarned(wallet, date);
  const active = state.match?.kind === 'daily-challenge' && !state.match.result;
  const difficulty = active ? state.match.challengeDifficulty ?? 'normal' : challengeDifficulty;
  const level = active ? state.match.level : challengeOpponent(wallet, date, round, difficulty);
  const reward = rematch ? REMATCH_REWARD : CHALLENGE_REWARDS[difficulty];
  const message = round ? `Win to earn +${reward} coins`
    : rematchCoins ? `+${rematchCoins} coins earned from your rematch`
    : `+${dailyCoins} coins earned from today’s challenge`;
  return `<div class="simple-home"><h1>${rematch ? 'Beat the Bot rematch' : 'Beat the Bot'}</h1>
    <section class="panel section-space">
      ${round === 'daily' && !active
        ? settingsPicker('challenge-difficulty', 'Difficulty', challengeDifficultyLabels, difficulty)
        : ''}
      <h2 id="challenge-opponent">${LEVELS[level].name}</h2>
      <p class="fine">${active ? 'Finish or resign from this game before changing difficulty.' :
        rematch ? 'Rematches use today’s Normal opponent.' : 'Easier, Normal, and Harder each get a new pick at midnight Central.'}</p>
      <p class="challenge-reward" id="challenge-reward" role="status">${message}</p>
      <p>${round ? 'Retry after a loss. The first win earns the reward.' :
        rematchCoins ? 'You’ve won both challenges today.' : `A rematch costs ${REMATCH_COST} coins in the Store.`}</p>
      <p class="fine">10 minutes per player · Resets at midnight Central time</p>
      ${active ? '<button class="button primary" data-goto="game">Continue challenge</button>'
        : round ? `<button class="button primary" id="start-daily-challenge" data-challenge-date="${date}" data-opponent="${level}" data-normal-opponent="${challengeOpponent(wallet, date, 'daily', 'normal')}">${triedChallenge(wallet, date, round) ? 'Try again' : rematch ? 'Start rematch' : 'Start daily challenge'}</button>`
        : rematchCoins ? '<button class="button secondary" data-goto="coins">View coins</button>'
        : '<button class="button primary" data-goto="store">Get a rematch in the Store</button>'}
    </section></div>`;
}

let checklistAwardPending = false;
function checkChecklistReward() {
  const date = localDate();
  const day = 'daily:' + date;
  const checks = todayGoals(state, day);
  if (checklistAwardPending || !tasks.every(([goal]) => checks[goal] === true) ||
      checklistRewardEarned(readWallet(), date)) return;
  checklistAwardPending = true;
  updateWallet(wallet => awardChecklist(wallet, date, todayGoals(state, day)))
    .then(coins => {
      if (!coins) return;
      celebrateGoal(5, dailyStreakStatus().current, coins);
      if (view === 'coins' || view === 'store') render();
    })
    .catch(() => toast('Your browser could not save the daily checklist reward.'))
    .finally(() => { checklistAwardPending = false; });
}

let streakAwardPending = false;
let streakRedeemsPending = false;
function stashMissedStreakDays(wallet, now) {
  return applyStreakRedeems(wallet, state.checks, now, state.streakRedemptions);
}

function streakCreditDates(wallet) {
  return wallet.entries.filter(entry => entry.kind === 'streak' && entry.coins === STREAK_REWARD)
    .map(entry => entry.date);
}
function pendingStreakRewards(wallet, now) {
  const covered = redeemedStreakDays(wallet, state.streakRedemptions);
  return streakHistory(state.checks, now, covered, streakCreditDates(wallet)).milestones;
}

function showStreakReward() {
  const dialog = $('#streak-reward-dialog');
  if (!dialog) return;
  sound('win');
  dialog.showModal();
}
function checkStreakReward() {
  if (streakRedeemsPending) return;
  const now = new Date();
  todayGoals(state, 'daily:' + localDate(now));
  const wallet = readWallet();
  if (pendingStreakRedeems(wallet, state.checks, now, state.streakRedemptions).length) {
    streakRedeemsPending = true;
    updateWallet(latest => stashMissedStreakDays(latest, now))
      .then(() => {
        streakRedeemsPending = false;
        if (['dashboard', 'checklist', 'streak', 'store', 'coins'].includes(view)) render();
        else checkStreakReward();
      })
      .catch(() => {
        streakRedeemsPending = false;
        toast('Your browser could not save the streak redeem.');
      });
    return;
  }
  if (streakAwardPending) return;
  const milestones = pendingStreakRewards(wallet, now);
  if (!milestones.length) return;
  streakAwardPending = true;
  updateWallet(latest => awardStreakMilestones(latest, pendingStreakRewards(latest, now)))
    .then(coins => {
      if (coins) {
        const weekEarned = milestones.length > 0;
        if (weekEarned) showStreakReward();
        else toast('You earned '+coins+' coins for streak milestones!');
        if (['coins', 'store', 'streak'].includes(view)) render();
      }
    })
    .catch(() => toast('Your browser could not save the streak reward.'))
    .finally(() => { streakAwardPending = false; });
}

function progressPage(){
 recalculateAutoRating();
 const rating=currentRating(),start=ratingStartingPoint(),goal=state.profile?.goal||1500;
 const change=rating==null||start==null?null:rating-start;
 const summary=change==null?'':change===0?'No change since you started.':fmt(Math.abs(change))+(Math.abs(change)===1?' point ':' points ')+(change>0?'up':'down')+' since you started.';
 const remaining=rating==null?null:Math.max(0,goal-rating);
 const goalText=remaining==null?'Play a computer game or practice puzzles to build your estimate.':remaining===0?'Goal reached · '+fmt(goal):fmt(remaining)+' points to your goal of '+fmt(goal)+'.';
 return `<div class="simple-home progress-simple">
  <div class="intro"><h1>Your progress</h1></div>
  <div class="progress-overview">
   <section class="panel progress-card">
    <h2>Estimated chess strength</h2>
    <dl class="progress-comparison">
     <div><dt>Starting estimate</dt><dd class="progress-number">${start==null?'—':fmt(start)}</dd></div>
     <div><dt>Current estimate</dt><dd class="progress-number">${rating==null?'—':fmt(rating)}</dd></div>
    </dl>
    ${summary?`<p class="progress-change">${summary}</p>`:''}
    <p class="muted">${goalText}</p>
    ${state.autoRating?.performanceCount ? `<p class="fine muted">Average game estimate: ${fmt(state.autoRating.performanceAverage)} Elo across ${state.autoRating.performanceCount} recent analyzed ${state.autoRating.performanceCount === 1 ? 'game' : 'games'}.</p>` : ''}
    <div id="auto-rating-status" class="fine" role="status" aria-live="polite"></div>
   </section>
   <section class="panel progress-card">
    <h2>Puzzle difficulty target</h2>
    <div class="progress-number">${fmt(trainingCoach().target)}</div>
    <p class="muted">The trainer picks puzzles around this level and adjusts as you practice.</p>
    <button class="button secondary small" data-goto="training">Practice puzzles</button>
   </section>
  </div>
 </div>`;
}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='chess-daily-'+localDate()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported. Keep it somewhere safe.')}
async function importData(event){try{const file=event.target.files[0];if(!file)return;if(file.size>10_000_000)throw Error();const raw=JSON.parse(await file.text());if(!validBackup(raw,new Set(bank.map(p=>p.id)),LEVELS))throw Error();if(raw.active?.puzzle&&raw.active.puzzle.cursor>puzzleMap.get(raw.active.puzzle.id).moves.length)throw Error();if(!confirm('Replace this browser’s records with the backup? Export your current records first if you want to keep them.'))return;const restored=normalize(raw);todayGoals(restored,dailyChecklistKey());if(!save(restored,'Your browser could not save the backup. Your current records were not replaced.'))return;stopEngine();state=restored;paused=true;go('dashboard');toast('Your backup has been restored.')}catch{toast('That backup could not be opened. Choose a Chess, daily JSON export.')}finally{event.target.value=''}}
function openSiteFeedback() {
  const dialog = $('#site-feedback-dialog');
  const form = $('#site-feedback-form');
  const message = $('#site-feedback-message');
  const status = $('#site-feedback-status');
  const send = $('#site-feedback-send');
  status.hidden = true;
  $('#site-feedback-close').onclick = () => dialog.close();
  message.oninput = () => {
    message.setCustomValidity('');
    status.hidden = true;
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (!siteFeedbackEndpoint || send.disabled) return;
    const feedback = message.value.trim();
    if (!feedback) {
      message.setCustomValidity('Enter a suggestion first.');
      message.reportValidity();
      return;
    }
    send.disabled = true;
    status.textContent = 'Sending…';
    status.hidden = false;
    try {
      const response = await fetch(siteFeedbackEndpoint, {
        method: 'POST',
        headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({message: feedback}),
      });
      if (!response.ok) throw new Error('Feedback submission failed');
      if (message.value.trim() === feedback) message.value = '';
      status.textContent = 'Thanks for your feedback.';
    } catch {
      status.textContent = 'Your feedback could not be sent. Please try again.';
    } finally {
      send.disabled = false;
    }
  };
  dialog.showModal();
}

function bind(){
updateNewYearCountdown();
updateCountdownFirework();
$$('[data-store-tab]').forEach(button=>button.onclick=()=>{
  storeTab=button.dataset.storeTab;
  render();
  $(`[data-store-tab="${storeTab}"]`)?.focus();
});
$$('[data-store-bot-tier]').forEach(button => button.onclick = () => {
  storeTab = 'bots';
  storeBotTier = button.dataset.storeBotTier;
  render();
  $(`.secondary[data-store-bot-tier="${storeBotTier}"]`)?.focus();
});
$$('[data-trophy-action]').forEach(b=>b.onclick=()=>startTrophyAction(b.dataset.trophyAction));
$$('[data-pack-buy]').forEach(b=>b.onclick=()=>buyChallengePack(b.dataset.packBuy));
$$('[data-pack-claim]').forEach(b=>b.onclick=()=>claimActivityReward('pack',b.dataset.packClaim));
if(view==='challenge-pack')bindChallengePack();
$$('[data-collection-claim]').forEach(b=>b.onclick=()=>claimActivityReward('collection',b.dataset.collectionClaim));
$$('[data-pack-play]').forEach(b=>b.onclick=()=>openChallengePack(b.dataset.packPlay));
if ($('[data-tournament-enter]')) $('[data-tournament-enter]').onclick=enterTournament;
if ($('[data-tournament-play]')) $('[data-tournament-play]').onclick=playTournamentRound;
$$('[data-equip-extra]').forEach(button=>button.onclick=()=>equipStoreExtra(button.dataset.equipExtra));
$$('[data-preview-extra]').forEach(button=>button.onclick=()=>previewStoreExtra(button.dataset.previewExtra,button));
$$('[data-site-feedback]').forEach(button => { button.onclick = openSiteFeedback; });
const boardFocusToggle = $('[data-board-focus]');
if (boardFocusToggle) boardFocusToggle.onclick = toggleBoardFocus;
const boardResize = $('[data-board-resize]');
if (boardResize) boardResize.onclick = () => {
  focusBoardSizeIndex = (focusBoardSizeIndex + 1) % focusBoardSizes.length;
  const size = focusBoardSizes[focusBoardSizeIndex];
  document.body.style.setProperty('--focus-board-scale', size / 100);
  boardResize.textContent = `Resize board · ${size}%`;
};
$$('[data-practice-bot]').forEach(button=>button.onclick=()=>startPracticeBot(Number(button.dataset.practiceBot)));
if($('#continue-after-puzzle-goal'))$('#continue-after-puzzle-goal').onclick=()=>chooseAfterPuzzleGoal(true);
if($('#leave-after-puzzle-goal'))$('#leave-after-puzzle-goal').onclick=()=>chooseAfterPuzzleGoal(false);
if($('#start-monthly-bot'))$('#start-monthly-bot').onclick=()=>startMonthlyBot();
const santaControl = $('#santa-difficulty');
if (santaControl) santaControl.onchange = () => {
  santaDifficulty = santaControl.value;
  render();
  $('#santa-difficulty')?.closest('.bot-picker')?.querySelector('summary')?.focus();
};
if($('#start-monthly-custom'))$('#start-monthly-custom').onclick=()=>{const control=selectedControl('monthly-control','monthly');if(control)startMonthlyBot(false,null,control)};
const redeemButton = $('[data-buy-streak-redeem]');
if (redeemButton) redeemButton.onclick = async () => {
  redeemButton.disabled = true;
  let bought = false;
  try {
    await updateWallet(wallet => {
      const now = new Date();
      const used = stashMissedStreakDays(wallet, now);
      bought = buyStreakRedeem(wallet, localDate(now));
      return bought || used;
    });
    toast(bought ? 'Streak redeem purchased!' : 'The streak redeem could not be purchased.');
  } catch { toast('Your browser could not save the purchase.'); }
  if (view === 'store' || view === 'streak') render();
};
const difficultyControl = $('#challenge-difficulty');
if (difficultyControl) {
  bindBotPickers();
  difficultyControl.onchange = () => {
    challengeDifficulty = difficultyControl.value;
    const wallet = readWallet(), date = rewardDate();
    const start = $('#start-daily-challenge');
    if (start.dataset.challengeDate !== date) return render();
    const opponent = challengeOpponent(wallet, date, 'daily', challengeDifficulty);
    $('#challenge-opponent').textContent = LEVELS[opponent].name;
    start.dataset.opponent = String(opponent);
    start.dataset.normalOpponent = String(challengeOpponent(wallet, date, 'daily', 'normal'));
    $('#challenge-reward').textContent = `Win to earn +${CHALLENGE_REWARDS[challengeDifficulty]} coins`;
  };
}
if($('#start-daily-challenge'))$('#start-daily-challenge').onclick=startDailyChallenge;
if($('[data-review-games]'))$('[data-review-games]').onclick=()=>{reviewGameIndex=null;go('games')};
const rematchButton = $('[data-buy-rematch]');
if (rematchButton) rematchButton.onclick = async () => {
  const date = rematchButton.dataset.buyRematch;
  rematchButton.disabled = true;
  try {
    const purchased = await updateWallet(wallet => date === rewardDate() && buyRematch(wallet, date));
    if (purchased && view === 'store') go('challenge');
    toast(purchased ? 'Today’s rematch is ready!' : 'This rematch could not be purchased.');
  } catch { toast('Your browser could not save the purchase.'); }
  if (view === 'store') render();
};
const dynamiteOffer = $('#buy-dynamite');
if (dynamiteOffer) dynamiteOffer.onclick = async () => {
  dynamiteOffer.disabled = true;
  try {
    const purchased = await updateWallet(wallet => buyDynamite(wallet, {
      date: rewardDate(), membership: hasPlan(), enabled: powerUpsEnabled,
    }));
    toast(purchased ? 'Dynamite added to your inventory.' : 'Dynamite could not be purchased.');
  } catch { toast('Your browser could not save this purchase.'); }
  if (view === 'store') render();
};
$$('[data-buy-unlock]').forEach(button => button.onclick = async () => {
  const id = button.dataset.buyUnlock, offer = STORE_UNLOCKS[id];
  button.disabled = true;
  try {
    const bought = await updateWallet(wallet => (!offer.entitlement || !hasPlan()) &&
      buyUnlock(wallet, { id, date: rewardDate(), membership: hasPlan() }));
    if (bought && id === 'victory_effects' && view === 'store') {
      render();
      openGameSettings('victory');
      return;
    }
    if (bought && offer.extra && view === 'store') {
      equipStoreExtra(id);
      toast(offer.name + ' equipped!');
      return;
    }
    if (bought && offer.theme && view === 'store') {
      render();
      openGameSettings('pieces');
      toast(offer.name + ' unlocked!');
      return;
    }
    toast(bought ? offer.name + ' unlocked!' : 'This unlock could not be purchased.');
  } catch { toast('Your browser could not save the purchase.'); }
  if (view === 'store') render();
});
$$('[data-buy-bot]').forEach(button => button.onclick = async () => {
  const level = Number(button.dataset.buyBot), date = button.dataset.offerDate;
  if (date !== rewardDate()) return render();
  button.disabled = true;
  try {
    const bought = await updateWallet(wallet => date === rewardDate() && !hasPlan('premium_bots') && buyBot(wallet, { level, date }));
    toast(bought ? LEVELS[level].name + ' unlocked!' : 'This offer could not be redeemed.');
  } catch { toast('Your browser could not save the purchase.'); }
  if (view === 'store') render();
});
if(view==='streak')bindStreak();if($('#retry-puzzles'))$('#retry-puzzles').onclick=()=>location.reload();if(view==='learn'){bindLesson();if(!lessonState.playing&&lessonState.phase==='watch'&&lessonState.step===0&&!lessonState.initialized){lessonState.initialized=true;lessonState.playing=true;render();lessonSchedule();return}}if($('#review-current-puzzle'))$('#review-current-puzzle').onclick=()=>openCurrentPuzzleReview();
if($('#streak-reward-dialog [data-close-streak-reward]'))$('#streak-reward-dialog [data-close-streak-reward]').onclick=()=>$('#streak-reward-dialog').close();if($('#streak-reward-dialog [data-streak-reward-store]'))$('#streak-reward-dialog [data-streak-reward-store]').onclick=()=>{ $('#streak-reward-dialog').close();go('store') };if($('#puzzle-live'))$('#puzzle-live').onclick=()=>{replayStep=null;render()};if($('#puzzle-settings'))$('#puzzle-settings').onclick=()=>openGameSettings('puzzles');$$('[data-layout]').forEach(b=>b.onclick=()=>{layoutMode=b.dataset.layout;try{localStorage.setItem('chess-layout',layoutMode)}catch{}applyLayoutMode()});$$('[data-adjust]').forEach(b=>b.onclick=()=>adjustChallenge(Number(b.dataset.adjust)));if($('#quick-puzzles'))$('#quick-puzzles').onclick=()=>{if(state.active)go('training');else{selectedSkill=recommendSkill(state);view='training';beginSession();window.scrollTo(0,0)}}; $$('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));$$('[data-skill]').forEach(b=>b.onclick=()=>{selectedSkill=b.dataset.skill;render()});if($('#begin-session'))$('#begin-session').onclick=beginSession;
if($('#profile-form')){const form=$('#profile-form');$$('input[name="known"]').forEach(r=>r.onchange=()=>{const known=form.elements.known.value==='yes';$('#current-rating').disabled=!known;$('#current-rating').required=known;});form.onsubmit=e=>{e.preventDefault();const f=new FormData(form),rating=f.get('known')==='yes'?Number(f.get('current')):null,goal=Number(f.get('goal'));if(rating!=null&&(rating<100||rating>3500)||goal<100||goal>3500)return;let first=!state.profile,old=state.profile,previousRating=currentRating();state.profile={currentRating:rating,goal,platform:String(f.get('platform')||''),startRating:rating??old?.startRating??null};if(!state.autoRating&&rating!=null)state.autoRating={start:rating,current:rating,history:[{date:'Starting point',value:rating}]};if(rating!=null&&rating!==previousRating)state.ratings.push({date:localDate(),value:rating,source:state.profile.platform||'Starting rating'});if(first||f.get('recalibrate')){state.coach=newCoach(rating);state.trainingCoach=null;state.trainingBaseline=null;state.challengeDirection=null;state.challengeUplift=true;state.extraChallenge=true;}save();go('dashboard');toast(first?'Your training plan is ready.':'Training plan saved.');}}
if($('#flip-board'))$('#flip-board').onclick=()=>{flipped=!flipped;render()};if($('#pause'))$('#pause').onclick=()=>{flushTime();paused=!paused;lastTick=Date.now();render()};if($('#resume-board'))$('#resume-board').onclick=()=>{paused=false;lastTick=Date.now();render()};if($('#explain-reply'))$('#explain-reply').onclick=openReplyExplanation;if($('#hint'))$('#hint').onclick=()=>{flushTime();const a=state.active.puzzle;delete a.preview;a.hints=Math.min(2,a.hints+1);feedback=null;selectedSquare=null;save();render()};if($('#try-again'))$('#try-again').onclick=()=>{delete state.active.puzzle.preview;feedback=null;selectedSquare=null;save();render()};if($('#reveal'))$('#reveal').onclick=()=>{flushTime();delete state.active.puzzle.preview;finishPuzzle(true)};if($('#replay-back'))$('#replay-back').onclick=()=>{const a=state.active.puzzle,length=(a.solution||puzzleMap.get(a.id).moves).length;replayStep=Math.max(0,(replayStep??length)-1);render()};if($('#replay-next'))$('#replay-next').onclick=()=>{const a=state.active.puzzle,length=(a.solution||puzzleMap.get(a.id).moves).length;replayStep=Math.min(length,(replayStep??length)+1);render()};$$('[data-note]').forEach(i=>i.oninput=()=>{state.active[i.dataset.note]=i.value;save()});if($('#save-session'))$('#save-session').onsubmit=e=>{e.preventDefault();saveSession()};$$('[data-filter]').forEach(b=>b.onclick=()=>{journalFilter=b.dataset.filter;render()});$$('[data-review]').forEach(b=>b.onclick=()=>{let [id,index]=b.dataset.review.split(':'),s=state.sessions.find(s=>String(s.id)===id);review={id:s.results[Number(index)].id,alternative:s.results[Number(index)].alternative,solution:s.results[Number(index)].solution,step:0};go('review')});if($('#review-back'))$('#review-back').onclick=()=>changePuzzleReviewStep(-1);
if($('#review-next'))$('#review-next').onclick=()=>changePuzzleReviewStep(1);
if($('#puzzle-review-main'))$('#puzzle-review-main').onclick=()=>{delete review.branch;selectedSquare=null;stopPuzzleReviewAnalysis();render()};
if(view==='review')updatePuzzleReviewEngine();$$('[data-export]').forEach(b=>b.onclick=exportData);$$('.restore-file').forEach(f=>f.onchange=importData);bindGame();bindArena();}

let engine=null,thinking=false,gameSelection=null,job=0,replyTimer=null,reviewGameIndex=null,gameStep=0,analysisWorker=null,analysisBusy=false,analysisToken=0,reviewIdleTimer=null,reviewIdleKey='',reviewAnalyzeAll=false;
let lastRatingInteraction=0;
let ratingAnalysisWorker=null,ratingAnalysisToken=0,ratingAnalysisTimer=null,ratingAnalysisBusy=false,ratingAnalysisStatus='';
function match(){return gameFrom(state.match)}
function stopEngine(){job++;clearTimeout(replyTimer);engine?.terminate();engine=null;thinking=false;}
function recordGame(c=match(),ended=false){
  const m=state.match;
  if(m.recorded)return;
  const summary=gameSummary(m);
  m.id||=Date.now();
  const result=ended?'ended':m.result||(c.isCheckmate()?(c.turn()==='b'?'win':'loss'):'draw');
  const record={...m,moves:[...m.moves],result,date:localDate(),checks:summary.checks,lost:summary.lost,recorded:true};
  state.games||=[];
  state.games.push(record);
  m.recorded=true;
  // Award from the same result shown in history, before optional bot learning.
  if(!ended&&record.kind==='endgame'&&result==='win'){
    state.endgamesDone||=[];
    if(!state.endgamesDone.includes(record.exercise))state.endgamesDone.push(record.exercise);
    completeDailyGoal('endgame');
  }else if(!ended&&rapidGameWon(record,controlInfo(record.control))){
    completeDailyGoal('rapid');
  }
  save();
  if(typeof checkTrophies==='function')checkTrophies({type:'game',record}).catch(()=>{});

  if(m.kind===MONTHLY_GAME){
    if (!ended && result === 'win' && Number(m.level) === SANTA_LEVEL) {
      if (view === 'game') startSantaCelebration(m);
      const date = rewardDate();
      if (date === SANTA_GIFT_DATE) {
        updateWallet(wallet => awardSantaGift(wallet, record, date))
          .then(coins => {
            if (!coins) return;
            m.santaGiftCoins = coins;
            if (state.match === m) save();
            toast(`🎁 Santa gave you a gift! ${coins} coins earned.`);
            if ([MONTHLY_GAME, 'coins', 'store'].includes(view) || view === 'game' && state.match === m) render();
          })
          .catch(() => toast('Your browser could not save Santa’s gift.'));
      }
    }
    return;
  }
  if(!ended&&record.kind==='tournament')recordTournamentResult(record).catch(()=>toast('Could not save tournament progress.'));
  if(!ended&&record.kind==='daily-challenge'&&result==='win')payChallenge(record);
  if(!ended&&Number(record.level)===38&&result==='win')payMysteryBot(record);
  if(!ended&&record.kind!=='power-up'&&['win','loss','draw'].includes(result)){
    state.megalodonLearning=learnGame(state.megalodonLearning,{moves:record.moves,fen:record.fen,result,side:'both'});
    save();
  }
}
function payMysteryBot(game){
  updateWallet(wallet=>awardMysteryBotWin(wallet,rewardDate())).then(coins=>{
    if(!coins)return;
    game.mysteryRewardCoins=coins;
    if(state.match===game)save();
    toast(`Mystery Elo beaten! You earned ${coins} coins.`);
    if(['coins','store'].includes(view)||view==='game'&&state.match===game)render();
  }).catch(()=>toast('Your browser could not save the Mystery Elo reward.'));
}
function ratedGames(){return (state.games||[]).filter(g=>g.kind!==MONTHLY_GAME&&g.kind!=='endgame'&&g.kind!=='power-up'&&['win','loss','draw'].includes(g.result)&&g.moves?.length).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||Number(a.id||0)-Number(b.id||0))}
function gameAnalysisAt(g,step){return step===0?g.startingAnalysis:g.analysis?.[step-1]}
function puzzleAttempts(){return [...(state.sessions||[]).flatMap(session=>session.results||[]),...(state.active?.results||[])]}
function ratingAnalysisTotals() {
  const games = ratedGames();
  const positions = games.reduce((total, game) => total + game.moves.length + 1, 0);
  const reviewedPositions = games.reduce((total, game) => {
    for (let step = 0; step <= game.moves.length; step++) {
      if (readyReviewPosition(gameAnalysisAt(game, step))) total++;
    }
    return total;
  }, 0);
  const puzzles = puzzleAttempts().length;
  return {total:positions + puzzles, done:reviewedPositions + puzzles, positions, reviewedPositions, puzzles};
}
function puzzleStrengthEstimate(){const attempts=puzzleAttempts();if(!attempts.length)return null;let weighted=0,count=0;for(const result of attempts){const target=Number(result.targetBefore??result.rating);if(!Number.isFinite(target))continue;const speedLimit=Math.max(25,(Number(result.playerMoves)||1)*20),speed=Number(result.seconds)<=speedLimit;const adjustment=result.clean?(speed?65:30):-(result.revealed?-100:result.hints?-70:-55);weighted+=clamp(target+adjustment,100,3500);count++}return count?Math.round(weighted/count):null}

let ratingCalculationKey='';
function ratingInputsKey() {
  const signature = analysis => [analysis?.reviewVersion, analysis?.streaming, analysis?.score, analysis?.move];
  return JSON.stringify([
    ratingStartingPoint(),
    ratedGames().map(game => [game.id, game.date, game.level, game.result, game.fen, game.moves,
      game.autoState?.playerRating, signature(game.startingAnalysis), (game.analysis || []).map(signature)]),
    puzzleAttempts().map(p => [p.targetBefore, p.rating, p.playerMoves, p.seconds, p.clean, p.revealed, p.hints]),
  ]);
}
function recalculateAutoRating() {
  const key = ratingInputsKey();
  if (key === ratingCalculationKey && state.autoRating?.start === ratingStartingPoint()) return;
  ratingCalculationKey = key;
  const games = ratedGames();
  const attempts = puzzleAttempts();
  const seed = ratingStartingPoint();
  if (seed == null && !games.length && !attempts.length) return;
  const start = seed ?? 700;
  let gameRating = start;
  const history = [{date:'Starting point', value:start}];
  const gamePerformances = [];
  const opponentRatings = {...recommendationRatings, 4:1800, 5:2100, 6:1700, 7:2000};
  for (const game of games) {
    const outcome = game.result === 'win' ? 1 : game.result === 'draw' ? .5 : 0;
    const level = Number(game.level);
    const opponent = [8, 38].includes(level) ? Number(game.autoState?.playerRating) || gameRating
      : opponentRatings[level] ?? gameRating;
    const expected = 1 / (1 + 10 ** ((opponent - gameRating) / 400));
    let quality = null;
    if (Array.from({length: Math.ceil(game.moves.length / 2)}, (_, i) => gameAnalysisAt(game, i * 2))
      .every(analysis => analysis?.reviewVersion === 3)) {
      const actual = gameFrom(game).history({verbose:true});
      let compared = 0;
      let matches = 0;
      for (let step = 0; step < game.moves.length; step += 2) {
        const move = actual[step];
        const best = gameAnalysisAt(game, step)?.move;
        if (!move || !best) continue;
        compared++;
        if (move.from === best.from && move.to === best.to && (move.promotion || '') === (best.promotion || '')) matches++;
      }
      if (compared) quality = matches / compared;
      if (actual.length === game.moves.length && Array.from({length:actual.length + 1}, (_, step) => gameAnalysisAt(game, step))
        .every(readyReviewPosition)) {
        const samples = actual.flatMap((move, index) => move.color === 'w' ? [reviewPerformanceSample(game, move, index)] : []);
        const estimate = gamePerformance(samples).elo;
        if (estimate != null) gamePerformances.push(estimate);
      }
    }
    const score = quality == null ? outcome : outcome * .8 + quality * .2;
    const change = 24 * (score - expected);
    const adjusted = outcome === 1 ? Math.max(0, change) : outcome === 0 ? Math.min(0, change) : change;
    gameRating = clamp(Math.round(gameRating + adjusted), 100, 3500);
    history.push({date:game.date || 'Game', value:gameRating, ...(quality == null ? {} : {quality:Math.round(quality * 100)})});
  }
  const puzzleRating = puzzleStrengthEstimate();
  const puzzleWeight = puzzleRating == null ? 0 : Math.min(.25, .08 + attempts.length * .005);
  const rating = puzzleRating == null ? gameRating : Math.round(gameRating * (1 - puzzleWeight) + puzzleRating * puzzleWeight);
  const recent = gamePerformances.slice(-8);
  const performanceAverage = recent.length ? Math.round(recent.reduce((sum, elo) => sum + elo, 0) / recent.length) : null;
  // Single-game estimates are noisy. Let several games build evidence gradually.
  const performanceWeight = Math.min(.1, recent.length * .025);
  const current = performanceAverage == null ? rating
    : Math.round(rating + clamp(performanceAverage - rating, -250, 250) * performanceWeight);
  history[history.length - 1] = {...history.at(-1), value:current, ...(puzzleRating == null ? {} : {puzzleRating})};
  state.autoRating = {start, current, history, puzzleRating, puzzleAttempts:attempts.length, gameRating,
    performanceAverage, performanceCount:recent.length};
}

function updateRatingAnalysisStatus(){
 const status=$('#auto-rating-status');
 if(!status)return;
 const {done,total}=ratingAnalysisTotals();
 if(done>=total){status.replaceChildren();return}
 if(ratingAnalysisStatus){status.textContent=ratingAnalysisStatus;return}
 const percent=Math.floor(done/total*100);
 let bar=status.querySelector('.rating-analysis-progress');
 if(!bar){
  status.innerHTML='<div class="rating-analysis-heading"><span>Updating your chess estimate</span><strong class="rating-analysis-percent"></strong></div><div class="rating-analysis-progress" role="progressbar" aria-label="Game analysis for your rating" aria-valuemin="0" aria-valuemax="100"><span></span></div>';
  bar=status.querySelector('.rating-analysis-progress');
  const fill=bar.firstElementChild;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(fill.isConnected)fill.style.width=bar.getAttribute('aria-valuenow')+'%'}));
 }else if(bar.firstElementChild.style.width){
  bar.firstElementChild.style.width=percent+'%';
 }
 status.querySelector('.rating-analysis-percent').textContent=percent+'%';
 bar.setAttribute('aria-valuenow',String(percent));
}

function nextRatingAnalysisJob() {
  for (const game of ratedGames()) {
    for (let step = 0; step <= game.moves.length; step++) {
      if (!readyReviewPosition(gameAnalysisAt(game, step))) return {g:game, step};
    }
  }
  return null;
}
function ratingAnalysisPaused() {
  return document.hidden || $('#game-settings-dialog')?.open || $('#pro-welcome')?.open ||
    ['game','learn','training','challenge-pack','games','review','arena','arena-live','endgame-demo'].includes(view);
}
function pauseRatingAnalysis() {
  clearTimeout(ratingAnalysisTimer);
  ratingAnalysisTimer = null;
  ratingAnalysisToken++;
  ratingAnalysisWorker?.terminate();
  ratingAnalysisWorker = null;
  ratingAnalysisBusy = false;
}
function queueRatingAnalysis() {
  if (ratingAnalysisPaused() || ratingAnalysisBusy || ratingAnalysisTimer !== null) return;
  const delay = Math.max(120, 450 - (Date.now() - lastRatingInteraction));
  ratingAnalysisTimer = setTimeout(() => {
    ratingAnalysisTimer = null;
    if (ratingAnalysisPaused()) return;
    if (Date.now() - lastRatingInteraction < 450) return queueRatingAnalysis();
    runRatingAnalysis();
  }, delay);
}
function runRatingAnalysis() {
  const next = nextRatingAnalysisJob();
  if (!next) {
    const previousRating = state.autoRating;
    recalculateAutoRating();
    if (previousRating !== state.autoRating) {
      scheduleSave();
      if (view === 'progress') {
        render();
        return;
      }
      navigation();
    }
    updateRatingAnalysisStatus();
    ratingAnalysisWorker?.terminate();
    ratingAnalysisWorker = null;
    return;
  }
  const {g, step} = next;
  const position = gameFrom(g,step);
  if (position.isGameOver()) {
    saveReviewPosition(g, step, terminalReviewPosition(position));
    scheduleSave();
    updateRatingAnalysisStatus();
    queueRatingAnalysis();
    return;
  }
  const id = ++ratingAnalysisToken;
  ratingAnalysisBusy = true;
  ratingAnalysisStatus = '';
  try {
    ratingAnalysisWorker ||= new Worker('opponent.js?v=20261227-carols',{type:'module'});
  } catch {
    ratingAnalysisBusy = false;
    ratingAnalysisStatus = 'Game analysis could not start. Reload this page to try again.';
    updateRatingAnalysisStatus();
    return;
  }
  const worker = ratingAnalysisWorker;
  const failed = () => {
    if (id !== ratingAnalysisToken) return;
    pauseRatingAnalysis();
    ratingAnalysisStatus = 'Stockfish could not finish a game review. Reopen Progress to try again.';
    updateRatingAnalysisStatus();
  };
  worker.onmessage = ({data}) => {
    if (id !== ratingAnalysisToken) return;
    if (data.error) return failed();
    if (data.streaming) return;
    const result = {...data, reviewVersion:3, reviewQuality:'quick', analyzedAt:Date.now()};
    if (!readyReviewPosition(result)) return failed();
    ratingAnalysisBusy = false;
    saveReviewPosition(g, step, result);
    scheduleSave();
    updateRatingAnalysisStatus();
    queueRatingAnalysis();
  };
  worker.onerror = failed;
  worker.postMessage({id,fen:position.fen(),review:true,initialFen:g.fen,history:g.moves.slice(0,step),level:7,budget:100});
}
function settleMatch(){if(!state.match)return false;const m=state.match;const expired=settleClock(m);if(expired){stopEngine();recordGame();save()}return expired}
function gameReport(){const games=(state.games||[]).filter(g=>g.kind!=='endgame');if(!games.length)return '';const g=games.at(-1),s=gameSummary(g);return `<div class="coach-note section-space"><h2>Your latest game</h2><p>${g.result==='ended'?'Practice saved':g.result==='win'?'You won':g.result==='loss'?'Computer won':'Draw'} · ${g.moves.length} half-moves</p><ul><li>${s.castled?'You castled to bring your king and rook into play.':s.checks?`You found ${s.checks} checking moves.`:'Next time, look for checks, captures, and threats.'}</li><li>${s.exposed?`${s.exposed} of your moves left an attacked, undefended piece. Review those moments.`:'No attacked, undefended pieces spotted after your moves.'}</li></ul><button class="button secondary" data-open-game="${state.games.indexOf(g)}">Review this game</button><p class="fine">Simple move-based observations, not a full engine accuracy score.</p></div>`}
function updateLowTimeWarning(){const m=state.match;if(view!=='game'||!m?.clock)return;const initial=controlInfo(m.control)?.seconds,threshold=initial>60?60:20,low=!m.result&&m.clock.w>0&&m.clock.w<=threshold;const clock=$('#white-clock')?.closest('.game-clock'),label=$('#player-time-warning');clock?.classList.toggle('low-time',low);if(label)label.hidden=!low;if(low&&!m.paused&&!m.lowTimeWarned){m.lowTimeWarned=true;save();sound('low-time');toast('Low time — '+(threshold===60?'under one minute':'20 seconds or less')+' remaining.')}}
function clockHTML(m){const running=!!m.clock&&!m.result&&!m.paused;return `<div class="game-clocks" data-clock-skin="${m.clock ? selectedStoreExtra('clock') : ''}"><div class="game-clock ${running&&m.turn==='b'?'running':''}"><span>Computer · ${LEVELS[m.level]?.name||'Little Fish'}${botBadges(m.level)}</span><b id="black-clock">${m.clock?clockDisplay(m.clock.b):'Untimed'}</b></div><div class="game-clock ${running&&m.turn!=='b'?'running':''}"><span>You · White <small id="player-time-warning" role="status" hidden>Low time!</small></span><b id="white-clock">${m.clock?clockDisplay(m.clock.w):'Untimed'}</b></div></div>`}
function liveHistoryControls(m){const step=liveHistoryStep??m.moves.length;return `<div class="row wrap" role="group" aria-label="Browse game moves"><button class="button secondary small" id="live-history-back" aria-label="Previous move" ${step===0?'disabled':''}>← Back</button><button class="button secondary small" id="live-history-next" aria-label="Next move" ${liveHistoryStep==null?'disabled':''}>Next →</button><button class="button secondary small" id="live-history-latest" ${liveHistoryStep==null?'disabled':''}>Return to latest</button></div><p class="fine" role="status">${liveHistoryStep==null?'Latest position':step===0?'Starting position':'After '+Math.ceil(step/2)+'. '+(step%2?'White':'Black')+' played '+esc(m.moves[step-1])}${liveHistoryStep!=null&&!m.paused&&!m.result&&m.clock?' · Clocks are still running.':''}</p>`}
function browseLiveHistory(delta){const m=state.match;if(!m||view!=='game')return;if(dragGesture)clearDrag();const step=clamp((liveHistoryStep??m.moves.length)+delta,0,m.moves.length);liveHistoryStep=step===m.moves.length?null:step;gameSelection=null;render()}
function matchPieceImage(level, color, type) {
  const theme = botBoardsEnabled ? LEVELS[level]?.pieceTheme ?? botBoardTheme(level) : undefined;
  return pieceURL(theme ?? effectivePieceTheme(), color, type);
}

function botBoardTheme(level) {
  return botBoardsEnabled ? LEVELS[level]?.boardTheme : undefined;
}
function materialHTML(game,whiteLabel='You',blackLabel='Computer',level){const {captured,difference}=materialSummary(game),label=difference===0?'Material even':`${difference>0?whiteLabel:blackLabel} +${Math.abs(difference)} in material`;const pieces=(side,color)=>captured[side].map(type=>`<img src="${pieceImageSource(matchPieceImage(level,color,type))}" alt="${color==='w'?'White':'Black'} ${names[type]}">`).join('')||'<span class="muted">—</span>';return `<div class="material-summary" aria-label="Captured pieces and material"><strong>${label}</strong><div><span>${whiteLabel} captured</span><span class="captured-pieces">${pieces('w','b')}</span></div><div><span>${blackLabel} captured</span><span class="captured-pieces">${pieces('b','w')}</span></div></div>`}
function liveMovesHTML(c,controls='',material='',sidebar=''){const moves=c.history({verbose:true});return `<section class="live-moves" id="live-game-moves" aria-label="Game moves">${sidebar}<h3>Moves</h3>${material}${controls}<div class="live-moves-scroll">${moves.length?Array.from({length:Math.ceil(moves.length/2)},(_,i)=>`<div class="live-move-row"><span>${i+1}.</span><b>${esc(moves[i*2]?.san||'')}</b><b>${esc(moves[i*2+1]?.san||'')}</b></div>`).join(''):'<p class="fine muted">Your moves will appear here.</p>'}</div></section>`}
function controlInfo(key){return Object.hasOwn(CONTROLS,key) ? CONTROLS[key] : customClockInfo(key);}
const customClockFields = ['minutes','seconds','increment'];
function customTimeHTML(prefix, control, draft) {
  const clock = customClockInfo(control);
  const active = !!clock || !!draft;
  const values = draft ?? [Math.floor((clock?.seconds ?? 120) / 60), (clock?.seconds ?? 120) % 60, clock?.increment ?? 0];
  return `<fieldset class="form-field full custom-clock" id="${prefix}-custom-field" ${active?'':'hidden'}>
    <legend>Starting time per player</legend>
    <div class="custom-clock-pair">
      <label class="form-field">Minutes<input id="${prefix}-custom-minutes" type="number" inputmode="numeric" min="0" max="${CUSTOM_CLOCK_MAX_MINUTES}" step="1" required value="${esc(values[0])}"></label>
      <label class="form-field">Seconds<input id="${prefix}-custom-seconds" type="number" inputmode="numeric" min="0" max="59" step="1" required value="${esc(values[1])}"></label>
    </div>
    <label class="form-field">Increment (seconds per move)<input id="${prefix}-custom-increment" type="number" inputmode="numeric" min="0" max="${CUSTOM_CLOCK_MAX_INCREMENT}" step="1" required value="${esc(values[2])}"></label>
    <small>${CUSTOM_CLOCK_MIN_SECONDS} seconds to ${CUSTOM_CLOCK_MAX_MINUTES} minutes per player. Use 0 increment for no extra time after a move.</small>
  </fieldset>`;
}
function customClockInputs(prefix){return customClockFields.map(field=>$('#'+prefix+'-custom-'+field));}
function selectedControl(selectId,prefix){
  const selected=$('#'+selectId).value;
  if(selected!=='custom')return selected;
  if(prefix==='game'&&!canUseCustomClock()){upgradeNudge();return null;}
  const inputs=customClockInputs(prefix);
  if(!inputs.every(input=>input?.reportValidity()))return null;
  const key=customClockKey(...inputs.map(input=>input.valueAsNumber));
  if(!key){inputs[1].focus();toast('Set a starting time from 10 seconds to 60 minutes per player.');}
  return key;
}
function hyperAllowed(control){
  const time=controlInfo(control);
  return !!time && time.seconds>=CUSTOM_CLOCK_MIN_SECONDS && time.seconds+40*time.increment<=60;
}
function setupControl(id,prefix){
  const value=$('#'+id).value;
  return value==='custom' ? customClockKey(...customClockInputs(prefix).map(input=>input?.valueAsNumber)) : value;
}
const eloLabels=Object.fromEntries(Object.entries(recommendationRatings).map(([key,rating])=>[key,` · ${rating}${key==='11'?'+':''} Elo`]));
eloLabels[8]=' · Automatically adjusts to your level';
function isEasyExclusive(level){return ['2'].includes(String(level))}
const botKeysByMode = {
  easy: ['9','1','2','33','27','30','3','38'],
  advanced: ['3','24','20','34','10','25','31','28','21','4','17','18','26','39','40','41','42','38'],
  master: ['35','4','17','26','29','18','22','32','19','5','15','16','36','37','11','38'],
};
const allBotKeys = ['9','1','2','33','27','30','3','24','20','34','10','25','31','28','21','35','4','17','26','18','22','32','19','29','5','12','15','16','36','37','11','6','7','39','40','41','42','38','45','46','47','48','49','50','51','52','53','54','55','56'];
function megalodonClockAllowed(level, control, wallet = readWallet()) {
  return ![12, 13, 14].includes(Number(level)) || String(control) === '10' ||
    hasPlan('premium_bots') || ownsUnlock(wallet, 'megalodon_clocks');
}
const januaryTrialStarts = Date.parse('2026-12-15T00:00:00Z');
const januaryTrialEnds = Date.parse('2026-12-15T00:20:00Z');
const januaryTrialBots = ['43', '44'];
function januaryTrialActive() {
  const now = Date.now();
  return now >= januaryTrialStarts && now < januaryTrialEnds;
}
let botVisit = 0;
function advanceBotVisit() {
  const key = 'chess-daily:recommended-visit';
  try {
    botVisit = (Number(localStorage.getItem(key)) || 0) + 1;
    localStorage.setItem(key, String(botVisit));
  } catch { botVisit++; }
}
function visitPicks(keys, rating, recent, releases, recommended, limit, visit) {
  const rotate = (list, step) => {
    const start = step % (list.length || 1);
    return list.slice(start).concat(list.slice(0,start));
  };
  const played = new Set(recent.map(game => String(game.level)));
  const delta = key => (LEVELS[key]?.elo ?? recommendationRatings[key]) - rating;
  const nearby = keys.filter(k => !['8','38'].includes(k) && delta(k)>=-300 && delta(k)<=350);
  // One spotlight can be an easier new release. Keep the other picks close.
  const newest = releases.slice(0,3).filter(k => keys.includes(k) && delta(k)>=-500 && delta(k)<=350);
  newest.sort((a,b)=>Math.abs(delta(a))-Math.abs(delta(b)));
  const spotlight = rotate(newest.length ? newest : releases.slice(0,10).filter(k=>nearby.includes(k)),visit-1)[0];
  const pool = nearby.filter(k => k!==spotlight && (limit < 6 || !newest.includes(k)));
  const ordered = pool.sort((a,b)=>Number(played.has(a))-Number(played.has(b)));
  const stride = Math.min(Math.max(1,limit-3),Math.max(1,Math.floor(pool.length/2)));
  const picks = [spotlight, ...(limit >= 6 ? newest : []), ...rotate(ordered,(visit-1)*stride+Math.floor((visit-1)/Math.max(1,pool.length))), ...recommended].filter(Boolean);
  const unique = [...new Set(picks)].filter(k=>k!=='8');
  if(keys.includes('8') && (limit > 3 || unique.length < limit || visit % 3 === 0)) unique.splice(Math.min(2,unique.length),0,'8');
  return unique.slice(0,limit);
}
function availableBotKeys(control, arena = false) {
  const keys = regularBotKeys(control, arena);
  if (!januaryTrialActive() || botListMode === 'new') return keys;
  if (arena || botListMode !== 'recommended') return [...keys, ...januaryTrialBots];
  return [...keys.slice(0, Math.max(1, botListSize('recommended') - januaryTrialBots.length)), ...januaryTrialBots];
}
const countdownFireworks = new WeakMap();
function updateCountdownFirework() {
  const game = view === 'game' ? state.match : null;
  if (game?.level !== 43 || game.result || liveHistoryStep != null || !botBoardsEnabled) return;
  const board = $('.game-room .board');
  if (!board) return;
  const rook = board.querySelector('[aria-label*=", Black rook"]');
  if (!rook) return;
  const moves = game.moves.length;
  if (!moves || moves % 20 || countdownFireworks.get(game) === moves) return;
  countdownFireworks.set(game, moves);
  rook.classList.add('countdown-launch');
  setTimeout(() => rook.classList.remove('countdown-launch'), 1900);
}
function updateNewYearCountdown() {
  const countdown = $('[data-new-year-countdown]');
  if (!countdown) return;
  const now = new Date();
  const newYear = new Date(now.getFullYear() + 1, 0, 1);
  const minutes = Math.ceil((newYear - now) / 60000);
  countdown.textContent = `New Year in ${Math.floor(minutes / 1440)}d ${Math.floor(minutes / 60) % 24}h ${minutes % 60}m`;
}
function regularBotKeys(control, arena = false) {
  const wallet = readWallet();
  if (botListMode === 'new') {
    // Unowned releases remain discoverable as Locked, and still require access to play.
    return launchedBotKeys().filter(key => LEVELS[key] &&
      megalodonClockAllowed(key, control, wallet) &&
      (!['6','7'].includes(key) || hyperAllowed(control))
    ).slice(0, botListSize('new'));
  }
  const candidates = botKeysByMode[botListMode] ?? allBotKeys;
  const keys = [...new Set([...candidates, '8', '12', ...wallet.owned.filter(level => LEVELS[level]).map(String), ...(ownsUnlock(wallet, 'mystery_elo') ? ['38'] : [])])].filter(key =>
    (arena || playableBot(Number(key), wallet.owned)) && (key !== '38' || playableBot(38, wallet.owned)) &&
    megalodonClockAllowed(key, control, wallet) &&
    (!['6','7'].includes(key) || hyperAllowed(control)));
  if (arena || (botListMode !== 'recommended' && botListMode !== 'custom')) return keys;
  const clockLength = key => {
    const clock = controlInfo(key);
    return clock ? clock.seconds + 40 * clock.increment : 0;
  };
  const seconds = clockLength(control);
  const lastGame = ratedGames().findLast(game => game.kind === 'game' && game.recommendedPlay &&
    recommendationClockGroup(clockLength(game.control)) === recommendationClockGroup(seconds));
  const now = Date.now();
  const playerRating = currentRating() ?? ratingStartingPoint() ?? 1000;
  const limit = botListSize('recommended');
  const recentGames = ratedGames().filter(game => game.kind === 'game').slice(-6);
  const discoveryPool = recommendationClockGroup(seconds) === 'long' ? keys : keys.filter(key => !['12','13','14'].includes(key));
  const discovery = discoverBotKeys(discoveryPool, playerRating, recentGames, launchedBotKeys(now), botListMode === 'custom' ? rewardDate(new Date(now)) : '1970-01-01');
  const recommended = recommendedBotsForClock(keys, playerRating, lastGame, seconds, [], now, limit, Math.floor(Date.parse(rewardDate()) / 86400000) + ratedGames().length);
  if (botListMode === 'custom') {
    const favorites = favoriteBots.filter(key => keys.includes(key));
    const extras = discovery.filter(key => !favorites.includes(key)).slice(0, 3);
    return favorites.length ? [...favorites, ...extras] : [...new Set([...extras, ...recommended])].slice(0, limit);
  }
  return visitPicks(discoveryPool, playerRating, recentGames, launchedBotKeys(now), recommended, limit, botVisit || 1);
}
function discoverBotKeys(keys, rating, recentGames, releases, day) {
  const recentlyPlayed = new Set(recentGames.map(game => String(game.level)));
  const dailyOffset = Math.floor(Date.parse(day) / 86400000);
  const eligible = keys.filter(key => {
    const elo = LEVELS[key]?.elo ?? recommendationRatings[key];
    return key !== '38' && Number.isFinite(elo) && elo >= rating - 200 && elo <= rating + 350;
  });
  const ordered = [...eligible.slice(dailyOffset % (eligible.length || 1)), ...eligible.slice(0, dailyOffset % (eligible.length || 1))];
  const fresh = new Set(releases.slice(0, 10));
  return ordered.sort((left, right) =>
    (Number(recentlyPlayed.has(left)) - Number(recentlyPlayed.has(right))) ||
    (Number(fresh.has(right)) - Number(fresh.has(left)))
  );
}
function homeBotLevel() {
  const wallet = readWallet();
  const available = allBotKeys.map(Number).filter(level =>
    playableBot(level, wallet.owned) && megalodonClockAllowed(level, '10', wallet)
  );
  const recent = ratedGames().filter(game => game.kind === 'game');
  const previous = state.lastHomeBotLevel ?? (state.games || []).findLast(game =>
    game.kind === 'game' && game.control === '10')?.level;
  const recentOpponents = Array.isArray(state.homeQuickPlayOpponents) ? state.homeQuickPlayOpponents : [];
  return quickPlayBotLevel(available, currentRating() ?? ratingStartingPoint(), recent, previous, recentOpponents);
}
function playableBot(level, owned=readWallet().owned) {
 if (januaryTrialBots.includes(String(level))) return januaryTrialActive();
 return hasPlan() || FREE_BOTS.includes(level) || owned.includes(level) || Number(level) === 38 && ownsUnlock(readWallet(), 'mystery_elo');
}
function botOptions(control, selected, arena = false) {
  return availableBotKeys(control, arena).map(key => {
    const availability = !megalodonClockAllowed(key, control) ? ' · 10-minute games' :
      !arena && !playableBot(Number(key)) ? ' · Locked' : '';
    return `<option value="${key}" ${key === String(selected) ? 'selected' : ''}>${LEVELS[key].name}${eloLabels[key] || (LEVELS[key].elo ? ` · ${LEVELS[key].elo} Elo` : '')}${availability}</option>`;
  }).join('');
}
function refreshBotSelect(select,control,allBots=false,reset=false){if(!select)return;const wanted=select.value,allowed=availableBotKeys(control,allBots),next=!reset&&allowed.includes(wanted)?wanted:allowed[0];select.innerHTML=botOptions(control,next,allBots);updateBotPicker(select);if(select.id==='game-level'&&wanted!==select.value)updateGameSetupPreview(select.value)}
function newBadge(level) {
  const expires = botNewBadgeUntil(level);
  return expires == null ? '' : `<span class="new-badge" data-new-badge-until="${expires}">NEW</span>`;
}
function botBadges(level) {
  return (['12','13','14'].includes(String(level)) ? '<span class="new-badge">EXPERIMENTAL</span>' : '') +
    newBadge(level) + (isEasyExclusive(level) ? '<span class="new-badge">EASY EXCLUSIVE</span>' : '');
}
function refreshArenaBotChoices(control){const white=$('#arena-white'),black=$('#arena-black');if(!white||!black)return;refreshBotSelect(white,control,true);refreshBotSelect(black,control,true);if(white.value===black.value){const alternative=[...black.options].find(option=>option.value!==white.value);if(alternative)black.value=alternative.value}updateBotPicker(white);updateBotPicker(black)}
function settingsPicker(id,label,choices,current){return `<div class="settings-field"><span>${label}</span><div class="bot-picker"><select id="${id}" class="bot-picker-value" tabindex="-1" aria-hidden="true">${Object.entries(choices).map(([k,v])=>`<option value="${k}" ${k===current?'selected':''}>${v}</option>`).join('')}</select><details class="bot-picker-details"><summary aria-label="${label}"><span class="bot-picker-current"></span><span aria-hidden="true">⌄</span></summary><div class="bot-picker-list" aria-label="${label} options"></div></details></div></div>`}
function botPicker(id,label,control,selected,allBots=id.startsWith('arena-')){return `<div class="form-field"><span>${label}</span><div class="bot-picker"><select id="${id}" class="bot-picker-value" tabindex="-1" aria-hidden="true">${botOptions(control,selected,allBots)}</select><details class="bot-picker-details"><summary aria-label="${label}"><span class="bot-picker-current"></span><span aria-hidden="true">⌄</span></summary><div class="bot-picker-list" aria-label="${label} options"></div></details></div></div>`}
function botSearchHTML(id, favorites) {
  return `<div id="${id}-bot-search" class="${favorites ? 'settings-field' : 'form-field'}" ${favorites ? '' : 'hidden'}>
    <label for="${id}-bot-query">Search bots</label>
    <input type="search" id="${id}-bot-query" placeholder="Bot name or Elo" autocomplete="off">
    ${favorites ? '<p class="fine">Choose up to 15 favorites for Custom. It also shows bots near your level.</p><output id="favorite-bot-count" aria-live="polite"></output>' : ''}
    <div id="${id}-bot-results" class="row wrap"></div>
  </div>`;
}
function bindBotSearch(id, favorites = false, onFavoritesChange = () => {}) {
  const query = $(`#${id}-bot-query`), results = $(`#${id}-bot-results`);
  if (!query || !results) return;
  if (!favorites) query.closest('.form-field').hidden = !document.body.classList.contains('layout-computer');
  if (query.oninput) return;
  const update = () => {
    const term = query.value.trim().toLowerCase();
    const select = $('#game-level');
    const control = select ? setupControl('time-control','game') : null;
    const wallet = readWallet();
    const count = $('#favorite-bot-count');
    if (favorites && count) count.textContent = `${favoriteBots.length} of ${favoriteBotLimit} favorites`;
    results.replaceChildren();
    if (!favorites && !term) return;
    const matches = allBotKeys.filter(key => {
      const bot = LEVELS[key];
      return bot && playableBot(Number(key), wallet.owned) &&
        (!control || favorites || (megalodonClockAllowed(key, control, wallet) &&
          (!['6','7'].includes(key) || hyperAllowed(control)))) &&
        (!term ? favoriteBots.includes(key) : `${bot.name} ${bot.elo ?? recommendationRatings[key] ?? ''}`.toLowerCase().includes(term));
    });
    if (term && !matches.length) results.textContent = 'No matching playable bots.';
    for (const key of matches) {
      const bot = LEVELS[key], button = document.createElement('button');
      button.type = 'button';
      button.className = 'button secondary small';
      button.textContent = `${bot.name}${bot.elo ? ` · ${bot.elo} Elo` : ''}`;
      const choose = () => {
          if (!megalodonClockAllowed(key, setupControl('time-control','game'), wallet) ||
              (['6','7'].includes(key) && !hyperAllowed(setupControl('time-control','game')))) { update(); return; }
          if (![...select.options].some(option => option.value === key)) select.add(new Option(button.textContent, key));
          select.value = key;
          updateBotPicker(select);
          select.dispatchEvent(new Event('change', {bubbles:true}));
          if (favorites) $('#game-settings-dialog')?.close();
          query.value = '';
          update();
          select.closest('.bot-picker')?.querySelector('summary')?.focus();
      };
      if (favorites) {
        button.setAttribute('aria-pressed', String(favoriteBots.includes(key)));
        button.onclick = () => {
          if (favoriteBots.includes(key)) favoriteBots = favoriteBots.filter(value => value !== key);
          else if (favoriteBots.length < favoriteBotLimit) favoriteBots.push(key);
          else { toast('Remove a favorite before adding another.'); return; }
          try { localStorage.setItem('chess-favorite-bots', JSON.stringify(favoriteBots)); } catch {}
          onFavoritesChange();
          update();
          [...results.children].find(item => item.textContent === button.textContent)?.focus();
        };
      } else if (select) {
        button.onclick = choose;
      }
      results.append(button);
      if (favorites && select && term && megalodonClockAllowed(key, control, wallet) &&
          (!['6','7'].includes(key) || hyperAllowed(control))) {
        const use = document.createElement('button');
        use.type = 'button';
        use.className = 'button quiet small';
        use.textContent = `Select ${bot.name}`;
        use.onclick = choose;
        results.append(use);
      }
    }
  };
  query.oninput = update;
  update();
}
function pickerBadges(select,value){return ['game-level','arena-white','arena-black'].includes(select.id)?botBadges(value):''}
const pickerSnapshots=new WeakMap();
function updateBotPicker(select){const picker=select?.closest('.bot-picker');if(!picker)return;const label=picker.querySelector('.bot-picker-current'),list=picker.querySelector('.bot-picker-list'),selected=select.selectedOptions[0],otherId=select.id==='arena-white'?'arena-black':select.id==='arena-black'?'arena-white':null,other=otherId?document.getElementById(otherId):null;const signature=JSON.stringify([select.value,other?.value,[...select.options].map(option=>[option.value,option.textContent,option.selected,pickerBadges(select,option.value)])]);if(pickerSnapshots.get(select)===signature&&list.isConnected)return;pickerSnapshots.set(select,signature);label.replaceChildren(document.createTextNode(selected?.textContent || (!select.options.length && ['game-level','arena-white','arena-black'].includes(select.id) && botListMode === 'new' ? 'No released bots for this clock' : '')));if(selected)label.insertAdjacentHTML('beforeend',pickerBadges(select,selected.value));list.replaceChildren();for(const option of select.options){const otherId=select.id==='arena-white'?'arena-black':select.id==='arena-black'?'arena-white':null;const opponent=otherId?document.getElementById(otherId):null;if(opponent&&option.value===opponent.value)continue;const button=document.createElement('button');button.type='button';button.className='bot-picker-option';if(select.id==='settings-board'){const swatch=document.createElement('span');swatch.className='settings-board-swatch';swatch.dataset.boardTheme=option.value;swatch.setAttribute('aria-hidden','true');swatch.innerHTML='<i></i><i></i><i></i><i></i>';button.append(swatch)}if(select.id==='settings-pieces'){const icon=document.createElement('img');icon.className='settings-piece-icon';icon.alt='';icon.src='pieces/'+(option.value==='classic'?'':option.value+'/')+'wN.'+(option.value==='castle'?'png':'svg')+'?v=20261114-25';button.append(icon)}button.append(document.createTextNode(option.textContent));button.insertAdjacentHTML('beforeend',pickerBadges(select,option.value));button.setAttribute('aria-pressed',String(option.selected));button.onclick=()=>{const details=picker.querySelector('details'),summary=picker.querySelector('summary');details.open=false;select.value=option.value;updateBotPicker(select);summary.focus({preventScroll:true});select.dispatchEvent(new Event('change',{bubbles:true}));if(otherId&&opponent?.isConnected)updateBotPicker(opponent)};list.append(button)}}
function fitWorkspacePicker(details){
  const list=details.querySelector('.bot-picker-list'), box=$('#content');
  if(!list||!box||!box.contains(details)||getComputedStyle(list).position!=='absolute')return;
  const control=details.querySelector('summary').getBoundingClientRect(), area=box.getBoundingClientRect();
  const above=control.top-Math.max(0,area.top)-8;
  const below=Math.min(innerHeight,area.bottom)-control.bottom-8;
  const up=below<240&&above>below;
  details.classList.toggle('picker-opens-up',up);
  list.style.setProperty('--picker-space',Math.max(52,up?above:below)+'px');
}
const boundBotPickers=new WeakSet();
function bindBotPickers(root=document){bindBotSearch('desktop');root.querySelectorAll('.bot-picker select').forEach(updateBotPicker);root.querySelectorAll('.bot-picker-details').forEach(details=>{if(boundBotPickers.has(details))return;boundBotPickers.add(details);details.addEventListener('toggle',()=>{if(details.open){$$('.bot-picker-details').forEach(other=>{if(other!==details)other.open=false});if(details.closest('#game-settings-dialog'))details.scrollIntoView({block:'nearest',behavior:'instant'});else fitWorkspacePicker(details)}});details.addEventListener('keydown',event=>{if(event.key==='Escape'){details.open=false;details.querySelector('summary').focus()}})})}
function lastGameSetup(){
  const currentBot=$('#game-level'),currentClock=$('#time-control');
  const editing=!state.match&&view==='game'&&currentBot&&currentClock;
  const draft=editing?{level:currentBot.value,control:setupControl('time-control','game')}:null;
  const previous=draft||state.lastGameSetup||(state.games||[]).filter(g=>g.kind!==MONTHLY_GAME&&g.kind!=='endgame').at(-1)||{};
  const canCustomize=canUseCustomClock();
  const customDraft=editing&&canCustomize&&currentClock.value==='custom' ? customClockInputs('game').map(input=>input?.value??'') : null;
  let control=String(previous.control??'10');
  if(!Object.hasOwn(CONTROLS,control)&&!(canCustomize&&customClockInfo(control)))control='10';
  const allowed=availableBotKeys(control);
  let level=String(draft?.level??(botListMode==='recommended'?allowed[0]:previous.level??8));
  if(!allowed.includes(level))level=allowed[0];
  return {control,level,customDraft};
}
function syncQuickTimes(){
  const selected=$('#time-control')?.value;
  $$('[data-quick-time]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.quickTime===selected)));
  const hint=$('#rapid-clock-hint');
  if(hint){
    const control=setupControl('time-control','game');
    const label=rapidClockHint(control,controlInfo(control));
    if(hint.textContent!==label)hint.textContent=label;
  }
}
function challengeRewardHTML(game) {
  if (game.kind !== 'daily-challenge') return '';
  const rematch = game.challengeRound === 'rematch';
  const reward = rematch ? REMATCH_REWARD : CHALLENGE_REWARDS[game.challengeDifficulty ?? 'normal'];
  const earned = challengeCoinsEarned(readWallet(), game.challengeDate, game.challengeRound);
  const message = earned ? `+${earned} coins earned`
    : rematch && game.challengeDate !== rewardDate() ? 'This rematch expired at midnight Central time.'
    : game.result === 'win' ? `+${reward} coins for the win`
    : game.result ? `Try again for +${reward} coins`
    : `Win to earn +${reward} coins`;
  return `<p class="challenge-reward">${message}</p>`;
}

function gameSetupPreviewBoard(level) {
  const interactive = state.homeQuickPlay !== false && !state.match;
  return boardHTML(new Chess(), {
    interactive,
    staticBoard: !interactive,
    pieceImage: (color, type) => matchPieceImage(level, color, type),
  });
}

function updateGameSetupPreview(level) {
  const preview = $('.game-setup-preview');
  if (!preview) return;
  const theme = botBoardTheme(level);
  if (theme) preview.dataset.botBoard = theme;
  else delete preview.dataset.botBoard;
  const html = gameSetupPreviewBoard(level);
  const board = preview.querySelector('.board');
  if (!board) {
    preview.innerHTML = html;
    return;
  }
  const template = document.createElement('template');
  template.innerHTML = html;
  syncBoard(board, template.content.firstElementChild);refreshPieceReadiness(board);
}

function dynamiteButton(game) {
  if (!powerUpsEnabled || game.kind !== 'game' || game.paused || game.result || game.turn !== 'w') return '';
  const count = dynamiteCount(readWallet());
  return count ? `<button type="button" class="button secondary" id="use-dynamite" draggable="true"
    aria-pressed="${dynamiteArmed}" ${dynamitePending ? 'disabled' : ''}>${dynamiteArmed ? 'Choose a piece' : '🧨 Dynamite'} · ${count}</button>` : '';
}

async function useDynamite(square) {
  if (!powerUpsEnabled || dynamitePending || view !== 'game' || liveHistoryStep != null || settleMatch()) return;
  const previous = state.match;
  if (!previous) return;
  const fen = dynamitePosition(previous, square);
  if (!fen) return toast('Choose an opposing piece other than the king, and keep your king safe.');
  dynamitePending = true;
  dynamiteArmed = false;
  try {
    const spent = await updateWallet(wallet => view === 'game' && state.match === previous &&
      !settleMatch() && previous.turn === 'w' && spendDynamite(wallet, { date: rewardDate(), enabled: powerUpsEnabled }));
    if (!spent) return toast('Dynamite is unavailable.');
    stopEngine();
    clearPremoves(previous);
    gameSelection = null;
    state.match = { ...previous, fen, moves: [], kind: 'power-up', runningSince: Date.now() };
    save();
    toast('Piece removed. This is now a casual game. Review starts after the blast.');
  } catch { toast('Dynamite could not be used.'); }
  finally {
    dynamitePending = false;
    if (view === 'game') {
      render();
      if (state.match?.kind === 'power-up' && state.match !== previous) {
        const target = $(`.game-room .square[data-square="${square}"]`);
        target?.classList.add('dynamite-hit');
        setTimeout(() => target?.classList.remove('dynamite-hit'), 450);
      }
    }
  }
}

function bindDynamite() {
  const button = $('#use-dynamite');
  const board = $('.game-room .board');
  if (!button || !board) return;
  button.onclick = () => {
    dynamiteArmed = !dynamiteArmed;
    gameSelection = null;
    render();
  };
  button.ondragstart = event => {
    event.dataTransfer.setData('application/x-chess-daily-dynamite', '1');
    event.dataTransfer.effectAllowed = 'move';
  };
  board.ondragover = event => {
    if (event.dataTransfer.types.includes('application/x-chess-daily-dynamite')) event.preventDefault();
  };
  board.ondrop = event => {
    if (event.dataTransfer.getData('application/x-chess-daily-dynamite') !== '1') return;
    event.preventDefault();
    const square = event.target.closest('[data-square]')?.dataset.square;
    if (square) useDynamite(square);
  };
}

function gamePage(){settleMatch();const m=state.match;const setup=lastGameSetup(),custom=!!setup.customDraft||!!customClockInfo(setup.control);if(!m)return `<div class="simple-home game-setup"><div class="game-setup-intro"><div class="setup-board-heading"><span>Ready to play</span><button class="text-button" data-goto="dashboard">Your checklist →</button></div><div class="game-setup-board-slot"><div class="game-setup-preview" ${botBoardTheme(setup.level) ? `data-bot-board="${botBoardTheme(setup.level)}"` : ''} aria-label="Preview of your selected board and pieces">${gameSetupPreviewBoard(setup.level)}</div></div></div><div class="panel quick-game-panel"><h1 class="game-setup-title">Play computer</h1><div class="form-grid">${botSearchHTML('desktop', false)}${botPicker('game-level','Choose your computer',setup.control,setup.level)}<div class="form-field"><span>Time control</span><div class="bot-picker"><select id="time-control" class="bot-picker-value" tabindex="-1" aria-hidden="true">${Object.entries(CONTROLS).map(([k,t])=>`<option value="${k}" ${!custom&&k===setup.control?'selected':''}>${t.name}${k==='10'?' · Rapid':''}</option>`).join('')}${canUseCustomClock()?`<option value="custom" ${custom?'selected':''}>Custom time…</option>`:''}</select><details class="bot-picker-details"><summary aria-label="Time control"><span class="bot-picker-current"></span><span aria-hidden="true">⌄</span></summary><div class="bot-picker-list" aria-label="Time control options"></div></details></div></div>${customTimeHTML('game',setup.control,setup.customDraft)}</div><div class="quick-times" role="group" aria-label="Quick time controls">${['1','5','10'].map(key=>`<button class="button secondary" data-quick-time="${key}" aria-pressed="${!custom&&setup.control===key}">${key==='10'?'10 min · Rapid':key+' min'}</button>`).join('')}</div><p class="fine" id="rapid-clock-hint" role="status"></p><button class="button primary" id="start-game" aria-describedby="rapid-clock-hint">Start game</button>${state.savedGame?'<button type="button" class="button secondary" id="open-saved-game">Resume saved game</button>':''}<div class="setup-more"><button class="button secondary" id="game-settings"><span class="settings-icon" aria-hidden="true">⚙</span> Settings</button><button class="button secondary" data-goto="arena">Bot Arena</button><button class="button secondary" data-goto="games">Game review</button></div></div></div>`;
const c=match();if(c.isGameOver()&&!m.result){m.result=c.isCheckmate()?(c.turn()==='b'?'win':'loss'):'draw';m.reason=c.isCheckmate()?'Checkmate':'Draw'}if(m.result&&!m.recorded)recordGame(c);const browsing=liveHistoryStep!=null;const displayed=browsing?gameFrom(m,clamp(liveHistoryStep,0,m.moves.length)):gameBoardPosition(m,c);const annotationKey=JSON.stringify([m.id,browsing?liveHistoryStep:null,displayed.fen()]);if(liveDrawing?.key!==annotationKey)liveDrawing=null;let old=selectedSquare;selectedSquare=browsing?null:gameSelection;const board=boardHTML(displayed,{pieceImage:(color,type)=>matchPieceImage(m.level,color,type),interactive:!browsing&&!m.paused&&!m.result,staticBoard:browsing,premoves:browsing||m.result?[]:pendingPremoves(m),last:(browsing?displayed:c).history({verbose:true}).at(-1)});selectedSquare=old;const end=ENDGAMES.find(e=>e.id===m.exercise),monthly=m.kind===MONTHLY_GAME;return `<section class="game-room" data-timed="${!!m.clock}" data-portrait-moves="${portraitMovesOpen}"><div class="row wrap game-toolbar"><button class="button secondary" data-goto="${monthly?MONTHLY_GAME:'dashboard'}">${monthly?'Bot of the Month':'Checklist'}</button><b>${monthly?esc(LEVELS[m.level].name)+' · '+(m.level===SANTA_LEVEL&&m.santaDifficulty&&m.santaDifficulty!=='normal'?challengeDifficultyLabels[m.santaDifficulty]:monthlyBot(m.monthlyDate).rating+' Elo'):m.kind==='daily-challenge'?(m.challengeRound==='rematch'?'Rematch · ':'Beat the Bot · ')+LEVELS[m.level].name:m.kind==='tournament'?'Round '+(m.tournamentRound+1)+' · '+esc(LEVELS[m.level].name):end?(ENDGAMES.findIndex(e=>e.id===end.id)+1)+'. '+end.name:controlInfo(m.control)?.name||'Untimed game'}</b><button class="button secondary" id="game-settings"><span class="settings-icon" aria-hidden="true">⚙</span> Settings</button><button class="button secondary" id="pause-game" ${m.result?'disabled':''}>${m.paused?'Resume':'Pause'}</button>${boardFocusButton()}</div>${clockHTML(m)}${m.level===43?'<p class="fine" data-new-year-countdown></p>':''}<div class="row wrap game-status" role="status"><h2>${m.result?(m.result==='win'?(end?'Endgame completed!':'You won!'):m.result==='loss'?'Computer wins':'Draw'):m.paused?'Paused':m.error?'Computer paused':c.turn()==='b'?('Computer is thinking…'):c.inCheck()?'Your turn · You are in check':'Your turn'}</h2>${!m.result ? challengeRewardHTML(m) : ''}${storeBanterHTML(m)}${m.result||m.paused?`<span class="fine">${m.result?esc(resultMessage(m).explanation):'Both clocks are stopped.'}</span>`:''}</div><div class="live-board-slot"><div class="game-board board-wrap" data-board-annotations="live" data-annotation-key="${esc(annotationKey)}" ${botBoardTheme(m.level) ? `data-bot-board="${botBoardTheme(m.level)}"` : ''}>${board}${userArrowsHTML('live',annotationKey)}${santaCelebration?.game===m?santaCelebrationHTML():m.result&&!browsing?`<div class="result-overlay" role="status" aria-live="assertive"><div class="result-card"><div class="eyebrow">GAME OVER</div><h1>${resultMessage(m).title}</h1><p>${esc(resultMessage(m).explanation)}</p>${m.santaGiftCoins?santaGiftReceiptHTML(m.santaGiftCoins):''}${challengeRewardHTML(m)}${tournamentResultHTML(m)}${m.kind==='daily-challenge'&&m.result!=='win'&&(m.challengeRound!=='rematch'||m.challengeDate===rewardDate())?'<button class="button primary" id="retry-daily-challenge">Try again</button>':''}<button class="button ${m.kind==='tournament'||(m.kind==='daily-challenge'&&m.result!=='win'&&(m.challengeRound!=='rematch'||m.challengeDate===rewardDate()))?'secondary':'primary'}" data-open-game="${state.games.length-1}">Review game</button><button class="button secondary" id="new-game">${end?(m.result==='win'&&ENDGAMES.findIndex(e=>e.id===m.exercise)<ENDGAMES.length-1?'Next endgame':'All endgames'):m.kind==='daily-challenge'?'Back to Beat the Bot':monthly?'Back to Bot of the Month':m.kind==='tournament'?'Back to tournament':'New game'}</button></div></div>`:''}${m.paused&&!browsing?`<div class="paused-overlay"><div class="paused-game-actions"><button class="button primary" id="resume-game">Resume game</button>${canSaveForLater(m)?'<button type="button" class="button secondary" id="save-game-later">Save game for later</button>':''}</div>${isTemporaryPause(m)?'<p class="fine">Save it to continue after closing this page.</p>':''}</div>`:''}</div></div>${liveMovesHTML(c,liveHistoryControls(m),materialHTML(browsing?displayed:c,'You','Computer',m.level),tournamentSidebarHTML(m))}<div class="row wrap game-actions">${m.premove?`<span class="fine" role="status">Queued premoves (${pendingPremoves(m).length}): ${pendingPremoves(m).map(move=>move.from+' → '+move.to).join(', ')} · the board previews your plan, including promotion</span><button class="button secondary premove-button" id="cancel-premove">Cancel all premoves</button>`:m.result?'':'<span class="fine">Drag or click to move. Queue moves during the computer’s turn; the board previews your plan, including promotion.</span>'}${monthly?'':dynamiteButton(m)}<button type="button" class="button secondary portrait-moves-toggle" id="portrait-moves-toggle" aria-expanded="${portraitMovesOpen}" aria-controls="live-game-moves">${portraitMovesOpen?'Hide moves':m.kind==='tournament'?'Rounds &amp; moves':'Moves'}</button>${m.result?'':`<button class="button secondary" id="resign-game">Resign</button>${drawOfferButton(m,c)}${m.error?'<button class="button primary" id="retry-computer">Retry computer</button>':''}`}</div>${end?`<details class="endgame-tip"><summary>Endgame tip</summary><p>${end.tip}</p></details>`:''}<p class="fine game-help">${m.result?'Every move is saved for review.':m.clock?'Clocks keep running when you leave this board. Pause before taking a break.':'Click a piece, then its destination. No need to rush.'}</p></section>`}
function arenaPage(){return `<div class="simple-home arena-setup"><div class="eyebrow">LET THE BOTS PLAY</div><h1>Bot Arena.</h1><p>Choose two opponents and a clock, then watch the game unfold.</p><div class="panel"><div class="form-grid">${botPicker('arena-white','White bot','30s',botListMode==='master'?'4':botListMode==='easy'?'2':['advanced','recommended'].includes(botListMode)?'3':'9')}${botPicker('arena-black','Black bot','30s',botListMode==='master'?'5':botListMode==='easy'?'3':'4')}<div class="form-field full"><span>Time control</span><div class="bot-picker"><select id="arena-control" class="bot-picker-value" tabindex="-1" aria-hidden="true">${Object.entries(CONTROLS).map(([k,t])=>`<option value="${k}" ${k==='30s'?'selected':''}>${t.name}</option>`).join('')}<option value="custom">Custom time…</option></select><details class="bot-picker-details"><summary aria-label="Time control"><span class="bot-picker-current"></span><span aria-hidden="true">⌄</span></summary><div class="bot-picker-list" aria-label="Time control options"></div></details></div></div>${customTimeHTML('arena')}</div><p class="fine">Arena games run locally and do not affect your rating.</p><button class="button primary" id="start-arena">Start arena game</button></div></div>`}
function arenaPosition(){const c=new Chess();for(const san of arenaMatch.moves)c.move(san);return c}
function arenaBoardHTML(c,m) {
  const options = {staticBoard:true,last:c.history({verbose:true}).at(-1)};
  if (arenaThemes) {
    const sides = {w:LEVELS[m.whiteLevel], b:LEVELS[m.blackLevel]};
    options.rankThemes = {w:sides.w?.boardTheme,b:sides.b?.boardTheme};
    options.pieceImage = (color,type) => pieceURL(
      sides[color]?.pieceTheme ?? sides[color]?.boardTheme ?? effectivePieceTheme(),color,type
    );
  }
  return boardHTML(c,options);
}
function arenaLivePage(){const m=arenaMatch;if(!m)return arenaPage();const c=arenaPosition(),status=m.result?m.result==='finished'?(m.winner?`${m.winner==='w'?'White':'Black'} wins`:'Draw'):m.result==='timeout'?`${m.winner==='w'?'White':'Black'} wins on time`:'Bot engine stopped':m.paused?'Paused':`${m.turn==='w'?LEVELS[m.whiteLevel].name:LEVELS[m.blackLevel].name} is thinking`,outcome=m.result==='finished'?(m.winner?`${m.winner==='w'?'White':'Black'} wins`:'Draw'):m.result==='timeout'?`${m.winner==='w'?'White':'Black'} wins on time`:'Bot engine stopped',reason=m.reason||(m.result==='timeout'?'Time expired':m.result==='error'?'The bot engine stopped unexpectedly':'The game has ended.');return `<section class="arena-room"><div class="row wrap arena-heading"><button class="button secondary" id="arena-exit">Bot Arena</button><b>${controlInfo(m.control).name}</b><button class="button secondary" id="arena-pause" ${m.result?'disabled':''}>${m.paused?'Resume':'Pause'}</button></div><div class="arena-status"><h2>${esc(status)}</h2><p class="fine">White: ${esc(LEVELS[m.whiteLevel].name)} · Black: ${esc(LEVELS[m.blackLevel].name)}</p></div><div class="arena-clocks"><div class="game-clock ${m.turn==='w'&&!m.paused&&!m.result?'running':''}"><span>White · ${esc(LEVELS[m.whiteLevel].name)}${botBadges(m.whiteLevel)}</span><b id="arena-white-clock">${m.clock?clockDisplay(m.clock.w):'Untimed'}</b></div><div class="game-clock ${m.turn==='b'&&!m.paused&&!m.result?'running':''}"><span>Black · ${esc(LEVELS[m.blackLevel].name)}${botBadges(m.blackLevel)}</span><b id="arena-black-clock">${m.clock?clockDisplay(m.clock.b):'Untimed'}</b></div></div><div class="game-board board-wrap">${arenaBoardHTML(c,m)}${m.result?`<div class="result-overlay" role="status" aria-live="assertive"><div class="result-card"><div class="eyebrow">ARENA GAME OVER</div><h1>${esc(outcome)}</h1><p>${esc(reason)}</p><button class="button primary" id="arena-result-new">New arena game</button></div></div>`:''}</div>${liveMovesHTML(c,'',materialHTML(c,'White','Black'))}<div class="arena-controls"><button class="button primary" id="arena-new">${m.result?'New arena game':'Stop game'}</button></div></section>`}
function stopArena(){arenaToken++;arenaWorker?.terminate();arenaWorker=null;clearTimeout(arenaTimer);arenaTimer=null}
function startArena(){if(!hasPlan('bot_arena'))return go('arena');const control=selectedControl('arena-control','arena');if(!control)return;if([$('#arena-white').value,$('#arena-black').value].some(level=>!megalodonClockAllowed(level,control)))return toast('Megalodon is available for 10-minute games.');if(!hyperAllowed(control)&&[$('#arena-white').value,$('#arena-black').value].some(level=>['6','7'].includes(level)))return toast('Hyper Bullet bots are available for games of one minute or less.');const t=controlInfo(control);if($('#arena-white').value===$('#arena-black').value){toast('Choose two different bots for Bot Arena.');return}const whiteLevel=Number($('#arena-white').value),blackLevel=Number($('#arena-black').value),autoStates={};for(const [side,level] of [['w',whiteLevel],['b',blackLevel]])if(level===38){autoStates[side]=autoStartingState(currentRating(),state.games||[]);autoStates[side].fixed=true}arenaMatch={whiteLevel,blackLevel,autoStates,control,increment:t.increment,clock:t.seconds?{w:t.seconds,b:t.seconds}:null,seed:Math.floor(Math.random()*0x100000000),moves:[],turn:'w',runningSince:Date.now(),paused:false,result:null,winner:null};view='arena-live';render();requestArenaMove()}
function learnArenaGame(m){if(m.learned||!m.result||!['finished','timeout'].includes(m.result))return;m.learned=true;const result=m.winner==null?'draw':m.winner==='w'?'win':'loss';state.megalodonLearning=learnGame(state.megalodonLearning,{moves:m.moves,result,side:'both'});save()}
function tickArena(now=Date.now()){const m=arenaMatch;if(!m||!m.clock||m.paused||m.result)return false;const side=m.turn;m.clock[side]=Math.max(0,m.clock[side]-(now-m.runningSince)/1000);m.runningSince=now;if(m.clock[side]===0){m.result='timeout';m.winner=side==='w'?'b':'w';learnArenaGame(m);stopArena();return true}return false}
function requestArenaMove(){const m=arenaMatch;if(!m||m.paused||m.result||arenaWorker)return;const c=arenaPosition(),side=c.turn(),level=side==='w'?m.whiteLevel:m.blackLevel,remaining=m.clock?m.clock[side]:Infinity,config=LEVELS[level],timing=botTiming(Number(level),m.clock?{b:remaining}:null,m.increment,m.moves.length),budget=timing.budget,id=++arenaToken,start=Date.now();arenaWorker=new Worker('opponent.js?v=20261227-carols',{type:'module'});arenaWorker.onmessage=({data})=>{if(data.id!==arenaToken||arenaMatch!==m)return;arenaWorker?.terminate();arenaWorker=null;if(data.error||!data.move){m.result='error';stopArena();render();return}const wait=Number(level)===9?Math.min(Math.max(0,timing.delay-(Date.now()-start)),Math.max(0,remaining*1000-(Date.now()-start)-50)):[6,7].includes(Number(level))?0:Math.min(140,Math.max(0,remaining*1000-(Date.now()-start)-50));arenaTimer=setTimeout(()=>{if(arenaMatch!==m||m.paused||m.result)return;if(tickArena())return render();try{const position=arenaPosition(),played=position.move(data.move);if(!played)throw Error();m.moves.push(played.san);if(data.autoState){m.autoStates||={};m.autoStates[side]=data.autoState;}if(m.clock)m.clock[side]+=m.increment;m.turn=position.turn();m.runningSince=Date.now();if(position.isGameOver()){m.result='finished';m.winner=position.isCheckmate()?side:null;m.reason=position.isCheckmate()?'Checkmate':position.isStalemate()?'Stalemate':position.isThreefoldRepetition()?'Threefold repetition':position.isInsufficientMaterial()?'Insufficient material':'Draw';learnArenaGame(m);stopArena()}render();if(!m.result)requestArenaMove()}catch{m.result='error';stopArena();render()}},wait)};arenaWorker.onerror=()=>{if(id!==arenaToken)return;arenaWorker?.terminate();arenaWorker=null;m.result='error';stopArena();render()};arenaWorker.postMessage({id,fen:c.fen(),level,autoState:m.autoStates?.[side],budget,thinkMs:budget,history:m.moves,arena:true,variety:true,seed:m.seed,learning:[12,13,14].includes(Number(level))?state.megalodonLearning?.positions?.[learningPositionKey(c.fen())]||null:null})}
function arrangeGameSetup() {
  const panel = $('.quick-game-panel');
  if (!panel) return;
  const start = $('#start-game');
  const fields = panel.querySelector('.form-grid');
  const bot = $('#game-level').closest('.form-field');
  const iphone = document.body.classList.contains('layout-iphone');
  if (iphone && panel.firstElementChild !== start) {
    panel.prepend(start);
    fields.append(bot);
  } else if (!iphone && panel.firstElementChild === start) {
    panel.querySelector('.setup-more').before(start);
    fields.prepend(bot);
  }
}
function bindArena(){arrangeGameSetup();bindBotPickers();const botSelect=$('#game-level');if(botSelect)botSelect.onchange=()=>updateGameSetupPreview(botSelect.value);syncQuickTimes();$$("[data-quick-time]").forEach(button=>button.onclick=()=>{const select=$("#time-control");select.value=button.dataset.quickTime;updateBotPicker(select);select.dispatchEvent(new Event("change"))});if($('#game-settings'))$('#game-settings').onclick=openGameSettings;if($('#piece-theme'))$('#piece-theme').onchange=e=>selectPieceTheme(e.target.value);if($('#board-theme'))$('#board-theme').onchange=e=>selectBoardTheme(e.target.value);customClockInputs('arena').forEach(input=>{if(input)input.oninput=()=>refreshArenaBotChoices(setupControl('arena-control','arena'));});customClockInputs('game').forEach(input=>{if(input)input.oninput=()=>{refreshBotSelect($('#game-level'),setupControl('time-control','game'));syncQuickTimes();};});if($('#start-arena'))$('#start-arena').onclick=startArena;if($('#arena-control'))$('#arena-control').onchange=()=>{$('#arena-custom-field').hidden=$('#arena-control').value!=='custom';refreshArenaBotChoices(setupControl('arena-control','arena'))};if($('#time-control'))$('#time-control').onchange=()=>{$('#game-custom-field').hidden=$('#time-control').value!=='custom';refreshBotSelect($('#game-level'),setupControl('time-control','game'),false,botListMode==='recommended'&&document.body.classList.contains('ipad-home-fit'));syncQuickTimes()};if($('#start-game'))$('#start-game').onclick=()=>startMatch();if($('#arena-exit'))$('#arena-exit').onclick=()=>{stopArena();arenaMatch=null;go('arena')};if($('#arena-new'))$('#arena-new').onclick=()=>{stopArena();arenaMatch=null;go('arena')};if($('#arena-result-new'))$('#arena-result-new').onclick=()=>{stopArena();arenaMatch=null;go('arena')};if($('#arena-pause'))$('#arena-pause').onclick=()=>{const m=arenaMatch;if(!m)return;if(m.paused){m.paused=false;m.runningSince=Date.now();render();requestArenaMove()}else{tickArena();if(m.result)return render();m.paused=true;stopArena();render()}};if(view==='arena-live'&&arenaMatch){const moves=$('.live-moves-scroll');if(moves)moves.scrollTop=moves.scrollHeight}}
function makeMatch(level, control, extra = {}) {
  const time = controlInfo(control);
  return { id: Date.now(), moves: [], level, control, increment: time.increment,
    clock: time.seconds ? { w: time.seconds, b: time.seconds } : null,
    turn: 'w', runningSince: Date.now(), paused: false, kind: 'game',
    seed: Math.floor(Math.random()*0x100000000), ...extra };
}

let challengeRatingSnapshot;
function challengeRatingForDay(date) {
  const key = 'chess-daily-challenge-rating';
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored?.date === date && (stored.rating === null || Number.isFinite(stored.rating))) {
      challengeRatingSnapshot = stored;
    }
  } catch {}
  if (challengeRatingSnapshot?.date === date) return challengeRatingSnapshot.rating;
  const rating = currentRating() ?? ratingStartingPoint();
  challengeRatingSnapshot = { date, rating };
  try { localStorage.setItem(key, JSON.stringify(challengeRatingSnapshot)); } catch {}
  return rating;
}

function challengeOpponent(wallet, date, round, difficulty) {
  const rating = challengeRatingForDay(date);
  const picks = dailyChallengeLineup(date, rating);
  if (round !== 'daily') return rematchOpponent(wallet, date, picks.normal);
  const normal = challengeNormalBot(wallet, date, picks.normal);
  if (difficulty === 'normal') return normal;
  const assigned = assignedChallengeBot(wallet, date, difficulty);
  if (challengeBotFits(assigned, normal, difficulty)) return assigned;
  return challengeBotFits(picks[difficulty], normal, difficulty)
    ? picks[difficulty] : challengeBotForRating(rating, difficulty, normal);
}

async function startDailyChallenge() {
  settleMatch();
  if (state.match && !state.match.result) return toast('Finish or resign from your current game first.');
  const date = rewardDate();
  const button = $('#start-daily-challenge') || $('#retry-daily-challenge');
  const shownDate = view === 'game' ? state.match?.challengeDate : button?.dataset.challengeDate;
  if (shownDate !== date) return go('challenge');
  if (button) button.disabled = true;
  const startingView = view;
  const shownOpponent = button?.dataset.opponent ? Number(button.dataset.opponent) : null;
  const shownNormal = button?.dataset.normalOpponent ? Number(button.dataset.normalOpponent) : null;
  const difficulty = startingView === 'game' && state.match?.challengeDate === date
    ? state.match.challengeDifficulty ?? 'normal' : challengeDifficulty;
  try {
    const game = await updateWallet(wallet => {
      if (view !== startingView || date !== rewardDate() || (state.match && !state.match.result)) return null;
      const round = availableChallengeRound(wallet, date);
      if (!round) return null;
      const level = shownOpponent ?? challengeOpponent(wallet, date, round, difficulty);
      const normal = shownNormal ?? challengeOpponent(wallet, date, 'daily', 'normal');
      const game = makeMatch(level, '10', {
        kind: 'daily-challenge', challengeDate: date, challengeRound: round, challengeDifficulty: round === 'rematch' ? 'normal' : difficulty,
      });
      return startChallenge(wallet, date, game.id, round, level, difficulty, normal) ? game : null;
    });
    if (game) beginMatch(game);
    else if (view === startingView) go('challenge');
  } catch {
    if (button?.isConnected) button.disabled = false;
    toast('Your browser could not save the challenge attempt.');
  }
}

function payChallenge(game) {
  const finishedDate = rewardDate();
  updateWallet(wallet => awardChallenge(wallet, { ...game, date: game.challengeDate, finishedDate }))
    .then(coins => {
      if (!coins) return;
      toast(game.challengeRound === 'rematch' ? `Rematch won! You earned ${coins} coins.` : `You beat the bot and earned ${coins} coins!`);
      if (['challenge', 'coins', 'store'].includes(view) || view === 'game' && state.match === game) render();
    })
    .catch(() => toast('Your browser could not save the challenge reward.'));
}

function beginMatch(game) {
  portraitMovesOpen = false;
  stopSantaCelebration();
  dynamiteArmed = false;
  liveHistoryStep = null;
  stopEngine();
  state.match = game;
  if ([8, 38].includes(Number(game.level))) {
    const games = state.games || [];
    game.autoState = autoStartingState(currentRating(), games);
    if (Number(game.level) === 38) {
      const recentResults = games.filter(record => Number(record.level) === 38
        && (record.result === 'win' || record.result === 'loss')).slice(-8);
      const adjustment = recentResults.reduce((sum, record) =>
        sum + (record.result === 'win' ? 0.035 : -0.035), 0);
      const strength = clamp(game.autoState.strength - 0.10 + clamp(adjustment, -0.21, 0.21), 0.015, 0.88);
      game.autoState = {...game.autoState, strength, baseline: strength, fixed: true};
    }
  }
  gameSelection = null;
  save();
  go('game');
}

function startMatch(exercise = null, openingMove = null) {
  const control = exercise ? '0' : selectedControl('time-control', 'game');
  if (!control) return;
  const exerciseIndex = exercise ? ENDGAMES.findIndex(item => item.id === exercise.id) : -1;
  const level = exercise ? exerciseIndex >= 14 ? 4 : exerciseIndex >= 10 ? 3 : 2 : Number($('#game-level').value);
  if (!exercise && !LEVELS[level]) return toast('Change Bots shown in Settings to choose an opponent.');
  if (!exercise && !playableBot(level)) return upgradeNudge();
  if (!megalodonClockAllowed(level, control)) return toast('Megalodon is available for 10-minute games.');
  if ([6, 7].includes(level) && !hyperAllowed(control)) return toast('Hyper Bullet bots are available for games of one minute or less.');

  const game = makeMatch(level, control, exercise ? { kind: 'endgame', fen: exercise.fen, exercise: exercise.id } : {});
  if (openingMove) commitMove(game, openingMove, game.runningSince);
  if (exercise) {
    state.endgamesPracticed ||= [];
    if (!state.endgamesPracticed.includes(exercise.id)) state.endgamesPracticed.push(exercise.id);
  } else {
    state.lastGameSetup = { level, control };
    if (botListMode === 'recommended' && level !== 8) game.recommendedPlay = true;
  }
  beginMatch(game);
}
function requestReply(){const m=state.match;if(thinking||!m||m.paused||m.result||m.error)return;const c=match();if(c.turn()!=='b'||c.isGameOver())return;thinking=true;const id=++job,start=Date.now(),timing=botTiming(m.level,m.clock,m.increment,!m.fen||m.fen===DEFAULT_POSITION?m.moves.length:undefined);engine=new Worker('opponent.js?v=20261227-carols',{type:'module'});engine.onmessage=({data})=>{if(data.id!==job||state.match!==m)return;engine?.terminate();engine=null;if(data.error||!data.move){thinking=false;m.error=true;save();if(view==='game')render();return}const remaining=m.clock?Math.max(0,m.clock.b*1000-(Date.now()-m.runningSince)-150):Infinity;const wait=Math.min(Math.max(0,timing.delay-(Date.now()-start)),remaining);const applyReply=()=>{if(id!==job||state.match!==m||m.paused)return;thinking=false;if(settleMatch())return render();try{commitMove(m,data.move);if(data.autoState)m.autoState=data.autoState;if(m.premove&&!premovesEnabled)clearPremoves(m);if(m.premove&&!m.result){const queued=m.premove;if(executePremove(m)){followPlayedPremove(queued,m.moves.at(-1))}}if(m.result)recordGame();save()}catch{m.error=true;save()}if(view==='game'){if(dragGesture?.board?.isConnected&&!m.result&&!m.error)renderGameDuringDrag();else{if(dragGesture)clearDrag();render()}}};replyTimer=setTimeout(applyReply,wait)};engine.onerror=(e)=>{thinking=false;m.error=true;toast(e.message||'Computer could not load. Please retry.');engine?.terminate();engine=null;save();if(view==='game')render()};engine.postMessage({id,fen:c.fen(),level:m.level,santaDifficulty:m.santaDifficulty,autoState:m.autoState,initialFen:m.fen,history:c.history({verbose:true}).map(x=>x.san),learning:[12,13,14].includes(Number(m.level))?state.megalodonLearning?.positions?.[learningPositionKey(c.fen())]||null:null,variety:m.kind==='game',seed:m.seed,thinkMs:timing.budget,budget:timing.budget})}
function toggleGamePause(){
  if(!state.match||settleMatch()||state.match.result)return render();
  const game=state.match;
  clearPremoves(game);
  game.paused=!game.paused;
  if(game.paused && canSaveForLater(game))game.temporaryPause=true;
  else delete game.temporaryPause;
  game.runningSince=Date.now();
  stopEngine();liveHistoryStep=null;gameSelection=null;save();render();
}

function endTemporaryPauseOnOpen(){
  if(!isTemporaryPause(state.match))return;
  const next={...state,match:null};
  if(save(next))state=next;
}

function saveCurrentGameForLater(){
  const game=savedGameSnapshot(state.match);
  if(!game)return;
  if(state.savedGame)return toast('You already have a saved game. Finish this game first to resume that one.');
  const next={...state,match:null,savedGame:game};
  if(!save(next,'Could not save this game. It is still paused.'))return;
  state=next;
  stopEngine();
  go('dashboard');
  toast('Game saved for later on this browser.');
}

function openSavedGamePrompt(){
  const game=state.savedGame;
  if(!game || (state.match && !state.match.result) || $('dialog[open]'))return false;
  const dialog=$('#saved-game-dialog');
  $('#saved-game-title').textContent='Continue your game against '+(LEVELS[game.level]?.name??'the computer')+'?';
  dialog.showModal();
  return true;
}

function finishSavedGameChoice(resume){
  const game=state.savedGame;
  if(!game || (state.match && !state.match.result))return;
  const match=resume?resumeSavedGameSnapshot(game):null;
  if(resume&&!match)return;
  const next={...state,savedGame:null,match:match??state.match};
  if(!save(next,'Your browser could not update the saved game.')){
    $('#saved-game-message').textContent='Could not update the saved game. It has not been discarded.';
    return;
  }
  state=next;
  $('#saved-game-dialog').close();
  if(resume){
    stopEngine();
    portraitMovesOpen=false;
    liveHistoryStep=null;
    gameSelection=null;
    go('game');
  }else{
    render();
    void openReleaseNotes(true);
  }
}
function playGameMove(move){if(liveHistoryStep!=null||drawOfferMatch===state.match)return;const m=state.match;if(!m||m.result||m.paused||thinking||settleMatch())return render();try{commitMove(m,move);gameSelection=null;if(m.result)recordGame();save();requestReply();render()}catch{sound('invalid')}}
function canTakeBackGameMove(m=state.match){return !!(m&&!m.result&&m.moves?.length)}
function takeBackGameMove(){const m=state.match;if(!canTakeBackGameMove(m))return;if(settleMatch())return render();const position=match(),humanSide=(m.fen?new Chess(m.fen):new Chess()).turn(),plies=position.turn()===humanSide?2:1;stopEngine();for(let i=0;i<plies;i++){const undone=position.undo();if(!undone)break;if(m.clock)m.clock[undone.color]=Math.max(0,m.clock[undone.color]-(m.increment||0))}m.moves=position.history();m.turn=position.turn();m.result=null;m.reason=null;m.error=false;m.runningSince=m.paused?m.runningSince:Date.now();clearPremoves(m);liveHistoryStep=null;gameSelection=null;save();render()}
const drawOfferLimit = 3;
let drawOfferMatch = null;

function drawAcceptanceChance(playerScore) {
  if (playerScore >= 60) return 0.9;
  if (playerScore <= -60) return 0.1;
  return 0.5;
}

function drawOfferButton(game, position) {
  if (game.kind === 'endgame') return '';
  const remaining = drawOfferLimit - (game.drawOffersUsed ?? 0);
  const pending = drawOfferMatch === game;
  const disabled = pending || remaining <= 0 || game.paused || position.turn() !== 'w';
  return `<button class="button secondary" id="offer-draw" ${disabled?'disabled':''}>${pending ? 'Checking draw…' : `Offer draw (${remaining} left)`}</button>`;
}

async function offerBotDraw() {
  const game = state.match;
  if (!game || game.result || game.paused || game.kind === 'endgame' ||
      drawOfferMatch === game || (game.drawOffersUsed ?? 0) >= drawOfferLimit) return;
  if (settleMatch()) return render();
  const board = match();
  if (board.turn() !== 'w' || board.isGameOver()) return;
  let worker, timer;
  drawOfferMatch = game;
  render();
  try {
    const score = await new Promise((resolve, reject) => {
      worker = new Worker('opponent.js?v=20261227-carols', {type:'module'});
      timer = setTimeout(reject, 6000);
      worker.onerror = reject;
      worker.onmessage = ({data}) => {
        if (data.id !== 1 || data.streaming) return;
        if (data.error || !Number.isFinite(data.score)) reject();
        else resolve(data.score);
      };
      worker.postMessage({id:1, fen:board.fen(), history:game.moves.slice(),
        initialFen:game.fen, review:true, level:7, budget:350});
    });
    if (state.match !== game || game.result || game.paused || match().fen() !== board.fen()) return;
    if (settleMatch()) return;
    game.drawOffersUsed = (game.drawOffersUsed ?? 0) + 1;
    if (Math.random() < drawAcceptanceChance(score)) {
      stopEngine();
      clearPremoves(game);
      game.result = 'draw';
      game.reason = 'Draw by agreement';
      liveHistoryStep = null;
      gameSelection = null;
      recordGame();
      toast('The bot accepted your draw offer.',false,'top');
    } else {
      save();
      toast('The bot declined your draw offer.',false,'top');
    }
  } catch {
    if (state.match === game && !game.result) toast('Could not analyze the draw offer. Try again.',false,'top');
  } finally {
    clearTimeout(timer);
    worker?.terminate();
    if (drawOfferMatch === game) drawOfferMatch = null;
    if (view === 'game' && state.match === game) render();
  }
}

function resignGame(){const m=state.match;if(!m||m.result)return;settleMatch();if(m.result)return render();stopEngine();m.result='loss';m.reason='You resigned';m.paused=false;liveHistoryStep=null;gameSelection=null;recordGame();save();render()}
function renderGameBoardSelection(){const m=state.match,oldBoard=$('.game-room .board');if(!m||!oldBoard)return render();const browsing=liveHistoryStep!=null,actual=match(),shown=browsing?gameFrom(m,clamp(liveHistoryStep,0,m.moves.length)):gameBoardPosition(m,actual),previous=selectedSquare;selectedSquare=browsing?null:gameSelection;const template=document.createElement('template');template.innerHTML=boardHTML(shown,{pieceImage:(color,type)=>matchPieceImage(m.level,color,type),interactive:!browsing&&!m.paused&&!m.result,staticBoard:browsing,premoves:browsing||m.result?[]:pendingPremoves(m),last:(browsing?shown:actual).history({verbose:true}).at(-1)});selectedSquare=previous;const nextBoard=template.content.querySelector('.board');if(!nextBoard)return render();syncBoard(oldBoard,nextBoard);refreshPieceReadiness(oldBoard)}
function gameBoardPosition(game, actual) {
  return !game.paused && !game.result && game.premove && actual.turn() === 'b' ? premoveBoard(game) : actual;
}

function queueGamePremove(game, move) {
  queuePremove(game, move);
  gameSelection = null;
  save();
  render();
}

function chooseGamePromotion(game, move, premove = false) {
  const modal = $('#promotion');
  $('#promotion .promotion-options').innerHTML = ['q', 'r', 'b', 'n'].map(piece =>
    `<button data-game-promote="${piece}"><img width="48" height="48" src="${pieceImageSource(matchPieceImage(game.level, 'w', piece))}" alt="">${names[piece]}</button>`
  ).join('');
  $$('[data-game-promote]').forEach(button => button.onclick = () => {
    modal.close();
    if (state.match !== game || game.paused || game.result || liveHistoryStep != null) return;
    const actual = match();
    const promoted = {...move, promotion: button.dataset.gamePromote};
    if (actual.turn() === 'b') {
      if (premove && premovesEnabled && gameBoardPosition(game, actual).get(move.from)?.type === 'p') {
        queueGamePremove(game, promoted);
      }
    } else {
      playGameMove(promoted);
    }
  });
  modal.showModal();
}

function handleGameSquare(square) {
  if (liveHistoryStep != null) return;
  const game = state.match;
  if (!game || game.paused || game.result || settleMatch()) return;
  const actual = match();
  const premove = actual.turn() === 'b';
  if (premove && !premovesEnabled) return;
  const board = gameBoardPosition(game, actual);
  const dropping = premove && dragDropInProgress && gameSelection && gameSelection !== square;
  if (!dropping && board.get(square)?.color === 'w') {
    gameSelection = square;
    renderGameBoardSelection();
    return;
  }
  const from = gameSelection;
  const piece = from && board.get(from);
  if (piece?.color !== 'w' || from === square) return;
  const move = {from, to: square};
  if (premove) {
    if (piece.type === 'p' && from[1] === '7' && square[1] === '8') {
      return chooseGamePromotion(game, move, true);
    }
    return queueGamePremove(game, move);
  }
  const candidates = actual.moves({square: from, verbose: true}).filter(candidate => candidate.to === square);
  if (!candidates.length) return sound('invalid');
  if (candidates[0].promotion) return chooseGamePromotion(game, move);
  playGameMove(move);
}
function bindGame(){bindDynamite();const portraitMovesToggle=$('#portrait-moves-toggle');if(portraitMovesToggle)portraitMovesToggle.onclick=()=>{portraitMovesOpen=!portraitMovesOpen;if(!portraitMovesOpen)liveHistoryStep=null;render()};if($('[data-tournament-play]'))$('[data-tournament-play]').onclick=playTournamentRound;if($('#retry-daily-challenge'))$('#retry-daily-challenge').onclick=startDailyChallenge;bindReview();bindEndgameDemo();if($('#cancel-premove'))$('#cancel-premove').onclick=()=>{clearPremoves(state.match);gameSelection=null;save();render()};$$('[data-endgame]').forEach(b=>b.onclick=()=>{if(state.match&&!state.match.result)return toast('Finish or resign from your current game first.');startEndgameDemo(ENDGAMES.find(e=>e.id===b.dataset.endgame))});if(view!=='game')return;if($('#live-history-back'))$('#live-history-back').onclick=()=>browseLiveHistory(-1);if($('#live-history-next'))$('#live-history-next').onclick=()=>browseLiveHistory(1);if($('#live-history-latest'))$('#live-history-latest').onclick=()=>{liveHistoryStep=null;gameSelection=null;render()};if($('#resign-game'))$('#resign-game').onclick=resignGame;if($('#offer-draw'))$('#offer-draw').onclick=offerBotDraw;if($('#start-game'))$('#start-game').onclick=()=>startMatch();if($('#pause-game'))$('#pause-game').onclick=toggleGamePause;if($('#resume-game'))$('#resume-game').onclick=toggleGamePause;if($('#save-game-later'))$('#save-game-later').onclick=saveCurrentGameForLater;if($('#open-saved-game'))$('#open-saved-game').onclick=openSavedGamePrompt;if($('#retry-computer'))$('#retry-computer').onclick=()=>{state.match.error=false;requestReply();render()};if($('#new-game'))$('#new-game').onclick=()=>{const m=state.match,end=m.kind==='endgame',next=end&&m.result==='win'?ENDGAMES[ENDGAMES.findIndex(e=>e.id===m.exercise)+1]:null;stopEngine();state.match=null;save();if(next)startEndgameDemo(next);else if(m.kind==='tournament')openTournament();else go(m.kind===MONTHLY_GAME?MONTHLY_GAME:end?'endgames':m.kind==='daily-challenge'?'challenge':'game')};if(state.match){const moveScroll=$('.live-moves-scroll');if(moveScroll)moveScroll.scrollTop=moveScroll.scrollHeight;requestReply()}}
let lessonWorker=null;
const lessonReviewIntervals=[2,4,7,14,30],lessonDayMs=86400000;
function lessonReviewFor(id){return state.skillLessonReviews?.[id]||null}
function dueLessonIndex(){const now=Date.now(),ready=GUIDED_LESSONS.map((lesson,index)=>({index,review:lessonReviewFor(lesson.id)})).filter(item=>!item.review||Number(item.review.dueAt)<=now);ready.sort((a,b)=>{if(!a.review&&!b.review)return a.index-b.index;if(!a.review)return -1;if(!b.review)return 1;return Number(a.review.dueAt)-Number(b.review.dueAt)});return ready[0]?.index??null}
function upcomingLessonReview(){return GUIDED_LESSONS.map((lesson,index)=>({lesson,index,review:lessonReviewFor(lesson.id)})).filter(item=>item.review).sort((a,b)=>Number(a.review.dueAt)-Number(b.review.dueAt))[0]||null}
function recordLessonReview(id,solved){state.skillLessonReviews||={};const previous=lessonReviewFor(id),priorIndex=Math.max(0,lessonReviewIntervals.indexOf(Number(previous?.intervalDays))),intervalDays=solved?lessonReviewIntervals[previous?Math.min(lessonReviewIntervals.length-1,priorIndex+1):0]:previous?.intervalDays||2,now=Date.now();state.skillLessonReviews[id]={solved,lastPracticedAt:now,dueAt:now+intervalDays*lessonDayMs,intervalDays,streak:solved?(Number(previous?.streak)||0)+1:0};save()}
function lessonStart(index=null,forceWatch=false){lessonWorker?.terminate();lessonWorker=null;clearTimeout(lessonTimer);const selected=Number.isInteger(index)?(index+GUIDED_LESSONS.length)%GUIDED_LESSONS.length:dueLessonIndex(),practice=selected!=null&&lessonStartMode==='practice'&&!forceWatch;lessonState={index:selected??0,phase:selected==null?'rest':practice?'try':'watch',step:0,playing:selected!=null&&!practice,hint:false,message:'',...(practice?{attempt:[],premove:null,waiting:false}:{})};selectedSquare=null;render();lessonSchedule()}
function lessonCurrent(){const lesson=GUIDED_LESSONS[lessonState.index];return {lesson,exercise:lesson.fen?lesson:ENDGAMES.find(e=>e.id===lesson.id),moves:lesson.moves||ENDGAME_DEMOS[lesson.id].moves}}
function lessonBoard(){const {exercise,moves}=lessonCurrent(),c=new Chess(exercise.fen);for(const code of (lessonState.attempt||moves.slice(0,lessonState.step)))c.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]||'q'});return c}
function lessonPremovePosition(){const c=lessonBoard(),fields=c.fen().split(' ');fields[1]='w';const projected=new Chess(fields.join(' '));if(lessonState.premove)try{projected.move(lessonState.premove)}catch{}return projected}
function lessonSchedule(){clearTimeout(lessonTimer);const d=lessonState,{moves}=lessonCurrent();if(view!=='learn'||!d.playing||d.step>=moves.length)return;lessonTimer=setTimeout(()=>{if(view!=='learn'||lessonState!==d||!d.playing)return;d.step++;if(d.step>=moves.length)d.playing=false;render();lessonSchedule()},900/demonstrationSpeed)}
function lessonPage(){if(!lessonState)lessonState={index:0,phase:'watch',step:0,playing:false,hint:false,message:''};const d=lessonState;if(d.phase==='rest'){const next=upcomingLessonReview(),days=next?Math.max(1,Math.ceil((Number(next.review.dueAt)-Date.now())/lessonDayMs)):null;return `<div class="intro"><div class="eyebrow">LEARN A SKILL</div><h1>Skills are on a spaced review.</h1><p>You’ve practiced every example recently. We’ll bring them back after a few days so you can check what stuck.</p></div><div class="panel"><h2>${next?`Next review: ${esc(next.lesson.title)}`:'You’re all caught up.'}</h2><p>${next?`Due in about ${days} day${days===1?'':'s'}.`:''} Each successful review moves that skill farther out on the schedule.</p><button class="button secondary" id="lesson-browse">Browse all</button></div>`}const {lesson,moves}=lessonCurrent(),trying=d.phase==='try',complete=d.phase==='complete',goalComplete=complete&&d.goalComplete,queueing=trying&&d.waiting&&!d.premove,board=queueing||d.premove?lessonPremovePosition():lessonBoard(),last=board.history({verbose:true}).at(-1),watched=d.phase==='watch'&&d.step===moves.length,hint=d.premove?d.premove.from+d.premove.to:null;return `<div class="lesson-room"><div class="intro lesson-heading"><div><div class="eyebrow">LEARN A SKILL · ${d.index+1} / ${GUIDED_LESSONS.length}</div><h1>${esc(lesson.title)}</h1><p>${esc(lesson.intro)}</p></div><div class="lesson-actions"><button class="button secondary" id="lesson-browse">Browse all</button><button class="button secondary" id="lesson-skip">I already know this →</button></div></div><div class="training-layout"><div class="board-panel">${boardHTML(board,{interactive:trying&&(!d.waiting||queueing)&&!d.premove&&!board.isGameOver(),staticBoard:!trying||!!d.premove,last,hint})}<p class="fine muted section-space">${trying?(d.premove?'Premove queued. The piece is shown on its planned square.':d.waiting?'Drag or select your premove while the computer thinks. It will play if it is still legal.':'Drag a piece, or click it and then its destination.'):'Watch how the pieces work together.'}</p></div><div class="panel lesson-controls">${d.phase==='watch'?demonstrationSpeedHTML():''}<div class="lesson-actions"><button class="button secondary small" id="lesson-easier" ${d.index===0?'disabled':''}>↓ Easier</button><button class="button secondary small" id="lesson-harder" ${d.index===GUIDED_LESSONS.length-1?'disabled':''}>↑ Harder</button></div><h2>${goalComplete?'✓ Goal complete!':complete?'Nice work!':trying?'Now you try':watched?'Now you try':'Watch the example'}</h2><p role="status">${esc(d.message|| (complete?'You completed the skill!' :trying?lesson.moves?'Find the demonstrated idea. Use a hint if you get stuck.':'Find your own way to checkmate. Make any legal move; the computer will defend.':watched?'Now try the idea yourself.':last?(last.color==='w'?'White':'Black')+' played '+last.san+'.':'Press play to see the example.'))}</p><div class="row wrap">${d.phase==='watch'?`<button class="button secondary" id="lesson-play">${watched?'Watch again':d.playing?'Pause':'Play example'}</button><button class="button primary" id="lesson-try">${watched?'Now you try':'Skip to trying'}</button>`:trying?`${d.premove?'<button class="button secondary" id="lesson-cancel-premove">Cancel premove</button>':''}<button class="button secondary" id="lesson-hint">Show tip</button><button class="button secondary" id="lesson-restart">Restart attempt</button><button class="button secondary" id="lesson-rewatch">Watch again</button>`:`<button class="button primary" id="lesson-next">Learn another skill</button><button class="button secondary" id="lesson-rewatch">Watch again</button>${goalComplete?`<button class="button secondary" data-goto="dashboard">Back to Home</button>${practiceBotAction()}`:''}`}</div></div></div></div>`}
function commitSkillCompletion(d, id) {
  recordLessonReview(id,true);
  d.goalComplete=!todayGoals(state,dailyChecklistKey()).lesson;
  completeDailyGoal('lesson');
  save();
}
function lessonFinish(c){const d=lessonState;if(!c.isGameOver())return false;d.waiting=false;if(c.isCheckmate()&&c.turn()==='b'){d.phase='complete';d.message='Checkmate! You solved it your own way.';commitSkillCompletion(d,lessonCurrent().lesson.id)}else d.message=c.isStalemate()?'Stalemate: the king has no legal move but is not in check. Watch again or restart to try a different finish.':'This attempt ended in a draw. Restart and try a different approach.';return true}
function lessonRequestReply(c,d){d.waiting=true;d.message=d.premove?'Computer is thinking. Your premove is queued.':'The computer is defending…';render();const worker=new Worker('opponent.js?v=20261227-carols',{type:'module'});lessonWorker=worker;const fail=()=>{worker.terminate();if(lessonWorker===worker)lessonWorker=null;if(view!=='learn'||lessonState!==d)return;d.attempt.pop();d.premove=null;d.waiting=false;d.message='The computer could not respond. Please try your move again.';render()};worker.onerror=fail;worker.onmessage=({data})=>{if(view!=='learn'||lessonState!==d){worker.terminate();return}if(data.error||!data.move)return fail();try{const reply=c.move(data.move);d.attempt.push(reply.from+reply.to+(reply.promotion||''))}catch{return fail()}worker.terminate();if(lessonWorker===worker)lessonWorker=null;if(lessonFinish(c)){d.premove=null;render();return}const queued=d.premove;d.premove=null;if(queued){let played;try{played=c.move(queued)}catch{}if(!played){d.waiting=false;d.message='Your premove was no longer legal after that reply. Make your move now.';selectedSquare=null;render();return}d.attempt.push(played.from+played.to+(played.promotion||''));if(lessonFinish(c)){render();return}lessonRequestReply(c,d);return}d.waiting=false;d.message='Your turn. Find your own way to mate.';render()};worker.postMessage({id:1,fen:c.fen(),initialFen:lessonCurrent().exercise.fen,history:c.history(),level:5,budget:250})}
function lessonTryMove(c,move,d){const {lesson,moves}=lessonCurrent();if(lesson.moves){const expected=moves[d.attempt.length],code=move.from+move.to+(move.promotion&&c.get(move.from)?.type==='p'&&['1','8'].includes(move.to[1])?move.promotion:'');if(code!==expected){d.message='Try another move. '+lesson.tip;render();return}const played=c.move(move);d.attempt.push(expected);if(d.attempt.length<moves.length){const reply=moves[d.attempt.length];c.move(uci(reply));d.attempt.push(reply)}if(d.attempt.length>=moves.length){d.phase='complete';d.message='You found the whole idea!';commitSkillCompletion(d,lesson.id)}else d.message='Correct. Find the next move.';selectedSquare=null;render();return}let played;try{played=c.move(move)}catch{}if(!played){d.message='That move is not legal. Keep your king safe and choose a highlighted square.';render();return}selectedSquare=null;d.attempt.push(played.from+played.to+(played.promotion||''));if(lessonFinish(c)){render();return}lessonRequestReply(c,d)}
function lessonSquare(sq){const d=lessonState;if(!d||d.phase!=='try')return;if(d.waiting){if(d.premove)return;const c=lessonPremovePosition(),p=c.get(sq);if(p?.color==='w'){selectedSquare=selectedSquare===sq?null:sq;d.message='Choose where the piece should go after the computer moves.';render();return}if(!selectedSquare)return;const from=selectedSquare;selectedSquare=null;try{const move=c.move({from,to:sq,promotion:'q'});d.premove={from:move.from,to:move.to,...(move.promotion?{promotion:move.promotion}:{})};d.message='Premove queued. It will play if it is still legal after the computer moves.'}catch{d.message='That premove is not legal from this position.'}render();return}const c=lessonBoard();if(c.isGameOver()||c.turn()!=='w')return;const p=c.get(sq);if(p?.color==='w'){selectedSquare=selectedSquare===sq?null:sq;d.message='';render();return}if(!selectedSquare)return;const from=selectedSquare;lessonTryMove(c,{from,to:sq,promotion:'q'},d)}

function demonstrationSpeedHTML(id='demonstration-speed'){return settingsPicker(id,'Demonstration speed',{'0.5':'0.5×','1':'1×','1.5':'1.5×','2':'2×'},String(demonstrationSpeed))}
function setDemonstrationSpeed(value){const speed=Number(value);if(![.5,1,1.5,2].includes(speed))return;demonstrationSpeed=speed;try{localStorage.setItem('chess-demonstration-speed',String(speed))}catch{}if(view==='learn'){render();lessonSchedule()}else if(view==='endgame-demo')scheduleEndgameDemo()}

function lessonPreview(lesson){
 const exercise=lesson.fen?lesson:ENDGAMES.find(item=>item.id===lesson.id);
 const game=new Chess(exercise.fen);
 const rows=game.turn()==='b'?game.board().reverse().map(row=>row.reverse()):game.board();
 return `<span class="lesson-preview" aria-hidden="true">${rows.flatMap((row,y)=>row.map((piece,x)=>`<span class="${(x+y)%2?'dark':''}">${piece?`<img src="${pieceImageSource(pieceURL(effectivePieceTheme(),piece.color,piece.type))}" loading="lazy" decoding="async" alt="">`:''}</span>`)).join('')}</span>`;
}
function openLessonBrowser(){
 if(lessonState.playing){
  lessonState.playing=false;
  clearTimeout(lessonTimer);
  render();
 }
 const dialog=document.createElement('dialog');
 dialog.className='lesson-browser';
 dialog.setAttribute('aria-labelledby','lesson-browser-title');
 dialog.innerHTML=`<div class="lesson-browser-header"><h2 id="lesson-browser-title">Browse all ${GUIDED_LESSONS.length} lessons</h2><button class="button secondary small" data-close-lessons autofocus>Close</button></div>
 <div class="lesson-browser-controls"><button class="button secondary small" data-scroll-lessons="-1">← Previous</button><button class="button secondary small" data-scroll-lessons="1">Next →</button></div>
 <div class="lesson-carousel" aria-label="Lessons">${GUIDED_LESSONS.map((lesson,index)=>`<button type="button" class="lesson-card" data-lesson-index="${index}" ${lessonState.phase!=='rest'&&index===lessonState.index?'aria-current="true"':''}>${lessonPreview(lesson)}<span>${esc(lesson.title)}</span></button>`).join('')}</div>`;
 document.body.append(dialog);
 const carousel=dialog.querySelector('.lesson-carousel');
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-close-lessons]')){dialog.close();return}
  const scroll=event.target.closest('[data-scroll-lessons]');
  if(scroll){carousel.scrollBy({left:Number(scroll.dataset.scrollLessons)*carousel.clientWidth});return}
  const card=event.target.closest('[data-lesson-index]');
  if(card){dialog.close();lessonStart(Number(card.dataset.lessonIndex))}
 });
 dialog.showModal();
 const current=carousel.querySelector('[aria-current]');
 if(current)carousel.scrollLeft=current.offsetLeft;
}
function bindLesson(){if($('#lesson-browse'))$('#lesson-browse').onclick=openLessonBrowser;if($('#demonstration-speed'))$('#demonstration-speed').onchange=e=>{setDemonstrationSpeed(e.target.value)};if($('#lesson-restart'))$('#lesson-restart').onclick=()=>{lessonWorker?.terminate();lessonWorker=null;lessonState.attempt=[];lessonState.premove=null;lessonState.waiting=false;lessonState.message='';selectedSquare=null;render()};if($('#lesson-easier'))$('#lesson-easier').onclick=()=>lessonStart(lessonState.index-1);if($('#lesson-harder'))$('#lesson-harder').onclick=()=>lessonStart(lessonState.index+1);if($('#lesson-skip'))$('#lesson-skip').onclick=()=>{recordLessonReview(lessonCurrent().lesson.id,false);lessonStart()};if($('#lesson-next'))$('#lesson-next').onclick=()=>lessonStart();if($('#lesson-rewatch'))$('#lesson-rewatch').onclick=()=>lessonStart(lessonState.index,true);if($('#lesson-cancel-premove'))$('#lesson-cancel-premove').onclick=()=>{lessonState.premove=null;selectedSquare=null;lessonState.message='Premove canceled.';render()};if($('#lesson-play'))$('#lesson-play').onclick=()=>{const d=lessonState;if(d.step>=lessonCurrent().moves.length)d.step=0;d.playing=!d.playing;render();lessonSchedule()};if($('#lesson-try'))$('#lesson-try').onclick=()=>{clearTimeout(lessonTimer);lessonState.attempt=[];lessonState.premove=null;lessonState.phase='try';lessonState.step=0;lessonState.playing=false;lessonState.message='';selectedSquare=null;render()};if($('#lesson-hint'))$('#lesson-hint').onclick=()=>{const {lesson,exercise,moves}=lessonCurrent();lessonState.message=lesson.moves?'Try '+moves[lessonState.attempt?.length||0]?.slice(0,2)+' → '+moves[lessonState.attempt?.length||0]?.slice(2,4)+'. '+exercise.tip:exercise.tip;render()}}
function startEndgameDemo(exercise){
 if(!exercise)return;
 stopEndgameSearch();
 clearTimeout(endgameDemoTimer);
 endgameDemo={id:exercise.id,step:0,playing:false,started:false,phase:'try',attempt:[],hint:null,message:''};
 go('endgame-demo');
}
function nextEndgameDemo(){const index=PRACTICAL_ENDGAMES.findIndex(e=>e.id===endgameDemo?.id),next=PRACTICAL_ENDGAMES[index+1];if(index>=0&&next)startEndgameDemo(next);else go('endgames')}
function scheduleEndgameDemo(){clearTimeout(endgameDemoTimer);const d=endgameDemo,line=d&&ENDGAME_DEMOS[d.id];if(view!=='endgame-demo'||d?.phase!=='watch'||!d?.playing||!line||d.step>=line.moves.length)return;endgameDemoTimer=setTimeout(()=>{if(view!=='endgame-demo'||endgameDemo!==d||!d.playing)return;d.step++;if(d.step>=line.moves.length||line.notes?.[d.step])d.playing=false;render();scheduleEndgameDemo()},700/demonstrationSpeed)}
function endgamePracticeBoard(){const d=endgameDemo,e=ENDGAMES.find(item=>item.id===d?.id),c=new Chess(e.fen);for(const code of d?.attempt||[])c.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]||'q'});return c}
function endgameDemoPage(){const d=endgameDemo,e=d&&ENDGAMES.find(e=>e.id===d.id),line=e&&ENDGAME_DEMOS[e.id];if(!line)return '<button class="button secondary" data-goto="endgames">Back to endgames</button>';const trying=d.phase==='try'||d.phase==='complete',c=trying?endgamePracticeBoard():new Chess(e.fen);if(!trying)for(const code of line.moves.slice(0,d.step))c.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]||'q'});const history=c.history({verbose:true}),last=history.at(-1),finished=d.phase==='complete'||(!trying&&d.step===line.moves.length),hint=trying?d.hint:null;return `<div class="endgame-demo-room"><div class="intro row"><div><div class="eyebrow">${trying?'ENDGAME PRACTICE':'DEMONSTRATION'}</div><h1>${esc(e.name)}</h1><p>${esc(e.tip)}</p></div><button class="button secondary" data-goto="endgames">Back to endgames</button></div><div class="training-layout"><div class="board-panel">${boardHTML(c,{interactive:d.phase==='try'&&c.turn()==='w',last,hint})}<p class="fine muted section-space">${trying?'Drag a piece or select it and a highlighted square.':'Watch how the pieces work together.'}</p></div><div class="panel"><h2>${d.phase==='complete'?(d.success?'Nice work!':'Practice finished'):d.phase==='try'?(c.turn()==='w'?'Your turn':'Computer’s turn'):finished?'Now you try!':!d.started?'Ready to practice?':'Watch the endgame'}</h2><p role="status">${esc(d.message||(d.phase==='complete'?'You completed the endgame!':d.phase==='try'?(line.result==='draw'?'Play for a draw or better against the computer.':'Play for checkmate against the computer.'):finished?(line.result==='checkmate'?'The demonstration ended in checkmate.':'With accurate play, this position ends in a draw.'):(last?`${last.color==='w'?'White':'Black'} played ${last.san}.`:!d.started?'Watch the demonstration or skip straight to practice.':'Starting position.')))}</p>${!trying&&line.notes?.[d.step]?`<p>${esc(line.notes[d.step])}</p>`:''}<p class="fine">${trying?`Your moves: ${Math.ceil(d.attempt.length/2)}`:`Move ${d.step} of ${line.moves.length}`}</p><div class="row wrap">${trying?`${d.phase==='complete'&&d.success?`<button class="button primary" id="demo-next">${PRACTICAL_ENDGAMES.at(-1).id===d.id?'Back to endgames':'Next endgame'}</button>`:''}${d.phase==='try'&&c.turn()==='w'?'<button class="button secondary" id="demo-hint">Hint</button>':d.phase==='try'&&!endgameWorker?'<button class="button secondary" id="demo-retry">Retry computer</button>':''}<button class="button secondary" id="demo-restart">Restart</button><button class="button secondary" id="demo-play">${d.started?'Watch again':'Watch demonstration'}</button>`:`<button class="button secondary" id="demo-play">${finished?'Watch again':d.playing?'Pause':d.started?'Continue demonstration':'Play demonstration'}</button><button class="button secondary" id="demo-prev-step" ${d.step===0?'disabled':''}>Previous move</button><button class="button secondary" id="demo-next-step" ${finished?'disabled':''}>Next move</button><button class="button primary" id="demo-try">${finished?'Now you try':'Skip to practice'}</button>`}</div></div></div></div>`}
function stopEndgameSearch(){
 endgameWorker?.terminate();
 endgameWorker=null;
}
function resetEndgamePractice(){
 stopEndgameSearch();
 const d=endgameDemo;
 Object.assign(d,{phase:'try',attempt:[],message:'',hint:null,playing:false,success:false});
 clearTimeout(endgameDemoTimer);
 selectedSquare=null;
 render();
}
function bindEndgameDemo(){
 if(view!=='endgame-demo')return;
 if($('#demo-next'))$('#demo-next').onclick=nextEndgameDemo;
 if($('#demo-play'))$('#demo-play').onclick=()=>{
  const d=endgameDemo,line=ENDGAME_DEMOS[d.id];
  stopEndgameSearch();
  if(d.phase!=='watch'||d.step>=line.moves.length){
   Object.assign(d,{phase:'watch',step:0,attempt:[],message:'',hint:null,playing:true});
  }else d.playing=!d.playing;
  d.started=true;selectedSquare=null;render();scheduleEndgameDemo();
 };
 const stepDemo=delta=>{
  const d=endgameDemo,line=ENDGAME_DEMOS[d.id];
  clearTimeout(endgameDemoTimer);
  d.playing=false;
  d.started=true;
  d.step=clamp(d.step+delta,0,line.moves.length);
  render();
 };
 if($('#demo-prev-step'))$('#demo-prev-step').onclick=()=>stepDemo(-1);
 if($('#demo-next-step'))$('#demo-next-step').onclick=()=>stepDemo(1);
 if($('#demo-try'))$('#demo-try').onclick=resetEndgamePractice;
 if($('#demo-restart'))$('#demo-restart').onclick=resetEndgamePractice;
 if($('#demo-retry'))$('#demo-retry').onclick=()=>requestEndgameMove(endgamePracticeBoard());
 if($('#demo-hint'))$('#demo-hint').onclick=()=>requestEndgameMove(endgamePracticeBoard(),true);
}
function finishEndgamePractice(game){
 if(!game.isGameOver())return false;
 const d=endgameDemo,mated=game.isCheckmate(),whiteWon=mated&&game.turn()==='b';
 d.phase='complete';
 d.success=whiteWon||!mated&&ENDGAME_DEMOS[d.id].result==='draw';
 d.message=whiteWon?'Checkmate! You won the endgame.':mated?'The computer won by checkmate.':game.isStalemate()?'The endgame ended in stalemate.':'The endgame ended in a draw.';
 if(d.success){
  state.endgamesDone||=[];
  if(!state.endgamesDone.includes(d.id))state.endgamesDone.push(d.id);
  completeDailyGoal('endgame');
  save();
 }
 return true;
}
function endgameMoveCode(move){return move.from+move.to+(move.promotion||'')}
function requestEndgameMove(game,hint=false){
 if(endgameWorker)return;
 const d=endgameDemo;
 let worker;
 try{worker=new Worker('opponent.js?v=20261227-carols',{type:'module'})}catch{
  d.message=hint?'Could not find a hint. Try Hint again.':'The computer could not reply. Try Retry computer.';
  render();return;
 }
 endgameWorker=worker;
 d.message=hint?'Looking for a hint…':'The computer is thinking…';
 const failed=()=>{
  if(endgameWorker!==worker)return;
  stopEndgameSearch();
  d.message=hint?'Could not find a hint. Try Hint again.':'The computer could not reply. Try Retry computer.';
  render();
 };
 worker.onerror=failed;
 worker.onmessage=({data})=>{
  if(endgameWorker!==worker||endgameDemo!==d)return;
  if(!data.move)return failed();
  let move;
  try{move=game.move(data.move)}catch{return failed()}
  stopEndgameSearch();
  const code=endgameMoveCode(move);
  if(hint){
   d.hint=code;
   d.message='Try '+move.san+'.';
  }else{
   d.attempt.push(code);
   d.message='';
   finishEndgamePractice(game);
  }
  render();
 };
 worker.postMessage({id:1,fen:game.fen(),initialFen:ENDGAMES.find(e=>e.id===d.id).fen,history:game.history(),level:11,budget:400});
 render();
}
function playEndgamePracticeMove(game,move){
 stopEndgameSearch();
 const d=endgameDemo;
 d.attempt.push(endgameMoveCode(game.move(move)));
 d.hint=null;
 selectedSquare=null;
 if(finishEndgamePractice(game))render();
 else requestEndgameMove(game);
}
function endgameTrySquare(sq){
 const d=endgameDemo;
 if(!d||d.phase!=='try')return;
 const game=endgamePracticeBoard();
 if(game.turn()!=='w')return;
 if(game.get(sq)?.color==='w'){
  selectedSquare=selectedSquare===sq?null:sq;
  render();return;
 }
 if(!selectedSquare)return;
 const moves=game.moves({square:selectedSquare,verbose:true}).filter(move=>move.to===sq);
 if(!moves.length){d.message='That move is not legal. Choose a highlighted square.';render();return}
 if(!moves[0].promotion){playEndgamePracticeMove(game,moves[0]);return}
 const modal=$('#promotion');
 $('#promotion .promotion-options').innerHTML=moves.map(move=>`<button data-endgame-promote="${move.promotion}" aria-label="Promote to ${names[move.promotion]}">${glyph[move.promotion]}</button>`).join('');
 $$('[data-endgame-promote]').forEach(button=>button.onclick=()=>{
  modal.close();
  if(endgameDemo===d&&d.phase==='try')playEndgamePracticeMove(game,moves.find(move=>move.promotion===button.dataset.endgamePromote));
 });
 modal.showModal();
}
function endgamesPage(){const done=state.endgamesDone||[],practiced=new Set([...(state.endgamesPracticed||[]),...done,...(state.games||[]).filter(g=>g.kind==='endgame').map(g=>g.exercise)]);return `<div class="simple-home"><div class="eyebrow">SMALL BOARDS, BIG IMPROVEMENT</div><h1>Finish the game.</h1><p>Practice pawn races, piece trades, and defending balanced positions. Play against the computer or step through an annotated demonstration.</p>${state.match&&!state.match.result?'<div class="coach-note"><p>You have a game in progress.</p><button class="button primary" data-goto="game">Continue game</button></div>':''}${PRACTICAL_ENDGAMES.map((e,i)=>`<div class="panel section-space"><div class="row wrap"><h2>${i+1}. ${e.name}</h2><span class="badge">${e.difficulty}</span><span class="badge">${done.includes(e.id)?'Completed':practiced.has(e.id)?'Practiced':'Ready to practice'}</span></div><p>${e.tip}</p><button class="button ${practiced.has(e.id)?'secondary':'primary'}" data-endgame="${e.id}" ${state.match&&!state.match.result?'disabled':''}>${practiced.has(e.id)?'Practice again':'Practice'}</button></div>`).join('')}<p class="fine section-space">Untimed practice. Your progress is saved on this browser, and you can practice any position again.</p></div>`}
const reviewSummaryCache=new WeakMap();
function cachedReviewSummary(game){let summary=reviewSummaryCache.get(game);if(!summary){summary=gameSummary(game);reviewSummaryCache.set(game,summary)}return summary}
function reviewMoveList(g,rows){
 const start=gameFrom(g,0).fen().split(' '),firstBlack=start[1]==='b',firstNumber=Number(start[5])||1;
 const cells=[];if(firstBlack)cells.push('<span></span>');
 rows.forEach((row,index)=>cells.push(`<button type="button" data-review-step="${index+1}" aria-label="Move ${firstNumber+Math.floor((index+(firstBlack?1:0))/2)}, ${row.color==='w'?'White':'Black'} ${esc(row.san)}" ${gameStep===index+1?'aria-current="step"':''}>${esc(row.san)}</button>`));
 let lines='';for(let i=0;i<cells.length;i+=2)lines+=`<div class="review-move-row"><span>${firstNumber+i/2}.</span>${cells[i]}${cells[i+1]||'<span></span>'}</div>`;
 return `<section class="review-move-panel" aria-label="Game moves"><h3>Moves</h3><div class="review-move-list">${lines||'<p class="fine muted">No moves yet.</p>'}</div></section>`;
}
function reviewPerformanceSample(game, move, index) {
  const before = gameAnalysisAt(game, index);
  const after = gameAnalysisAt(game, index + 1);
  if (!readyReviewPosition(before) || !readyReviewPosition(after)) return null;
  return {before, after, played:move.from + move.to + (move.promotion || '')};
}
function reviewPerformance(g, rows) {
  const samples = {w: [], b: []};
  const sideCounts = {w: 0, b: 0};
  for (const [index, row] of rows.entries()) {
    sideCounts[row.color]++;
    const sample = reviewPerformanceSample(g, row, index);
    if (sample) samples[row.color].push(sample);
  }
  const cards = [['w', 'You'], ['b', 'Computer']].map(([color, name]) => {
    const checked = samples[color].length;
    const total = sideCounts[color];
    const estimate = reviewMode() === 'quick' || checked >= total * 0.6 ? gamePerformance(samples[color]) : null;
    const rating = rows.length >= 20 && estimate?.elo != null
      ? `<strong>${fmt(reviewDisplayElo(estimate.elo, LEVELS[g.level]?.elo))}</strong>${checked < total ? '<span>Preliminary</span>' : ''}`
      : `<span>${checked === total ? 'Too few moves' : 'Analyzing…'}</span>`;
    return `<article class="review-performance-card"><div class="review-performance-heading"><b>${name}</b><span>${color === 'w' ? 'White' : 'Black'}</span></div><div class="review-elo">${rating}</div></article>`;
  }).join('');
  return `<section class="review-performance" aria-label="Game performance summary"><div class="review-performance-title"><h3>How each side played</h3><span>Estimated game Elo</span></div><div class="review-performance-grid">${cards}</div></section>`;
}

let reviewVisitGame;
const reviewedMoves = new Set();
function reviewGoalReady(game) {
  return game.kind !== 'power-up' && game.moves.length > 0 && reviewedMoves.size >= Math.min(3, game.moves.length);
}
let reviewActivity = null;
const REVIEW_IDLE_MS = 15000;

function reviewId(game) {
  return game.id == null ? JSON.stringify([game.date, game.fen, game.level, game.moves]) : String(game.id);
}

function tickReviewActivity(now = performance.now()) {
  const activity = reviewActivity;
  if (!activity) return;
  if (view === 'games' && !document.hidden && document.hasFocus() && !document.querySelector('dialog[open]')) {
    const end = Math.min(now, activity.lastAction + REVIEW_IDLE_MS);
    activity.elapsed += Math.max(0, Math.min(1250, end - Math.max(activity.lastTick, activity.lastAction)));
  }
  activity.lastTick = now;
}

function noteReviewAction(annotated = false) {
  if (view !== 'games' || !reviewActivity || document.hidden) return;
  const now = performance.now();
  tickReviewActivity(now);
  reviewActivity.lastAction = now;
  if (annotated) reviewActivity.annotated = true;
  else reviewActivity.positions.add(gameStep);
  updateReviewRewardStatus();
}

let reviewVariation = [];
const variationAnalysis = new Map();

function resetReviewVariation() {
  reviewVariation = [];
  variationAnalysis.clear();
  selectedSquare = null;
}

function reviewPosition(game) {
  return reviewVariation.length
    ? gameFrom({fen: game.fen, moves: [...game.moves.slice(0, gameStep), ...reviewVariation]})
    : gameFrom(game, gameStep);
}

function currentReviewAnalysis(game) {
  const result = reviewVariation.length ? variationAnalysis.get(reviewDrawingKey()) : gameAnalysisAt(game, gameStep);
  return result?.reviewVersion === 3 ? result : null;
}

function reviewBoardEvaluation(game, board, analysis) {
  const scoredSide = board.turn() === 'w' ? 'b' : 'w';
  const hasScore = result => result?.reviewVersion === 3 && Number.isFinite(result.actualScore);
  if (hasScore(analysis)) return evaluation(analysis, scoredSide);

  // Keep the closest analyzed position in this line visible while Stockfish works.
  for (let length = reviewVariation.length - 1; length >= 0; length--) {
    const key = [reviewGameIndex, gameStep, ...reviewVariation.slice(0, length)].join(':');
    const previous = length ? variationAnalysis.get(key) : gameAnalysisAt(game, gameStep);
    if (!hasScore(previous)) continue;
    const sameTurn = (reviewVariation.length - length) % 2 === 0;
    const previousSide = sameTurn ? scoredSide : board.turn();
    const held = evaluation(previous, previousSide);
    return {...held, description: 'Previous evaluation while analyzing. ' + held.description};
  }
  return evaluation(null, scoredSide);
}

function playReviewMove(move) {
  cancelReviewAnalysis(true);
  reviewVariation.push(move.from + move.to + (move.promotion || ''));
  selectedSquare = null;
  noteReviewAction();
  render();
}

function undoReviewMove() {
  if (!reviewVariation.length) return setReviewStep(gameStep - 1);
  cancelReviewAnalysis(true);
  reviewVariation.pop();
  selectedSquare = null;
  noteReviewAction();
  render();
}

function handleReviewSquare(square) {
  const game = state.games?.[reviewGameIndex];
  if (!game) return;
  handleAnalysisSquare(square, reviewPosition(game), playReviewMove);
}

function handleAnalysisSquare(square, board, playMove) {
  if (board.isGameOver()) return;
  if (board.get(square)?.color === board.turn()) {
    selectedSquare = selectedSquare === square ? null : square;
    render();
    return;
  }
  if (!selectedSquare) return;
  const moves = board.moves({square: selectedSquare, verbose: true}).filter(move => move.to === square);
  if (!moves.length) return;
  if (!moves[0].promotion) return playMove(moves[0]);

  const sourceView = view, key = view === 'games' ? reviewDrawingKey() : board.fen(), modal = $('#promotion');
  $('#promotion .promotion-options').innerHTML = moves.map(move =>
    `<button data-review-promote="${move.promotion}" aria-label="Promote to ${names[move.promotion]}">${glyph[move.promotion]}</button>`
  ).join('');
  $$('[data-review-promote]').forEach((button, index) => button.onclick = () => {
    modal.close();
    if (view !== sourceView) return;
    const currentKey = view === 'games' ? reviewDrawingKey() : puzzleReviewPosition().fen();
    if (currentKey === key) playMove(moves[index]);
  });
  modal.showModal();
}

function setReviewStep(step, follow = true) {
  if (step === gameStep && !reviewVariation.length) return;
  cancelReviewAnalysis(true);
  resetReviewVariation();
  gameStep = step;
  noteReviewAction();
  render();
  if (follow) followReviewMove();
}

function followReviewMove() {
  const list = $('.review-move-list');
  const current = list?.querySelector('[aria-current=step]');
  if (!current) return;
  const viewport = list.getBoundingClientRect();
  const row = current.getBoundingClientRect();
  if (row.top < viewport.top || row.bottom > viewport.bottom) {
    list.scrollTop += row.top - viewport.top - (list.clientHeight - row.height) / 2;
  }
}

function reviewRewardDetails(activity) {
  return {
    id: reviewId(activity.game), date: rewardDate(), membership: hasPlan('unlimited_reviews'),
    plies: activity.game.kind === 'power-up' ? 0 : activity.game.moves.length, elapsed: activity.elapsed,
    positions: activity.positions.size, annotated: activity.annotated,
  };
}

function updateReviewRewardStatus() {
  const status = $('#review-reward-status');
  const finish = $('#complete-review');
  const activity = reviewActivity;
  if (!status || !finish || !activity) return;
  const details = reviewRewardDetails(activity);
  const wallet = readWallet();
  const maxed = !details.membership && reviewCount(wallet, details.date) >= FREE_REVIEW_LIMIT;
  const paid = reviewedForCoins(wallet, details.id);
  const time = Math.min(30, Math.floor(details.elapsed / 1000));
  const explored = details.positions >= 2 || details.annotated;
  const qualified = reviewQualifies(details);
  const rewardReady = qualified && !paid && !maxed;
  const message = paid ? 'You already earned coins for this game.'
    : activity.game.kind === 'power-up' ? 'Casual games with power-ups do not earn review coins.'
    : details.plies <= 20 ? 'Games must be longer than 10 moves to earn coins.'
    : maxed ? 'You’ve claimed both review rewards today. You can still finish this review.'
    : rewardReady ? 'Review complete · 2 coins earned when you finish.'
    : `${time < 30 ? `${30 - time}s to review coins` : 'Time complete'}${explored ? '' : ' · Explore two positions or draw on the board'}`;
  if (status.textContent !== message) status.textContent = message;
  finish.disabled = activity.saving;
  finish.title = rewardReady ? 'Finish this review to save your progress and claim 2 coins.' : 'Inspect three analyzed moves to finish. Review coins also need 30 active seconds and activity on two positions, or an arrow.';
}

async function completeGameReview({ finish = false } = {}) {
  const activity = reviewActivity;
  if (!activity || activity.saving || activity.game.kind === MONTHLY_GAME) return;
  tickReviewActivity();
  const game = activity.game;
  const details = reviewRewardDetails(activity);
  const qualified = reviewQualifies(details);
  if (finish && !qualified && requestReviewExit('dashboard', true)) return;
  if (!qualified && !reviewGoalReady(game)) {
    if (finish) { reviewSkipExitPrompt = true; go('dashboard'); }
    return;
  }
  activity.saving = true;
  updateReviewRewardStatus();
  try {
    const coins = qualified ? await updateWallet(wallet => awardReview(wallet, details)) : 0;
    if (coins || finish) {
      game.reviewed = true;
      if(coins&&typeof checkTrophies==='function')checkTrophies({type:'review'}).catch(()=>{});
      game.reviewedOn = localDate();
      completeDailyGoal('review');
      save();
      checkStreakReward();
      if (finish && view === 'games' && reviewActivity === activity) { reviewSkipExitPrompt=true; go('dashboard'); }
      toast(coins ? 'Game reviewed. You earned 2 coins!' : 'Game reviewed.');
    }
  } catch { toast('Your browser could not save the review reward.'); }
  finally {
    activity.saving = false;
    updateReviewRewardStatus();
  }
}

function canClaimSavedRapidWin(game) {
  const date=localDate();
  const day='daily:'+date;
  return !!game && game.date===date && !todayGoals(state,day).rapid &&
    rapidGameWon(game,controlInfo(game.control));
}

function gamesPage(){
  const games=state.games||[];
  if(reviewGameIndex==null||!games[reviewGameIndex]){reviewVisitGame=null;reviewedMoves.clear();}
  if(reviewGameIndex==null||!games[reviewGameIndex])return `<div class="simple-home"><div class="eyebrow">LEARN FROM YOUR OWN MOVES</div><h1>Game review.</h1><p>Replay a game and follow the evaluation bar as the position changes.</p>${gameReport()}${games.length?games.map((g,i)=>`<div class="panel section-space row wrap"><div><b>${g.kind==='endgame'?'Endgame':'Computer game'} · ${esc(g.date)}</b><p class="fine">${g.result==='ended'?'Unfinished':g.result} · ${g.moves.length} half-moves · ${LEVELS[g.level]?.name||'Little Fish'} · ${controlInfo(g.control)?.name||'Untimed'}</p></div><button class="button secondary" data-open-game="${i}">Review game ${i+1}</button></div>`).reverse().join(''):'<div class="panel"><p>Your games will appear here automatically.</p><button class="button primary" data-goto="game">Play your first game</button></div>'}</div>`;
  const g=games[reviewGameIndex],summary=cachedReviewSummary(g);
  if (reviewActivity?.game !== g) reviewActivity = {
    game: g, elapsed: 0, lastTick: performance.now(), lastAction: -Infinity,
    positions: new Set(), annotated: false, saving: false,
  };
  if (reviewVisitGame !== g) { reviewVisitGame = g; reviewedMoves.clear(); }
  gameStep=clamp(gameStep,0,g.moves.length);
  const c=reviewPosition(g),r=c.history({verbose:true}).at(-1),exploring=reviewVariation.length>0,analysis=g.analysis?.[gameStep-1]?.reviewVersion===3?g.analysis[gameStep-1]:null;
  if (!exploring && gameStep > 0 && analysis) reviewedMoves.add(gameStep);
  const reviewReady = reviewGoalReady(g);
  const currentAnalysis = currentReviewAnalysis(g);
  const suggestion = reviewSuggestion(c, currentAnalysis);
  const ev = c.isCheckmate()
    ? { text: 'Mate', white: c.turn() === 'w' ? 0 : 100, description: c.turn() === 'w' ? 'Black wins by checkmate' : 'White wins by checkmate' }
    : c.isDraw() ? { text: 'Draw', white: 50, description: 'Draw' }
    : reviewBoardEvaluation(g, c, currentAnalysis);
  return `<div class="review-room" data-review-game="${reviewGameIndex}"><div class="row wrap review-header"><button class="button secondary" id="all-games">All games</button>${g.kind===MONTHLY_GAME?'':`<p class="fine review-reward-status" id="review-reward-status" role="status"></p>${canClaimSavedRapidWin(g)?'<button class="button secondary" id="claim-rapid-win">Count today’s rapid win</button>':''}<button class="button primary" id="complete-review" ${reviewReady?'':'disabled'}>Finish review</button>`}</div>${reviewPerformance(g,summary.rows)}<div class="review-layout simple-review"><div><div class="review-board-with-eval"><div class="eval-column" role="img" aria-label="${esc(ev.description)}: ${ev.text}"><span class="eval-number">${ev.text}</span><div class="eval-track"><div class="eval-white" style="height:${ev.white}%"></div></div><small>White</small></div><div class="game-board review-arrow-board" data-board-annotations="review" data-annotation-key="${esc(reviewDrawingKey())}">${boardHTML(c,{interactive:!c.isGameOver(),last:r})}${reviewArrowsHTML(suggestion)}${userArrowsHTML('review',reviewDrawingKey())}</div></div><p class="fine" role="status">${suggestion?'Best move here: <b>'+esc(suggestion.san)+'</b> · green arrow':c.isGameOver()?'Game over':reviewIdleKey===reviewDrawingKey()?'Analysis unavailable':'Finding the best move…'}</p><div class="row wrap review-arrow-tools">${suggestion?'<button class="button secondary small" id="review-play-best">Play best move</button>':''}${exploring?'<button class="button secondary small" id="review-return">Return to game</button>':''}${!exploring&&gameStep>0?'<button class="button secondary small" id="review-alternative">What should have been played?</button>':''}</div><p class="fine muted review-arrow-help">Right-click and drag to draw or remove an arrow. Right-click a square to mark it. Move either side to explore a line.</p>${reviewMoveList(g,summary.rows)}<div class="row wrap section-space"><button class="button secondary" id="game-prev" ${!exploring&&gameStep===0?'disabled':''}>${exploring?'Undo variation move':'Previous move'}</button><button class="button primary" id="game-next" ${exploring||gameStep===g.moves.length?'disabled':''}>Next move</button><button type="button" class="button secondary" id="review-show-moves" aria-haspopup="dialog" aria-controls="review-moves-dialog">Show moves</button></div></div></div></div>`
}
function cancelReviewAnalysis(keepBackground = false) {
  clearTimeout(reviewIdleTimer);
  reviewIdleTimer = null;
  reviewIdleKey = '';
  if (!keepBackground) reviewAnalyzeAll = false;
  analysisToken++;
  analysisWorker?.terminate();
  analysisWorker = null;
  analysisBusy = false;
}

function readyReviewPosition(analysis) {
  return analysis?.reviewVersion === 3 && !analysis.streaming && Number.isFinite(analysis.score);
}

function saveReviewPosition(game, step, result) {
  if (step === 0) game.startingAnalysis = result;
  else (game.analysis ||= [])[step - 1] = result;
}

let liveReviewWorker = null;
let liveReviewJob = null;
let liveReviewRetryAt = 0;
let liveReviewToken = 0;

function stopLiveReview() {
  if (liveReviewJob) clearTimeout(liveReviewJob.timeout);
  liveReviewJob = null;
  liveReviewWorker?.terminate();
  liveReviewWorker = null;
}

function prepareLiveReview() {
  const game = state.match;
  if (view !== 'game' || !game || game.paused || document.hidden) {
    if (liveReviewWorker) stopLiveReview();
    return;
  }
  // Give the opponent search and short clocks priority.
  if (!game.result && (thinking || (game.clock && Math.min(game.clock.w, game.clock.b) < 20))) {
    if (liveReviewJob) stopLiveReview();
    return;
  }
  if (liveReviewJob || Date.now() < liveReviewRetryAt) return;
  let step = 0;
  while (step <= game.moves.length && readyReviewPosition(gameAnalysisAt(game, step))) step++;
  if (step > game.moves.length) return;
  const board = gameFrom(game, step);
  const mode = reviewMode();
  const accept = result => {
    if (state.match !== game || view !== 'game') return;
    saveReviewPosition(game, step, result);
    const record = game.recorded && state.games?.find(item => item.id === game.id);
    if (record && !readyReviewPosition(gameAnalysisAt(record, step))) saveReviewPosition(record, step, result);
    scheduleSave();
  };
  if (board.isGameOver()) {
    accept(terminalReviewPosition(board));
    return;
  }
  const id = ++liveReviewToken;
  const fail = () => {
    if (liveReviewJob?.id !== id) return;
    stopLiveReview();
    liveReviewRetryAt = Date.now() + 5000;
  };
  liveReviewJob = {id, timeout: setTimeout(fail, 9000)};
  try {
    liveReviewWorker ||= new Worker('opponent.js?v=20261227-carols', {type:'module'});
    liveReviewWorker.onmessage = ({data}) => {
      if (liveReviewJob?.id !== id || data.id !== id || data.streaming) return;
      if (!readyReviewPosition(data)) return fail();
      clearTimeout(liveReviewJob.timeout);
      liveReviewJob = null;
      accept({...data, reviewQuality:mode === 'quick' ? 'quick' : 'normal', analyzedAt:Date.now()});
    };
    liveReviewWorker.onerror = fail;
    liveReviewWorker.postMessage({id, fen:board.fen(), review:true, initialFen:game.fen,
      history:game.moves.slice(0, step), level:7, budget:reviewModes[mode].liveBudget});
  } catch {
    fail();
  }
}

function terminalReviewPosition(board) {
  return {engine:'stockfish', reviewVersion:3, reviewQuality:'hard', score:board.isCheckmate() ? -100000 : 0, move:null};
}

function meetsReviewQuality(analysis, mode) {
  if (analysis?.reviewVersion !== 3 || analysis.streaming) return false;
  return mode === 'quick' || (mode === 'normal' && analysis.reviewQuality === 'normal') ||
    ['hard', 'deep'].includes(analysis.reviewQuality);
}

function reviewAnalysisTarget(game, current, includeNearby, mode = 'quick') {
  const analyzed = step => meetsReviewQuality(gameAnalysisAt(game, step), mode);
  if (!analyzed(current)) return current;
  if (!includeNearby) return null;
  const length = game.moves.length;
  // Quick mode samples short stretches across the game, plus any move the player selects.
  const sampled = step => {
    if (mode !== 'quick' || length <= 24) return true;
    return [0, 1, 2, 3].some(section =>
      Math.abs(step - Math.round(length * section / 3)) <= (section === 0 || section === 3 ? 6 : 3));
  };
  for (let distance = 1; distance <= length; distance++) {
    const next = current + distance, previous = current - distance;
    if (next <= length && sampled(next) && !analyzed(next)) return next;
    if (previous >= 0 && sampled(previous) && !analyzed(previous)) return previous;
  }
  return null;
}

function startReviewAnalysis(gameIndex, step, mode = reviewMode(), position, variationKey) {
  const g = state.games?.[gameIndex];
  if (!g || analysisBusy) return;
  const board = position ?? gameFrom(g, step);
  const history = g.moves.slice(0, step).concat(variationKey ? reviewVariation : []);
  analysisBusy = true;
  const id = ++analysisToken;
  const failed = () => {
    if (id !== analysisToken) return;
    cancelReviewAnalysis();
    reviewIdleKey = variationKey ?? `${gameIndex}:${gameStep}`;
    if (variationKey) render();
    toast('Analysis could not finish. Change moves to try again.');
  };
  try {
    analysisWorker ||= new Worker('opponent.js?v=20261227-carols',{type:'module'});
  } catch {
    failed();
    return;
  }
  let lastProgress = 0;
  analysisWorker.onmessage = ({data}) => {
    if (data.id !== id || id !== analysisToken) return;
    if (data.error) return failed();
    if (data.streaming && Date.now() - lastProgress < 250) return;
    lastProgress = Date.now();
    analysisBusy = !!data.streaming;
    const result = {...data, reviewQuality:mode, analyzedAt:Date.now()};
    if (variationKey) variationAnalysis.set(variationKey, result);
    else {
      if (step === 0) g.startingAnalysis = result;
      else (g.analysis ||= [])[step-1] = result;
      if (!data.streaming) scheduleSave();
    }
    if (view === 'games' && reviewGameIndex === gameIndex) render();
  };
  analysisWorker.onerror = failed;
  analysisWorker.postMessage({id,fen:board.fen(),review:true,initialFen:g.fen,history,level:7,infinite:mode==='deep',budget:reviewModes[mode]?.budget ?? reviewModes.hard.budget});
}

function queueReviewAnalysis(gameIndex) {
  const g = state.games?.[gameIndex];
  if (!g || analysisBusy || reviewIdleTimer !== null) return;
  const current = gameStep;
  const mode = reviewMode();
  if (reviewVariation.length) {
    const key = reviewDrawingKey(), board = reviewPosition(g);
    if (key === reviewIdleKey || meetsReviewQuality(variationAnalysis.get(key), mode) || board.isGameOver()) return;
    reviewIdleTimer = setTimeout(() => {
      reviewIdleTimer = null;
      if (view === 'games' && key === reviewDrawingKey()) startReviewAnalysis(gameIndex, current, mode, board, key);
    }, 120);
    return;
  }
  if (reviewIdleKey === `${gameIndex}:${current}`) return;
  const step = reviewAnalysisTarget(g, current, reviewAnalyzeAll, mode);
  if (step == null) return;
  reviewIdleTimer = setTimeout(() => {
    reviewIdleTimer = null;
    if (view !== 'games' || reviewGameIndex !== gameIndex || gameStep !== current || analysisBusy) return;
    const board = gameFrom(g, step);
    if (board.isGameOver()) {
      const result = terminalReviewPosition(board);
      if (step === 0) g.startingAnalysis = result;
      else (g.analysis ||= [])[step-1] = result;
      scheduleSave();
      render();
      return;
    }
    startReviewAnalysis(gameIndex, step, mode, board);
  }, step === current ? 120 : 150);
}
function openReviewMoves() {
  const dialog = $('#review-moves-dialog'), list = $('#review-moves-list');
  const source = $('.review-room .review-move-list');
  if (!source || !dialog || dialog.open) return;
  list.replaceChildren(...Array.from(source.childNodes, node => node.cloneNode(true)));
  const earlier = $('#review-earlier-moves'), later = $('#review-later-moves');
  const pageState = () => {
    earlier.disabled = list.scrollTop <= 1;
    later.disabled = list.scrollTop >= list.scrollHeight - list.clientHeight - 1;
  };
  const page = direction => {
    list.scrollTop += direction * Math.max(1, list.clientHeight - 40);
    pageState();
  };
  earlier.onclick = () => page(-1);
  later.onclick = () => page(1);
  list.onscroll = pageState;
  list.onclick = event => {
    const button = event.target.closest('[data-review-step]');
    if (!button) return;
    dialog.close();
    setReviewStep(Number(button.dataset.reviewStep), false);
  };
  $('#review-hide-moves').onclick = () => dialog.close();
  dialog.onclose = () => $('#review-show-moves')?.focus({preventScroll: true});
  dialog.showModal();
  const current = list.querySelector('[aria-current=step]');
  list.scrollTop = current ? current.offsetTop - (list.clientHeight - current.offsetHeight) / 2 : 0;
  pageState();
}
function bindReview(){updateReviewRewardStatus();if($('#review-alternative'))$('#review-alternative').onclick=()=>setReviewStep(Math.max(0,gameStep-1));
  $$('[data-open-game]').forEach(b=>b.onclick=()=>{cancelReviewAnalysis();resetReviewVariation();reviewActivity=null;reviewGameIndex=Number(b.dataset.openGame);gameStep=0;reviewAnalyzeAll=true;go('games')});
  if($('#all-games'))$('#all-games').onclick=()=>{if(requestReviewExit('games-list'))return;cancelReviewAnalysis();resetReviewVariation();reviewActivity=null;reviewGameIndex=null;render()};
  if($('#review-show-moves'))$('#review-show-moves').onclick=openReviewMoves;
  $$('.review-room [data-review-step]').forEach(button=>button.onclick=()=>setReviewStep(Number(button.dataset.reviewStep), false));

  if($('#review-return'))$('#review-return').onclick=()=>setReviewStep(gameStep);
  if($('#review-play-best'))$('#review-play-best').onclick=()=>{
    const game=state.games[reviewGameIndex], move=reviewSuggestion(reviewPosition(game),currentReviewAnalysis(game));
    if(move)playReviewMove(move);
  };
  if($('#game-prev'))$('#game-prev').onclick=undoReviewMove;
  if($('#game-next'))$('#game-next').onclick=()=>setReviewStep(gameStep+1);
  if($('#game-jump'))$('#game-jump').onchange=e=>setReviewStep(Number(e.target.value));
  if($('#claim-rapid-win'))$('#claim-rapid-win').onclick=()=>{
    const game=(state.games||[])[reviewGameIndex];
    if(!canClaimSavedRapidWin(game))return render();
    completeDailyGoal('rapid');
    render();
  };
  if($('#complete-review'))$('#complete-review').onclick=()=>completeGameReview({ finish: true });
  if($('#analyze-move'))$('#analyze-move').onclick=()=>{if(analysisBusy)return;startReviewAnalysis(reviewGameIndex,gameStep)};
  if(view==='games'&&reviewGameIndex!=null)queueReviewAnalysis(reviewGameIndex);
}
function trainingCoach(){if(!state.trainingCoach){const coaches=Object.values(state.coach||newCoach(currentRating()));state.trainingCoach={...coaches[0],target:Math.round(coaches.reduce((n,c)=>n+c.target,0)/coaches.length),fast:0,struggles:0,total:0,solved:0};state.trainingBaseline=state.trainingCoach.target}return state.trainingCoach}
function adjustChallenge(delta){if(state.active?.trophyRun?.valid){state.active.trophyRun.valid=false;save();toast('Difficulty changed. This trophy run no longer counts.');}const c=trainingCoach();const previous=state.active?.puzzle?puzzleMap.get(state.active.puzzle.id)?.rating:null;c.target=clamp((delta>0?Math.max(c.target,previous||0):Math.min(c.target,previous||c.target))+delta,400,2500);c.fast=0;c.struggles=0;c.reason='You adjusted the challenge. Automatic adjustment is still on.';state.challengeDirection=delta>0?'up':'down';if(state.active?.puzzle&&!state.active.puzzle.done&&!state.active.puzzle.moves.length&&!state.active.puzzle.mistakes.length&&!state.active.puzzle.hints){newPuzzle();}save();render();toast('Next fresh puzzle targets '+c.target+'. Automatic adjustment stays on.')}
function chooseTrainingPuzzle(skill){const c=trainingCoach(),seen=new Set(state.seen),positions=new Set(state.seenPositions),fresh=bank.filter(p=>p.skill===skill&&!seen.has(p.id)&&!positions.has(positionKey(p.fen)));const directed=state.challengeDirection==='up'?fresh.filter(p=>p.rating>=c.target):state.challengeDirection==='down'?fresh.filter(p=>p.rating<=c.target):fresh;return pickPuzzle(directed.length?directed:fresh,skill,c.target,[],[])}
function improvementHTML(){const c=trainingCoach(),results=state.sessions.filter(s=>s.version===2).flatMap(s=>s.results).concat(state.active?.results||[]),last=results.slice(-10),previous=results.slice(-20,-10),rate=a=>a.length?Math.round(a.filter(r=>r.clean).length/a.length*100):0;const rating=currentRating(),start=state.profile?.startRating,goal=state.profile?.goal||1500;return `<div class="panel section-space"><div class="row wrap"><h2>Your progress</h2><span class="badge">Automatic difficulty on</span></div><p><b>Puzzle target ${fmt(c.target)}</b> · ${c.target-(state.trainingBaseline||c.target)>=0?'+':''}${c.target-(state.trainingBaseline||c.target)} since tracking began</p><p class="fine">${last.length?`${rate(last)}% clean solves in your last ${last.length} puzzle${last.length===1?'':'s'}${previous.length?` · ${rate(last)-rate(previous)>=0?'+':''}${rate(last)-rate(previous)} percentage points versus the previous ${previous.length}`:''}.`:'Solve a few puzzles to start your trend.'} ${esc(c.reason)}</p>${rating!=null?`<div class="progress-track"><span style="width:${progressPercent()}%"></span></div><p class="fine">Game rating ${fmt(rating)} → goal ${fmt(goal)} · ${Math.max(0,goal-rating)} points to go${start!=null?` · ${rating-start>=0?'+':''}${rating-start} from your starting rating`:''}.</p>`:`<p class="fine">Goal: ${fmt(goal)} game rating. Add a game rating when you have one.</p>`}<p class="fine muted">Puzzle progress and computer results do not automatically change your game rating.</p></div>`}
if($('#global-settings'))$('#global-settings').onclick=openGameSettings;$$('nav button').forEach(b=>b.onclick=b.dataset.view?()=>go(b.dataset.view):null);$('#section-nav').addEventListener('click',event=>{const button=event.target.closest('button[data-view]');if(button)go(button.dataset.view)});$$('.primary-nav [data-nav-group]').forEach(b=>b.onclick=()=>go(NAV_GROUPS[b.dataset.navGroup].defaultView));$('.brand').onclick=e=>{e.preventDefault();go('dashboard')};$('#export').onclick=exportData;$('#import').onchange=importData;$('#cancel-promotion').onclick=()=>{pendingPromotion=null;$('#promotion').close()};document.addEventListener('pointerdown',()=>{lastRatingInteraction=Date.now()},{passive:true,capture:true});
document.addEventListener('keydown',()=>{lastRatingInteraction=Date.now()},true);
document.addEventListener('visibilitychange',()=>{
  flushTime();
  lastTick=Date.now();
  if (document.hidden) {
    pauseRatingAnalysis();
    if (pendingSave !== null) save();
  } else queueRatingAnalysis();
});
window.addEventListener('pagehide',()=>{settleMatch();flushTime();if(pendingSave!==null)save()});
$('#game-settings-dialog').addEventListener('close',queueRatingAnalysis);
setInterval(()=>{if(view==='game'&&state.match?.clock&&!state.match.result&&!state.match.paused){if(settleClock(state.match)){stopEngine();recordGame();save();render()}else{const w=$('#white-clock'),b=$('#black-clock');if(w)w.textContent=clockDisplay(state.match.clock.w);if(b)b.textContent=clockDisplay(state.match.clock.b);updateLowTimeWarning()}}if(view==='arena-live'&&arenaMatch&&!arenaMatch.paused&&!arenaMatch.result){if(tickArena())render();else{const w=$('#arena-white-clock'),b=$('#arena-black-clock');if(w)w.textContent=arenaMatch.clock?clockDisplay(arenaMatch.clock.w):'Untimed';if(b)b.textContent=arenaMatch.clock?clockDisplay(arenaMatch.clock.b):'Untimed'}}},50);setInterval(()=>{const day=dailyChecklistKey();todayGoals(state,day);if(day!==displayedChecklistDay){displayedChecklistDay=day;restoreChecklist();if(['dashboard','checklist','streak','coins'].includes(view))render()}if(state.match&&!state.match.result&&!state.match.paused){const ended=settleMatch();if(view==='game'){if(ended)render();else{if($('#white-clock'))$('#white-clock').textContent=state.match.clock?clockDisplay(state.match.clock.w):'Untimed';if($('#black-clock'))$('#black-clock').textContent=state.match.clock?clockDisplay(state.match.clock.b):'Untimed'}}}flushTime();if($('#session-time')&&state.active)$('#session-time').textContent=duration(state.active.seconds);if($('#puzzle-time')&&state.active?.puzzle)$('#puzzle-time').textContent=relativeTime(state.active.puzzle.seconds)},1000);
setInterval(prepareLiveReview, 400);
setInterval(updateNewYearCountdown, 1000);
setInterval(() => {
  if (view !== 'games' || !reviewActivity) return;
  tickReviewActivity();
  updateReviewRewardStatus();
}, 250);
document.addEventListener('visibilitychange', () => {
  if (!reviewActivity) return;
  if (document.hidden) reviewActivity.lastAction = -Infinity;
  reviewActivity.lastTick = performance.now();
});
window.addEventListener('blur', () => {
  if (reviewActivity) reviewActivity.lastAction = -Infinity;
});

let displayedRewardDay = rewardDate();
function clearExpiredNewBadges() {
  const now = Date.now();
  for (const badge of $$('[data-new-badge-until]')) {
    if (now >= Number(badge.dataset.newBadgeUntil)) badge.remove();
  }
  if (!januaryTrialActive()) {
    const game = $('#game-level');
    const arena = $('#arena-white');
    if (game?.querySelector('option[value="43"]')) refreshBotSelect(game, setupControl('time-control', 'game'));
    if (arena?.querySelector('option[value="43"]')) refreshArenaBotChoices(setupControl('arena-control', 'arena'));
  }

}
document.addEventListener('visibilitychange', clearExpiredNewBadges);
if (januaryTrialActive()) setTimeout(clearExpiredNewBadges, januaryTrialEnds - Date.now());
setInterval(() => {
  clearExpiredNewBadges();
  const date = rewardDate();
  if (date === displayedRewardDay) return;
  displayedRewardDay = date;
  const game = $('#game-level');
  if (game && ['recommended','custom'].includes(botListMode)) refreshBotSelect(game, setupControl('time-control', 'game'));
  if (view === MONTHLY_GAME || ['challenge', 'coins', 'store'].includes(view) ||
      (view === 'game' && state.match?.challengeRound === 'rematch')) render();
}, 1000);
window.addEventListener('storage', event => {
  if (event.key !== walletStorageKey) return;
  if ([MONTHLY_GAME, 'challenge', 'coins', 'store', 'streak'].includes(view)) render();
  if (view === 'game' && !state.match) render();
});
const RELEASE_NOTES_URL = 'release-notes.json';
let pendingReleaseNotes;
function loadReleaseNotes() {
  pendingReleaseNotes ??= fetch(RELEASE_NOTES_URL, {cache:'no-cache'})
    .then(response => response.ok ? response.json() : null)
    .catch(() => null)
    .finally(() => { pendingReleaseNotes = null; });
  return pendingReleaseNotes;
}
async function openReleaseNotes(automatic = false) {
  const dialog = $('#release-notes-dialog');
  const blocked = () => dialog.open || $('dialog[open]') || (automatic &&
    (!state.profile || state.showReleaseNotes === false || view !== 'dashboard' ||
     (state.match && !state.match.result)));
  if (blocked()) return;
  const note = await loadReleaseNotes();
  if (blocked()) return;
  const today = rewardDate();
  const current = note?.date === today && Number.isSafeInteger(note.revision) &&
    note.revision > 0 && Array.isArray(note.items) && note.items.length > 0 &&
    note.items.every(item => typeof item === 'string' && item.trim());
  const key = current ? today + '-r' + note.revision : null;
  if (automatic && (!current || state.seenReleaseNotes === key)) return;

  const status = $('#release-notes-status');
  const list = $('#release-notes-items');
  status.textContent = current
    ? new Date(today + 'T12:00:00Z').toLocaleDateString('en-US', {
        dateStyle:'long', timeZone:'America/Chicago',
      })
    : 'No new updates today.';
  list.replaceChildren(...(current ? note.items.map(item => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }) : []));
  list.hidden = !current;
  dialog.showModal();
  if (current && state.seenReleaseNotes !== key) {
    state.seenReleaseNotes = key;
    save();
  }
}

function welcomePro() {
  pauseRatingAnalysis();
  openProWelcome(() => {
    queueRatingAnalysis();
    if (view === 'dashboard') openReleaseNotes(true);
  });
}

const initialInvite = await loadMembershipInvite();
inviteMembership = initialInvite.active;
if (initialInvite.openedInvite) welcomePro();

window.addEventListener('hashchange', async () => {
  if (!new URLSearchParams(location.hash.slice(1)).has('membership-invite')) return;
  const invite = await loadMembershipInvite();
  if (invite.openedInvite) {
    inviteMembership = true;
    render();
    welcomePro();
  } else {
    toast('This membership invite is invalid.');
  }
});

async function loadTrainingData(path){
 const response=await fetch(path,{cache:'no-cache'});
 if(!response.ok)throw Error(path+' returned '+response.status);
 const records=await response.json();
 if(!Array.isArray(records))throw Error(path+' did not contain a list');
 return records;
}

const [puzzles,lessons]=await Promise.allSettled([
 loadTrainingData('puzzles.json'),loadTrainingData('legacy-lessons.json'),
]);
if(puzzles.status==='fulfilled'){
 bank=puzzles.value;
 puzzleMap=new Map(bank.map(puzzle=>[puzzle.id,puzzle]));
 if(state.active&&!puzzleMap.has(state.active.puzzle?.id))state.active=null;
}else console.error('Chess Daily puzzle data',puzzles.reason);
if(lessons.status==='fulfilled')legacy=lessons.value;
else console.error('Chess Daily legacy lessons',lessons.reason);
if(state.coach&&!state.extraChallenge){for(const c of Object.values(state.coach))c.target=Math.min(2500,c.target+150);state.extraChallenge=true;save();}if(state.profile&&!state.coach)state.coach=newCoach(currentRating());if(state.coach&&!state.challengeUplift){for(const c of Object.values(state.coach)){c.target=Math.min(2500,c.target+250);c.reason='A higher starting challenge, as requested. Your results will guide the next steps.'}state.challengeUplift=true;save();}
trainingCoach();
endTemporaryPauseOnOpen();
if(state.match){
 try{
  const position=match();
  state.match.level=Number(state.match.level)||2;
  state.match.turn=position.turn();
  settleMatch();
 }catch(error){
  console.error('Chess Daily saved game',error);
  state.unrestoredMatch=state.match;
  state.match=null;
 }
}
try { await recoverTournamentResults(); } catch { toast('Your browser could not save tournament progress.'); }
restoreChecklist();
$('#resume-saved-game').onclick=()=>finishSavedGameChoice(true);
$('#discard-saved-game').onclick=()=>finishSavedGameChoice(false);
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  endTemporaryPauseOnOpen();
  if(view==='game'&&!state.match)go('dashboard');
  else render();
  openSavedGamePrompt();
});
render();
if(!openSavedGamePrompt())openReleaseNotes(true);
if(puzzles.status==='rejected')toast('Puzzles could not load. You can still play a bot. Reload to retry puzzles.');

document.addEventListener('pointerdown',e=>{
 if(dragGesture||e.isPrimary===false||e.button!==0)return;
 const square=e.target.closest('.square[data-square]');
 handledTouchBoard=null;
 if(e.pointerType==='touch'&&square){
  touchPress={pointer:e.pointerId,square,x:e.clientX,y:e.clientY};
 }
 const image=square?.querySelector('img');
 if(!image)return;
 const puzzleReview=view==='review'&&review;
 const reviewGame=view==='games'?state.games?.[reviewGameIndex]:null;
 const openingPreview = view === 'dashboard' || view === MONTHLY_GAME;
 const game=openingPreview?new Chess():puzzleReview?puzzleReviewPosition():reviewGame?reviewPosition(reviewGame):view==='game'?(state.match?gameBoardPosition(state.match,match()):new Chess()):(view==='training'||view==='challenge-pack')?activeGame(currentPuzzle()):view==='learn'&&lessonState?.phase==='try'?(lessonState.waiting?lessonPremovePosition():lessonBoard()):view==='endgame-demo'&&endgameDemo?.phase==='try'?endgamePracticeBoard():null;
 if(!game)return;
 const color=puzzleReview||reviewGame?game.turn():openingPreview||view==='game'||view==='learn'||view==='endgame-demo'?'w':new Chess(puzzleMap.get(currentPuzzle().id).fen).turn();
 const from=square.dataset.square, held=game.get(from);
 if(held?.color!==color)return;
 const rect=image.getBoundingClientRect(),ghost=image.cloneNode();
 ghost.className='drag-piece';
 if(!(image.complete&&image.naturalWidth>0))ghost.src=pieceFallbackSource(held.color,held.type);
 ghost.style.width=rect.width+'px';
 ghost.style.height=rect.height+'px';
 dragGesture={preview:ghost,left:rect.left,top:rect.top,centerX:rect.left+rect.width/2,centerY:rect.top+rect.height/2,from,piece:held.type,x:e.clientX,y:e.clientY,board:square.closest('.board'),square,pointer:e.pointerId};
 const gesture=dragGesture;
 try{square.setPointerCapture(e.pointerId)}catch{}
 ghost.decode().then(()=>{
  if(dragGesture!==gesture)return;
  gesture.previewReady=true;
  hideDragSource(gesture);
 },()=>{});
});
// A second mouse button can emit mousedown without another pointerdown.
document.addEventListener('mousedown',event=>{
 if(event.button!==2||!dragGesture)return;
 event.preventDefault();
 event.stopImmediatePropagation();
 cancelPieceDrag();
},true);
document.addEventListener('pointermove',e=>{
 const d=dragGesture;
 if(!d||d.pointer!==e.pointerId)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.ghost&&dx===0&&dy===0)return;
 const ghost=d.preview;
 ghost.style.transform=`translate3d(${d.left+dx}px,${d.top+dy}px,0)`;
 if(!d.ghost){
  d.ghost=ghost;
  document.body.append(ghost);
  hideDragSource(d);
 }
 e.preventDefault();
},{passive:false});
function cancelPieceDrag(){touchPress=null;clearDrag();gameSelection=null;selectedSquare=null;suppressBoardClick=true;setTimeout(()=>suppressBoardClick=false,0);if(view==='game'&&state.match){clearPremoves(state.match);save()}if(view==='game'&&!state.match&&$('#game-level'))updateGameSetupPreview($('#game-level').value);else render()}
document.addEventListener('contextmenu',event=>{
 if(dragGesture){event.preventDefault();cancelPieceDrag();return}
 if(event.target.closest?.('[data-board-annotations="puzzle"], .review-arrow-board')||computerAnnotationsEnabled()&&event.target.closest?.('[data-board-annotations]')){event.preventDefault();return}
 if(event.target.closest?.('.board')){event.preventDefault();cancelPieceDrag()}
},true);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&dragGesture){event.preventDefault();cancelPieceDrag()}});
function hideDragSource(d){
 if(!d.ghost||!d.previewReady)return;
 const origin=d.board.querySelector(`[data-square="${d.from}"]`);
 if(!origin)return;
 d.hiddenSquare?.classList.remove('drag-origin');
 d.hiddenSquare=origin;
 origin.classList.add('drag-origin');
 for(const animation of origin.querySelector('img')?.getAnimations?.()||[])animation.cancel();
}
function clearDrag(){
 const d=dragGesture;
 dragGesture=null;
 if(d){
  d.ghost?.remove();
  d.hiddenSquare?.classList.remove('drag-origin');
  if(d.square.hasPointerCapture(d.pointer))d.square.releasePointerCapture(d.pointer);
 }
 return d;
}
function handleOpeningSquare(square) {
 const setup = view === 'game';
 const monthly = view === MONTHLY_GAME;
 const enabled = setup ? state.homeQuickPlay !== false && !state.match
   : monthly ? canQuickPlayMonthlyBot() : canQuickPlayFromHome();
 if (!enabled) return;
 const board = new Chess();
 if (!(dragDropInProgress && selectedSquare) && board.get(square)?.color === 'w') {
  selectedSquare = selectedSquare === square ? null : square;
  if (setup) updateGameSetupPreview($('#game-level').value);
  else render();
  return;
 }
 if (!selectedSquare) return;
 const move = board.moves({ square: selectedSquare, verbose: true }).find(move => move.to === square);
 if (!move) return sound('invalid');
 const openingMove = { from: move.from, to: move.to };
 if (setup) return startMatch(null, openingMove);
 if (monthly) return startMonthlyBot(false, openingMove);
 const game = makeMatch(homeBotLevel(), '10');
 commitMove(game, openingMove, game.runningSince);
 const recentOpponents = Array.isArray(state.homeQuickPlayOpponents) ? state.homeQuickPlayOpponents : [state.lastHomeBotLevel];
 state.homeQuickPlayOpponents = [...recentOpponents.slice(-1), game.level];
 state.lastHomeBotLevel = game.level;
 beginMatch(game);
}
function handleBoardSquare(square){
 if(view==='dashboard'||view===MONTHLY_GAME||(view==='game'&&!state.match))handleOpeningSquare(square);
 else if(view==='game') {
  if (dynamiteArmed) useDynamite(square);
  else handleGameSquare(square);
 }
 else if(view==='games')handleReviewSquare(square);
 else if(view==='review'&&review)handleAnalysisSquare(square,puzzleReviewPosition(),tryPuzzleReviewMove);
 else if(view==='training'||view==='challenge-pack')trySquare(square);
 else if(view==='learn')lessonSquare(square);
 else if(view==='endgame-demo')endgameTrySquare(square);
}
function dragDestination(d,event){
 const squareAt=(x,y)=>{
  const square=document.elementFromPoint(x,y)?.closest('.square[data-square]');
  return square?.closest('.board')===d.board?square:null;
 };
 // Use the dragged piece's position at release, even without a final pointermove.
 const x=event.clientX+d.centerX-d.x;
 const y=event.clientY+d.centerY-d.y;
 return squareAt(x,y)||squareAt(event.clientX,event.clientY);
}
document.addEventListener('pointerup',e=>{
 if(e.button!==0){
  if(dragGesture?.pointer===e.pointerId){e.preventDefault();cancelPieceDrag()}
  return;
 }
 const press=e.pointerType==='touch'&&touchPress?.pointer===e.pointerId?touchPress:null;
 if(press)touchPress=null;
 const d=dragGesture?.pointer===e.pointerId?clearDrag():null;
 if(press){
  // A touch is complete at release, even when the browser omits its click.
  handledTouchBoard=press.square.closest('.board');
  const distance=Math.hypot(e.clientX-press.x,e.clientY-press.y);
  const released=document.elementFromPoint(e.clientX,e.clientY);
  if(distance<=6&&released?.closest('.square[data-square]')===press.square){
   handleBoardSquare(press.square.dataset.square);
   return;
  }
 }
 if(!d)return;
 const destination=dragDestination(d,e);
 // A quick release can reach another square before any pointermove is delivered.
 const moved=Math.hypot(e.clientX-d.x,e.clientY-d.y)>6;
 if(!moved&&(!destination||destination===d.square))return;
 suppressBoardClick=true;
 setTimeout(()=>suppressBoardClick=false,0);
 if(!destination||destination.dataset.square===d.from)return;
 dragDropInProgress=true;
 try{
  if(view==='game'&&state.match)gameSelection=d.from;
  else selectedSquare=d.from;
  handleBoardSquare(destination.dataset.square);
 }finally{dragDropInProgress=false}
});
document.addEventListener('pointercancel',e=>{
 if(touchPress?.pointer===e.pointerId)touchPress=null;
 if(dragGesture?.pointer===e.pointerId)clearDrag();
});
window.addEventListener('blur',()=>{
 touchPress=null;
 clearDrag();
});
document.addEventListener('click',e=>{
 const square=e.target.closest('.board .square[data-square]');
 if(!square)return;
 const followsTouch=handledTouchBoard===square.closest('.board')&&(e.detail>0||e.pointerType==='touch');
 if(followsTouch||suppressBoardClick){e.preventDefault();e.stopImmediatePropagation();return}
 handleBoardSquare(square.dataset.square);
},true);
document.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key)||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;const target=event.target;if(document.querySelector('dialog[open]')||target?.closest?.('input,textarea,select,summary,[contenteditable]')||target?.isContentEditable)return;const delta=event.key==='ArrowRight'?1:-1;if(view==='game'&&state.match){event.preventDefault();browseLiveHistory(delta)}else if(view==='games'&&reviewGameIndex!=null){event.preventDefault();const total=state.games?.[reviewGameIndex]?.moves?.length||0;if(reviewVariation.length){if(delta<0)undoReviewMove()}else setReviewStep(clamp(gameStep+delta,0,total))}else if(view==='training'&&state.active?.stage==='puzzles'){event.preventDefault();browsePuzzleMoves(delta)}else if(view==='review'&&review){event.preventDefault();changePuzzleReviewStep(delta)}});

// Animate only a single forward move on the same board position.
function boardSlide(oldBoard,newBoard){
 if (dragDropInProgress || !['game','arena-live','games'].includes(view) || !oldBoard.dataset.fen || oldBoard.dataset.fen!==newBoard.dataset.before || !newBoard.dataset.from || !newBoard.dataset.to) return null;
 return {from:newBoard.dataset.from,to:newBoard.dataset.to,flags:newBoard.dataset.flags};
}
function animateBoardSlide(board,move){
 if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const squares=[...board.children];
 const square=name=>squares.find(el=>el.getAttribute('aria-label')?.startsWith(name+','));
 const slide=(from,to)=>{const source=square(from),target=square(to),piece=target?.querySelector('.piece-img');if(!source||!target||!piece)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();target.style.zIndex='10';const animation=piece.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'translate(0,0)'}],{duration:120,easing:'ease-out'});animation.finished.then(()=>{target.style.zIndex=''},()=>{target.style.zIndex=''})};
 slide(move.from,move.to);
 if(move.flags?.includes('k'))slide('h'+move.from[1],'f'+move.from[1]);
 if(move.flags?.includes('q'))slide('a'+move.from[1],'d'+move.from[1]);
}

function effectivePieceTheme() {
  if(randomThemesEnabled&&dailyThemeChoice?.pieces)return dailyThemeChoice.pieces;
  return Object.hasOwn(allowedThemes(pieceThemes, FREE_PIECES), pieceTheme) ? pieceTheme : 'classic';
}
function effectiveBoardTheme() {
  if(randomThemesEnabled&&dailyThemeChoice?.board)return dailyThemeChoice.board;
  return Object.hasOwn(allowedThemes(boardThemes, FREE_BOARDS), boardTheme) ? boardTheme : 'green';
}
function updateSettingsPreview(){const preview=$('#settings-preview');if(!preview)return;const chess=new Chess();preview.innerHTML=[...'87654321'].flatMap(r=>[...'abcdefgh'].map(f=>{const sq=f+r,p=chess.get(sq);const image=p?`<img src="${pieceImageSource(pieceURL(effectivePieceTheme(),p.color,p.type))}" alt="">`:'';return `<span class="square ${chess.squareColor(sq)==='dark'?'dark':''}">${image}</span>`})).join('')}
function victorySettingsHTML() {
  return `<fieldset class="settings-field" id="settings-victory-effects">
    <legend>Victory FX</legend>
    <p class="fine muted">Choose and preview a celebration for your wins.</p>
    ${settingsPicker('settings-victory-effect','Celebration',victoryEffects,victoryStyle)}
    <div class="victory-preview" aria-hidden="true">You won!</div>
    <div class="row wrap">
      <button class="button secondary" type="button" id="preview-victory-effect">Preview</button>
      <button class="button primary" type="button" id="toggle-victory-effects">${victoryEffect === 'off' ? 'Turn on Victory FX' : 'Turn off Victory FX'}</button>
    </div>
    <small id="victory-effect-status" role="status">${victoryEffect === 'off' ? 'Victory FX is off.' : victoryEffects[victoryEffect] + ' is on.'}</small>
  </fieldset>`;
}

function bindVictorySettings(panel) {
  const picker = panel.querySelector('#settings-victory-effect');
  const preview = panel.querySelector('.victory-preview');
  const toggle = panel.querySelector('#toggle-victory-effects');
  const status = panel.querySelector('#victory-effect-status');
  function update(previewStyle) {
    try {
      localStorage.setItem('chess-victory-style', victoryStyle);
      localStorage.setItem('chess-victory-effect', victoryEffect);
    } catch {}
    const enabled = victoryEffect !== 'off';
    toggle.textContent = enabled ? 'Turn off Victory FX' : 'Turn on Victory FX';
    status.textContent = enabled ? victoryEffects[victoryEffect] + ' is on.' : 'Victory FX is off.';
    if (previewStyle && !celebrateVictory(victoryStyle, preview)) {
      status.textContent += ' Animation is disabled by your reduced motion setting.';
    }
  }
  picker.onchange = () => {
    victoryStyle = picker.value;
    if (victoryEffect !== 'off') victoryEffect = victoryStyle;
    update(true);
  };
  panel.querySelector('#preview-victory-effect').onclick = () => update(true);
  toggle.onclick = () => {
    const turningOn = victoryEffect === 'off';
    victoryEffect = turningOn ? victoryStyle : 'off';
    update(turningOn);
  };
}

function bindSettingsTabs(dialog, initialSection) {
 const tabs = [...dialog.querySelectorAll('[role="tab"]')];
 const panels = [...dialog.querySelectorAll('[role="tabpanel"]')];
 let scrollFrame = null;
 function reveal(tab) {
   if (typeof tab.closest !== 'function') return;
   const tabList = tab.closest('[role="tablist"]');
   if (!tabList) return;
   requestAnimationFrame(() => {
     const listRect = tabList.getBoundingClientRect();
     const tabRect = tab.getBoundingClientRect();
     if (!listRect.width) return;
     const centeredLeft = tabList.scrollLeft + tabRect.left - listRect.left + tabRect.width / 2 - tabList.clientWidth / 2;
     const maxLeft = tabList.scrollWidth - tabList.clientWidth;
     const targetLeft = Math.max(0, Math.min(centeredLeft, maxLeft));
     if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
     if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
       tabList.scrollLeft = targetLeft;
       scrollFrame = null;
       return;
     }
     const startLeft = tabList.scrollLeft;
     const distance = targetLeft - startLeft;
     if (Math.abs(distance) < 1) return;
     const startTime = performance.now();
     const duration = 560;
     const animate = now => {
       const progress = Math.min(1, (now - startTime) / duration);
       const eased = progress < 0.5
         ? 4 * progress * progress * progress
         : 1 - Math.pow(-2 * progress + 2, 3) / 2;
       tabList.scrollLeft = startLeft + distance * eased;
       if (progress < 1) scrollFrame = requestAnimationFrame(animate);
       else scrollFrame = null;
     };
     scrollFrame = requestAnimationFrame(animate);
   });
 }
 function select(tab) {
   tabs.forEach(button => {
     const selected = button === tab;
     button.setAttribute('aria-selected', String(selected));
     button.tabIndex = selected ? 0 : -1;
   });
   panels.forEach(panel => {
     panel.hidden = panel.id !== tab.getAttribute('aria-controls');
     if (panel.hidden) panel.querySelectorAll('details[open]').forEach(picker => { picker.open = false; });
   });
   reveal(tab);
 }
 tabs.forEach((tab, index) => {
   tab.onclick = () => select(tab);
   tab.onkeydown = event => {
     const next = {
       ArrowLeft: (index + tabs.length - 1) % tabs.length,
       ArrowRight: (index + 1) % tabs.length,
       Home: 0,
       End: tabs.length - 1,
     }[event.key];
     if (next === undefined) return;
     event.preventDefault();
     select(tabs[next]);
     tabs[next].focus();
   };
 });
 const initialTab = tabs.find(tab => tab.id === 'settings-tab-' + initialSection) || tabs[0];
 select(initialTab);
 return initialTab;
}

function openGameSettings(section){
 const dialog=$('#game-settings-dialog');
 if (dialog.open) return;
 pauseRatingAnalysis();
 const sections = [
   ['pieces', 'Pieces &amp; Board', `
     ${settingsPicker('settings-pieces','Pieces',allowedThemes(pieceThemes,FREE_PIECES),effectivePieceTheme())}
     ${settingsPicker('settings-board','Board color',allowedThemes(boardThemes,FREE_BOARDS),effectiveBoardTheme())}
     <div class="settings-preview-wrap"><div class="settings-preview" id="settings-preview" role="img" aria-label="Preview of the selected board and pieces"></div></div>
     <label class="inline-check settings-random-check"><input type="checkbox" id="settings-random-themes" ${randomThemesEnabled?'checked':''}><span><b>Random boards and pieces</b><small>Choose a new owned board and piece set each day. They cycle through combinations before repeating.</small></span></label>
     <button class="button secondary settings-dislike-theme" id="settings-dislike-theme" type="button" ${randomThemesEnabled?'':'disabled'}>Dislike today’s board &amp; pieces</button>
   `],
   ['victory', 'Winning Effects', `
     ${hasProExtra('victory_effects') ? victorySettingsHTML() : '<p>Unlock Victory FX in the Store to choose a winning effect.</p>'}
   `],
   ['gameplay', 'Gameplay', `
     <label class="settings-toggle"><input type="checkbox" id="settings-sounds" ${soundEffectsEnabled?'checked':''}> <span>Sound effects<small>Move sounds, game results, and low-time alerts.</small></span></label>
     <label class="settings-toggle"><input type="checkbox" id="settings-bot-boards" ${botBoardsEnabled?'':'checked'}> <span>Use my board and pieces with themed bots<small>Applies when you play against a bot.</small></span></label>
     <label class="settings-toggle"><input type="checkbox" id="settings-arena-themes" ${arenaThemes?'checked':''}> <span>Split board in Bot Arena<small>Each bot gets four ranks and keeps its pieces across the board. Turn off to use your own board and pieces.</small></span></label>
     <label class="settings-toggle"><input type="checkbox" id="settings-power-ups" ${powerUpsEnabled?'checked':''}> <span>Casual power-ups<small>Show power-ups in the Store and in regular bot games.</small></span></label>
     <label class="settings-toggle"><input type="checkbox" id="settings-premoves" ${premovesEnabled?'checked':''}> <span>Enable premoves<small>Queue multiple moves while the computer is thinking. Each plays only if it is still legal.</small></span></label>
     <label class="settings-toggle"><input type="checkbox" id="settings-quick-play" ${state.homeQuickPlay!==false?'checked':''} aria-labelledby="quick-play-label" aria-describedby="quick-play-help"> <span><span id="quick-play-label">Quick Play</span><small id="quick-play-help">Move on the preview board to start a game in Play Computer or Bot of the Month. On the Board home layout, start a 10-minute game against a bot near your level.</small></span></label>
     ${settingsPicker('settings-lesson-start','Start lessons',{watch:'Play the example first',practice:'Skip to practice'},lessonStartMode)}${demonstrationSpeedHTML('settings-demonstration-speed')}
   `],
   ['bots', 'Bot List', `
     ${settingsPicker('settings-bot-list','Bots shown',botListLabels,botListMode)}
     ${botSearchHTML('settings', true)}
     <p class="fine">Recommended updates to match your rating and the selected clock. New bots shows the latest releases, even after their NEW badge expires.</p>
     <div class="bot-count-settings">${[['recommended','Recommended bots'],['new','New bots']].map(([mode,label])=>`
       <label class="settings-field bot-count-setting" for="settings-bot-count-${mode}"><span>${label}: <output id="settings-bot-count-${mode}-value" for="settings-bot-count-${mode}">${botListSize(mode)}</output></span>
       <input id="settings-bot-count-${mode}" type="range" min="3" max="10" step="1" value="${botListSize(mode)}"></label>`).join('')}</div>
   `],
   ['ranking', 'Ranking', `
     <fieldset class="settings-field"><legend>Your rating &amp; goal</legend><p class="fine muted">Starting estimate: ${ratingStartingPoint()==null?'not set':fmt(ratingStartingPoint())}. Your playing estimate updates from your games.</p><label class="settings-field" for="settings-rating-goal">The rating you’re working toward<input id="settings-rating-goal" type="number" min="100" max="3500" step="1" value="${state.profile?.goal||1500}"></label><button class="button secondary" id="settings-save-rating" type="button">Save goal</button><small id="settings-rating-status" role="status"></small></fieldset>
   `],
   ['review', 'Game Review', `
     ${settingsPicker('settings-review-mode','Stockfish analysis',Object.fromEntries(Object.entries(reviewModes).map(([key, mode]) => [key, mode.label])),reviewMode())}
     <p class="fine"><b>Quick</b> checks a sample across the game and any move you select.</p>
     <p class="fine"><b>Normal</b> checks every move with a moderate search.</p>
     <p class="fine"><b>Think Hard</b> spends longer on every move for a deeper review.</p>
   `],
   ['puzzles', 'Puzzles', `
     <label class="settings-field" for="settings-puzzle-delay">Next puzzle delay: <span id="settings-puzzle-delay-value">${puzzleDelaySeconds} seconds</span><input type="range" id="settings-puzzle-delay" min="0" max="5" step="1" value="${puzzleDelaySeconds}"><small>0 seconds moves on immediately. Choose more time to review the puzzle.</small></label>
   `],
   ['layout', 'Layout', `
     ${settingsPicker('settings-layout','Your layout',{auto:'Auto (recommended)',iphone:'iPhone',ipad:'iPad',computer:'Computer'},layoutMode)}<p class="fine muted">Auto fits the layout to your screen. Choose a device to use that layout instead.</p>
     ${settingsPicker('settings-home-style','Home page',{checklist:'Checklist',board:'Board'},homePageStyle())}
     ${settingsPicker('settings-appearance','Appearance',{system:'System default',light:'Light',dark:'Dark'},appearanceMode)}
     <div class="settings-field release-notes-settings"><label class="settings-toggle"><input type="checkbox" id="settings-release-notes" ${state.showReleaseNotes!==false?'checked':''}> <span>Show new feature announcements<small>Show today’s release note when Chess Daily has new updates.</small></span></label><button class="button secondary small" type="button" id="settings-open-release-notes">See what’s new</button></div>
     ${$('#site-credits-template')?.innerHTML || ''}
   `]
 ];
 dialog.innerHTML = `<form method="dialog">
   <div class="settings-heading">
     <h2>Game settings</h2>
     <button class="button secondary" value="close" formnovalidate aria-label="Close settings">✕</button>
   </div>
   <div class="settings-tabs" role="tablist" aria-label="Settings sections">
     ${sections.map(([id, label]) => `<button type="button" role="tab" id="settings-tab-${id}" aria-controls="settings-panel-${id}">${label}</button>`).join('')}
   </div>
   ${sections.map(([id, , content]) => `<div class="settings-panel" role="tabpanel" id="settings-panel-${id}" aria-labelledby="settings-tab-${id}" tabindex="0" hidden>${content}</div>`).join('')}
   <button class="button primary" value="close" formnovalidate>Done</button>
 </form>`;
 const initialTab = bindSettingsTabs(dialog, typeof section === 'string' ? section : 'pieces');
 $('#settings-review-mode').onchange = event => {
   if (!Object.hasOwn(reviewModes, event.target.value)) return;
   state.reviewMode = event.target.value;
   stopLiveReview();
   cancelReviewAnalysis(true);
   save();
   if (view === 'games' && reviewGameIndex != null) render();
 };
 $('#settings-release-notes').onchange = event => {
   state.showReleaseNotes = event.target.checked;
   save();
 };
 $('#settings-open-release-notes').onclick = () => {
   dialog.close();
   openReleaseNotes();
 };
 $('#settings-appearance').onchange=e=>{appearanceMode=['system','light','dark'].includes(e.target.value)?e.target.value:'system';try{localStorage.setItem('chess-appearance',appearanceMode)}catch{}applyAppearance()};
 const applyBotList = (reset = false) => {
   if ($('#game-level') && $('#time-control')) refreshBotSelect($('#game-level'),setupControl('time-control','game'),false,reset);
   if ($('#arena-white') && $('#arena-control')) refreshArenaBotChoices(setupControl('arena-control','arena'));
 };
 bindBotSearch('settings', true, () => { if (botListMode === 'custom') applyBotList(); });
 $('#settings-bot-list').onchange = event => {
   botListMode = Object.hasOwn(botListLabels,event.target.value) ? event.target.value : 'recommended';
   try {localStorage.setItem('chess-list-mode',botListMode)} catch {}
   applyBotList(botListMode === 'recommended');
 };
 for (const mode of Object.keys(botListDefaults)) {
   const input = $('#settings-bot-count-'+mode);
   input.oninput = () => {
     setBotListSize(mode,input.value);
     $('#settings-bot-count-'+mode+'-value').value = botListSize(mode);
   };
   input.onchange = () => {
     input.oninput();
     try {localStorage.setItem('chess-bot-list-sizes',JSON.stringify(botListSizes))} catch {}
     if (botListMode === mode) applyBotList();
   };
 }
 $('#settings-board').onchange=e=>selectBoardTheme(e.target.value);
 $('#settings-pieces').onchange=e=>selectPieceTheme(e.target.value);
 $('#settings-random-themes').onchange=e=>{randomThemesEnabled=e.target.checked;try{localStorage.setItem('chess-random-themes',randomThemesEnabled?'on':'off')}catch{}if(randomThemesEnabled)dailyRandomTheme();$('#settings-dislike-theme').disabled=!randomThemesEnabled;updateSettingsPreview();render()};
 $('#settings-dislike-theme').onclick=()=>{const board=effectiveBoardTheme(),pieces=effectivePieceTheme(),key=`${board}|${pieces}`;if(!dislikedThemePairs.includes(key)){dislikedThemePairs.push(key);try{localStorage.setItem('chess-disliked-theme-pairs',JSON.stringify(dislikedThemePairs))}catch{}}dailyThemeChoice=null;dailyRandomTheme(true);updateSettingsPreview();render();toast(effectiveBoardTheme()===board&&effectivePieceTheme()===pieces?'You’ve disliked every available combination; we’ll continue cycling them.':'We’ll skip that combination in future random picks.')};
 const victoryPanel = $('#settings-victory-effects');
 if (victoryPanel) bindVictorySettings(victoryPanel);
 $('#settings-lesson-start').onchange=e=>{lessonStartMode=e.target.value==='practice'?'practice':'watch';try{localStorage.setItem('chess-lesson-start',lessonStartMode)}catch{}};
 $('#settings-demonstration-speed').onchange=e=>setDemonstrationSpeed(e.target.value);
 $('#settings-save-rating').onclick=()=>{const goalInput=$('#settings-rating-goal');if(!goalInput.reportValidity())return;const goal=Number(goalInput.value);if(goal<100||goal>3500){goalInput.focus();$('#settings-rating-status').textContent='Choose a goal between 100 and 3,500.';return}state.profile||={currentRating:null,startRating:null,platform:''};state.profile.goal=goal;save();render();$('#settings-rating-status').textContent='Goal saved.'};
 $('#settings-home-style').onchange=e=>{state.homeStyle=e.target.value;state.homeStyleChosen=true;save();render()};
 $('#settings-quick-play').onchange = event => {
  state.homeQuickPlay = event.target.checked;
  const setup = view === 'game' && !state.match;
  const preview = view === 'dashboard' || view === MONTHLY_GAME;
  if (preview || setup) selectedSquare = null;
  save();
  if (preview) render();
  if (setup) updateGameSetupPreview($('#game-level').value);
 };
 $('#settings-layout').onchange=e=>{const value=e.target.value;if(!['auto','iphone','ipad','computer'].includes(value))return;layoutMode=value;try{localStorage.setItem('chess-layout',value)}catch{}applyLayoutMode()};
 $('#settings-puzzle-delay').oninput=e=>{$('#settings-puzzle-delay-value').textContent=e.target.value+' seconds'};
 $('#settings-puzzle-delay').onchange=e=>{puzzleDelaySeconds=Number(e.target.value);try{localStorage.setItem('chess-puzzle-delay-seconds',String(puzzleDelaySeconds))}catch{};stopPuzzleAdvance();if(view==='training')render()};
 $('#settings-sounds').onchange=e=>{soundEffectsEnabled=e.target.checked;try{localStorage.setItem('chess-sound-effects',soundEffectsEnabled?'on':'off')}catch{}if(soundEffectsEnabled)unlockSound();else{const oldAudio=audioContext;audioContext=null;oldAudio?.close().catch(()=>{})}};
 $('#settings-arena-themes').onchange=e=>{
   arenaThemes=e.target.checked;
   try { localStorage.setItem('chess-arena-themes',arenaThemes?'on':'off'); } catch {}
   render();
 };
 $('#settings-bot-boards').onchange=e=>{
   botBoardsEnabled=!e.target.checked;
   try { localStorage.setItem('chess-bot-boards',botBoardsEnabled?'on':'off'); } catch {}
   render();
 };
 $('#settings-power-ups').onchange=e=>{
   powerUpsEnabled=e.target.checked;
   dynamiteArmed=false;
   try { localStorage.setItem('chess-power-ups',powerUpsEnabled?'on':'off'); } catch {}
   render();
 };
 $('#settings-premoves').onchange=e=>{premovesEnabled=e.target.checked;try{localStorage.setItem('chess-premoves',premovesEnabled?'on':'off')}catch{};if(!premovesEnabled&&state.match){clearPremoves(state.match);gameSelection=null;save();render()}};
 bindBotPickers(dialog);
 dialog.showModal();
 dialog.scrollTop = 0;
 initialTab.focus();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(dialog.open)updateSettingsPreview()}));
}

// The pointer stays captured by its original square, even when a queued move changes the source.
function followPlayedPremove(move,san){
 const d=dragGesture;
 if(view!=='game'||!d)return;
 if(d.from===move.from){
  d.from=move.to;
  if(d.piece==='p'&&move.to[1]==='8')d.piece=move.promotion||'q';
 }else if(san?.startsWith('O-O-O')&&d.from==='a1'){
  d.from='d1';
 }else if(san?.startsWith('O-O')&&!san.startsWith('O-O-O')&&d.from==='h1'){
  d.from='f1';
 }
}
// Update the opponent's move without detaching the board that owns the pointer.
function renderGameDuringDrag(){
 const d=dragGesture,oldBoard=d?.board,room=$('.game-room');
 if(!d||!room||!oldBoard?.isConnected)return render();
 const held=gameBoardPosition(state.match,match()).get(d.from);
 if(!held||held.color!=='w'||held.type!==d.piece){clearDrag();gameSelection=null;return render()}
 const template=document.createElement('template');template.innerHTML=gamePage();
 const fresh=template.content.querySelector('.game-room'),newBoard=fresh?.querySelector('.board');
 if(!fresh||!newBoard){clearDrag();return render()}
 const slide=boardSlide(oldBoard,newBoard);syncBoard(oldBoard,newBoard);refreshPieceReadiness(oldBoard);
 if(slide)animateBoardSlide(oldBoard,slide);
 hideDragSource(d);
 for(const selector of ['.game-clocks','.game-status','.live-moves','.game-actions','.game-help']){const current=room.querySelector(selector),next=fresh.querySelector(selector);if(current&&next)current.replaceWith(next)}
 bindGame();gameSounds(state.match);
}

window.addEventListener('resize',()=>{$$('#content .bot-picker-details[open]').forEach(fitWorkspacePicker)},{passive:true});
window.addEventListener('resize',()=>{if(layoutMode==='auto')applyLayoutMode()},{passive:true});

function reviewSuggestion(c,analysis){if(!analysis?.move)return null;try{const check=new Chess(c.fen()),move=check.move(analysis.move);return move?{from:move.from,to:move.to,san:move.san,promotion:move.promotion}:null}catch{return null}}
function reviewDrawingKey(){return [reviewGameIndex,gameStep,...reviewVariation].join(':')}
function reviewArrowShape(from,to,color,black=false){const point=sq=>[((black?'hgfedcba':'abcdefgh').indexOf(sq[0])+.5)*100,((black?Number(sq[1])-1:8-Number(sq[1]))+.5)*100],a=point(from),b=point(to);if(from===to)return `<circle cx="${a[0]}" cy="${a[1]}" r="39" fill="none" stroke="${color}" stroke-width="10"/>`;const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),ux=Math.cos(angle),uy=Math.sin(angle),x=b[0]-ux*28,y=b[1]-uy*28;return `<path d="M${a[0]},${a[1]} L${x},${y}" fill="none" stroke="${color}" stroke-width="17" stroke-linecap="round"/><polygon points="${b[0]},${b[1]} ${x-uy*24},${y+ux*24} ${x+uy*24},${y-ux*24}" fill="${color}"/>`}
function reviewArrowsHTML(suggestion){
  return `<svg class="review-arrows" viewBox="0 0 800 800" aria-hidden="true">${suggestion?reviewArrowShape(suggestion.from,suggestion.to,'#42a34f'):''}</svg>`;
}
function computerAnnotationsEnabled(){return document.body.classList.contains('layout-computer');}
function activeAnnotationBoard(){
  const puzzleBoard = $('.focus-board[data-board-annotations="puzzle"]');
  if (puzzleBoard?.dataset.boardAnnotations === 'puzzle') return puzzleBoard;
  if(!computerAnnotationsEnabled())return null;
  if(view==='game'&&state.match)return $('.game-room [data-board-annotations="live"]');
  if(view==='games'&&reviewGameIndex!=null)return $('.review-room [data-board-annotations="review"]');
  return null;
}
function drawingsFor(scope,key){
  if (scope === 'puzzle') return puzzleDrawing?.key === key ? puzzleDrawing.arrows : [];
  return scope==='review' ? reviewDrawings.get(key)??[] : liveDrawing?.key===key ? liveDrawing.arrows : [];
}
function userArrowsHTML(scope,key,black=false){
  const preview=arrowGesture?.scope===scope&&arrowGesture.key===key?arrowGesture:null;
  const shapes=drawingsFor(scope,key).map(({from,to})=>reviewArrowShape(from,to,'#e49625',black)).join('');
  return `<svg class="review-arrows board-user-arrows" viewBox="0 0 800 800" aria-hidden="true">${shapes}${preview?reviewArrowShape(preview.from,preview.to,'#e49625',black):''}</svg>`;
}
function refreshUserArrows(board){
  if(!board?.isConnected)return;
  const html=userArrowsHTML(board.dataset.boardAnnotations,board.dataset.annotationKey,board.dataset.annotationBlack==='true');
  const current=board.querySelector('.board-user-arrows');
  if(current)current.outerHTML=html;
  else board.insertAdjacentHTML('beforeend',html);
}
function annotationSquare(element,board){
  const square=element?.closest?.('.board .square');
  if(!square||!board.contains(square))return null;
  const name=square.dataset.square||square.getAttribute('aria-label')?.slice(0,2);
  return /^[a-h][1-8]$/.test(name??'')?name:null;
}
function cancelArrowGesture(){
  const gesture=arrowGesture;
  arrowGesture=null;
  if(gesture)refreshUserArrows(gesture.board);
}
function sameAnnotationBoard(gesture){
  return activeAnnotationBoard()===gesture.board&&gesture.board.dataset.annotationKey===gesture.key;
}
document.addEventListener('pointerdown',event=>{
  if(event.button!==2||event.isPrimary===false||dragGesture)return;
  const board=activeAnnotationBoard();
  if(!board||event.target.closest?.('dialog,[role="dialog"]'))return;
  const from=annotationSquare(event.target,board);
  if(!from)return;
  event.preventDefault();
  cancelArrowGesture();
  arrowGesture={board,scope:board.dataset.boardAnnotations,key:board.dataset.annotationKey,from,to:from,pointer:event.pointerId};
  refreshUserArrows(board);
});
document.addEventListener('pointermove',event=>{
  const gesture=arrowGesture;
  if(!gesture||event.pointerId!==gesture.pointer)return;
  if(!(event.buttons&2)||!sameAnnotationBoard(gesture)){cancelArrowGesture();return;}
  event.preventDefault();
  const to=annotationSquare(document.elementFromPoint(event.clientX,event.clientY),gesture.board);
  if(to&&gesture.to!==to){gesture.to=to;refreshUserArrows(gesture.board);}
},{passive:false});
document.addEventListener('pointerup',event=>{
  const gesture=arrowGesture;
  if(!gesture||event.pointerId!==gesture.pointer||event.button!==2)return;
  arrowGesture=null;
  if(sameAnnotationBoard(gesture)){
    const to=annotationSquare(document.elementFromPoint(event.clientX,event.clientY),gesture.board);
    if(to){
      const {scope,key,from}=gesture,arrows=drawingsFor(scope,key);
      const index=arrows.findIndex(arrow=>arrow.from===from&&arrow.to===to);
      if(index>=0)arrows.splice(index,1);else arrows.push({from,to});
      if(scope==='review'){
        reviewDrawings.set(key,arrows);
        noteReviewAction(true);
      }else if(scope==='puzzle') puzzleDrawing={key,arrows};
      else liveDrawing={key,arrows};
    }
  }
  refreshUserArrows(gesture.board);
});
document.addEventListener('pointercancel',event=>{if(arrowGesture?.pointer===event.pointerId)cancelArrowGesture();});
window.addEventListener('blur',cancelArrowGesture);
