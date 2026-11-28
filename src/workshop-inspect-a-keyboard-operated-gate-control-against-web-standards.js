function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const inspectAccessibleGateControl={
 observe:step(["キーボードで操作し、見える焦点と名前・役割・状態をそれぞれ調べて記録する","画面にボタンが見えたのでキーボードでも操作できると判断する","名前のある操作さえ一つあれば、画面内のどの場所でも指針に適合したとする"],0,["三つの確認点はユーザーの体験の異なる部分を扱います。焦点が当たること、見えること、名前が伝わり操作できることを別々に調べます。","見えることと入力できることは別の結果です。","一つの操作の名前は画面全体の適合を示しません。"],{caption:"試験する指針と動作",columns:["WCAG 2.2 の確認点","操作で確かめること"],rows:[["2.1.1 キーボード","焦点を当て、決定キーだけで用件を開けるか"],["2.4.7 フォーカスの可視化","どこにキーが届いているかを見分けられるか"],["4.1.2 名前・役割・値","ボタンの目的や状態を支援技術が受け取れるか"]]}),
 review:step(["確認点を決めて変更ごとに試し、手動で分かる点と当事者の評価を補う","一度合格した部品なので、再利用した画面の焦点順を確かめない","自動検査に失敗がなければ、使う人に連絡せず全面適合と宣言する"],0,["アクセシビリティを組み込むには再利用部品、変更ごとの検査、実操作による評価を組み合わせます。","焦点の順は配置した画面でも変わります。","自動検査の合格は、利用目的の達成や標準全体の確認を代替しません。"],{caption:"変更を続けて届ける方法",columns:["作業","再確認する点"],rows:[["作るとき","標準のボタン、説明する文、焦点表示を使う"],["変更したとき","名前とキー操作を自動検査し、焦点と順を手動確認"],["公開の前後","当事者から困った点を聞き、ほかの画面でも試す"]]}),
};
export {drawGateControlExample as drawWcagGateControlExample} from './workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls.js';
