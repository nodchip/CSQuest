import {emergingResult} from './emerging-links.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const orbit=['orbit','合図を受け取る空の塔',{geo:'遠くの動かない塔',low:'近くを通る塔'}];
const links=['legs','たどる道',{'2':'片道の道','4':'往復の道'}];
const trip=measurement('村から別の村へ届け物を出すには、空の塔まで上がって、向こうの村へ下ります。近くを通る塔と、遠くで止まって見える塔があります。片道と往復でかかる時間を測ろう。',
 [orbit,links],({orbit,legs})=>{
  const {ms,distance}=emergingResult('satellite','clear',orbit);
  const journeys=Number(legs)/2;
  return [['通った距離の目盛り',distance*journeys],['空を通る時間の下限',Math.round(ms*journeys)+'目盛り']];
 },[{orbit:'geo',legs:'2'},{orbit:'geo',legs:'4'},{orbit:'low',legs:'4'}]);
const turnaround=measurement('村で100目盛りまでに返事を受け取りたいそうです。空を通る時間に、窓口で返事を待つ時間を足します。待ち時間が短い日と長い日で、どの塔に頼めるかを調べよう。',
 [orbit,['wait','窓口で待つ時間',{'10':'10目盛り','110':'110目盛り'}]],
 ({orbit,wait})=>{
  const total=2*emergingResult('satellite','clear',orbit).ms+Number(wait);
  return [['空の往復と窓口の待ち時間',Math.round(total)+'目盛り'],['刻限に間に合うか',total<=100?'間に合う':'間に合わない']];
 },[{orbit:'geo',wait:'10'},{orbit:'low',wait:'10'},{orbit:'low',wait:'110'}]);
const visibility={first:{blue:'見える',white:'見えない'},second:{blue:'見えない',white:'見える'}};
const handoff=measurement('近くを通る塔は、時がたつと山に隠れます。青い灯りを上げる塔と白い灯りを上げる塔が、それぞれどの時刻に見えるか調べよう。',
 [['when','合図を出す時',{first:'東の峰を過ぎる前',second:'東の峰を過ぎたあと'}],['target','合図を向ける塔',{blue:'青い塔',white:'白い塔'}]],
 ({when,target})=>{
  const state=visibility[when][target];
  return [['選んだ塔',state],['知らせ',state==='見える'?'届いた':'山に遮られて届かなかった']];
 },[{when:'first',target:'blue'},{when:'second',target:'blue'},{when:'second',target:'white'}]);
const routes=['path','合図の道',{clear:'遮るものがない',blocked:'板で道を塞ぐ',reflected:'塞いだまま壁で折り返す'}];
function stationary(kind,scale,path){
 const {power,passes}=emergingResult(kind,path,'low');
 return [['受け手が読んだ目盛り',Math.round(power*scale)/scale],['知らせ',passes?'読めた':'弱くて読めない']];
}
const box=measurement('谷の通りと呼び合う合図を試します。読み取りには−90以上の目盛りが必要です。道に板を置いたときと、壁で合図を折り返したときも比べよう。',
 [routes],({path})=>stationary('millimeter',1,path),[{path:'clear'},{path:'blocked'},{path:'reflected'}]);
const flame=measurement('部屋の中では灯りで知らせを送ります。受け手の目盛りは0.01以上が必要です。ついたての後ろへ受け手を移す場合と、壁から灯りが返るように置き直す場合を比べよう。',
 [routes],({path})=>stationary('visible',100,path),[{path:'clear'},{path:'blocked'},{path:'reflected'}]);
const building=measurement('谷の市では人も荷車も合図の前を横切ります。見通せるとき、通り道が塞がれたとき、壁を使えるときに、二つの合図が届くか試そう。',
 [['kind','合図',{millimeter:'見えない合図',visible:'灯りの合図'}],routes],({kind,path})=>stationary(kind,100,path),
 [{kind:'millimeter',path:'clear'},{kind:'millimeter',path:'blocked'},{kind:'millimeter',path:'reflected'},
  {kind:'visible',path:'clear'},{kind:'visible',path:'blocked'},{kind:'visible',path:'reflected'}]);

export const towerSignalPlay=changingConditions([trip,turnaround,handoff,box,flame,building]);
