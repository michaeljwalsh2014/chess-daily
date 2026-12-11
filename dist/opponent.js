import {standardOpening} from './opening-book.js?v=20261209-dune-aurora-ironwood';
import {Chess} from './vendor/chess.js';
import {chooseMove as chooseMegalodonV3Move} from './megalodon-v3-engine.js?v=1';
import {autoMove} from './auto-engine.js?v=20261211-mystery-elo';
import { LEVELS } from './game-core.js?v=20261211-mystery-vault';
import { stockfishMove } from './strong-engine.js?v=20261209-elite-duo';
import { chooseMove } from './engine-core.js?v=20261209-santa-gift';
import { SANTA_LEVEL } from './monthly-bot.js';

self.onmessage = ({ data }) => {
  try {
    const skipBook = [25, 26].includes(Number(data.level)) || (
      Number(data.level) === SANTA_LEVEL && ['easier', 'harder'].includes(data.santaDifficulty)
    );
    const opening = skipBook ? null : standardOpening(data);
    if (opening) {
      self.postMessage({id:data.id,...opening});
      return;
    }
    if ([8, 38].includes(Number(data.level)) && !data.review) {
      autoMove({...data,fixedAuto:Number(data.level)===38}).then(result=>self.postMessage({id:data.id,...result})).catch(error=>self.postMessage({id:data.id,error:true,message:error.message}));
      return;
    }
    if (data.review) {
      stockfishMove(data, undefined, result=>self.postMessage({id:data.id,...result,actualScore:-result.score,actualMate:result.mate==null?null:-result.mate,reviewVersion:3})).then(result => self.postMessage({ id: data.id, ...result, actualScore: -result.score, actualMate: result.mate == null ? null : -result.mate, reviewVersion: 3 })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    if (shouldUseConversionSearch(data.fen)) {
      stockfishMove({...data,review:true}).then(result => self.postMessage({ id: data.id, ...result })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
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
