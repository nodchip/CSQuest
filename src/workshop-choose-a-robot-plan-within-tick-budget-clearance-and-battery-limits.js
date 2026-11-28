function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const cartPlatformBudget={
 observe:step(["36cm以上が必要なので、40cmの方だけがこの幅の条件を満たす","左右は合わせて４cmと考え、34cmでも条件を満たす","車の幅28cmより広ければ、どちらの通路でも余裕は必要ない"],0,["寸法だけでなく、運ぶ物や向きを変えるときに必要な余裕を見ます。","左右それぞれ４cmを数えます。","実際に使ってよい余裕を別に確かめます。"],{caption:"車と両側の余裕",columns:["条件","値"],rows:[["車の幅","28cm"],["左右の余裕","各４cm。両方で８cm"],["道","一方は34cm、もう一方は40cm"]]}),
 review:step(["18msは20msより短いので、測定に必要な６msを含めても合格とする","14msの観測が一件あるため、他の処理と電池の状態が変わってもいつも同じと扱う","14msの案を測り直し、残る処理や最も遅い時の根拠、電池が少ない場合も確認する"],2,["測定を含めると24msです。","使う環境と計算の上限を別に確認します。","時間は一つの処理だけでなく、必要な仕事の合計を考えます。最も遅い条件も確かめます。"],{caption:"判断の時間と予備",columns:["候補","注意する条件"],rows:[["18msの計画","測定と合わせて24ms"],["８msの計画","測定と合わせて14ms"],["電池と再試験","使う量、通信の遅れ、予備が足りない時の停止を確かめる"]]}),
};
