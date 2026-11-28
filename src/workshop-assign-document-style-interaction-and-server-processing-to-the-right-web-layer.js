function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const webLanguageRoles={
 observe:step(["意味のある文書をHTMLで作り、CSSで見え方を整え、選択に応じて必要な処理をJavaScriptで行う","CSSで文字を大きくしたので、その要素は内容の見出しとして伝わると扱う","JavaScriptがなければ、HTMLでボタンやリンクを文書に入れることもできない"],0,["文書の構造、見え方、状態や操作の処理を分けます。ネイティブのボタン自体にも標準の操作が備わっています。","見え方は文書の見出しという意味と別です。","HTMLにも操作できる要素があります。"],{caption:"ブラウザーで使う材料",columns:["材料","この案内の役割"],rows:[["HTML","案内を区切る見出しや、ボタンとしての意味を示す"],["CSS","色、読みやすい行の幅、画面の広さで変わる配置"],["JavaScript","選んだ便に合わせ、すでに得た情報から画面を更新する"]]}),
 review:step(["ブラウザーで人数を確認したので、正式な受付は送られた内容を無条件に保存する","PHPを入力画面へ載せれば、サーバーなしで台帳を必ず共有できる","受付側で空きとルールを確かめ、保存した結果をブラウザーへ返す"],2,["空きや許せる更新は受付側で検査します。","PHPをどこで実行するかはこの構成で決めています。","ブラウザーと受付側に処理を置くと、それぞれが見えるデータと責任が違います。"],{caption:"画面と受付",columns:["場所","役割"],rows:[["ブラウザー","入力しやすくし、送信して返事を見せる"],["受付側のプログラム","例えばPHPやサーバー側JavaScriptで、正式な状態と条件を検査する"],["台帳","利用できる空きと、確定した予約を保存する"]]}),
};
