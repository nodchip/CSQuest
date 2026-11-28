function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const graphicsContributorsCatalogue={
 historic:step(["画面への直接の描画はSketchpad、鏡や透過はWhitted、参加しやすい動作記録はEqualMotionの資料を読む","反射や屈折を描くにはSketchpadだけを使う。EqualMotionは光線追跡を提案した論文","三つとも同じ時代の同じ研究で、製作の記録や著者を分けなくてよい"],0,["三例は、人が形を編集する方法、光から像を描く方法、さまざまな動きの記録に関わります。原典でそれぞれの課題と提案を確かめます。","入力・編集、光の計算、動作の記録では、資料が説明する問題が違います。","年、著者と、何を試したかを資料ごとに残します。"],{caption:"書庫の展示が三つの工夫を紹介する",columns:["出典","著者またはチーム","実例"],rows:[["Sketchpad（1963）","Ivan Sutherland","画面に直接描いた形や関係を計算機とやりとりする"],["An Improved Illumination Model for Shaded Display（1980）","Turner Whitted","光線をたどり、反射や屈折を含む像を描く"],["EqualMotion（2025）","Clarice Hilton、Kat Hawkinsほか共同研究者","動作を記録する仕組みを、障害のある制作者と設計する研究"]]}),
 credit:step(["有名な名前一人にすべてを付け、共同研究者や利用者の記録はなくす","発表年が古いものは元の資料を確かめない。新しい研究は利用者への効果がすべて証明されたと書く","元の資料へつなぎ、発表した内容と後の応用、共同の作業を区別して紹介する"],2,["提案する人と設計や評価に加わる人は複数います。","時代が違う資料では、そこで確かめた範囲も異なります。","元の資料の著者、役割と確かめた範囲を追います。現在と過去の両方で、提案を作った人と、使い方を広げた人の記録を残せます。"],{caption:"展示に貢献した人の紹介を添える",columns:["資料","確かめられたこと","追加して調べられること"],rows:[["論文と制作物","著者、発表年、提案した方法","その後にどこで使われたか"],["共同で作ったもの","複数の著者と参加した人","誰が何を作り、どのように試したか"],["二次の紹介記事","広まった伝え方","元の資料と違う点がないか"]]}),
};
