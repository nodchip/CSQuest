function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const prototypeFerrySeatsForRequirements={
 observe:step(["残席、申込み、満員の説明、代わりの便を選ぶ部品を合わせ、空きと満員を試す","空欄の画面だけを置き、見た目がよければ要件が確認できたとみなす","通常の予約だけを試し、満員で知る必要があることは設計しない"],0,["試作は、要件に必要な動作と結果を小さく組み合わせて試します。正常と例外を確かめると、記録されていなかった必要も見つけられます。","見た目と、必要な動作ができることを区別します。","例外時にどう進むかも利用者の用件です。"],{caption:"受付に置く候補",columns:["場所","置くもの","その結果"],rows:[["今の便","空きの数と申込み","空きがあれば受付が確定"],["満員の表示","満員だと示す文と次の便への操作","残りを変えず代わりの便が分かる"],["途中でやめる","終了と見直しの操作","相談してから戻れる"]]}),
 review:step(["利用者が次に困る理由を記録せず、画面の装飾だけを変える","要件に次の便または後で確認できる方法を加え、試作で別の満員の場面をもう一度見る","一度申し込みが成功したので、満員時の声は要件に入れない"],1,["どこで何をするかという用件に、観察から手を入れます。","試作の評価は、要件が満たせたかだけでなく、新しい要件を集める手段にもなります。変更を記録して次の試作を確かめます。","正常の成功と、例外で必要な情報は異なります。"],{caption:"使った人から届いた固定の意見",columns:["場面","気づいたこと"],rows:[["空きがある便","予約すると確認が出た"],["満員だけの表示","そのあと行く場所が分からない"],["次に必要な条件","別の便も満員なら、終える・後で調べることができる"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawFerryRequirementsMockup(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='次の便を知らせる部品を置いて、予約の流れを試します。';
 const controls=document.createElement('div');
 controls.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 let showNextDeparture=false;
 function button(text,handler){
  const item=document.createElement('button');
  item.type='button';
  item.textContent=text;
  item.addEventListener('click',handler);
  controls.append(item);
  return item;
 }
 const alternate=button('次の便の表示を組み込む',()=>{
  showNextDeparture=!showNextDeparture;
  alternate.setAttribute('aria-pressed',String(showNextDeparture));
  status.textContent=showNextDeparture?'次の便を表示する部品を置きました。':'次の便を表示する部品を外しました。';
 });
 alternate.setAttribute('aria-pressed','false');
 button('空きのある便で試す',()=>{status.textContent='受付が完了しました。空きが1席減りました。';});
 button('満員の便で試す',()=>{
  status.textContent=showNextDeparture?'満員です。次の便は16時です。':'満員です。';
 });
 figure.append(title,controls,status);
 container.append(figure);
}
