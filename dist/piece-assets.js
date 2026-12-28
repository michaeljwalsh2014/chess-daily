import {embeddedPieceImages,classicPieceSVG} from './piece-inline.js?v=20261228-visible-pieces';
const sets=new Map();
const redesignedBotThemes = new Set(['brass-gears', 'volcanic-ash', 'walnut-library', 'dune-camp', 'mystery-vault']);
export function pieceURL(theme,color,type){return `pieces/${theme==='classic'?'':theme+'/'}${color}${type.toUpperCase()}.${theme==='castle'?'png':'svg'}?v=${theme==='snowcap-seals'?'20261221-sealpups':['mint-floe','toy-palace'].includes(theme)?'holiday-classic-3':redesignedBotThemes.has(theme)?'20261209-themed-bot-pieces':theme==='megalodon'&&type.toLowerCase()==='b'?'20261205-pearl-bishop':theme==='christmas'?'20261205-north-pole':theme==='ghost-reef'?'20261205-contrast':'20261114-25'}`}
// SVG artwork is available locally as soon as the app can render. Keep the
// canonical URL for PNG sets and newly added/unbundled artworks.
export function pieceImageSource(url){
 if(typeof url!=='string')return '';
 return embeddedPieceImages[url.split('?')[0]]||url;
}
export function pieceFallbackSource(color,type){
 return embeddedPieceImages['pieces/'+color+type.toUpperCase()+'.svg'];
}
export function pieceHTML(url,color,type){
 const key=color+type.toUpperCase();
 const fallback=classicPieceSVG[key];
 const src=pieceImageSource(url);
 // An inline vector silhouette is visible BEFORE an image decodes and remains
 // visible if its load fails. The source is always the same type and color.
 return '<img class="piece-img" data-piece-url="'+url+'" src="'+src+'" alt="" draggable="false" decoding="sync">'+
 (fallback?fallback.replace('<svg ','<svg class="piece-fallback" aria-hidden="true" focusable="false" '):'');
}
export function markPieceReady(image){
 if(!image?.classList?.contains('piece-img'))return;
 image.toggleAttribute('data-piece-ready',Boolean(image.complete&&image.naturalWidth>0));
}
export function refreshPieceReadiness(root){
 root?.querySelectorAll?.('img.piece-img').forEach(markPieceReady);
}
// Keep decoded images alive for the session, including pieces not on the board yet.
export function preloadPieces(theme,ImageClass=globalThis.Image){
 if(!ImageClass)return Promise.resolve([]);
 if(sets.has(theme))return sets.get(theme);
 const ready=Promise.all(['w','b'].flatMap(color=>[...'pnbrqk'].map(type=>new Promise((resolve,reject)=>{
  const image=new ImageClass();
  image.onload=async()=>{try{if(image.decode)await image.decode();resolve(image)}catch(error){reject(error)}};
  image.onerror=()=>reject(new Error('Could not load piece set'));
  image.src=pieceImageSource(pieceURL(theme,color,type));
 }))));
 sets.set(theme,ready);ready.catch(()=>{if(sets.get(theme)===ready)sets.delete(theme)});return ready;
}
