import {reassignSignResults} from './guide-study-plan.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const outcomes={
 A:['arrived','help','help','late','late','left'],
 B:['arrived','arrived','arrived','arrived','arrived','help'],
};
const count=entries=>entries.filter(outcome=>outcome==='arrived').length;
const results={size:outcomes.A.length,old:count(outcomes.A),revised:count(outcomes.B)};
const tally=(order)=>{
 let sealed=false,opened=false,canCheckPlan=false;
 for(const step of order==='planFirst'?['seal','open']:['open','seal']){
  if(step==='seal'){sealed=true;canCheckPlan=!opened;}
  else opened=true;
 }
 return [['最初の決まりを預けたか',sealed?'預けた':'まだ預けていない'],
  ['案内を試した記録を見ずに決めたか',canCheckPlan?'窓口の受け取り順で分かる':'記録を開いた後なので確かめられない']];
};
const register=measurement('マルタは、初めて来た人が2分以内に一人で行き先へ着くかを調べます。試す人数と比べ方を書いた札を、結果の封を開く前と後に預けて、窓口で見える違いを確かめよう。',
 [['order','窓口の手順',{planFirst:'決まりを預けてから封を開く',recordFirst:'結果を開いてから決まりを預ける'}]],
 ({order})=>tally(order),[{order:'planFirst'},{order:'recordFirst'}]);
const measured=measurement('案Aと案Bを6人ずつ試しました。「助けなしで2分以内」に着いた人を分けます。助けを受けた人を表から除いた時、何が変わるか試そう。',
 [['people','人数の数え方',{all:'始めた人を全員数える',noHelp:'道を教えてもらった人を除く'}]],
 ({people})=>Object.entries(outcomes).map(([sign,entries])=>{
  const recorded=people==='all'?entries:entries.filter(outcome=>outcome!=='help');
  return ['案'+sign+'の到着',count(recorded)+'／'+recorded.length+'人'];
 }),[{people:'all'},{people:'noHelp'}]);
const percent=(count,total)=>(100*count/total).toFixed(2)+'％';
function compare({direction}){
 const read=reassignSignResults(results);
 const extreme=direction==='two'?read.twoSided:read.improvement;
 return [['二組への分け方',read.total+'通り'],['今回と同じか、それ以上の差が出る分け方',extreme+'通り'],
  ['当てはまる割合',percent(extreme,read.total)]];
}
const reshuffle=measurement('Aでは1人、Bでは5人が着きました。同じ人が別の札を使っても成績が変わらないと仮に考え、六人ずつの組を入れ替えます。どちらかが4人以上多い場合と、Bだけが4人以上多い場合を数えよう。',
 [['direction','4人以上多く着く案',{two:'Aが多い場合も、Bが多い場合も数える',one:'Bが多い場合だけ数える'}]],
 compare,[{direction:'two'},{direction:'one'}]);
const criteria=measurement('最初に「両方の向きを数え、5％より少ない場合に、案の違いを調べる根拠にする」と預けました。今から片側だけ数える場合と、最初どおりに数える場合で、報告の答えを比べよう。',
 [['direction','採用する数え方',{two:'最初に預けた両方の向き',one:'後から、Bが多い向きだけ'}]],
 ({direction})=>{
  const reached=compare({direction});
  const read=reassignSignResults(results);
  const matches=(direction==='two'?read.twoSided:read.improvement)/read.total<0.05;
  return [...reached,['5％を下回るか',matches?'下回る':'下回らない'],['最初に決めた結果として出せるか',direction==='two'?'出せる':'後で選んだ方法なのでそのまま出せない']];
 },[{direction:'two'},{direction:'one'}]);
const report=measurement('Bが多い場合だけを見ると、小さな数になりました。後で見つけた数で報告書を入れ替える場合と、二つの読み方を分けて報告する場合では、次の人が何をたどれますか？',
 [['method','窓口へ出す報告',{replace:'後から数えた方だけを書く',separate:'初めの記録と後からの結果を別々に書く'}]],
 ({method})=>{
  const read=reassignSignResults(results),before=percent(read.twoSided,read.total),later=percent(read.improvement,read.total);
  return [['前から決めた方法の結果',method==='replace'?'載らない':before],['後からの結果',method==='replace'?'いつ決めたか書かれない '+later:'参考として '+later]];
 },[{method:'replace'},{method:'separate'}]);

export const guideStudyPlanPlay={
 'guide-study-plan':changingConditions([register,measured,reshuffle,criteria,report]),
};
