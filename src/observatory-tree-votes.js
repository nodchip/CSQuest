import {irisPartition} from './iris-learning.js';
import {observationRandom} from './observation-random.js';
import {decisionPath,decisionSplits,growDecisionTree} from './observatory-decision-tree.js';
import {ensembleResult} from './watch-ensemble.js';

export const treeVoteCards=[
 '重みが１ずつなら、２本の木が選んだ種類が勝つ',
 '重みを使うと、１本だけが選んだ種類でも勝つことがある',
 '票を足す前に、票の数だけで各木の予測を同じ種類にそろえる',
 '木が同じ花をそろって間違えると、その花は多数決でも間違える',
];
export const treeBagCards=[
 '札を引くたびに戻すので、同じ訓練例が複数回入る木がある',
 '１本目の誤りを見てから、２本目の札を引く確率を決める',
 '引いた札は訓練に使い、最終テストから札を足さない',
 '同じ大きさの束でも内容が少し違うので、各木の予測が違いうる',
];
export const treeForestCards=[
 'バギングと同じように、木ごとに訓練用の札を引き直す',
 'この森では節ごとに長さと幅の片方を選び、その特徴から分岐を探す',
 '選ぶ特徴を絞ると、訓練の正解率も最終テストの正解率も必ず上がる',
 '同じ木に長さを使う節と幅を使う節があることもある',
];
export const treeOobCards=[
 '１枚の札を調べるとき、その札を訓練に使った木だけで多数決する',
 '１枚の札を調べるとき、その札を訓練に使わなかった木だけで多数決する',
 '札によって投票できる木が違い、１本もなければその札は数えない',
 '最終テストでは、どの木も学習に使っていない別の記録を、すべての木で判定する',
];
export const treeBoostCards=[
 '前の木が間違えた札の重みを相対的に増やして、次の木を学習する',
 '次に作る木を比べるとき、重みが大きい札の間違いほど重く数える',
 '選ばれた木は、どれも同じ１票として合計する',
 '取り置いたテスト用の札を、次の木のための重み付けに使わない',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const features=['花弁の長さ','花弁の幅'];
const names=['ヴァーシカラー','ヴァージニカ'];
const fixed=value=>value.toFixed(3);

export function weightedTreeVote(votes,weights){
 const totals=[0,0];
 votes.forEach((label,index)=>{totals[label]+=weights[index];});
 return {totals,label:Number(totals[1]>totals[0])};
}

export function growIrisForest(train,mode,count,seed){
 const random=observationRandom(seed);
 // Draw every bootstrap sample before choosing split features. This keeps the
 // sampled rows identical between bagging and the forest comparison.
 const samples=Array.from({length:count},()=>train.map(()=>Math.floor(random()*train.length)));
 const selectFeatures=mode==='forest'?()=>[Math.floor(random()*features.length)]:()=>[0,1];
 return samples.map(sample=>({sample,tree:growDecisionTree(sample.map(index=>train[index]),3,selectFeatures)}));
}

function forestPrediction(trees,row){
 const votes=trees.map(({tree})=>decisionPath(tree,row).leaf.label);
 return weightedTreeVote(votes,votes.map(()=>1)).label;
}

export function outOfBagRows(trees,training){
 return training.map((row,index)=>{
  const eligible=trees.flatMap(({sample},id)=>sample.includes(index)?[]:[id]);
  const prediction=eligible.length?forestPrediction(eligible.map(id=>trees[id]),row):null;
  return {index,eligible,prediction,label:row[2]};
 });
}

function stumpPrediction({feature,threshold,lowLabel},row){
 return row[feature]<=threshold?lowLabel:1-lowLabel;
}

export function irisBoostRounds(rows,limit){
 const candidates=features.flatMap((_,feature)=>decisionSplits(rows,feature).flatMap(({threshold})=>
  [0,1].map(lowLabel=>({feature,threshold,lowLabel}))));
 candidates.push(...[0,1].map(lowLabel=>({feature:0,threshold:Infinity,lowLabel})));
 let weights=rows.map(()=>1/rows.length);
 const rounds=[];
 for(let step=0;step<limit;step++){
  const evaluated=candidates.map(stump=>({stump,error:rows.reduce((sum,row,index)=>
   sum+(stumpPrediction(stump,row)===row[2]?0:weights[index]),0)}));
  const {stump,error}=evaluated.reduce((best,item)=>item.error<best.error-1e-12?item:best);
  if(error<=0)return [{stump,error,vote:1,before:weights,after:weights}];
  if(error>=0.5)break;
  const vote=Math.log((1-error)/error)/2;
  const updated=weights.map((weight,index)=>weight*Math.exp(stumpPrediction(stump,rows[index])===rows[index][2]?-vote:vote));
  const total=updated.reduce((sum,weight)=>sum+weight,0),after=updated.map(weight=>weight/total);
  rounds.push({stump,error,vote,before:weights,after});
  weights=after;
 }
 return rounds;
}

export function boostedTreePrediction(rounds,row){
 return weightedTreeVote(rounds.map(({stump})=>stumpPrediction(stump,row)),rounds.map(({vote})=>vote)).label;
}

export function runTreeVotes(choice){
 const votes=[0,0,1];
 const lines=[[1,1,1],[1,1,2],[1,1,3]].map(weights=>{
  const {totals,label}=weightedTreeVote(votes,weights);
  return '重み '+weights.join('・')+'。ヴァーシカラー '+totals[0]+' 票分、ヴァージニカ '+totals[1]+
   ' 票分。判定は '+names[label]+'。';
 });
 return {ok:exact(choice,[0,1,3]),lines:[
  '２本の木はヴァーシカラーに、１本の木はヴァージニカに票を入れます。同数ならヴァーシカラーとします。',...lines,
  '三人の見張りの別の例では、誤りが別の札なら多数決で '+ensembleResult('different','all').correct+
   '/6 件が正解。全員が同じ札を誤ると '+ensembleResult('same','all').correct+'/6 件でした。',
 ]};
}

export function runTreeBagging(choice){
 const {train,validation}=irisPartition(),trees=growIrisForest(train,'bag',9,31);
 const points=trees.slice(0,3).map(({sample},index)=>'木 '+(index+1)+'。'+sample.length+' 回引き、異なる札は '+
  new Set(sample).size+' 枚。最初の６枚の訓練札の番号は '+sample.slice(0,6).map(id=>id+1).join('・')+'。');
 const single=validation.filter(row=>decisionPath(trees[0].tree,row).leaf.label===row[2]).length;
 const correct=validation.filter(row=>forestPrediction(trees,row)===row[2]).length;
 return {ok:exact(choice,[0,2,3]),lines:[...points,
  '９本の木を別々に学習し、票を同じ重さで合わせます。検証は１本目だけで '+single+'/20 件、９本で '+correct+'/20 件が正解。',
 ]};
}

export function runTreeForest(choice){
 const {train,validation}=irisPartition();
 const bag=growIrisForest(train,'bag',9,31),forest=growIrisForest(train,'forest',9,31);
 const different=bag.findIndex(({tree},id)=>tree.split.feature!==forest[id].tree.split.feature);
 const lines=[['バギング',bag],['ランダムフォレスト',forest]].map(([mode,trees])=>{
  const split=trees[different].tree.split;
  const score=validation.filter(row=>forestPrediction(trees,row)===row[2]).length;
  return mode+'。木 '+(different+1)+' の最初の質問は '+features[split.feature]+
   'が '+split.threshold+' mm 以下か。９本で検証 '+score+'/20 件正解。';
 });
 return {ok:exact(choice,[0,1,3]),lines:[
  ...lines,
  'どちらも木ごとに復元抽出します。バギングは各節で両方の特徴を調べ、ランダムフォレストはこの例では各節でくじを引き、選んだ片方だけを調べます。',
  '似た木ばかりになるのを抑えられますが、限られた候補では良い質問が見つからない場合もあります。',
 ]};
}

export function runTreeOob(choice){
 const {train,test}=irisPartition(),trees=growIrisForest(train,'forest',9,31);
 const eligible=outOfBagRows(trees,train),scored=eligible.filter(row=>row.prediction!==null);
 const firstOnly=outOfBagRows(trees.slice(0,1),train).filter(row=>row.prediction!==null).length;
 const oob=scored.filter(row=>row.prediction===row.label).length;
 const testScore=test.filter(row=>forestPrediction(trees,row)===row[2]).length;
 return {ok:exact(choice,[1,2,3]),lines:[
  ...eligible.slice(0,3).map(({index,eligible})=>'訓練札 '+(index+1)+' を引かなかった木は '+
   (eligible.length?eligible.map(id=>id+1).join('・'):'なし')+'。'),
  '学習に使わなかった木が１本以上ある訓練札で、'+oob+' / '+scored.length+' 件が正解。どの木も使った札は '+
   (eligible.length-scored.length)+' 件でした。',
  '１本目だけなら、学習に使わなかった '+firstOnly+' 件だけが評価でき、残り '+(train.length-firstOnly)+' 件は数えません。',
  'どの木にも渡していなかった最終テストを９本で判定すると '+testScore+' / 20 件が正解。',
 ]};
}

export function runTreeBoosting(choice){
 const {train,test}=irisPartition(),rounds=irisBoostRounds(train,4);
 const first=rounds[0],id=train.findIndex(row=>stumpPrediction(first.stump,row)!==row[2]);
 const results=rounds.map(({stump,error,vote},index)=>(index+1)+'本目。'+features[stump.feature]+'の境目 '+stump.threshold+
  ' mm。重み付き誤り '+fixed(error)+'、票の重み '+fixed(vote)+'。');
 const correct=test.filter(row=>boostedTreePrediction(rounds,row)===row[2]).length;
 return {ok:exact(choice,[0,1,3]),lines:[
  ...results,
  '１本目が間違えた札の例は番号 '+(id+1)+'。更新すると、その札の重みは '+fixed(first.before[id])+' から '+fixed(first.after[id])+' に増えます。',
  'AdaBoost は重み付き誤りが小さい木に重い票を与えます。札の重みを更新し、合計が１になるようにそろえてから次の木を学習します。',
  '４本の木の票を合わせると、取り置いたテストは '+correct+' / 20 件が正解でした。',
 ]};
}
