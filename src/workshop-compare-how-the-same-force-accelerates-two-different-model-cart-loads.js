function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const robotDynamicsLoadComparison={
 observe:step(["２kgは3m/s²、３kgは2m/s²。同じ力なら大きい質量の方が小さく加速する","両方とも6m/s²。力の数字がそのまま加速度になる","２kgは2m/s²、３kgは3m/s²。質量の数字から直接決まる"],0,["動力学では動きと力の関係を考えます。質量と力から加速度を求めます。","この模型では力を質量で割ります。","質量が増えると、同じ力での加速度は小さくなります。"],{caption:"力と加速度の模型",columns:["質量","必要な計算"],rows:[["２kg","力６を質量２で割る"],["３kg","力６を質量３で割る"],["この条件","車体を含む全質量。正味の力は一定と設定"]]}),
 review:step(["位置の記録だけから、どの力がいつ変わったかを必ず一つに決める","力が６Nという設定なら、摩擦や滑りと測定の時点を調べなくてもよい","模型で決めた値と、実際の摩擦や質量、力・時間を比べて原因を調べる"],2,["位置の違いには複数の原因が考えられます。","実際に車へ働く力や測る条件を確認します。","与えた条件で求めた動きと、現実の力や観測の条件を分けます。"],{caption:"凡その模型と実際の動き",columns:["要因","確かめること"],rows:[["床と車輪","摩擦、滑り、段差や向き"],["荷物と車","車を含めた質量と、使える力"],["時間","指示してから加速したか、いつ速度を読み取ったか"]]}),
};
