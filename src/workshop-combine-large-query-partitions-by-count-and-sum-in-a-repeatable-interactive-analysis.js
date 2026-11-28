function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const interactivePartitionedSql={
 observe:step(["件数と合計を場所で集計し、必要な条件を追加する。各場所の平均は５か６","平均を求める前に、20万件を必ずすべて手元の画面に表示する","件数が同じなら各場所の合計も同じだと扱う"],0,["データを近いところで絞って集計し、小さな結果を対話的に確認できます。","見たい結果に必要な処理と、実際に取得する範囲を選びます。","件数と値の大きさは別です。"],{caption:"20万件の架空の札",columns:["確認","結果または扱い"],rows:[["場所ごとの件数","４か所で各50,000件"],["場所ごとの合計","25万・30万・25万・30万"],["次の分析","必要な範囲の対象を絞り、件数と合計で平均を求める"]]}),
 review:step(["平均８。各仕分けの合計と件数を合わせる","平均6.5。件数に関係なく二つの平均を半分ずつ足す","平均80。合計だけで件数を考えない"],0,["分散して処理する場合も、結果を正しくまとめるために件数と合計を渡します。","各仕分けの件数が異なります。","10件で割ります。"],{caption:"分けて調べた結果を合成する",columns:["仕分け","件数と合計"],rows:[["一つ目","２件で８"],["二つ目","８件で72"],["全体","10件。合計を足して80"]]}),
};
