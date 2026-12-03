import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {sketchCreate,sketchToggle,sketchUndo,sketchSave,sketchLoad} from './prototype-fidelity.js';

const cellControls=Object.fromEntries(Array.from({length:9},(_,index)=>['tile:'+index,
 '模様を変える：'+(1+Math.floor(index/3))+'行'+(1+index%3)+'列']));
function marks(board){
 if(!board)return 'まだ保存していない';
 const set=board.flatMap((dot,i)=>dot?[i+1]:[]);
 return set.length?'印のある升目 '+set.join('、'):'無地';
}
const different=(a,b)=>a&&b&&a.some((mark,i)=>mark!==b[i]);
function stamp(event,action){
 const sketch=structuredClone(event.sketch),[kind,value]=action.split(':');
 const marksBefore=marks(sketch.board);
 let note;
 if(kind==='tile'){
  sketchToggle(sketch,Number(value));
  note='模様を変えた。'+marks(sketch.board)+'。';
 }else if(kind==='save'){
  sketchSave(sketch,value);
  note='案'+value.toUpperCase()+'を控えた。';
 }else if(kind==='load'){
  if(!sketch.slots[value])return {...event,note:'この案はまだ残っていません。'};
  sketchLoad(sketch,value);
  note='案'+value.toUpperCase()+'を開いた。';
 }else{
  if(!sketchUndo(sketch))return {...event,note:'取り消せる作業がありません。'};
  note='「'+marksBefore+'」から「'+marks(sketch.board)+'」に一手戻った。';
 }
 return {sketch,last:action,note,undidTile:action==='undo'&&event.last?.startsWith('tile:')};
}
const controls={
 ...cellControls,'save:a':'案Aに写す','save:b':'案Bに写す','load:a':'案Aを開く','load:b':'案Bを開く',undo:'一手戻す'
};
const summary=event=>[['いまの模様',marks(event.sketch.board)],['案A',marks(event.sketch.slots.a)],['案B',marks(event.sketch.slots.b)]];
function boards(event){
 return workshopCanvasPicture('今の模様と控えた二つの案',ctx=>{
  for(const [index,[caption,board]] of [['いまの模様',event.sketch.board],['案A',event.sketch.slots.a],['案B',event.sketch.slots.b]].entries()){
   const left=9+index*105;
   ctx.fillStyle='#244b46';ctx.fillText(caption,left,26);
   if(!board){ctx.fillText('まだありません',left,59);continue;}
   board.forEach((marked,i)=>{
    const x=left+(i%3)*28,y=40+Math.floor(i/3)*28;
    ctx.fillStyle=marked?'#086f65':'#f3e5c7';ctx.fillRect(x,y,25,25);
    ctx.strokeStyle='#56523e';ctx.strokeRect(x,y,25,25);
   });
  }
 });
}
const create={
 prompt:'庭に敷く飾り布を仕立てます。好きな升目に印を付けて案Aに写し、違う模様を案Bに残します。もう一手だけ変更して戻ったら、二つの控えが残っているか確かめよう。',
 controls,start:()=>({sketch:sketchCreate()}),send:stamp,read:summary,draw:boards,
 checks:{
  '一つ目の模様を案Aに写したら、今の模様を記す':event=>event.last==='save:a'&&event.sketch.slots.a.some(Boolean),
  '違う模様を案Bに写したら、今の模様を記す':event=>event.last==='save:b'&&different(event.sketch.slots.a,event.sketch.slots.b),
  'もう一手変えて戻したら、二つの案が残ることを記す':event=>event.undidTile&&
   different(event.sketch.slots.a,event.sketch.slots.b)&&marks(event.sketch.board)===marks(event.sketch.slots.b)
 }
};
const compare={
 prompt:'もう一枚は、別の織り手が作った二つの案から選びます。両方を開き、変えた所を一つ分戻して、控えが変わらないか確かめる。どちらを使うかは織り手に相談しよう。',
 controls,start(){
  const sketch=sketchCreate();
  sketchToggle(sketch,0);sketchToggle(sketch,4);sketchSave(sketch,'a');
  sketchToggle(sketch,0);sketchToggle(sketch,2);sketchSave(sketch,'b');
  return {sketch};
 },send:stamp,read:summary,draw:boards,
 checks:{
  '別の織り手の案Aを開いて控えと照らす':event=>event.last==='load:a',
  '別の織り手の案Bを開いて控えと照らす':event=>event.last==='load:b',
  '試した変更を取り消して、控えの案Bに戻ったことを記す':event=>event.undidTile&&marks(event.sketch.board)===marks(event.sketch.slots.b)
 }
};
export const workshopDraftBoards={ 'workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring':playEvents([create,compare]) };
