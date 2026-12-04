import { trainedPositions } from './megalodon-v3-training.js';
import { Chess } from './vendor/chess.js';
import { LEVELS } from './game-core.js?v=20261116-megalodon-v3';

const pieceValue = { p: 100, n: 325, b: 335, r: 500, q: 950, k: 0 };
const mateScore = 100000;
const maxTableEntries = 120000;

function squareTerms(piece, square, endgame) {
  const file = 'abcdefgh'.indexOf(square[0]);
  const rank = Number(square[1]) - 1;
  const relativeRank = piece.color === 'w' ? rank : 7 - rank;
  const center = 7 - Math.abs(3.5 - file) - Math.abs(3.5 - rank);
  if (piece.type === 'p') return relativeRank * 8 + center * 4;
  if (piece.type === 'n') return center * 13;
  if (piece.type === 'b') return center * 7;
  if (piece.type === 'r') return relativeRank === 6 ? 24 : center * 2;
  if (piece.type === 'q') return center * 3;
  return endgame ? center * 12 : -center * 5;
}

function evaluate(chess) {
  if (chess.isCheckmate()) return -mateScore;
  if (chess.isDraw()) return 0;

  const board = chess.board();
  let whiteScore = 0;
  let phase = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      if (piece.type === 'q') phase += 4;
      else if (piece.type === 'r') phase += 2;
      else if (piece.type === 'b' || piece.type === 'n') phase += 1;
      if (piece.type === 'b') {
        if (piece.color === 'w') whiteBishops++;
        else blackBishops++;
      }
    }
  }
  const endgame = phase <= 6;
  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const sign = piece.color === 'w' ? 1 : -1;
      whiteScore += sign * (pieceValue[piece.type] + squareTerms(piece, piece.square, endgame));
      if(piece.type!=='k' && chess.isAttacked(piece.square, piece.color==='w'?'b':'w') && !chess.isAttacked(piece.square,piece.color)) whiteScore -= sign * Math.min(180, pieceValue[piece.type]*0.32);
    }
  }
  // Pawn structure, rook activity, development, and king shelter.
  for (const color of ['w','b']) {
    const sign=color==='w'?1:-1, pieces=board.flat().filter(p=>p?.color===color), pawns=pieces.filter(p=>p.type==='p');
    for(const pawn of pawns){const file='abcdefgh'.indexOf(pawn.square[0]),rank=Number(pawn.square[1]),relative=color==='w'?rank-1:8-rank;
      if(pawns.some(other=>other!==pawn&&other.square[0]===pawn.square[0]))whiteScore-=sign*12;
      if(!pawns.some(other=>Math.abs('abcdefgh'.indexOf(other.square[0])-file)===1))whiteScore-=sign*10;
      const enemyPawns=board.flat().filter(p=>p?.color!==color&&p?.type==='p');
      if(!enemyPawns.some(enemy=>Math.abs('abcdefgh'.indexOf(enemy.square[0])-file)<=1&&(color==='w'?Number(enemy.square[1])>rank:Number(enemy.square[1])<rank)))whiteScore+=sign*relative*relative*5;
    }
    for(const rook of pieces.filter(p=>p.type==='r'))if(!pawns.some(p=>p.square[0]===rook.square[0]))whiteScore+=sign*14;
    if(!endgame){const king=pieces.find(p=>p.type==='k');if(king){const kf='abcdefgh'.indexOf(king.square[0]),kr=Number(king.square[1]);for(const pawn of pawns){const df=Math.abs('abcdefgh'.indexOf(pawn.square[0])-kf),dr=color==='w'?Number(pawn.square[1])-kr:kr-Number(pawn.square[1]);if(df<=1&&dr===1)whiteScore+=sign*12;}if(kf>=2&&kf<=5)whiteScore-=sign*28;
      const enemyColor=color==='w'?'b':'w',enemy=pieces.filter(p=>p.type!=='k'&&p.color===enemyColor);
      let pressure=0;for(const attacker of enemy){const df=Math.abs('abcdefgh'.indexOf(attacker.square[0])-kf),dr=Math.abs(Number(attacker.square[1])-kr);if(Math.max(df,dr)<=2)pressure+=attacker.type==='q'?3:attacker.type==='r'?2:1;}
      let attackedZone=0;for(let df=-1;df<=1;df++)for(let dr=-1;dr<=1;dr++){const file=kf+df,rank=kr+dr;if(file>=0&&file<8&&rank>=1&&rank<=8&&chess.isAttacked(`${'abcdefgh'[file]}${rank}`,enemyColor))attackedZone++;}
      let missingShield=0;for(let file=Math.max(0,kf-1);file<=Math.min(7,kf+1);file++){const protectedByPawn=pawns.some(p=>p.square[0]==='abcdefgh'[file]&&(color==='w'?Number(p.square[1])>kr&&Number(p.square[1])<=kr+2:Number(p.square[1])<kr&&Number(p.square[1])>=kr-2));if(!protectedByPawn)missingShield++;}
      whiteScore-=sign*Math.min(110,pressure*6+attackedZone*8+missingShield*5);}}
  }
  if (whiteBishops > 1) whiteScore += 28;
  if (blackBishops > 1) whiteScore -= 28;
  return chess.turn() === 'w' ? whiteScore : -whiteScore;
}

function moveCode(move) {
  return `${move.from}${move.to}${move.promotion || ''}`;
}

function isCapture(move) {
  return Boolean(move.captured || move.flags.includes('e'));
}

function seededFraction(seed, position) {
  let hash = (Number(seed) >>> 0) || 2166136261;
  for (const char of position) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

export function chooseMove(fen, level = 2, chosen = null, budgetOverride = null, options = {}) {
  const historyMoves = options.history || [];
  let chess = new Chess(fen);
  if (historyMoves.length) {
    try {
      const withHistory = options.initialFen ? new Chess(options.initialFen) : new Chess();
      for (const move of historyMoves) withHistory.move(move);
      if (withHistory.fen() === fen) chess = withHistory;
    } catch { /* Keep the supplied FEN if the move history cannot be restored. */ }
  }
  const config = LEVELS[level] || LEVELS[2];
  const budget = Math.max(level === 7 ? 5 : 50, Number(budgetOverride) || config.budget);
  const deadline = Date.now() + budget;
  const variety = options.variety === true;
  const seed = options.seed;
  const trained = trainedPositions[fen.split(' ').slice(0, 4).join(' ')] || {};
  const learnedPosition = {...trained};
  for (const [code, stat] of Object.entries(options.learning || {})) {
    const base = learnedPosition[code];
    learnedPosition[code] = base ? {...base, count: Math.min(1000, base.count + stat.count), score: Math.max(-1000, Math.min(1000, base.score + stat.score))} : stat;
  }
  const table = new Map();
  const killers = Array.from({ length: 64 }, () => []);
  const history = new Map();
  let nodes = 0;
  let stopped = false;

  function timeCheck() {
    if ((nodes & 255) === 0 && Date.now() >= deadline) {
      stopped = true;
      throw new Error('Search budget reached');
    }
  }

  function key() {
    // The full-move counter does not change the position. Excluding it lets
    // transpositions share cached scores while retaining the half-move clock
    // needed to respect the fifty-move draw rule.
    return chess.fen().split(" ").slice(0, 5).join(" ");
  }

  // Keep mate distances independent of the ply where a position entered the
  // transposition table. Otherwise the same forced mate can look longer or
  // shorter depending on which branch found it first.
  function scoreToTable(score, ply) {
    if (score > mateScore - 1000) return score + ply;
    if (score < -mateScore + 1000) return score - ply;
    return score;
  }

  function scoreFromTable(score, ply) {
    if (score > mateScore - 1000) return score - ply;
    if (score < -mateScore + 1000) return score + ply;
    return score;
  }

  function orderMoves(moves, ttMove, ply) {
    return moves.sort((a, b) => {
      const score = move => {
        const code = moveCode(move);
        let value = code === ttMove ? 1000000 : 0;
        if (move.san?.includes('#')) value += 100000;
        else if (move.san?.includes('+')) value += 18000;
        if (move.promotion) value += 80000 + pieceValue[move.promotion];
        if (isCapture(move)) value += 50000 + (pieceValue[move.captured] || 0) * 10 - pieceValue[move.piece];
        if (!isCapture(move) && !move.promotion) {
          const killer = killers[ply] || [];
          if (killer[0] === code) value += 30000;
          else if (killer[1] === code) value += 20000;
          value += history.get(`${chess.turn()}${code}`) || 0;
        }
        return value;
      };
      return score(b) - score(a);
    });
  }

  function quiescence(alpha, beta, ply, qDepth = 0) {
    nodes++;
    timeCheck();
    if (chess.isDraw()) return 0;
    const inCheck = chess.isCheck();
    let standPat = -Infinity;
    if (!inCheck) {
      standPat = evaluate(chess);
      if (standPat >= beta) return beta;
      alpha = Math.max(alpha, standPat);
      if (qDepth >= 12) return alpha;
    } else if (qDepth >= 24) {
      // Keep searching legal evasions longer than ordinary capture sequences.
      const evasions = chess.moves({ verbose: true });
      return evasions.length ? evaluate(chess) : -mateScore + ply;
    }

    let moves = chess.moves({ verbose: true });
    if (!inCheck) moves = moves.filter(move => {
      if (isCapture(move) || move.promotion) return true;
      // V3 follows quiet checking sequences farther than the lighter bots.
      // This is especially useful in queen/rook endgames, where a checking
      // move can create a promotion threat several plies later.
      if (qDepth >= (level === 14 ? 8 : 4)) return false;
      chess.move(move);
      let givesCheck;
      try { givesCheck = chess.isCheck(); } finally { chess.undo(); }
      return givesCheck;
    });
    if (!moves.length) return inCheck ? -mateScore + ply : standPat;
    moves = orderMoves(moves, null, ply);
    for (const move of moves) {
      chess.move(move);
      let score;
      try {
        score = -quiescence(-beta, -alpha, ply + 1, qDepth + 1);
      } finally {
        chess.undo();
      }
      if (score >= beta) return beta;
      alpha = Math.max(alpha, score);
    }
    return alpha;
  }

  function search(depth, alpha, beta, ply, extensions = 0) {
    nodes++;
    timeCheck();
    if (chess.isDraw()) return 0;
    if (depth <= 0) return quiescence(alpha, beta, ply);

    const inCheck = chess.isCheck();
    // Follow forcing checks, but cap extensions on each line so a chain of
    // checks cannot consume the entire clock before the rest of the position
    // is searched.
    const extendCheck = inCheck && depth > 0 && extensions < 2;
    const positionKey = key();
    const alphaOriginal = alpha;
    const betaOriginal = beta;
    const cached = table.get(positionKey);
    const cachedScore = cached ? scoreFromTable(cached.score, ply) : null;
    if (cached && cached.depth >= depth) {
      if (cached.flag === 'exact') return cachedScore;
      if (cached.flag === 'lower') alpha = Math.max(alpha, cachedScore);
      else if (cached.flag === 'upper') beta = Math.min(beta, cachedScore);
      if (alpha >= beta) return cachedScore;
    }

    const moves = orderMoves(chess.moves({ verbose: true }), cached?.move, ply);
    if (!moves.length) return inCheck ? -mateScore + ply : 0;
    let bestScore = -Infinity;
    let bestMove = null;
    for (let moveIndex = 0; moveIndex < moves.length; moveIndex++) {
      const move = moves[moveIndex];
      const code = moveCode(move);
      chess.move(move);
      let score;
      try {
        // Principal-variation search spends a full window on the first move and
        // uses a cheap null window for alternatives. Late quiet moves get a
        // small depth reduction, then a full-depth re-search if they challenge
        // the current best. Checks and captures are never reduced.
        const quiet = !inCheck && !isCapture(move) && !move.promotion && !chess.isCheck();
        const childDepth = depth - 1 + (extendCheck ? 1 : 0);
        const reduction = quiet && depth >= 4 && moveIndex >= 5
          ? (depth >= 5 && moveIndex >= 6 ? 2 : 1)
          : 0;
        if (moveIndex === 0) {
          score = -search(childDepth, -beta, -alpha, ply + 1, extensions + (extendCheck ? 1 : 0));
        } else {
          score = -search(childDepth - reduction, -alpha - 1, -alpha, ply + 1, extensions + (extendCheck ? 1 : 0));
          if (reduction && score > alpha) {
            score = -search(childDepth, -alpha - 1, -alpha, ply + 1, extensions + (extendCheck ? 1 : 0));
          }
          if (score > alpha && score < beta) {
            score = -search(childDepth, -beta, -alpha, ply + 1, extensions + (extendCheck ? 1 : 0));
          }
        }
      } finally {
        chess.undo();
      }
      if (score > bestScore) {
        bestScore = score;
        bestMove = code;
      }
      alpha = Math.max(alpha, score);
      if (alpha >= beta) {
        if (!isCapture(move) && !move.promotion && killers[ply]) {
          killers[ply].unshift(code);
          killers[ply].length = Math.min(2, killers[ply].length);
          const historyKey = `${chess.turn()}${code}`;
          history.set(historyKey, Math.min(20000, (history.get(historyKey) || 0) + depth * depth));
        }
        break;
      }
    }

    if (table.size >= maxTableEntries) table.clear();
    table.set(positionKey, {
      depth,
      score: scoreToTable(bestScore, ply),
      move: bestMove,
      flag: bestScore <= alphaOriginal ? 'upper' : bestScore >= betaOriginal ? 'lower' : 'exact',
    });
    return bestScore;
  }

  let roots = chess.moves({ verbose: true }).map(move => ({
    move: { from: move.from, to: move.to, ...(move.promotion ? { promotion: move.promotion } : {}) },
    san: move.san,
    code: moveCode(move),
    score: 0,
  }));
  if (!roots.length) return { move: null, depth: 0, nodes, engine: 'search' };
  roots = orderMoves(chess.moves({ verbose: true }), null, 0).map(move => ({
    move: { from: move.from, to: move.to, ...(move.promotion ? { promotion: move.promotion } : {}) },
    san: move.san,
    code: moveCode(move),
    score: 0,
  }));
  const mateInOne = roots.find(root => root.san.includes('#'));
  if (mateInOne) return {
    move: mateInOne.move,
    san: mateInOne.san,
    score: mateScore - 1,
    depth: 1,
    nodes,
    engine: 'search',
    best: mateInOne.san,
    bestCode: mateInOne.code,
    actualScore: mateScore - 1,
    actualMate: 1,
    loss: 0,
    stopped: false,
  };

  let completedRoots = roots;
  let partialRoots = [];
  let completedDepth = 0;
  for (let depth = 1; depth <= config.depth; depth++) {
    const round = [];
    let alpha = -Infinity;
    try {
      for (const root of roots) {
        if (Date.now() >= deadline) throw new Error('Search budget reached');
        chess.move(root.move);
        let score;
        try {
          // Learned alternatives need an exact score before they can be compared
          // with the best move; a cutoff bound could make a bad move look equal.
          score = -search(depth - 1, -Infinity, learnedPosition?.[root.code] ? Infinity : -alpha, 1);
        } finally {
          chess.undo();
        }
        round.push({ ...root, score });
        partialRoots = round.slice();
        alpha = Math.max(alpha, score);
      }
      completedRoots = round.sort((a, b) => b.score - a.score);
      roots = completedRoots;
      completedDepth = depth;
      if (Math.abs(completedRoots[0].score) >= mateScore - 64) break;
    } catch {
      stopped = true;
      break;
    }
  }

  if (completedDepth === 0 && partialRoots.length) completedRoots = partialRoots.sort((a,b) => b.score-a.score);
  const safetyRoots = completedDepth === 0 && partialRoots.length ? roots : completedRoots;
  function immediateHangPenalty(root) {
    const movedPiece = chess.get(root.move.from);
    if (!movedPiece) return 0;
    const movedValue = root.move.promotion ? pieceValue[root.move.promotion] : pieceValue[movedPiece.type] || 0;
    chess.move(root.move);
    let penalty = 0;
    try {
      const replies = chess.moves({ verbose: true });
      if (replies.some(move => move.san.includes('#'))) return mateScore;
      if (replies.some(move => move.promotion)) penalty = 4000;
      if (movedValue < 500) return penalty;
      const captures = replies.filter(move => move.to === root.move.to && isCapture(move));
      for (const capture of captures) {
        const victimValue = pieceValue[capture.captured] || 0;
        if (victimValue < 300) continue;
        chess.move(capture);
        let recaptureValue = 0;
        try {
          const recaptures = chess.moves({ verbose: true }).filter(move => move.to === root.move.to && isCapture(move));
          if (recaptures.length) recaptureValue = Math.max(...recaptures.map(move => pieceValue[move.piece] || 0));
        } finally {
          chess.undo();
        }
        penalty = Math.max(penalty, Math.max(0, victimValue - recaptureValue));
      }
    } finally {
      chess.undo();
    }
    return penalty;
  }

  let candidateRoots = safetyRoots.map(root => ({ ...root, score: root.score - immediateHangPenalty(root) }));
  candidateRoots.sort((a, b) => b.score - a.score);
  const best = candidateRoots[0];
  if ([6, 7, 12, 14].includes(level) && historyMoves.length) {
    const withoutRepetition = candidateRoots.filter(root => {
      chess.move(root.move);
      const repeats = chess.isThreefoldRepetition();
      chess.undo();
      return !repeats;
    });
    if (withoutRepetition.length) candidateRoots = withoutRepetition;
  }
  if (level === 14 && completedDepth > 0) {
    const avoid = new Set(candidateRoots.filter(root => {
      const stat = learnedPosition[root.code];
      return stat && stat.count >= 2 && stat.score <= -2 && candidateRoots[0].score - root.score <= 80;
    }).map(root => root.code));
    const alternatives = candidateRoots.filter(root => !avoid.has(root.code));
    if (alternatives.length) candidateRoots = alternatives;
  }
  let pool = candidateRoots;
  if (level === 1) {
    pool = candidateRoots.filter(root => candidateRoots[0].score - root.score <= 80).slice(0, 3);
  }
  if (level === 9) {
    pool = candidateRoots.filter(root => candidateRoots[0].score - root.score <= 180).slice(0, 8);
  }
  let selected = level === 1 || level === 9 ? pool[Math.floor(Math.random() * pool.length)] : candidateRoots[0];
  if (level === 2) {
    const nearBest = candidateRoots.filter(root => candidateRoots[0].score - root.score <= 35).slice(0, 2);
    if (nearBest.length > 1) selected = nearBest[Math.floor(seededFraction(seed, fen) * nearBest.length)];
  }
  if (variety && level !== 3 && level !== 12 && level !== 14 && historyMoves.length < 16) {
    const tolerance = ({ 1: 120, 2: 35, 3: 70, 4: 45, 5: 30, 6: 20, 7: 20, 9: 180, 10: 45 })[level] || 50;
    const openingChoices = candidateRoots.filter(root => candidateRoots[0].score - root.score <= tolerance).slice(0, 5);
    if (openingChoices.length > 1) {
      selected = openingChoices[Math.floor(seededFraction(seed, fen) * openingChoices.length)];
    }
  }
  // Prefer a repeatedly successful learned move only when search considers it close.
  const learned=learnedPosition;
  if(completedDepth>0 && Math.abs(candidateRoots[0].score)<mateScore-100 && learned){
    const promising=candidateRoots.filter(root=>{const stat=learned[root.code];return stat&&stat.count>=(stat.master?1:2)&&stat.score>0&&candidateRoots[0].score-root.score<=35});
    promising.sort((a,b)=>(learned[b.code].score/learned[b.code].count)-(learned[a.code].score/learned[a.code].count));
    if(promising.length)selected=promising[0];
  }
  const chosenRoot = chosen == null ? null : candidateRoots.find(root => root.san === chosen || root.code === chosen);
  const actualScore = chosenRoot?.score ?? best.score;
  const actualMate = Math.abs(actualScore) >= mateScore - 64
    ? Math.sign(actualScore) * (mateScore - Math.abs(actualScore))
    : null;
  return {
    move: selected.move,
    san: selected.san,
    score: best.score,
    depth: completedDepth,
    nodes,
    engine: 'search',
    best: best.san,
    bestCode: best.code,
    actualScore,
    actualMate,
    loss: Math.max(0, best.score - actualScore),
    stopped,
  };
}
