import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Chess} from '../dist/vendor/chess.js';
const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const ctx=vm.createContext({Chess});vm.runInContext(source.slice(source.indexOf('function reviewSuggestion('),source.indexOf('function reviewDrawingKey(')),ctx);
test('a suggestion belongs to the displayed position and leaves the board unchanged',()=>{const c=new Chess(),fen=c.fen();ctx.c=c;ctx.analysis={move:{from:'e2',to:'e4'}};const result=vm.runInContext('reviewSuggestion(c,analysis)',ctx);assert.equal(result.san,'e4');assert.equal(c.fen(),fen);c.move('e4');assert.equal(vm.runInContext('reviewSuggestion(c,analysis)',ctx),null)});
test('missing or illegal engine moves produce no arrow',()=>{ctx.c=new Chess();for(const analysis of [undefined,{move:null},{move:{from:'a1',to:'a8'}}]){ctx.analysis=analysis;assert.equal(vm.runInContext('reviewSuggestion(c,analysis)',ctx),null)}});

function annotationHarness(scope='live', desktop=true) {
  const events={}, svg={outerHTML:''};
  const board={
    isConnected:true,
    dataset:{boardAnnotations:scope,annotationKey:'position-1'},
    contains: square=>square.onBoard,
    querySelector:()=>svg,
  };
  const square=name=>({closest:selector=>selector==='.board .square'?{dataset:{square:name},onBoard:true}:null});
  let receiver=square('e4');
  const annotated=[];
  const context=vm.createContext({
    arrowGesture:null,liveDrawing:null,reviewDrawings:new Map(),dragGesture:null,
    view:scope==='live'?'game':'games',state:{match:{}},reviewGameIndex:0,
    $:()=>board,noteReviewAction:value=>annotated.push(value),
    document:{body:{classList:{contains:()=>desktop}},elementFromPoint:()=>receiver,addEventListener:(name,fn)=>events[name]=fn},
    window:{addEventListener:(name,fn)=>events[name]=fn},
  });
  vm.runInContext(source.slice(source.indexOf('function reviewDrawingKey(')),context);
  function pointer(type,{target=square('e2'),button=2,buttons=2,pointerId=1}={}){
    let prevented=false;
    events[type]({target,button,buttons,pointerId,preventDefault(){prevented=true;}});
    return prevented;
  }
  return {pointer,context,board,svg,annotated,setDestination:name=>receiver=square(name)};
}

test('right-drag adds, previews and toggles the same live arrow without a mode',()=>{
  const h=annotationHarness();
  assert.equal(h.pointer('pointerdown',{button:0}),false);
  assert.equal(h.pointer('pointerdown'),true);
  h.pointer('pointermove');
  assert.match(h.svg.outerHTML,/<polygon/);
  h.pointer('pointerup',{buttons:0});
  assert.equal(h.context.liveDrawing.arrows.length,1);
  h.pointer('pointerdown');
  h.pointer('pointerup',{buttons:0});
  assert.equal(h.context.liveDrawing.arrows.length,0);
  assert.deepEqual(h.annotated,[]);
});

test('position changes cancel an in-flight arrow and mobile layouts ignore right-drag',()=>{
  const h=annotationHarness();
  h.pointer('pointerdown');
  h.board.dataset.annotationKey='position-2';
  h.pointer('pointerup',{buttons:0});
  assert.equal(h.context.liveDrawing,null);
  for(const scope of ['live','review']){
    const phone=annotationHarness(scope,false);
    assert.equal(phone.pointer('pointerdown'),false);
    assert.equal(phone.context.arrowGesture,null);
  }
});

test('desktop review annotations remain tied to that position and count as review activity',()=>{
  const h=annotationHarness('review');
  h.pointer('pointerdown');
  h.pointer('pointerup',{buttons:0});
  assert.equal(h.context.reviewDrawings.get('position-1').length,1);
  assert.deepEqual(h.annotated,[true]);
  h.board.dataset.annotationKey='position-2';
  assert.doesNotMatch(vm.runInContext('userArrowsHTML("review","position-2")',h.context),/<polygon/);
});
