import {standardOpening} from './opening-book.js?v=20261209-dune-aurora-ironwood';
import {Chess} from './vendor/chess.js';
import {chooseMove as chooseMegalodonV3Move} from './megalodon-v3-engine.js?v=1';
import {autoMove} from './auto-engine.js?v=20261211-mystery-tactics';
import { LEVELS } from './game-core.js?v=20261211-bot-rebalance-v3';
import { stockfishMove } from './strong-engine.js?v=20261211-bot-rebalance-v3';
import { chooseMove } from './engine-core.js?v=20261211-bot-rebalance-v3';
import { SANTA_LEVEL } from './monthly-bot.js';

function shouldUseConversionSearch(fen) {
  const chess = new Chess(fen);
  const board = chess.board().flat().filter(Boolean);
  const pieces = { w: [], b: [] };
  for (const piece of board) pieces[piece.color].push(piece.type);
  const bareSide = ['w', 'b'].find(color => pieces[color].length === 1 && pieces[color][0] === 'k');
  if (!bareSide) return false;
  const attacker = bareSide === 'w' ? 'b' : 'w';
  if (chess.turn() !== attacker) return false;
  const material = pieces[attacker].filter(type => type !== 'k');
  const bishops = material.filter(type => type === 'b').length;
  const knights = material.filter(type => type === 'n').length;
  return material.some(type => ['p', 'r', 'q'].includes(type)) ||
    bishops >= 2 || (bishops >= 1 && knights >= 1);
}

self.onmessage = ({ data }) => {
  try {
    const skipBook = [25, 26, 33].includes(Number(data.level)) || (
      Number(data.level) === SANTA_LEVEL && ['easier', 'harder'].includes(data.santaDifficulty)
    );
    const opening = skipBook ? null : standardOpening(data);
    if (opening) {
      self.postMessage({id:data.id,...opening});
      return;
    }
    if (data.review) {
      stockfishMove(data, undefined, result=>self.postMessage({id:data.id,...result,actualScore:-result.score,actualMate:result.mate==null?null:-result.mate,reviewVersion:3})).then(result => self.postMessage({ id: data.id, ...result, actualScore: -result.score, actualMate: result.mate == null ? null : -result.mate, reviewVersion: 3 })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    if ([8, 38].includes(Number(data.level)) && shouldUseConversionSearch(data.fen)) {
      stockfishMove({...data,review:true}).then(result => self.postMessage({ id: data.id, ...result })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    if ([8, 38].includes(Number(data.level)) && !data.review) {
      autoMove({...data,fixedAuto:Number(data.level)===38}).then(result=>self.postMessage({id:data.id,...result})).catch(error=>self.postMessage({id:data.id,error:true,message:error.message}));
      return;
    }
    if (([4, 5, 7].includes(Number(data.level)) || LEVELS[data.level]?.engine === 'stockfish') && data.chosenSan == null && data.chosen == null && data.chosenUci == null) {
      stockfishMove(data).then(result => self.postMessage({ id: data.id, ...result })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    const chosen = data.chosenSan ?? data.chosen ?? data.chosenUci ?? null;
    const budget = data.budget ?? data.thinkMs ?? null;
    self.postMessage({ id: data.id, ...([12,13,14].includes(Number(data.level))?chooseMegalodonV3Move:chooseMove)(data.fen, Number(data.level) || 2, chosen, budget, { history: data.history || [], initialFen: data.initialFen, santaDifficulty: data.santaDifficulty, variety: data.variety, seed: data.seed, learning: data.learning }) });
  } catch (error) {
    self.postMessage({ id: data.id, error: true, message: String(error?.message || 'Search failed.') });
  }
};
