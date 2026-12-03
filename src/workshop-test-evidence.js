import {changingConditions,measurement} from './workshop-measurements.js';

const sampleGroups={
 ready:[2],
 typical:[2,0],
 limits:[2,0,-1,1.5],
};
function readReservations(samples) {
 const taken=new Set();
 const results=samples.map(count=>{
   taken.add('数を受け取った');
   const valid=Number.isInteger(count)&&count>0;
   taken.add(valid?'受け付け':'拒否');
   return count+' → '+(valid?'受け付け':'断り');
 });
 return {results,directions:taken.size-1};
}
const coverage=measurement('空き札の数を読んで、正の整数なら受け付ける台です。試す札の組を替え、受け付けと断りのどちらを実際に通ったか調べよう。',
 [['sample','窓口へ出す札',{ready:'2枚を頼む札だけ',typical:'2枚と0枚を頼む二枚',limits:'2枚・0枚・−1枚・1.5枚を頼む四枚'}]],({sample})=>{
  const data=readReservations(sampleGroups[sample]);
  return [['札ごとの返事',data.results.join('、')],
    ['受け付けと断りのうち実際に通った道',data.directions+'通り／2通り'],
    ['今回の札が通った回数',data.results.length+'回']];
 },Object.keys(sampleGroups).map(sample=>({sample})));

const environment=measurement('同じ受付台でも、狭い机では前に戻る札が見つけにくい場合があります。どの机で、申し込みか読み直しのどちらまで確かめたか残そう。',
 [['bench','受付台を開いた机',{narrow:'いつもの小さい机',wide:'いつもの広い机',other:'まだ運んでいない、別の工房の机'}],
  ['task','窓口で行うこと',{open:'最初から申し込む',resume:'途中の札を読み直し、申し込む'}]],({bench,task})=>[
   ['ここで確認できたこと',bench==='other'?'その机に台を運んでいないので、まだ確かめていない':
      task==='open'?'窓口で新しい申し込みを受け付けた':'控えを開いてから同じ申し込みができた'],
   ['この記録に含める範囲',bench==='other'?'使ったことのない机は未確認':bench==='wide'?'いつもの広い机で試した':'いつもの小さい机で試した'],
 ],[{bench:'narrow',task:'open'},{bench:'narrow',task:'resume'},{bench:'wide',task:'resume'},{bench:'other',task:'resume'}]);

export const workshopTestEvidence={
 'workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage':changingConditions([coverage,environment]),
};
