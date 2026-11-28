function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const creativeTileDraftsAndUndo={
 observe:step(["元の模様を残して複製し、一つの升目を変え、取り消せるか試してから比較する","すべての変更を元の案に加え、元の状態を保持しない","最初に正解の紋章を一つ教えて、それ以外を試せないようにする"],0,["創作を支える道具は試行の費用を減らし、複製や取り消し、並べて見比べる操作を用意できます。","元の案が消えると違う案を試しにくくなります。","何をよいと考えるかは目的によって違います。"],{caption:"模様を変えるときに便利な操作",columns:["操作","できること"],rows:[["複製して案を作る","元の案と別に新しい組合せを試す"],["一操作だけ取り消す","今の案を捨てず、一つ前の形へ戻る"],["二つを比べる","どの変更が見え方に影響したかを見る"]]}),
 review:step(["保存回数が多ければ、全員が創造的だったと測定できると考える","元の案と同じでないものは、試さず自動で消す","どの案も手元に置き、変更履歴の一部を試し、決めるのにどんな比較が役立ったかを調べる"],2,["回数だけで発想の意味や選んだ理由は分かりません。","別の案を試すことに価値がある場合があります。","創造性を支える道具では、探索、比較、戻りやすさを評価できます。操作の回数を創造性そのものとは扱いません。"],{caption:"道具を試した結果",columns:["見る点","確認すること"],rows:[["一つ目の案","いつでも見直せるか"],["二つ目の案","差を一つずつ選び、何を変えたか見えるか"],["作る人の選択","保存する案と残りを、本人が決められるか"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';
import {sketchCreate,sketchToggle,sketchUndo,sketchSave,sketchLoad} from './prototype-fidelity.js';

export function drawCreativeDraftTrial(container,plot){
 drawNoticeLogicTable(container,plot);
 const state=sketchCreate();
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='模様を作り、二つの案を保存して試しに読み戻します。';
 const grid=document.createElement('div');
 grid.className='actions';
 Object.assign(grid.style,{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',maxWidth:'16rem'});
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const tiles=[];
 const summary=board=>{
  if(!board)return '未保存';
  const cells=board.flatMap((value,index)=>value?[index+1]:[]);
  return cells.length?'印のあるマス '+cells.join('、'):'無地';
 };
 function render(message){
  tiles.forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(state.board[i]));
   button.textContent=state.board[i]?'●':'○';
  });
  status.textContent=message+'。現在：'+summary(state.board)+'。案A：'+summary(state.slots.a)+'。案B：'+summary(state.slots.b)+'。';
 }
 function action(where,label,handler){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',handler);
  where.append(button);
  return button;
 }
 for(let i=0;i<9;i++){
  const button=action(grid,'',()=>{
   sketchToggle(state,i);
   render('模様を変えました');
  });
  button.setAttribute('aria-label',`${Math.floor(i/3)+1}行${i%3+1}列`);
  tiles.push(button);
 }
 action(actions,'一手戻す',()=>render(sketchUndo(state)?'一手戻しました':'元に戻す操作はありません'));
 for(const slot of ['a','b']){
  const label='案'+slot.toUpperCase();
  action(actions,label+'に保存',()=>{sketchSave(state,slot);render(label+'に保存しました');});
  action(actions,label+'を読み込む',()=>{
   if(state.slots[slot]){sketchLoad(state,slot);render(label+'を読み込みました');}
   else render(label+'はまだありません');
  });
 }
 figure.append(caption,grid,actions,status);
 container.append(figure);
 render('升目を選びます');
}
