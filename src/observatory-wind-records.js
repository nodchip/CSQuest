import {summarize} from './endgame-statistics.js';
import {interquartileStats} from './endgame-interquartile.js';

export const windRecords=[0.25,0.75,1,2.5,3.5,4.5,5.5,7.5];
export function recordBins(records,edges){
 return edges.slice(0,-1).map((left,i)=>{
  const right=edges[i+1],last=i===edges.length-2;
  const count=records.filter(value=>value>=left&&(value<right||last&&value===right)).length;
  const share=count/records.length,width=right-left;
  return {left,right,width,count,share,density:share/width};
 });
}

const equal=recordBins(windRecords,[0,2,4,6,8]);
const unequal=recordBins(windRecords,[0,1,6,8]);
const densityBars=unequal.map(bin=>bin.density);
const regionLabel=(bin,last)=>bin.left+' 以上、'+bin.right+(last?' 以下':' 未満');

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const summaryTrials={
 population:trial([
  '知りたい集団はこの四週間の28日分。そこから選んだ8日分が標本になる',
  '知りたい集団は最初から8日分だけ。残り20日分は対象に入らない',
  '知りたい集団は来年の全ての日。同じ山なら四週間の8日分だけで特に条件なく推定できる',
 ],0,index=>({
  lines:[
   ['四週間の全日を知りたいので、28日分が母集団。選んだ8日分が標本です。','観測した8日だけを集計しても、知りたい対象には残りの日が含まれています。','来年は今回知りたい四週間の対象に含まれません。季節が変われば風のようすも変わります。'][index],
   'この集計で直接分かるのは、選んだ8日分の特徴です。28日全体を推測するには、曜日や強風の日だけを選んでいないかなど、選び方を確かめます。',
  ],
 })),
 boundaries:trial([
  '0以上1未満が3日、1以上6未満が4日、6以上8以下が1日。ちょうど1を最初に入れる',
  '0以上1未満が2日、1以上6未満が5日、6以上8以下が1日。ちょうど1は二つ目に入れる',
  '0以上1未満が2日、1以上6未満が4日、6以上8以下が1日。ちょうど1をどちらにも入れない',
 ],1,index=>({
  lines:[
   ['最初の区間に「1未満」とあるので、ちょうど1は入りません。','ちょうど1は二つ目の区間の「1以上」を満たします。','各観測はどれか一つの区間に入ります。区間の境目にある日も含めます。'][index],
   '選んだ区間での正しい度数は '+unequal.map(row=>row.count).join('、')+' 日。合計は8日です。',
  ],
  plot:{bins:unequal,prediction:[[3,4,1],[2,5,1],[2,4,1]][index]},
 })),
 equal:trial([
  '0から2、2から4、4から6、6から8の棒を全部同じ高さにする',
  'どんな区間でも、観測の値が大きいほど棒を高くする',
  '幅がすべて2なので、観測の度数3、2、2、1をそのまま高さにできる',
 ],2,index=>({
  lines:[
   '区間ごとに観測を数えると '+equal.map(row=>row.count).join('、')+' 日です。',
   ['横の幅が等しくても、区間内の観測の数は違います。','横軸が値の範囲で、縦軸が度数です。値の大きさだけでは高さは決まりません。','幅が同じなら高さを二倍にすると面積も二倍なので、度数が多い区間を高さで比べられます。'][index],
  ],
  plot:{bins:equal,heights:index===0?[1,1,1,1]:index===1?equal.map(bin=>bin.right):equal.map(bin=>bin.count),label:index===2?'度数':'選んだ高さ'},
 })),
 density:trial([
  'それぞれの日数を8で割り、さらに区間の幅で割る。高さは 0.25、0.125、0.0625',
  '度数2、5、1を、違う幅のまま棒の高さに使う',
  '度数だけを8で割る。高さは 0.25、0.625、0.125',
 ],0,index=>({
  lines:[
   ['高さに区間の幅を掛けると、その区間の観測の割合になります。','高さを度数にすると、幅が広い棒は日数以上に面積が大きくなります。','割合を高さにしても、幅で割らなければ面積は観測の割合になりません。'][index],
   '横の目盛りで、幅は1、5、2です。密度の棒の面積は、順に 2/8、5/8、1/8。面積の合計は1です。',
  ],
  plot:{bins:unequal,heights:[densityBars,unequal.map(bin=>bin.count),unequal.map(bin=>bin.share)][index],label:index===0?'密度':'選んだ高さ'},
 })),
 read:trial([
  '最初の棒が一番高いので、最初の区間に5日分が入る',
  '真ん中の棒は低くても幅が5ある。面積は 0.125×5=0.625 で、5日分が入る',
  '三つの棒が並ぶので、三つの区間はそれぞれ8日の三分の一を表す',
 ],1,index=>({
  lines:[
   ['最初の棒は高いですが幅が1なので、面積は 0.25 です。','面積 0.625 は全体の 5/8 なので8日中5日です。','区間の個数と、観測の割り当ては別です。'][index],
   '一番高い棒は最初の区間。一番多くの観測を含むのは面積が最も大きい真ん中の区間です。',
  ],
  plot:{bins:unequal,heights:densityBars,label:'密度'},
 })),
 center:trial([
  '平均は4、中央値も4。0から8の表示範囲の中心を使う',
  '平均は 3.1875、中央値は3。四分位範囲は最大から最小を引くので 7.25',
  '平均は 3.1875、中央値は3。下半分と上半分の中央値の差で四分位範囲は 4.125',
 ],2,index=>{
  const {mean,median}=summarize(windRecords);
  const {q1,q3,iqr,range}=interquartileStats(windRecords);
  return {lines:[
   '8日分の平均は '+mean+'。中央の二日分の値 2.5 と 3.5 の平均が中央値 '+median+' です。',
   '下四分位点は '+q1+'、上四分位点は '+q3+' で差は '+iqr+'。最大と最小の差 '+range+' は範囲です。',
   ['表示した横軸の中心は4ですが、データはその回りに均等に並んでいません。','四分位範囲では、下四分位点と上四分位点を使います。','平均、中央値、四分位範囲は元の記録から求めました。ヒストグラムだけを見ると、棒の中の細かな位置は分かりません。'][index],
  ]};
 }),
};

export function drawWindFrequency(report,plot){
 if(!plot)return;
 const {bins,prediction}=plot;
 const rows=bins.map((bin,i)=>'<tr><th scope="row">'+regionLabel(bin,i===bins.length-1)+'</th><td>'+prediction[i]+'</td><td>'+bin.count+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>8日分の風の度数表</caption><thead><tr><th scope="col">区間</th><th scope="col">予想</th><th scope="col">度数</th></tr></thead><tbody>'+rows+'</tbody></table>');
}

export function drawWindHistogram(report,plot){
 if(!plot)return;
 const document=report.ownerDocument;
 const figure=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
 const {bins,heights,label}=plot;
 figure.className='quest-chart';
 canvas.width=272;
 canvas.height=148;
 canvas.setAttribute('aria-hidden','true');
 caption.textContent='横軸は風の強さ、縦軸は'+label+'。'+bins.map((bin,i)=>regionLabel(bin,i===bins.length-1)+'の高さは '+heights[i]).join('、')+' です。';
 figure.append(canvas,caption);
 report.append(figure);
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const left=40,right=254,top=14,bottom=115,scale=(bottom-top)/Math.max(...heights);
 const x=value=>left+(right-left)*value/8;
 ctx.fillStyle='#fbfbff';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#3a6097';
 ctx.strokeStyle='#243856';
 for(const [i,bin] of bins.entries()){
  const rx=x(bin.left),width=x(bin.right)-rx,height=heights[i]*scale;
  ctx.fillRect(rx,bottom-height,width,height);
  ctx.strokeRect(rx,bottom-height,width,height);
 }
 ctx.beginPath();
 ctx.moveTo(left,top-4);
 ctx.lineTo(left,bottom);
 ctx.lineTo(right+4,bottom);
 ctx.stroke();
 ctx.fillStyle='#243856';
 ctx.font='13px system-ui, sans-serif';
 ctx.textAlign='center';
 for(const boundary of [...bins.map(bin=>bin.left),bins.at(-1).right])ctx.fillText(String(boundary),x(boundary),bottom+18);
 ctx.textAlign='right';
 ctx.fillText(String(Math.max(...heights)),left-4,top+4);
}
