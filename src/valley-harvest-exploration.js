import {drawNoticeLogicTable} from './garden-notice-logic.js';
import {drawQuestChart} from './quest-chart.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const readings=[
 ['西',1,3],['西',2,4],['西',3,6],['西',4,8],
 ['東',1,2],['東',2,5],['東',3,null],['東',4,19],
];
const valid=readings.filter(([, ,count])=>count!==null);
const sources=table('干し場で最初に届いた八件',['干し場','作業時間','束数'],
 readings.map(([place,hours,count])=>[place,hours,count??'未記録']));
const values=valid.map(([, ,count])=>count).sort((a,b)=>a-b);
const stats=table('束数の記述統計',['有効件数','中央値','平均','範囲'],[
 ['7／8件',values[3],(values.reduce((sum,value)=>sum+value,0)/values.length).toFixed(2),values[0]+'〜'+values.at(-1)+'束'],
]);
const limits=[0,5,10,15];
const bands=limits.map(lower=>[lower+'〜'+(lower+4),values.filter(value=>value>=lower&&value<lower+5).length]);
const distribution={
 table:table('束数の区間ごとの報告件数',['束数の範囲','件数'],bands),
 chart:{
  caption:'束数の四つの区間ごとの件数。左から3、3、0、1件。',
  ticks:bands.map(([label],i)=>[i/3,label]),verticalTicks:[0,1,2,3].map(value=>[value/3,value]),
  series:[{points:bands.map(([,count],i)=>[i/3,count/3]),color:'#264571',line:false}],
 },
};
const timeYield={
 table:sources,
 chart:{
  caption:'横は作業時間、縦は束数。西の丸印、東の四角。東の3時間の値がなく、4時間に19束の記録がある。',
  ticks:[1,2,3,4].map(value=>[(value-1)/3,value]),
  verticalTicks:[0,5,10,15,20].map(value=>[value/20,value]),
  series:[['西','#264571','circle'],['東','#704318','square']].map(([place,color,marker])=>({
   points:valid.filter(([name])=>name===place).map(([,hours,count])=>[(hours-1)/3,count/20]),
   color,marker,line:false,
  })),
 },
};
export function drawHarvestExploration(report,plot){
 if(!plot)return;
 if(plot.chart)drawQuestChart(report,plot.chart);
 drawNoticeLogicTable(report,plot.table);
}
export const valleyHarvestExplorationTrials={
 inspect:single([
  '何を調べるかを決め、八件の資料の単位、未記録と値の範囲、どの干し場の値かを見る',
  '最も大きい数字が正しいものとして、他の報告は調べずに捨てる',
  '西と東で同じ活動をしたと最初から見なし、作業時間や報告の条件を調べない',
 ],0,[
  '作業と束数の関係を考える前に、八件のうち束数が欠けた一件と、測った単位や条件を確認します。',
  '大きな値は確かめる候補です。他の設定や記録全体を見てから考えます。',
  'どんな時にどの場所で計ったかは、結果の違いを理解するために必要です。',
 ],{table:sources}),
 center:single([
  '空欄を0にすれば、記録を集め直す必要はなく、平均も中央値も同じになる',
  '観測のある七件で中央値5束、平均約6.71束。大きな19束の影響を確かめ、空欄があることを伝える',
  '平均の数字だけ分かれば、値の散らばりも調べられるので、どの値が平均から離れたかは確認しない',
 ],1,[
  '空欄と、測定して0束だった場合を区別します。',
  '中央値と平均は情報が違います。2束から19束の幅があり、19束を含めて平均を計算した結果を確認します。',
  '代表値だけでは個々の値の幅や欠けは分かりません。',
 ],{table:stats}),
 distribution:single([
  '束数15から19の区間が七件とも占めていると読む',
  '空欄を0件の区間に加えて八件を全て図にし、0束の報告があったと考える',
  '区間ごとの点の高さで度数を読み、0〜4と5〜9は各3件、10〜14は0件、15〜19は1件と確かめる',
 ],2,[
  '区間ごとの件数を見ます。高い値の区間には一件あります。',
  '束数が未記録の行はどの区間にも加えません。',
  '度数はどの範囲に値がいくつあるかを示します。七件の分布で、一件だけ離れた区間にあります。',
 ],distribution),
 compare:single([
  '束数の広がりだけを見たい時と、作業時間と束数の関係を見たい時で図を使い分ける。場所や未記録、19束の条件を確かめる',
  '点が右上に増えるので、どの干し場でも時間を一つ増やせば同じだけ束数が増えると断定する',
  '点が他と離れたら、その値を誤記と決めつけて消し、理由を記録しない',
 ],0,[
  '作業時間と束数の組は散布図、束数だけの分布は各区間の件数で比較します。図の形だけで原因は確定しません。',
  'この資料には場所の違いと未記録の行があります。それだけで時間が原因と決まりません。',
  'どんな作業や天気の違いで数が変わるかを確かめ、訂正する場合は出典も記録します。',
 ],timeYield),
};
