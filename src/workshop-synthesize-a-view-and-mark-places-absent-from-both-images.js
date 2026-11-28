function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const reprojectExistingViews={
 reprojection:step(["欄干は4画素、壁は4.5画素に移る","欄干も壁も4画素に移る","欄干は4.5画素、壁は4画素に移る"],0,["画面上では左へ移ります。動く量は焦点距離と移動量の積を奥行きで割るので、それぞれ1画素と0.5画素です。","前後の距離が違うので、同じ画面位置からの移動量も変わります。","奥行きが小さいほうが、画面上をより大きく移動します。"],{caption:"平行な二つのカメラ。右へ 1 単位移動",columns:["対象","奥行き","焦点距離","元の水平位置"],rows:[["欄干","2","2画素","5画素"],["石壁","4","2画素","5画素"]]}),
 holes:step(["穴は両側とも補間し、観測済みと記録する","左側は画像Bで補う。右側は未観測と記録する","左側も右側も画像Aだけで復元する"],1,["推定した色と、実際に撮影した色は根拠が違います。","別の視点の画像があれば、抜けた部分を補えます。どこからも見えない領域は推定するか、追加の画像が必要です。","画像Aでは左右とも遮られています。"],{caption:"新しい視点で見える石壁の二つの部分",columns:["部分","画像A","画像B"],rows:[["左側","欄干の陰","壁を観測済み"],["右側","柱の陰","別の柱の陰"]]}),
};
