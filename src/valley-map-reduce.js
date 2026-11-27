import {combinePairs,pairFor,pairMean} from './parallel-average.js';

export const gatheredBatches=[
 [['P1','東','薄荷',5],['P2','東','薄荷',3],['P3','西','セージ',9],['P4','西','薄荷',0]],
 [['P5','西','薄荷',12],['P6','川','セージ',5],['P7','川','セージ',2]],
];
export const lateCards=[['P8','川','薄荷',7],gatheredBatches[0][1]];
const gathered=gatheredBatches.flat();
const zero={sum:0,count:0};
const mean=value=>value===null?'なし':(Math.round(value*100)/100).toString();

function collectPairs(records,key){
 const grouped=new Map();
 for(const row of records){
  const group=key(row);
  grouped.set(group,combinePairs(grouped.get(group)??zero,pairFor([row[3]])));
 }
 return grouped;
}
function combineGroups(groups){
 const combined=new Map();
 for(const group of groups){
  for(const [key,part] of group)combined.set(key,combinePairs(combined.get(key)??zero,part));
 }
 return combined;
}

const herbKey=row=>row[2];
export const mapStageCards=[
 'Shuffle。薬草名が同じ値を、同じ集計係へ送る',
 '入力分割。別々の束に分け、複数の係へ配る',
 'Reduce。薬草ごとに合計と件数を足す',
 'Map。各配達の薬草名をキーにし、束数と件数１を付ける',
];
const stageOrder=[1,3,0,2];
export const combineCards=['出発した係ごとの平均を同じ重みで平均する','束数の合計と件数を両方足し、最後に割る','束数の合計だけ送り、集計係の人数で割る'];
export const secondPassCards=['初めに薬草だけで合計し、あとで村の欄を付ける','村と薬草の組でまとめ、次に村をキーにして小計を足す','すべての村を一つにして平均を出す'];
export const incrementalCards=['遅れて届いた２件をそのまま両方足す','以前の集計は捨てて、遅れて届いた２件だけで合計を作る','処理済みの札番号を除き、追加された１件の小計を合計と件数に足す'];
export const parallelScaleCards=['同じ量を早く終えるのがスピードアップ。入力量と係の数を同じ比率で増やしても時間が同じならスケールアップ','同じ量でも、係が二人なら必ず時間が半分になる','係の数と入力の量を増やすと、どのキーに札が集まっても時間は変わらない'];
export const batchFitCards=['窓口の１件取得は番号をキーにした保存先、全体集計は分割した記録に対する MapReduce を使う','窓口で１件取るたびに、全ての棚を MapReduce で走査する','全体集計は、最後に届いた１枚の控えだけを取得して代用する'];

export function farmAggregation(){
 const parts=gatheredBatches.map(group=>collectPairs(group,herbKey));
 return {parts,full:combineGroups(parts)};
}

export function villageSmallTotals(){
 const first=combineGroups(gatheredBatches.map(group=>collectPairs(group,row=>row[1]+'・'+row[2])));
 const second=new Map();
 for(const [key,part] of first){
  const village=key.split('・')[0];
  second.set(village,combinePairs(second.get(village)??zero,part));
 }
 return {first,second};
}

export function updatedAggregation(index){
 const earlier=farmAggregation().full,seen=new Set(gathered.map(row=>row[0]));
 let processed=lateCards;
 if(index===2)processed=lateCards.filter(row=>{
  if(seen.has(row[0]))return false;
  seen.add(row[0]);
  return true;
 });
 const delta=collectPairs(processed,herbKey);
 return {processed,totals:index===1?delta:combineGroups([earlier,delta])};
}

export function parallelFarmWork(workers,days=1,separateDays=false){
 const mapperLoads=Array.from({length:workers},()=>0),reducerLoads=Array.from({length:workers},()=>0);
 for(let day=0;day<days;day++){
  for(const [index,group] of gatheredBatches.entries()){
   mapperLoads[(day*gatheredBatches.length+index)%workers]+=group.length;
   for(const row of group){
    const herbIndex=row[2]==='薄荷'?0:1;
    const key=(separateDays?day*2:0)+herbIndex;
    reducerLoads[key%workers]++;
   }
  }
 }
 return {mapperLoads,reducerLoads,ticks:Math.max(...mapperLoads)+Math.max(...reducerLoads)};
}

const needOne={ok:false,lines:['試す札を１枚選びましょう。']};
const pairsText=group=>[...group].map(([key,part])=>key+' '+part.sum+'束・'+part.count+'件').join(' ／ ');
export function runMapStages(choice){
 const done=choice.findIndex((step,i)=>step!==stageOrder[i]);
 if(choice.length!==4||done!==-1)return {ok:false,lines:['分割、変換、同じキーで集める作業、集約を順に置きましょう。']};
 const {full}=farmAggregation();
 return {ok:true,lines:[
  '入力分割　東側の束は '+gatheredBatches[0].length+' 件、西側の束は '+gatheredBatches[1].length+' 件。',
  'Map　各係が独立して薬草名、束数、件数１を札に写し、合計 '+gathered.length+' 枚を作ります。',
  'Shuffle　薄荷 '+full.get('薄荷').count+' 枚を一つの係へ、セージ '+full.get('セージ').count+' 枚を別の係へ送ります。',
  'Reduce　'+pairsText(full)+'。入力の束を別々に処理し、同じ薬草については全員分を集めます。',
 ]};
}

export function runMapCombine(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{parts,full}=farmAggregation();
 const cut=parts.reduce((sum,part)=>sum+part.size,0);
 const given=parts.map(group=>group.get('薄荷'));
 const average=[(pairMean(given[0])+pairMean(given[1]))/2,pairMean(full.get('薄荷')),full.get('薄荷').sum/parts.length][index];
 return {ok:index===1,lines:[
  '薄荷の部分集計　'+given.map(part=>part.sum+'束・'+part.count+'件').join(' ／ ')+'。',
  '選んだ方法の薄荷の平均　約 '+mean(average)+' 束。20束を４件で割った平均は 5 束。',
  '規則が合う集計では、それぞれの係で小計を作る結合（Combiner）が使えます。この模型の送信は '+gathered.length+' 枚から '+cut+' 枚に減ります。',
  '各係の合計と件数をそれぞれ足す操作なら、手元で先に一部を足しても結果が変わりません。',
 ]};
}

export function runMapSecondPass(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{first,second}=villageSmallTotals();
 const stages=[
  ['薬草だけでまとめると、'+pairsText(farmAggregation().full)+'。','村ごとの小計は得られませんでした。'],
  ['１回目。村と薬草でまとめると、'+pairsText(first)+'。','２回目。村をキーとしてまとめると、'+pairsText(second)+'。'],
  ['全体の平均は約 '+mean(pairMean(pairFor(gathered.map(row=>row[3]))))+' 束。','村ごとの小計は得られませんでした。'],
 ];
 return {ok:index===1,lines:[...stages[index],
  '早い段階で村の情報を捨てると、同じ薬草の合計から元の村ごとの束数は戻せません。',
 ]};
}

export function runMapIncrement(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{processed,totals}=updatedAggregation(index);
 return {ok:index===2,lines:[
  '遅れて届いた札　'+lateCards.map(([id])=>id).join('・')+'。今回足すために処理した札　'+processed.map(([id])=>id).join('・')+'。',
  '選んだ方法の小計　'+pairsText(totals)+'。',
  'ここでは新しい配達だけが追加されます。以前の札も再送されるので、処理した番号を残して２重に足さないようにします。',
  '古い札の変更や削除、集計を保存する途中の停止には、元の値との差分と処理済み番号を一緒に管理する仕組みが必要です。',
 ]};
}

export function runMapScale(choice){
 if(choice.length!==1)return needOne;
 const one=parallelFarmWork(1),two=parallelFarmWork(2),large=parallelFarmWork(4,2,true),skew=parallelFarmWork(4,2,false);
 return {ok:choice[0]===0,lines:[
  '７枚を集計する模型では、１係で '+one.ticks+' 刻、２係で '+two.ticks+' 刻。仕事量を変えずに時間を縮めます。',
  '記録を14枚、係を４人にし、日と薬草の組で担当を分けた場合は '+large.ticks+' 刻。入力量と係の数を倍にしても時間は同じです。',
  '14枚を薬草名だけで振り分けると、薄荷の札が一人に '+Math.max(...skew.reducerLoads)+' 枚集まって '+skew.ticks+' 刻。仕事の偏りは時間を延ばします。',
  '全部の Map が終わってから Reduce を行い、各札はどちらの段階も１刻とする模型です。実際には通信と待ち時間もかかります。',
 ]};
}

export function runMapFit(choice){
 if(choice.length!==1)return needOne;
 return {ok:choice[0]===0,lines:[
  '番号 P5 を取得　'+gathered.find(row=>row[0]==='P5').slice(1).join('・')+'。この模型で読む控えは '+(choice[0]===1?gathered.length:1)+' 件。',
  choice[0]===2?'最後の１件だけでは、全体の各薬草の束数を集計できません。':
   '全体集計は '+gathered.length+' 件を分担し、'+pairsText(farmAggregation().full)+'。',
  '大きな記録の全体処理を並列化する場合と、よく行う１件の取得をキーで速くする場合は、目的に合わせて保存や処理の方法を選べます。',
 ]};
}
