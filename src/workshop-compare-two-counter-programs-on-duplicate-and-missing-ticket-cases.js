function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const compareGeneratedPrograms={
 observe:step(["期待値は２で、この入力は案２だけが合う。重複を扱う処理を点検する","期待値は３で、案１だけが合う。空欄を消せば同じ番号の重複は数える","基本の入力がそろったので、期待値はどちらでも正しい"],0,["規則から期待値を先に決めると、二つの実装の差を説明できます。","札の枚数と異なる番号の数を分けます。","重複する入力でも仕様に合う必要があります。"],{caption:"同じ入力を渡す",columns:["入力","案１と案２"],rows:[["A、B","２、２"],["A、A、空欄、B","３、２"],["空欄だけ","０、０"]]}),
 review:step(["案２が一つ勝ったので、同じ出所からの案は今後すべて正しいと考える","ある案だけを小さい入力で測り、速さが同じとみなす","作った人や道具から結論を出さず、同じ条件で正確さ、性能、修正のしやすさを比べる"],2,["一例の結果を、すべての別の実装に広げられません。","測定する条件をそろえます。","今回の比較は、試した実装と入力に対する結果です。"],{caption:"採用前に残る確認",columns:["観点","条件"],rows:[["正確さ","同じ境界・異常入力と期待値を使う"],["性能","同じデータ量と環境で、差が安定するか測る"],["保守","説明・修正箇所・依存関係を確認する"]]}),
};
