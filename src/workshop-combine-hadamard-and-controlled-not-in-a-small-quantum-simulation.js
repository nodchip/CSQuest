function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const compareQuantumMeasurements={
 observe:step(["00と11がそれぞれ確率1/2。01と10は出ない","00、01、10、11がそれぞれ確率1/4","初期値が00なので、Hと制御NOTの後も必ず00"],0,["Hの後の二つの成分は、制御反転により00と11に対応します。","2ビットの測定結果は独立ではありません。","Hは最初の量子ビットの状態を変えます。"],{caption:"ゲートを通る順番",columns:["手順","状態の見方"],rows:[["初期","00"],["Hを最初に","最初の目盛りで0と1の振幅が等しくなる"],["制御NOT","最初が1の成分で、二つ目も1になる"]]}),
 review:step(["最後は0が必ず出る。量子状態の振幅が合わさって、Hを一度かけたときと異なる","一度目のHの結果は変更できず、二度目も0と1が各1/2","途中で測らなくても1を一度記録した扱いになり、二度目の最後は常に1"],0,["Hを測定せず二度適用すると元の状態に戻ります。","途中で測定する場合としない場合を区別します。","ゲートは、値を読んで記録する手順と区別します。"],{caption:"測らずに続ける操作",columns:["操作","測定した場合の結果"],rows:[["Hを一度","0と1が各1/2"],["Hを二度","最後に測ると0が確率1"],["試行の集計","各試行は一つの結果。有限回の観測数は確率どおりに割り切れないことがある"]]}),
};
