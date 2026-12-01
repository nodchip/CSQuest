function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const assistiveToolsForWayfinding={
 observe:step(["壁と読み上げ・拡大・スイッチを対応づけ、案内を最後まで使えるかをそれぞれ試す","全員に音声を出せば、小さい文字も、画面で場所を指す操作の問題も解決すると判断する","道具は利用者が使うものなので、ボタンの名前や順序は設計で決めなくてよい"],0,["支援技術ごとにできることが異なり、ソフトウェアから名前、役割、状態を正しく得られる必要があります。","音声と視覚表示や入力操作は別の壁です。","意味のある構造と操作を作るのは製品側でも必要な作業です。"],{caption:"利用者が希望する方法",columns:["壁","希望","確かめる案"],rows:[["画面の文字が見えない","読み上げで道を選ぶ","意味のある見出し、操作名と状態"],["小さい文字が読みづらい","拡大すると読むことができる","画面幅を狭めても折り返す文字"],["指で細かく押せない","スイッチ操作で順に選ぶ","キーで到達し決定できる操作"]]}),
 review:step(["ツリーに名前があるので、その名前で誰でも用件が分かると認定する","見た目で道が分かるので、キーボードを実際に触らず試験を終える","結果を別々に記録し、支援技術を使う人の操作で気付くことも評価する"],2,["利用者は名前の意味を使って判断するので、名前の存在と質を分けます。","操作できるかを実際に試します。","開発の検査と、支援技術の実際の操作は相補的です。ツリーで名前があることから説明の分かりやすさまでは分かりません。"],{caption:"工房が行う検査",columns:["技術","どこまで分かるか"],rows:[["閲覧の道具が手助けの道具に渡す案内図","名前・役割・状態が渡る設計かを調べる"],["キーボード試験","焦点が見えるか、順番と操作を調べる"],["当事者の利用と支援技術","目的を完了できるか、望む操作で調べる"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawGateControlExample(container,plot){
 drawNoticeLogicTable(container,plot);

 const details=document.createElement('details');
 const label=document.createElement('summary');
 const information=document.createElement('p');
 label.textContent='西門の閉鎖と迂回先を見る';
 information.textContent='西門は閉鎖中です。荷物を運ぶ人も東門へ回ってください。';
 details.append(label,information);
 container.append(details);
}
