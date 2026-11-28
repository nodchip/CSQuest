function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const rigidLanternImpulse={
 center:step(["重心速度は右へ1 m/s増え、角速度の変化は0","重心速度は右へ2 m/s増え、角速度も2 rad/s増える","角速度だけ変わり、重心は動かない"],0,["運動量の変化は力積です。重心速度の変化は2÷2。重心からの距離が0なら、回転を変える力積は0です。","重心速度を求めるときは質量で割ります。","回転させる成分には作用点が重心から離れている必要があります。"],{caption:"平面で動く剛体ランタン。右がx、上がyで反時計回りを正",columns:["質量","重心まわりの慣性モーメント","押す動作の力積と作用点"],rows:[["2 kg","3 kg m²","右へ2 N s、重心からの位置(0,0)"]]}),
 offset:step(["重心速度は0のまま、角速度は−2 rad/s","右へ1 m/s、角速度は−2/3 rad/s。時計回りが増える","右へ1 m/s、角速度は+2/3 rad/s。反時計回りが増える"],1,["角力積を慣性モーメントで割り、重心速度は別に求めます。","角力積は0×0−1×2＝−2。慣性モーメント3で割ります。力積が同じなら、作用点が違っても重心速度の変化は同じです。","右向きの力積を重心の上に入れると、時計回りへ回します。"],{caption:"同じ強さで別の所を押す",columns:["作用点","力積","重心まわりの角力積"],rows:[["重心の1 m上","（+2,0） N s","x×力積のy成分−y×力積のx成分"],["条件","剛体・平面","慣性モーメント3 kg m²"]]}),
};
