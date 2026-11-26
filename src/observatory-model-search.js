import {irisCrossPartition} from './iris-cross-validation.js';
import {irisFit,irisPredict} from './iris-learning.js';
import {irisFieldworkNeighbor} from './observatory-iris-fieldwork.js';
import {observationRandom} from './observation-random.js';

export const searchFoldCards=[
 '最初に、どの候補にも使わない最終テストの記録を取り置く',
 '残りの記録から毎回１組を検証、ほかの３組を訓練に使う',
 '幅と長さをそろえる基準は、それぞれの回の訓練だけから求める',
 '１回目で訓練した予測器を、学び直さず４回とも使う',
];
export const searchGridCards=[
 '元の目盛と標準化の２通りに、近傍の数５通りを組み合わせて10候補を試す',
 '１候補ごとに同じ４分割を使い、合計40回学習する',
 '１回目だけ最も成績がよかった候補を採用し、残り３回は比べない',
 '４回の正解数が最も多い候補を、今回の予測器に採用する',
];
export const searchRandomCards=[
 '10候補から重複なしで４候補を引き、引いた候補を同じ４分割で比べる',
 '４候補だけでも、必ず10候補の中の最良のものを引ける',
 '引き方を再現できるよう、乱数を作るときの初期値を記録する',
 '試していない候補があるので、引いた４候補のうちで最もよいものを選ぶ',
];
export const searchRefitCards=[
 '最終テストを見て、近傍の数と目盛の方式をもう一度選ぶ',
 '採用した候補を固定して、交差検証に使った80件で作り直す',
 '取り置いた20件を、方式を固定した後の評価に使う',
 '候補を選ぶために使った４回の成績だけで、将来の正解率も分かる',
];
export const searchGroupCards=[
 '未知の水晶への予測を知りたいので、同じ水晶の札は１組にまとめる',
 '同じ水晶の２枚が別の組にあると、一方で他方を当てやすくなる',
 '札を１枚ずつ分けた結果がよければ、未知の水晶にも当たると判断する',
 '試したい場面に合わせて、どの記録を組にまとめるか決める',
];

const folds=[0,1,2,3];
const counts=[1,3,5,9,15];
export const searchConfigs=[2,3].flatMap(method=>counts.map(neighbors=>({method,neighbors})));
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));

function resultFor({method,neighbors},train,rows){
 const model=irisFit(method,train);
 const correct=rows.filter(row=>irisFieldworkNeighbor(model,row,neighbors)===row[2]).length;
 return {correct,total:rows.length};
}

export function evaluateSearchConfig(config){
 const results=folds.map(fold=>{
  const {train,validation}=irisCrossPartition(fold);
  return resultFor(config,train,validation);
 });
 return {config,results,correct:results.reduce((sum,fold)=>sum+fold.correct,0)};
}

function bestSearchConfig(results){
 // Keep the first option when several choices score equally.
 return results.reduce((best,result)=>result.correct>best.correct?result:best);
}

export function drawSearchConfigs(seed){
 const bag=[...searchConfigs];
 const random=observationRandom(seed);
 return Array.from({length:4},()=>{
  const index=Math.floor(random()*bag.length);
  return bag.splice(index,1)[0];
 });
}

export function testSearchConfig(config){
 const {train,validation,test}=irisCrossPartition(0);
 return resultFor(config,[...train,...validation],test);
}

export function compareSearchGroups(){
 const crystals=[[1,0],[2,1],[4,0],[8,1]].flatMap(([size,kind],id)=>[0,1].map(reading=>({id,reading,values:[size,0,kind]})));
 const predict=(train,rows)=>{
  const model=irisFit(2,train.map(row=>row.values));
  return rows.filter(row=>irisPredict(model,row.values)===row.values[2]).length;
 };
 const byReading=[0,1].map(reading=>predict(crystals.filter(row=>row.reading!==reading),crystals.filter(row=>row.reading===reading)));
 const byCrystal=[0,1,2,3].map(id=>predict(crystals.filter(row=>row.id!==id),crystals.filter(row=>row.id===id)));
 return {byReading,byCrystal,total:crystals.length};
}

function configName({method,neighbors}){
 return (method===2?'元の目盛':'標準化')+'・'+neighbors+'近傍';
}

export function runSearchFolds(choice){
 const lines=folds.map(fold=>{
  const {train,validation}=irisCrossPartition(fold);
  return '検証は第'+(fold+1)+'組 '+validation.length+'件（各種類 '+validation.length/2+' 件）。残りの '+train.length+'件で学習します。';
 });
 return {ok:exact(choice,[0,1,2]),lines:[
  '全100件のうち、20件を最終テスト用に取り置きました。',...lines,
  '80件の各記録は、候補ごとに１度だけ検証に回ります。標準化の基準は検証の組が替わるたびに作り直します。',
 ]};
}

export function runSearchGrid(choice){
 const results=searchConfigs.map(evaluateSearchConfig),best=bestSearchConfig(results);
 return {ok:exact(choice,[0,1,3]),lines:[
  ...results.map(({config,results,correct})=>configName(config)+'。第１〜４組の正解は '+
   results.map(fold=>fold.correct+'/'+fold.total).join('・')+'。合計 '+correct+'/80 件。'),
  '格子探索では候補10通りを全部試すので、10 × 4 で40回学習します。最もよかったのは '+configName(best.config)+' です。',
 ]};
}

export function runSearchRandom(choice){
 const lines=[3,29].map(seed=>{
  const draws=drawSearchConfigs(seed).map(evaluateSearchConfig);
  const best=bestSearchConfig(draws);
  return '初期値 '+seed+'。引いた候補は '+draws.map(({config,correct})=>configName(config)+' '+correct+'/80').join('、')+
   '。この回の最良は '+configName(best.config)+'。';
 });
 return {ok:exact(choice,[0,2,3]),lines:[
  ...lines,
  '候補を４つだけ試す場合は16回学習します。引く候補が変わると、最良として選ばれるものも変わる場合があります。',
 ]};
}

export function runSearchRefit(choice){
 const best=bestSearchConfig(searchConfigs.map(evaluateSearchConfig));
 const score=testSearchConfig(best.config);
 return {ok:exact(choice,[1,2]),lines:[
  '格子探索で選んだ '+configName(best.config)+' を固定します。交差検証に使った80件すべてで標準化の基準を求め、80件を近傍の手本にします。',
  '取り置いたテストの正解は '+score.correct+' / '+score.total+' 件。選ぶための成績 '+best.correct+' / 80 件とは役割が違います。',
 ]};
}

export function runSearchGroups(choice){
 const {byReading,byCrystal,total}=compareSearchGroups();
 return {ok:exact(choice,[0,1,3]),lines:[
  '水晶４個から、同じ水晶の測定札を２枚ずつ作ります。大きさから２種類を１近傍で見分けます。',
  '札を１枚ずつ別の組にすると、各検証の正解は '+byReading.join('・')+' 件。合計 '+byReading.reduce((a,b)=>a+b)+' / '+total+' 件です。',
  '水晶ごとに１組にすると、各検証の正解は '+byCrystal.join('・')+' 件。合計 '+byCrystal.reduce((a,b)=>a+b)+' / '+total+' 件です。',
  '新しい水晶に当てたいときは、その水晶の記録を訓練に入れないようにします。',
 ]};
}
