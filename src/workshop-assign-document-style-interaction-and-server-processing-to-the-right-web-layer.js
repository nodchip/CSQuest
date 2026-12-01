function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const webLanguageRoles={
 observe:step(["意味のある文書をHTMLで作り、CSSで見え方を整え、選択に応じて必要な処理をJavaScriptで行う","CSSで文字を大きくしたので、その要素は内容の見出しとして伝わると扱う","JavaScriptがなければ、HTMLでボタンやリンクを文書に入れることもできない"],0,["文書の構造、見え方、状態や操作の処理を分けます。ネイティブのボタン自体にも標準の操作が備わっています。","見え方は文書の見出しという意味と別です。","HTMLにも操作できる要素があります。"],{caption:"閲覧の道具で使う材料",columns:["材料","この案内の役割"],rows:[["HTML","案内を区切る見出しや、ボタンとしての意味を示す"],["CSS","色、読みやすい行の幅、画面の広さで変わる配置"],["JavaScript","選んだ便に合わせ、すでに得た情報から画面を更新する"]]}),
 review:step(["閲覧の道具で人数を確認したので、正式な受付は送られた内容を無条件に保存する","PHP の見本を入力画面に置けば、正式な受付を通さずに台帳を必ず分け合える","受付側で空きとルールを確かめ、保存した結果を閲覧の道具へ返す"],2,["空きや許せる更新は受付側で検査します。","PHPをどこで実行するかはこの構成で決めています。","閲覧の道具と受付側に処理を置くと、それぞれが見えるデータと責任が違います。"],{caption:"画面と受付",columns:["場所","役割"],rows:[["閲覧の道具","入力しやすくし、送信して返事を見せる"],["受付側のプログラム","例えば PHP や JavaScript の見本を受付で使い、今の正式な記録と条件を確かめる"],["台帳","利用できる空きと、確定した予約を保存する"]]}),
};
