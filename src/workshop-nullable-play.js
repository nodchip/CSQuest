import { changingConditions, measurement } from './workshop-measurements.js';
import { workshopNullableLanternsTrials } from './workshop-nullable-lanterns.js';

const readPath=measurement('灯の台には、まだ灯が置かれていないことがあります。台を先に見てから油を読む時と、すぐに油を読む時を試そう。',
 [['place','灯の台',{empty:'灯を置いていない',full:'灯が一つ置いてある'}],
  ['rule','台を見る手順',{read:'すぐに油の量を読む',check:'灯があるか見てから油を読む'}]],
 ({place,rule})=>{
  const missing=place==='empty';
  return [['係の返事',!missing?'油の数が読める':rule==='check'?'灯がないと知らせ、油を読まずに戻る':'油を読もうとしても、台に灯がない']];
 },[{place:'empty',rule:'read'},{place:'empty',rule:'check'},{place:'full',rule:'check'}]);
const verifyPromise=measurement('隣の係が台を先に確かめて、「ここに灯がある」と答えます。受け取る係が、その返事をどう使えるか比べよう。',
 [['promise','隣の係から渡される文',{plain:'「仕事を見ました」だけ',yes:'「はい」と返した時は、台に灯がある',all:'返事に関係なく、見てから戻った時は台に灯がある'}]],
 ({promise})=>[['こちらの係が分かること',{
  plain:'油を読む前に、もう一度台を見よう',yes:'「はい」の返事の時だけ、灯があると分かる',
  all:'「いいえ」の時まで灯があることにはできない'}[promise]]],
 [{promise:'plain'},{promise:'yes'},{promise:'all'}]);

function checkedTable(trial,index){
 return trial.run([index]).plot.rows;
}
const correctness=measurement('灯がある時だけ「はい」と答える約束で、二人の係が試しに返事をします。台に灯がない時の返事を確かめよう。',
 [['method','係の返事の仕方',{safe:'台を見て、灯も油もある時だけ「はい」',bad:'油を早く読んでもらうため、台を見ずに「はい」'}]],
 ({method})=>{
  const row=checkedTable(workshopNullableLanternsTrials.verify,2)[method==='safe'?0:1];
  return [['台に灯がない時の返事',row[1]==='true'?'はい':'いいえ'],['台に灯がある時だけ「はい」か',row[2]]];
 },[{method:'safe'},{method:'bad'}]);

const oil=measurement('最後に、灯がない台と、油が0か2の灯を置いた台を用意します。二人の係の返事で、実際に量を読めるか試そう。',
 [['case','台に置いたもの',{empty:'灯を置いていない台',dry:'油が0の灯',filled:'油が2の灯'}]],
 ({case:kind})=>{
  const index={empty:0,dry:1,filled:2}[kind];
  const [,safe,other]=checkedTable(workshopNullableLanternsTrials.runtime,0)[index];
  const values=kind==='empty'?['帰って油を読まない','灯がなくて読めない']:
   kind==='dry'?['油がなく、仕事を始めない','0を読む']:[safe+'を読む',other+'を読む'];
  return [['見てから答える係',values[0]],['先に「はい」と答える係',values[1]]];
 },[{case:'empty'},{case:'dry'},{case:'filled'}]);

export const workshopNullablePlay={
 'workshop-nullable-lanterns':changingConditions([readPath,verifyPromise,correctness,oil]),
};
