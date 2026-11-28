function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const workerSegmentsAndRouting={
 segments:step(["各係に別の範囲を一度ずつ渡す","すべてを甲と乙の両方に渡し、二人の値をそのまま足す","最初と最後の札だけを担当に渡す"],0,["七つの荷を重複や漏れなく担当に届けられました。","同じ荷を両方の合計に入れています。","途中の札も数えましょう。"],{caption:"七つの荷の重さを三人に渡す",columns:["係","渡す荷札","小計"],rows:[["甲","4、1、7","12"],["乙","2、8","10"],["丙","3、5","8"]]}),
 routing:step(["すべての知らせを必ず一人だけに送る","甲の荷札は甲へ、全員分の変更は対象の三人へ送る","三人への変更を、受け手を指定せずに届くと考える"],1,["手順を全員に伝える必要があります。","知らせごとに範囲を選べました。","途中の中継や、受け手の役割を確認しましょう。"],{caption:"送る知らせの範囲",columns:["内容","受け手"],rows:[["甲の荷札","甲だけ"],["計算手順の変更","三人とも"],["追加費用の知らせ","別の倉庫の担当だけ"]]}),
 collect:step(["小計の最大値12","24","30"],2,["荷の重さは、すべての小計を足します。","12に10と8を足すとどうなりますか？","三つを合わせ、全体の重さ30を確認できました。"],{caption:"三人から届いた小計",columns:["係","小計"],rows:[["甲","12"],["乙","10"],["丙","8"]]}),
};
