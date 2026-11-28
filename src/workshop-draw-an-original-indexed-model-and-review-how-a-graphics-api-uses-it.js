function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const gameGraphicsApisAndModel={
 observe:step(["頂点と索引を渡し、見る向きと色や深さの処理をそろえて描く","見る向きを選べば、どの点をつなぐかや色の処理がなくても立体の面が出る","三角形の索引は色の一覧なので、頂点の形には使わない"],0,["描画APIへデータ、結びつき、設定を渡すと、同じ立体を異なる見方で描けます。","描く形と、どこから見るかは別です。","索引で頂点を組み合わせます。"],{caption:"描画の入力と状態",columns:["材料","役割"],rows:[["頂点の値","立体の形と、必要なら色などの値"],["三角形の索引","どの頂点をつなぐかを指定"],["描き方","見る向き、色を計算する処理、重なりの深さの条件"]]}),
 review:step(["目的と使える機能で道具を選び、同じモデルの変換と出力を試す","描画APIはどれも同じため、設定や入力の約束を調べずに入れ替えられる","窓を開ける道具があれば、渡す頂点と奥行きの処理も自動的にすべて決まる"],0,["どの機器で何をできるかと、アプリが扱う条件や入力を確かめます。","APIごとに必要な設定と使える環境が違います。","窓、入出力と立体の描画は異なる役割です。"],{caption:"使える機能と環境",columns:["道具","考えること"],rows:[["WebGL、OpenGL、Direct3D、Metal、Vulkan","描画のAPI。使える機器やデータ、準備する状態や仕組みが違う"],["SDLのような道具","入力や窓など、描画の外の働きも扱う選択がある"],["移植するとき","描画の機能と、素材、入力、表示できない場合も確かめる"]]}),
};
export {drawWorkshopWebgl as drawGameModelScene} from './workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model.js';
