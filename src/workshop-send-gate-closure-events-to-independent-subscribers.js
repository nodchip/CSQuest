function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const independentGateClosureSubscribers={
 observe:step(["出す係は閉鎖の情報を知らせ、表示と記録は別々に購読する。二つの結果を確認する","表示係から記録係を必ず直接呼び出し、購読する相手が変わるたびに発行する係を変える","閉鎖を知らせれば、停止中だった購読も後ですべて受け取ると決める"],0,["イベントを使う設計では、作る側が受け手の中の処理をすべて指定する必要はありません。配達と遅れは使う仕組みで確認します。","役割の依存が変わることを考えます。","配達や保存は扱う仕組みの約束を確かめます。"],{caption:"閉鎖イベントを受け取る担当",columns:["役割","西門の知らせで動くこと"],rows:[["発行する係","門の名前と閉鎖を知らせる"],["案内の購読","閉鎖の表示を変える"],["記録の購読","閉鎖があったことを記録する"]]}),
 review:step(["西門の記録に南門もあったと扱い、別のイベントと区別しない","掲示が受け取らなかったので、記録の購読も自動でなくなると考える","受け手の有無で仕事を変えられることを確認し、共有の端末では未着や再送の条件を別に調べる"],2,["どのイベントが届いたかを記録します。","片方の購読解除で他方は変わりません。","同じイベントを複数の受け手が扱い、購読は別々に管理されます。実際の非同期の配達、順序、重複は別の設計問題です。"],{caption:"実行して取り出した確認結果",columns:["操作","掲示","記録"],rows:[["西門の閉鎖を送る","西門を受けた","西門を受けた"],["掲示の購読を外す","購読なし","購読したまま"],["南門の閉鎖を送る","受け取らない","南門を受けた"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawGateEventDispatch(container,plot){
 drawNoticeLogicTable(container,plot);
 const board=new EventTarget();
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='購読している係は、発行した門の閉鎖をそれぞれ受け取ります。';
 const controls=document.createElement('div');
 controls.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 let log=[];
 const sign=event=>log.push('掲示 '+event.detail);
 const journal=event=>log.push('記録 '+event.detail);
 board.addEventListener('closed',sign);
 board.addEventListener('closed',journal);
 function button(label,handler){
  const b=document.createElement('button');
  b.type='button';
  b.textContent=label;
  b.addEventListener('click',handler);
  controls.append(b);
 }
 for(const gate of ['西門','南門']){
  button(gate+'の閉鎖を発行',()=>{
   log=[];
   board.dispatchEvent(new CustomEvent('closed',{detail:gate}));
   status.textContent='今回受けた係：'+log.join('、')+'。';
  });
 }
 button('掲示の購読を解除',()=>{
  board.removeEventListener('closed',sign);
  status.textContent='掲示の購読を外しました。記録は購読したままです。';
 });
 figure.append(caption,controls,status);
 container.append(figure);
}
