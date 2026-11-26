import {binaryGini,classificationTreeResult} from './classification-tree.js';
import {irisPartition} from './iris-learning.js';
import {treePruningResult} from './tree-pruning.js';

export const decisionSplitCards=[
 '各側で、２種類がどの程度混ざるか計算する',
 '両側の混ざり具合を、その側に入った件数で重み付けして合わせる',
 '境目の候補は、訓練にある異なる測定値の間に置く',
 '判定の最終テストで良かった境目を最初の分岐にする',
];
export const decisionRouteCards=[
 '今いる節の質問を測定値に当てはめて、進む枝を選ぶ',
 '毎回左右両方に進み、木にあるすべての葉で多数決する',
 '葉に着いたら、その葉の訓練例で多い種類を答える。この木では同数ならヴァーシカラーと答える',
 '新しい花の本当の種類が分かるまで、どの枝に進むか決められない',
];
export const decisionGrowCards=[
 '各節で選ぶ問いを、その節に届いた部分の記録から探す',
 '深さを制限すると、たどる質問の数を抑えられる',
 '最初の分岐で混ざり具合が改善しないと、どんな２段の木でも改善できない',
 '目先の改善が一番大きい問いを選んでも、木全体で一番良いとは限らない',
];
export const decisionPruneCards=[
 '葉が多いほど、訓練での混ざり具合が同じでも罰則が増える',
 '訓練の正解率が最も高い木を選べば、新しい観測でも必ず最良になる',
 '枝を落とすときは、その節で元の訓練例の多数派を答える葉に替えられる',
 '枝刈りの強さは検証で選び、決めた後は取り置いた記録で確かめる',
];
export const decisionRegressionCards=[
 '葉に入った明るさの平均を、そこで予測する数値にする',
 '分類で使った２種類の混ざり具合で、数値の誤差をそのまま測る',
 '分けた後の平均二乗誤差を比べ、訓練で最も小さい境目を選ぶ',
 '葉が一つなら、照らした時間が違っても予測値は同じになる',
];

const names=['ヴァーシカラー','ヴァージニカ'];
const features=['花弁の長さ','花弁の幅'];
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const number=value=>String(Number(value.toFixed(4)));

export function decisionSplits(rows,feature){
 const ordered=[...rows].sort((left,right)=>left[feature]-right[feature]);
 const total=ordered.length,totalPositive=ordered.reduce((sum,row)=>sum+row[2],0);
 const candidates=[];
 let positive=0;
 for(let index=0;index<total-1;index++){
  const left=ordered[index],right=ordered[index+1];
  positive+=left[2];
  if(left[feature]===right[feature])continue;
  const lowCount=index+1,highCount=total-lowCount;
  const lowGini=binaryGini(positive,lowCount),highGini=binaryGini(totalPositive-positive,highCount);
  candidates.push({feature,threshold:(left[feature]+right[feature])/2,lowCount,highCount,lowGini,highGini,
   gain:binaryGini(totalPositive,total)-(lowCount*lowGini+highCount*highGini)/total});
 }
 return candidates;
}

function bestSplit(candidates){
 // Equal gains choose the first feature, then the smaller threshold.
 return candidates.reduce((best,split)=>!best||split.gain>best.gain+1e-12?split:best,null);
}

export function growDecisionTree(rows,maxDepth,selectFeatures=()=>[0,1]){
 const count=rows.length,positives=rows.reduce((sum,row)=>sum+row[2],0);
 const result={count,positives,label:Number(positives>count/2)};
 if(maxDepth===0||positives===0||positives===count)return result;
 const split=bestSplit(selectFeatures().flatMap(feature=>decisionSplits(rows,feature)));
 if(!split||split.gain<=1e-12)return result;
 const {feature,threshold}=split;
 return {...result,split,
  low:growDecisionTree(rows.filter(row=>row[feature]<=threshold),maxDepth-1,selectFeatures),
  high:growDecisionTree(rows.filter(row=>row[feature]>threshold),maxDepth-1,selectFeatures),
 };
}

export function decisionPath(tree,row){
 const path=[];
 let node=tree;
 while(node.split){
  const {feature,threshold}=node.split,low=row[feature]<=threshold;
  path.push({feature,threshold,low});
  node=low?node.low:node.high;
 }
 return {path,leaf:node};
}

export function pruneDecisionTree(tree,alpha){
 const total=tree.count;
 function select(node){
  const {count,positives,label}=node;
  const leafCost=count/total*binaryGini(positives,count)+alpha;
  if(node.split){
   const low=select(node.low),high=select(node.high);
   if(low.cost+high.cost<leafCost-1e-12){
    return {tree:{...node,low:low.tree,high:high.tree},cost:low.cost+high.cost,leaves:low.leaves+high.leaves};
   }
  }
  return {tree:{count,positives,label},cost:leafCost,leaves:1};
 }
 return select(tree);
}

export function decisionScore(tree,rows){
 return rows.filter(row=>decisionPath(tree,row).leaf.label===row[2]).length;
}

const alphaOptions=[0,0.013,0.025,0.5];
export function decisionPruneTrials(){
 const {train,validation}=irisPartition(),full=growDecisionTree(train,train.length);
 return alphaOptions.map(alpha=>{
  const {tree,cost,leaves}=pruneDecisionTree(full,alpha);
  return {alpha,tree,cost,leaves,trainCorrect:decisionScore(tree,train),validationCorrect:decisionScore(tree,validation)};
 });
}

const lightRecords=[[1,1],[3,2],[5,8],[7,9]];
export function decisionRegressionTrials(){
 return [2,4,6].map(threshold=>{
  const groups=[lightRecords.filter(row=>row[0]<=threshold),lightRecords.filter(row=>row[0]>threshold)];
  const means=groups.map(rows=>rows.reduce((sum,[,light])=>sum+light,0)/rows.length);
  const mse=groups.reduce((sum,rows,index)=>sum+rows.reduce((error,[,light])=>error+(light-means[index])**2,0),0)/lightRecords.length;
  return {threshold,means,mse};
 });
}

export function runDecisionSplits(choice){
 const {train}=irisPartition();
 const options=features.map((_,feature)=>bestSplit(decisionSplits(train,feature)));
 return {ok:exact(choice,[0,1,2]),lines:[
  '訓練60件には２種類が30件ずつあり、最初のジニ不純度は0.5です。２種類の割合をそれぞれ二乗し、１からその合計を引きます。',
  ...options.map(({feature,threshold,lowCount,highCount,lowGini,highGini,gain})=>features[feature]+'の最良候補は '+
   number(threshold)+' mm。小さい側 '+lowCount+'件で混ざり具合 '+number(lowGini)+'、大きい側 '+highCount+
   '件で '+number(highGini)+'。分ける前より '+number(gain)+' だけ小さくなります。'),
  '混ざり具合は、各側に入った件数の割合を掛けて足します。減り方が同じなら、この木では先に調べた長さの問いを使います。',
 ]};
}

export function runDecisionRoute(choice){
 const {train,validation}=irisPartition(),tree=growDecisionTree(train,2);
 const row=validation.find(row=>decisionPath(tree,row).path.length===2);
 const {path,leaf}=decisionPath(tree,row);
 return {ok:exact(choice,[0,2]),lines:[
  '試す記録。花弁の長さ '+row[0]+' mm、幅 '+row[1]+' mm。',
  ...path.map(({feature,threshold,low},index)=>(index+1)+'番目の問い。'+features[feature]+'が '+
   number(threshold)+' mm 以下か。答えは「'+(low?'はい':'いいえ')+'」なので、その枝へ進みます。'),
  '着いた葉にいた訓練例は、ヴァージニカ '+leaf.positives+' 件、ヴァーシカラー '+(leaf.count-leaf.positives)+
   ' 件。同数のときの規則で、予測は '+names[leaf.label]+'。この記録の正解は '+names[row[2]]+' です。',
 ]};
}

export function runDecisionGrow(choice){
 const {train,validation}=irisPartition();
 const lines=[1,2,train.length].map(depth=>{
  const tree=growDecisionTree(train,depth);
  return (depth===train.length?'深さに上限を設けない場合':'深さ '+depth)+'。訓練 '+decisionScore(tree,train)+
   '/60 件、検証 '+decisionScore(tree,validation)+'/20 件が正解。';
 });
 const flat=classificationTreeResult('xor','x',[false,false]);
 const deeper=classificationTreeResult('xor','x',[true,true]);
 return {ok:exact(choice,[0,1,3]),lines:[...lines,
  '別の４件では、二つの印の片方だけがあるときに種類１です。初めの問いの改善は '+flat.gain+'。'+
   'それでも両側で２番目の問いまで聞くと、'+deeper.correct+'件とも分けられます。',
 ]};
}

export function runDecisionPrune(choice){
 const trials=decisionPruneTrials();
 const best=trials.reduce((selected,row)=>row.validationCorrect>selected.validationCorrect||
  (row.validationCorrect===selected.validationCorrect&&row.leaves<selected.leaves)?row:selected);
 const {test}=irisPartition();
 return {ok:exact(choice,[0,2,3]),lines:[
  '育てた木の一部を葉に替えます。訓練の各葉の混ざり具合を件数で重み付けして足し、葉の数 × α（アルファ）を加えて比べます。',
  ...trials.map(({alpha,leaves,trainCorrect,validationCorrect})=>'α が '+alpha+'。葉 '+leaves+' 枚。訓練 '+
   trainCorrect+'/60 件、検証 '+validationCorrect+'/20 件。'),
  '検証で同じ正解数なら葉の少ない木にします。この記録では α が '+best.alpha+
   ' の木を選び、取り置いた20件では '+decisionScore(best.tree,test)+' 件が正解でした。',
  '小さな別の例では、枝を落とすと訓練の正解は６件から５件に減り、検証の正解は '+
   treePruningResult(false,'validation').correct+' 件から '+treePruningResult(true,'validation').correct+' 件に増えます。',
 ]};
}

export function runDecisionRegression(choice){
 const lines=decisionRegressionTrials().map(({threshold,means,mse})=>'境目 '+threshold+'。左右の予測は '+
  number(means[0])+' と '+number(means[1])+'、平均二乗誤差は '+number(mse)+'。');
 return {ok:exact(choice,[0,2,3]),lines:[
  ...lightRecords.map(([hours,light])=>hours+' 時間の手本は明るさ '+light+'。'),
  '分けずに５だけを予測すると、訓練の平均二乗誤差は12.5です。',...lines,
  '境目４が最も誤差を小さくしました。各葉では、その中の手本の平均を答えます。',
 ]};
}
