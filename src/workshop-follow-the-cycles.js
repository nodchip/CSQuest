import {workloadMachines,workloadPrograms,workloadMeasurement} from './workload-cpi.js';
import {cpiCases,cpiReplay} from './cpi-memory.js';

const types={
 caption:'計算する命令と、記憶を読む命令の割合が異なる',
 columns:['仕事','計算の命令','記録の命令','装置Aの平均CPI / 時間','装置Bの平均CPI / 時間'],
 rows:Object.entries(workloadPrograms).map(([program,entry])=>[
  entry.name,String(entry.compute),String(entry.memory),
  ...Object.keys(workloadMachines).map(machine=>{
   const {cpi,nanoseconds}=workloadMeasurement(program,machine);
   return cpi.toFixed(1)+' / '+nanoseconds+' ns';
  }),
 ]),
};
const variants=[
 ['命令の多い形',120,1.2,2],
 ['命令を減らし、平均CPIが上がった形',90,1.4,2],
 ['命令はそのままでクロックが速い装置',120,1.2,2.4],
];
const count={
 caption:'同じ仕事を、命令数、平均CPI、クロックに分ける',
 columns:['場合','命令数','平均CPI','GHz','実行時間'],
 rows:variants.map(([name,instructionCount,cpi,frequency])=>[
  name,String(instructionCount),String(cpi),String(frequency),(instructionCount*cpi/frequency).toFixed(0)+' ns',
 ]),
};
const memory={
 caption:'全部で10命令。基本は1周期、命令ミスは3、データミスは4周期追加',
 columns:['置き方','命令ミス','データミス','全周期','平均CPI'],
 rows:Object.entries(cpiCases).map(([key,entry])=>{
  const result=cpiReplay(key,10);
  return [entry.name,String(entry.instructionMiss.length),String(entry.dataMiss.length),String(result.cycles),(result.cycles/10).toFixed(1)];
 }),
};
const changes={
 caption:'何を設計で変え、どの数が変わり得るか',
 columns:['変更','まず照合する数','一緒に確認すること'],
 rows:[
  ['同じ仕事を少ない命令で実現','実行した命令数','平均CPIが上がっても総時間は短くなるか'],
  ['工程を工夫して待ちを減らす','平均CPIに含まれる待ち','速いクロックと待ちの費用を合わせる'],
  ['近い記憶に残る値を増やす','ミスの回数と、その待ち','命令の種類や入力が変わると効果も変わる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFollowTheCyclesTrials={
 types:step([
  '命令が同じ100個なので、PとQは二つの装置でも同じ時間です。',
  '計算の多いPはA、記録の多いQはBが早く、命令の内訳も比較に必要です。',
  '高いクロックのAが、PとQの両方で必ず最短です。',
 ],1,[
  '命令の種類ごとに必要な周期が異なるので、同じ100命令でも合計を比べます。',
  '命令の割合、平均CPI、クロックを合わせて時間を比べられました。',
  '時間を求めるには、仕事全体でいくつの周期を使うかも見ます。',
 ],types),
 count:step([
  '平均CPIは1.4へ増えますが、命令数が90に減ると72 nsから63 nsへ短くなります。',
  '平均CPIが増えたなら、どんな命令数でも実行時間は増えます。',
  '命令の数を減らしたら、平均CPIやクロックを見ずに時間が半分と分かります。',
 ],0,[
  '平均CPIだけでなく、実行命令数と合わせて周期を求めました。',
  '代わりに命令数が減ったので、必要な周期の合計を比べます。',
  '短くなる量は、三つの値から時間を計算して分かります。',
 ],count),
 memory:step([
  '命令ミスが少ないときは、データを読み直す周期を無視できます。',
  '命令が10個なら、ミスが起きても合計はいつも10周期です。',
  '北は10 + 3 + 2×4で21周期。森は命令ミスが二回でもデータミスがなく、16周期です。',
 ],2,[
  '命令とデータの待ちが両方ある場合は、この模型ではどちらも時間に足します。',
  '基本の10周期に、ミスで増えた周期が加わります。',
  '近くの記憶を使えない回数と、余分な周期の両方を数えました。',
 ],memory),
 changes:step([
  '実行した命令数だけで決め、工程や記憶の待ちは見ません。',
  '命令の回数、工程の待ち、記憶のミス、クロックのそれぞれを変え、合計の時間で比べます。',
  'クロックの速さを上げれば、命令の数や記憶の待ちに関係なくすべて二倍以上速くなります。',
 ],1,[
  '命令の数が少ない場合でも、一命令にかかる周期が増えることがあります。',
  '装置の部品を変えた効果が、式のどこに出るか確かめました。',
  '周期が短くても、同じ仕事の平均CPIや命令数の変化を見ます。',
 ],changes),
};
