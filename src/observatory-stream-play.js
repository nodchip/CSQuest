import {boatDisplacement,boatFlow,boatRiemann,rainDensityProbability} from './observatory-stream-integrals.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const number=value=>Number(value.toFixed(4));
const ends=['end','行き先の時刻',{'1':'一刻','2':'二刻','3':'三刻'}];
const measure=measurement('目印から小舟を流すと、最初は戻り、そのあと流れに乗ります。三刻の間を何回に区切るかと、区切りの初めと終わりのどちらで速さを測るかを替えよう。',
 [['side','速さを読むところ',{left:'区切りの初め',right:'区切りの終わり'}],['marks','三刻を区切る数',{'2':'二つ','6':'六つ','12':'十二'}]],
 ({side,marks})=>[['見積もった出発点からのずれ',number(boatRiemann(Number(marks),side))],['実際のずれ',boatDisplacement(3)]],
 [{side:'left',marks:'2'},{side:'right',marks:'2'},{side:'left',marks:'12'},{side:'right',marks:'12'}]);
const origin=measurement('二艘の小舟を、違う目印から流します。同じ時に同じ流れを受けます。出発時の場所を替えて三刻待ち、着く場所と出発点からのずれを比べよう。',
 [['start','出発の目印',{'0':'0の印','5':'5の印'}],ends],
 ({start,end})=>[['着いた所の目印',Number(start)+boatDisplacement(Number(end))],['出発点からのずれ',boatDisplacement(Number(end))]],
 [{start:'0',end:'3'},{start:'5',end:'3'},{start:'5',end:'1'}]);
const path=measurement('舟が進んだ長さを記す帳面と、出発した印からどれだけ離れたかを記す帳面があります。戻ったときの数え方が違います。舟が折り返す一刻と、三刻の記録を比べよう。',
 [ends],({end})=>{
  const t=Number(end),net=boatDisplacement(t);
  return [['目印からのずれ',net],['通った道の長さ',-boatDisplacement(1)+net-boatDisplacement(1)],
   ['一刻目までに戻った長さ',-boatDisplacement(1)]];
 },[{end:'1'},{end:'2'},{end:'3'}]);
const rate=measurement('舟は二刻で出発の印へ戻ります。そこから少し先の位置と、二刻ちょうどの流れの速さを比べよう。次に見る時刻を近づけ、短い間に進む割合を測ります。',
 [['width','次に見る時刻までの間',{'1':'1刻','0.5':'半刻','0.1':'十分の一刻'}]],
 ({width})=>{
  const t=2,h=Number(width),gain=boatDisplacement(t+h)-boatDisplacement(t);
  return [['短い間に進んだ長さ',number(gain)],['その間に一刻あたり進む長さ',number(gain/h)],['二刻ちょうどの流れの速さ',boatFlow(t)]];
 },[{width:'1'},{width:'0.5'},{width:'0.1'}]);
const shift=measurement('水門の灯りは、時の目盛りを二乗した値で、明るさが変わる場所を読みます。灯りのための目盛りに写すときは、区間の両端も写し直します。同じ灯りを半刻から一刻まで数える場合と、最初から数える場合を比べよう。',
 [['start','数え始める時刻',{'0':'最初','0.5':'半刻'}]],({start})=>{
  const t=Number(start),lower=t*t;
  return [['灯りの目盛りでの区間',lower+' から 1'],['水門が受け取った光の合計',number(Math.sin(1)-Math.sin(lower))]];
 },[{start:'0'},{start:'0.5'}]);
const contributions={whole:'光の記録から余分な増え方を引く',raw:'光の記録をそのまま使う',multiply:'両方の控えを別に足してから掛ける'};
const combine=measurement('もう一つの水門では、明るさと光を受ける皿の広さが一緒に変わります。両方が変わると、光の控えに皿の変化ぶんも混じります。三通りの記録の取り方を試し、光だけの控えと照らそう。',
 [['method','記録の取り方',contributions]],({method})=>{
  const product=t=>t*Math.exp(t),light=t=>product(t)-Math.exp(t);
  const lightOnly=light(1)-light(0);
  const received={whole:lightOnly,raw:product(1)-product(0),multiply:(Math.E-1)/2}[method];
  return [['帳面から求めた数',number(received)],['余分な分を除いた光の量',1],['光の量だけとそろったか',received===1?'そろった':'違いが残った']];
 },[{method:'whole'},{method:'raw'},{method:'multiply'}]);
const rainfall=measurement('採った雨の高さは0から1。高い目盛りの近くほど記録が多くなります。同じ幅の低い範囲と高い範囲を取り、どちらに多く集まるかを調べよう。',
 [['range','調べる目盛り',{low:'0から1/2',middle:'1/4から3/4',high:'1/2から1'}]],({range})=>{
  const [from,to]={low:[0,0.5],middle:[0.25,0.75],high:[0.5,1]}[range];
  return [['選んだ範囲',from+' から '+to],['範囲に入る記録の割合',rainDensityProbability(from,to)*100+'％']];
 },[{range:'low'},{range:'middle'},{range:'high'}]);

export const observatoryStreamPlay=changingConditions([measure,origin,path,rate,shift,combine,rainfall]);
