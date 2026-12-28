import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pieceURL,preloadPieces} from '../dist/piece-assets.js';

test('a full set waits for all twelve images to decode and stays cached',async()=>{
 const images=[];let release;const gate=new Promise(resolve=>release=resolve);
 class Image{constructor(){images.push(this)}set src(value){this.url=value;queueMicrotask(()=>this.onload())}async decode(){await gate;this.decoded=true}}
 const ready=preloadPieces('glass',Image);let complete=false;ready.then(()=>complete=true);
 await new Promise(resolve=>setTimeout(resolve,0));assert.equal(complete,false);assert.equal(images.length,12);
 assert.equal(new Set(images.map(image=>image.url)).size,12);
 release();assert.ok((await ready).every(image=>image.decoded));
 assert.equal(preloadPieces('glass',Image),ready);assert.equal(images.length,12);
});
test('failed sets can be retried rather than keeping a failed cache entry',async()=>{
 class Broken{set src(value){queueMicrotask(()=>this.onerror())}}
 await assert.rejects(preloadPieces('wood',Broken));
 class Loaded{set src(value){queueMicrotask(()=>this.onload())}async decode(){}}
 assert.equal((await preloadPieces('wood',Loaded)).length,12);
});
test('all piece asset URLs exist, including promotion pieces',async()=>{
 const {access}=await import('node:fs/promises');
 for(const theme of ['classic','wood','tournament','glass','marble','castle','megalodon','lantern-deep','crab-reef','riptide','puffer-fort','kelp-forest','dark-coral','brass-gears','volcanic-ash','walnut-library','dune-camp'])for(const color of ['w','b'])for(const type of 'pnbrqk'){
  const url=pieceURL(theme,color,type);await access(new URL('../dist/'+url.split('?')[0],import.meta.url));
 }
});

test('bundled SVG artwork stays synchronized with every original piece file', async()=>{
 const {execFileSync}=await import('node:child_process');
 execFileSync(process.execPath,['scripts/inline-pieces.mjs','--check'],{cwd:new URL('..',import.meta.url)});
});
test('all themed queens use embedded source and a correct same-color classic fallback',async()=>{
 const {pieceHTML,pieceImageSource,pieceFallbackSource}=await import('../dist/piece-assets.js');
 const {LEVELS}=await import('../dist/game-core.js');
 const {readFile}=await import('node:fs/promises');
 for(const theme of new Set(['classic','mint-floe','toy-palace',...Object.values(LEVELS).map(level=>level.pieceTheme||level.boardTheme).filter(Boolean)])){
  for(const color of ['w','b']) for(const type of 'pnbrqk'){
   const url=pieceURL(theme,color,type),src=pieceImageSource(url);
   const html=pieceHTML(url,color,type);
   const classic=await readFile(new URL('../dist/pieces/'+color+type.toUpperCase()+'.svg',import.meta.url),'utf8');
   assert.ok(html.includes(classic.replace('<svg ','<svg class="piece-fallback" aria-hidden="true" focusable="false" ')));
   assert.equal(Buffer.from(pieceFallbackSource(color,type).split(',')[1],'base64').toString(),classic);
   if(src.startsWith('data:')) {
    const original=await readFile(new URL('../dist/'+url.split('?')[0],import.meta.url),'utf8');
    assert.equal(Buffer.from(src.split(',')[1],'base64').toString(),original);
   }
  }
 }
 assert.match(pieceImageSource(pieceURL('mint-floe','b','q')), /^data:image\/svg\+xml;base64,/);
});
test('readiness never hides the fallback for incomplete or broken images',async()=>{
 const {markPieceReady}=await import('../dist/piece-assets.js');
 let ready;
 const img={classList:{contains:()=>true},complete:false,naturalWidth:0,toggleAttribute:(attr,value)=>{assert.equal(attr,'data-piece-ready');ready=value}};
 markPieceReady(img);assert.equal(ready,false);
 img.complete=true;markPieceReady(img);assert.equal(ready,false);
 img.naturalWidth=100;markPieceReady(img);assert.equal(ready,true);
 img.naturalWidth=0;markPieceReady(img);assert.equal(ready,false);
});
