function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const harborOutageImpact={
 observe:step(["39人。27＋18で二度数えた６人を一度引く","45人。２つの窓口の数をそのまま足す","33人。両方を使う６人は二つとも人数から引く"],0,["両方に含まれる６人は、合計で一度だけ数えます。","両方を使う人が二重になります。","両方に含まれる人も影響の対象です。"],{caption:"窓口別と重複",columns:["窓口","使えなかった人"],rows:[["欠航の確認","27人"],["代わりの便の予約","18人"],["両方に含まれる人","６人"]]}),
 review:step(["紙の対応後も25人分の回復が未確認。記録外の人と遅れの影響は別に調べる","紙の窓口を開けたので、39人すべてと、記録外の人まで解決済みとする","紙で回復した14人だけを、停止で困った全人数にする"],0,["数えられた影響と、代替後に残る範囲と、まだ見えない影響を分けます。","代替があることと全員に届くことは別です。","回復した人も最初の停止の影響を受けています。"],{caption:"代替と未把握",columns:["区分","数え方"],rows:[["紙で用を足せた","39人中14人"],["残り","確認できた39人のうち、紙での回復を確認できていない"],["記録外","港へ来られなかった人、遅れの影響はまだ測っていない"]]}),
};
