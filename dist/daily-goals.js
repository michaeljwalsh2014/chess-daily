import { MONTHLY_GAME } from './monthly-bot.js';

const UNDO_WINDOW = 30_000;

function activityFor(state, day) {
  if (state.dailyActivity?.day !== day) {
    state.dailyActivity = {day, earned: {}, solved: [], announced: {}};
  }
  return state.dailyActivity;
}

export function todayGoals(state, day) {
  return state.checks[day] ?? {};
}

export function recoverDailyGoals(state, day, verified = {}) {
  const earned = state.dailyActivity?.day === day ? state.dailyActivity.earned : null;
  const checks = todayGoals(state, day);
  const missing = ['puzzles', 'rapid', 'review', 'lesson', 'endgame'].filter(goal =>
    !Object.hasOwn(checks, goal) && (Number.isFinite(earned?.[goal]) || verified[goal] === true));
  if (!missing.length) return false;
  state.checks[day] = { ...checks, ...Object.fromEntries(missing.map(goal => [goal, true])) };
  return true;
}

export function restorePuzzleSolves(state, day, sessions) {
  const date = day.slice('daily:'.length);
  const saved = state.dailyActivity?.day === day ? state.dailyActivity.solved : [];
  const solved = new Set(saved);
  for (const session of sessions) {
    for (const result of session?.results || []) {
      if (result.id && !result.revealed && (result.solvedOn ?? session.date) === date) {
        solved.add(result.id);
      }
    }
  }
  if (solved.size && solved.size !== (saved?.length ?? 0)) {
    activityFor(state, day).solved = [...solved];
    return true;
  }
  return false;
}

export function countPuzzle(state, day, id) {
  const {solved} = activityFor(state, day);
  if (solved.includes(id)) return false;
  solved.push(id);
  return solved.length >= 3;
}

export function isRapidClock(timeControl) {
  const estimatedSeconds = timeControl ? timeControl.seconds + 40 * timeControl.increment : 0;
  return estimatedSeconds >= 600 && estimatedSeconds < 3600;
}

export function rapidClockHint(control, timeControl) {
  if (isRapidClock(timeControl)) return 'Rapid clock selected. A win counts toward today’s rapid goal.';
  if (control === '5') return '5 min is Blitz, not Rapid. Choose 10 min for the rapid goal.';
  if (control === '1' || control === '30s') return 'This is a Bullet clock, not Rapid. Choose 10 min for the rapid goal.';
  if (control === '0') return 'Untimed games don’t count. Choose 10 min for the rapid goal.';
  if (!timeControl) return 'Choose a valid time control, or use 10 min for the rapid goal.';
  return 'This clock isn’t Rapid. Choose 10 min for the rapid goal.';
}

export function rapidGameWon(match, timeControl) {
  const kind = match.kind ?? 'game';
  if ((kind !== 'game' && kind !== MONTHLY_GAME && kind !== 'daily-challenge') || match.exercise || match.result !== 'win') return false;
  return isRapidClock(timeControl) && match.moves?.length > 0;
}

export function awardGoal(state, day, goal, now = Date.now()) {
  const {earned, announced} = activityFor(state, day);
  const goals = state.checks[day] ??= {};
  if (goals[goal]) return null;
  earned[goal] = now;
  goals[goal] = true;
  const count = Object.values(goals).filter(value => value === true).length;
  if ((count !== 1 && count !== 5) || announced[count]) return 0;
  announced[count] = true;
  return count;
}

export function undoGoal(state, day, currentDay, goal, now = Date.now()) {
  if (day !== currentDay || state.dailyActivity?.day !== day) return false;
  const {earned} = state.dailyActivity;
  const elapsed = now - earned[goal];
  if (!(elapsed >= 0 && elapsed < UNDO_WINDOW)) return false;
  delete earned[goal];
  state.checks[day][goal] = false;
  return true;
}

let activeCelebration;
export function celebrateGoal(count, streak, coins = 0) {
  activeCelebration?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'daily-celebration ' + (count === 5 ? 'daily-celebration-full' : 'daily-celebration-flame');
  const card = document.createElement('div');
  card.className = 'daily-celebration-card';
  card.setAttribute('role', 'status');
  const title = document.createElement('strong');
  title.textContent = count === 5 ? 'Yay! All daily goals complete!' : streak + '-day streak';
  const detail = document.createElement('span');
  detail.textContent = count === 5 ? `+${coins} coins for completing all your goals!` : 'One goal complete';
  card.append(title, detail);
  overlay.append(card);
  document.body.append(overlay);
  activeCelebration = overlay;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    (count === 5 ? overlay : card).prepend(canvas);
    animateCelebration(canvas, count === 5, undefined, count === 5 ? confettiParticleScale() : 1);
  }
  setTimeout(() => {
    overlay.remove();
    if (activeCelebration === overlay) activeCelebration = null;
  }, 2900);
}

const victoryColors = {
  gold: ['#fff0a2', '#ffd342', '#ff9d38', '#fff6d5'],
  ocean: ['#b5faff', '#4dd6ec', '#3fa1f4', '#e1ffeb'],
};

export function animateCelebration(canvas, confetti, effect, particleScale = 1) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const bounds = canvas.getBoundingClientRect();
  const {width, height} = bounds;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.scale(scale, scale);

  const colors = victoryColors[effect] ?? ['#dce99e', '#789c4c', '#ffd778', '#f38664', '#fff2d3', '#7cc9aa'];
  const pieces = Array.from({length: confetti ? Math.min(155, Math.ceil(width / 5)) : 44}, (_, index) => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2,
    speed: .55 + Math.random(), size: (3 + Math.random() * 7) * particleScale, color: colors[index % colors.length]
  }));
  const start = performance.now();

  function frame(now) {
    if (!canvas.isConnected) return;
    const t = (now - start) / 1000;
    context.clearRect(0, 0, width, height);
    if (confetti) {
      for (const piece of pieces) {
        const x = piece.x * width + Math.sin(t * 2 + piece.phase) * 32;
        const y = -20 - piece.y * height * .7 + height * (.24 * t + .11 * t * t) * piece.speed;
        context.save();
        context.translate(x, y);
        context.rotate(piece.phase + t * piece.speed * 2.6);
        context.scale(1, Math.cos(t * 7 * piece.speed + piece.phase));
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -2 * particleScale, piece.size, 4.5 * particleScale);
        context.restore();
      }
    } else {
      context.globalCompositeOperation = 'screen';
      for (let i = 0; i < 8; i++) {
        const base = width * (.08 + i * .12);
        const wave = Math.sin(t * (6 + i * .21) + i * 2.3);
        const top = height * (.43 + .18 * wave);
        const lean = Math.sin(t * 5 + i) * 16;
        const flame = context.createLinearGradient(0, height, 0, top);
        flame.addColorStop(0, 'rgba(255,176,65,.58)');
        flame.addColorStop(.35, 'rgba(234,91,22,.28)');
        flame.addColorStop(1, 'rgba(228,54,9,.02)');
        context.fillStyle = flame;
        context.beginPath();
        context.moveTo(base - 24, height);
        context.bezierCurveTo(base - 31, height * .74, base + lean - 5, top + 22, base + lean, top);
        context.bezierCurveTo(base + lean + 18, top + 25, base + 4, height * .78, base + 28, height);
        context.fill();
      }
      for (const piece of pieces) {
        const life = (piece.y + t * .9 * piece.speed) % 1;
        const rise = life * height;
        const x = width * (.08 + .84 * piece.x) + Math.sin(life * 5 + piece.phase) * 14;
        const y = height + 6 - rise;
        const radius = (10 + piece.size * 2.4) * (1 - life) + 2;
        const glow = context.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, 'rgba(255,229,158,' + (.66 * (1 - life)) + ')');
        glow.addColorStop(.34, 'rgba(255,134,32,' + (.46 * (1 - life)) + ')');
        glow.addColorStop(.68, 'rgba(207,52,9,' + (.36 * (1 - life)) + ')');
        glow.addColorStop(1, 'transparent');
        context.fillStyle = glow;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        if (life > .35 && piece.speed > 1) {
          context.fillStyle = 'rgba(255,175,86,' + (1 - life) + ')';
          context.fillRect(x, y - 9, 1.4, 3);
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function celebrateVictory(effect, preview) {
  if (!effect || effect === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const overlay = document.createElement('div');
  overlay.className = 'daily-celebration daily-celebration-full';
  overlay.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  overlay.append(canvas);
  if (preview) preview.querySelector('.daily-celebration')?.remove();
  (preview ?? document.body).append(overlay);
  animateCelebration(canvas, true, effect, confettiParticleScale());
  setTimeout(() => overlay.remove(), 2900);
  return true;
}

function confettiParticleScale() {
  const layout = document.body.classList;
  const device = window.navigator;
  const isIPad = /iPad/i.test(device.userAgent) ||
    (device.platform === 'MacIntel' && device.maxTouchPoints > 1);
  let particleScale = 1.65;
  if (layout.contains('layout-iphone')) particleScale = .8;
  else if (isIPad || layout.contains('layout-ipad')) particleScale = 1.2;
  return particleScale;
}
