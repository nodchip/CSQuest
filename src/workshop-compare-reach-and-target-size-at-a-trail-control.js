function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const trailTargetReach={
 observe:step(["モデルの難しさが最小なのは乙。log₂(1＋100/50) は約1.58","的が広い乙と丙は距離が違っても同じで、両方約1.58","的が狭い甲が最小。log₂(1＋100/20) は約1.58"],0,["甲は log₂ 6≒2.58、乙は log₂ 3≒1.58、丙は log₂ 5≒2.32です。距離が短く的が広いと模型の指標は下がります。","距離が異なると比が変わります。","同じ距離では狭い的の指標は上がります。"],{caption:"移動時間の模型に入力する値",columns:["案","指す距離","進む方向に測った的の幅"],rows:[["甲","100 mm","20 mm"],["乙","100 mm","50 mm"],["丙","200 mm","50 mm"]]}),
 review:step(["札を一番遠くに置けば、座ったままでも使えると考える","届く高さと隣との間隔も調べ、片手で試してから決める","模型で的の幅が広ければ、届く高さも保証される"],1,["実際の利用条件を確かめます。","Fitts の法則は指し動作の範囲のモデルです。設置高さや操作に必要な力、使う姿勢は別に評価します。","模型の値は届くことを保証しません。"],{caption:"案内の設置条件",columns:["場面","試した結果"],rows:[["座って操作","大きな札でも高い位置には手が届かない"],["狭い場所","隣の札との間が狭い"],["腕に荷物を持つ","片手で使いたい"]]}),
};
