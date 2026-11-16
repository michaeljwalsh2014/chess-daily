const base=new URL('../',import.meta.url).href;
const {Chess}=await import(base+'dist/vendor/chess.js');
const {chooseMove:chooseV2}=await import(base+'dist/megalodon-v2-engine.js');
const {chooseMove:chooseV3}=await import(base+'dist/megalodon-v3-engine.js');
for(const v3 of ['w','b']){const c=new Chess(), history=[];for(let ply=0;ply<160&&!c.isGameOver();ply++){const r=c.turn()===v3?chooseV3(c.fen(),14,null,100,{history}):chooseV2(c.fen(),13,null,100,{history});history.push(c.move(r.move).san)}console.log(JSON.stringify({v3,result:c.isCheckmate()?(c.turn()===v3?'V2 wins':'V3 wins'):c.isDraw()?'draw':'unfinished',plies:history.length,fen:c.fen(),moves:history.join(' ')}))}
