function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const webStandardsAndDocumentMeaning={
 observe:step(["文書の順に合う見出しと、何をするか分かる操作の名前を使う","文字を大きくして、文書の構造や操作の名前はブラウザーが自動で判断すると考える","見出しをすべて操作に置き換え、文書の構造は誰にも伝えない"],0,["DOMの構造は表示や支援する道具が文書の意味を理解する基になります。","見える大きさから、文書の意味が必ず得られるわけではありません。","見出しの役割と操作の役割を分けます。"],{caption:"画面の形と文書",columns:["材料","支援する道具に伝わるもの"],rows:[["見出し要素","段落から独立した文書の構造と見出しの順"],["ただ大きい文字","見た目は変わる。文書の見出しの意味は付かない"],["操作の名前","何を開くかを、誰でも見つけられる形で伝える"]]}),
 review:step(["動きの名前を削り、色の変化だけで開閉の状態を伝える","標準の開閉要素を使い、キーボードと役割・名前・状態の両方を確かめる","見た目とマウスで開くので、誰でもキーボードで操作できると判断する"],1,["名前や状態を、色とは別の方法でも伝えます。","標準の操作を使い、対象の環境で動くことを確認します。見えることと操作できることの両方が必要です。","操作の方法が違う場合の働きは別に試します。"],{caption:"標準の操作を確かめる",columns:["確認","期待する結果"],rows:[["キーボード","順に移動し、EnterやSpaceなど決まった操作で動く"],["支援する道具","名前、役割、開いたか閉じたかが分かる"],["見た目","現在の場所と、出てきた情報を見つけられる"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawStandardDisclosure(container,plot){
 drawNoticeLogicTable(container,plot);
 const section=document.createElement('section');
 section.className='garden-output-example';
 section.setAttribute('aria-label','港の時刻案内の開閉例');
 const details=document.createElement('details');
 const summary=document.createElement('summary');
 summary.textContent='港の詳しい時刻を開く';
 const time=document.createElement('p');
 time.textContent='東の船は09:10、西の船は09:35に出航します。';
 details.append(summary,time);
 section.append(details);
 container.append(section);
}
