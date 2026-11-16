import fs from 'node:fs';
import {Chess} from '../dist/vendor/chess.js';
import {chooseMove as chooseV2} from '../dist/megalodon-v2-engine.js';
import {chooseMove as chooseV3} from '../dist/megalodon-v3-engine.js';

const budget=Number(process.argv[2])||300,gameCount=Number(process.argv[3])||8;
const openings=[
 ['e4','e5','Nf3','Nc6'],['d4','Nf6','c4','e6'],['c4','e5','Nc3','Nf6'],['Nf3','d5','g3','c5'],
 ['e4','c5','Nf3','d6'],['d4','d5','c4','e6'],['e4','e6','d4','d5'],['c4','c5','Nc3','Nc6']
];
const results=[];
for(let game=0;game<gameCount;game++){
  const chess=new Chess(),history=[];
  for(const san of openings[game])history.push(chess.move(san).san);
  const v3Side=game<Math.ceil(gameCount/2)?'w':'b';
  const startMoves=[...history];let plies=0;
  while(plies<140&&!chess.isGameOver()){
    const side=chess.turn(),engine=side===v3Side?chooseV3:chooseV2,level=side===v3Side?14:13;
    const reply=engine(chess.fen(),level,null,budget,{history,seed:8300+game*257+plies});
    const move=chess.move(reply.move);
    if(!move)throw new Error(`Illegal move in game ${game+1}`);
    history.push(move.san);plies++;
  }
  const result=chess.isCheckmate()?(chess.turn()===v3Side?'V2 win':'V3 win'):'draw';
  results.push({game:game+1,opening:openings[game%openings.length].join(' '),v3Color:v3Side,result,plies,finalFen:chess.fen(),moves:[...startMoves,...history.slice(startMoves.length)]});
  console.log(JSON.stringify(results.at(-1)));
}
const summary={budgetMsPerMove:budget,games:results.length,v3Wins:results.filter(g=>g.result==='V3 win').length,v2Wins:results.filter(g=>g.result==='V2 win').length,draws:results.filter(g=>g.result==='draw').length,score:results.filter(g=>g.result==='V3 win').length+results.filter(g=>g.result==='draw').length/2,results};
const suffix=`${budget}ms-${gameCount}games`;
fs.writeFileSync(new URL(`../training/megalodon-v3-benchmark-${suffix}.json`,import.meta.url),JSON.stringify(summary,null,2)+'\n');
const pgn=results.map(g=>{const tag=g.result==='draw'?'1/2-1/2':g.result==='V3 win'?(g.v3Color==='w'?'1-0':'0-1'):(g.v3Color==='w'?'0-1':'1-0');const sans=[];for(let i=0;i<g.moves.length;i+=2)sans.push(`${Math.floor(i/2)+1}. ${g.moves[i]}${g.moves[i+1]?' '+g.moves[i+1]:''}`);return `[Event \"Megalodon V2 vs V3 benchmark\"]\n[Round \"${g.game}\"]\n[White \"${g.v3Color==='w'?'Megalodon V3':'Megalodon V2'}\"]\n[Black \"${g.v3Color==='b'?'Megalodon V3':'Megalodon V2'}\"]\n[Result \"${tag}\"]\n\n${sans.join(' ')} ${tag}`}).join('\n\n');
fs.writeFileSync(new URL(`../training/megalodon-v3-benchmark-${suffix}.pgn`,import.meta.url),pgn+'\n');
console.log(JSON.stringify(summary));
