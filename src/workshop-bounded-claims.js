import {intervalClaims,intervalContains,intervalSound,intervalNonnegative} from './interval-widening.js';

const programs=[
 {name:'二手で終わる処理',stopsAfter:2},
 {name:'同じ動きを繰り返す処理',stopsAfter:Infinity},
];
const limit={
 caption:'P が終わったときだけ次の命令へ進む機械',
 columns:['中に置く P','最初の手順','P の後の印に届く'],
 rows:programs.map(({name,stopsAfter})=>[
  name,'P を動かす',Number.isFinite(stopsAfter)?'届く':'届かない',
 ]),
};
const precision={
 caption:'値が0から始まり、何回でも1ずつ増える模型',
 columns:['候補の区間','値4を含む','全ての実行結果を含む','0以上と分かる'],
 rows:Object.entries(intervalClaims).map(([id,{name}])=>[
  name,intervalContains(id,4)?'含む':'除く',intervalSound(id)?'含む':'除く',
  intervalNonnegative(id)?'分かる':'判断できない',
 ]),
};
const rounds={
 caption:'上限を毎回増やす場合と、拡大を使う場合',
 columns:['段階','上限を細かく更新','変化する上限を拡大する'],
 rows:[0,1,2,3,4].map(step=>[
  String(step),'[0, '+step+']',step<3?'[0, '+step+']':'[0, 上限なし]',
 ]),
};
const proof={
 caption:'止まって得た情報を、性質の判断にどう使うか',
 columns:['比べること','検査する内容','この例での結論'],
 rows:[
  ['健全性','実際に取り得る値を全て含む','0以上・上限なしは全て含む'],
  ['解析の停止','次の増加を加えても区間が変わらない','拡大の後は同じ区間'],
  ['精度','何を判断できるか','0以上を示せるが、3以下とは示せない'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBoundedClaimsTrials={
 limit:step([
  'P の後に印を置けば、P がいつ止まるかに関係なく印へ届きます。',
  'P が終わったときだけ印へ届きます。全ての P についてこの到達を正確に判定できるなら、停止も判定できます。',
  '到達が分かっても、P が停止するかどうかには関係しません。',
 ],1,[
  'P の後の命令には、P が終わって初めて進めます。',
  '実行の到達を判定する問題から、停止が判定できてしまう例を確かめました。',
  '印へ届く場合とPが止まる場合が、この構成では一致します。',
 ],limit),
 precision:step([
  '上限3で打ち切ると4を除くので健全ではありません。0以上・上限なしなら全てを含み、負は除けます。',
  '最初の三回を調べたら、何回でも増やせる場合も上限は3です。',
  'どんな整数でも含めた場合、値が負にならないことまで示せます。',
 ],0,[
  '確かめた範囲を超える値を落とさず、判断できる性質を残せました。',
  '四回増やせば4になるので、上限3は途中までの結果です。',
  '負の値まで含む区間からは、負が起きないことを結論にできません。',
 ],precision),
 rounds:step([
  '増える上限が次の反復で同じになるまで待てば、有限回で必ず終わります。',
  '拡大で上限を0に下げると、停止しながら全ての値を保てます。',
  '増える上限を上限なしと置けば、その後1を足しても、始まりの0と合わせた区間は同じになります。',
 ],2,[
  'この細かい上限は、何回更新しても次に増えます。',
  '上限を0にすると、正の値を含められません。',
  '見逃さずに更新が止まる区間の取り方を確認しました。',
 ],rounds),
 proof:step([
  '解析が速く終了すれば、除いた値が実際には起きても問題ありません。',
  '実際の値を含めることと、解析の更新が止まることを両方確かめます。近似を使うと判断できなくなる性質もあります。',
  '全てを含む結果であれば、どんな性質も分かります。',
 ],1,[
  '終了する性質だけでは、正しい範囲を保てるとは限りません。',
  '健全性、停止、判断できる範囲を別々に比べられました。',
  '近似が広がると、上限などを示せない場合があります。',
 ],proof),
};
