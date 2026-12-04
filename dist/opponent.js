import {standardOpening} from './opening-book.js?v=20261116-megalodon-training';
import {chooseMove as chooseMegalodonV3Move} from './megalodon-v3-engine.js?v=20261118-v3-check-horizon';
import {chooseMove as chooseMegalodonV2Move} from './megalodon-v2-engine.js';
import {autoMove} from './auto-engine.js?v=20261114-auto-bullet-variety';
import { stockfishMove } from './strong-engine.js?v=20261116-megalodon-v3';
import { LEVELS } from './game-core.js?v=20261204-daily-coins';
import { chooseMove } from './engine-core.js?v=20261122-big-fish-1000';

self.onmessage = ({ data }) => {
  try {
    const opening=[12,13].includes(Number(data.level))?null:standardOpening(data);if(opening){self.postMessage({id:data.id,...opening});return}
    if (Number(data.level) === 8 && !data.review) {
      autoMove(data).then(result=>self.postMessage({id:data.id,...result})).catch(error=>self.postMessage({id:data.id,error:true,message:error.message}));
      return;
    }
    if (data.review) {
      stockfishMove(data, undefined, result=>self.postMessage({id:data.id,...result,actualScore:-result.score,actualMate:result.mate==null?null:-result.mate,reviewVersion:3})).then(result => self.postMessage({ id: data.id, ...result, actualScore: -result.score, actualMate: result.mate == null ? null : -result.mate, reviewVersion: 3 })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    const engineElo = LEVELS[data.level]?.engineElo;
    if ((engineElo || [4, 5, 7, 11].includes(Number(data.level))) && data.chosenSan == null && data.chosen == null && data.chosenUci == null) {
      stockfishMove(engineElo ? { ...data, trainingElo: engineElo } : data).then(result => self.postMessage({ id: data.id, ...result })).catch(error => self.postMessage({ id: data.id, error: true, message: error.message }));
      return;
    }
    const chosen = data.chosenSan ?? data.chosen ?? data.chosenUci ?? null;
    const budget = data.budget ?? data.thinkMs ?? null;
    const level = Number(data.level) || 2;
    const search = level === 13 ? chooseMegalodonV2Move : [12, 14].includes(level) ? chooseMegalodonV3Move : chooseMove;
    self.postMessage({ id: data.id, ...search(data.fen, level, chosen, budget, { history: data.history || [], initialFen: data.initialFen, variety: data.variety, seed: data.seed, learning: data.learning }) });
  } catch (error) {
    self.postMessage({ id: data.id, error: true, message: String(error?.message || 'Search failed.') });
  }
};
