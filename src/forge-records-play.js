import {deliveryTimes,compareForgeBlocks,meanMemoryTime} from './forge-memory-latencies.js';
import {decodeMemoryAddress,forgeMemoryTraces,traceDirectCache} from './forge-memory-workloads.js';
import {ramPlacement,ramState} from './memory-cells.js';
import {bankSchedule} from './bank-interleave.js';
import {lightNanoseconds} from './light-delay.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const round=value=>Number(value.toFixed(3));
const end=value=>round(value)+' 刻';
const light=measurement('アカリの灯りが3メートル先の石に届く間、二台の時計で何回印を打てるか見よう。二台目は一台目の倍の速さで印を打ちます。',
 [['timer','使う時計',{'1':'ふつうの時計','2':'二倍の速さの時計'}]],
 ({timer})=>{
  const duration=lightNanoseconds(3);
  return [['光が渡るまでの短い刻み',round(duration)],['その間に時計が打つ印',Math.round(duration*Number(timer))+'回ほど']];
 },[{timer:'1'},{timer:'2'}]);
const route=measurement('手元の記録箱から読むか、谷の先の塔へお願いするか迷っています。塔の前が空いているときと、4刻待つときの受け取りを比べよう。',
 [['queue','塔での順番',{free:'すぐ読んでもらえる',wait:'4刻待つ'}]],
 ({queue})=>{
  const result=deliveryTimes({queue:queue==='free'?0:4});
  return [['谷の先の塔から届くまで',end(result.network)],['手元の箱から届くまで',end(result.disk)],
   ['箱と塔のうち早く受け取れる所',result.network<result.disk?'谷の先の塔':'手元の箱'],
   ['作業中の大棚から読む時間',Math.round(result.memory*1e6)+' 小刻み（100万で1刻）']];
 },[{queue:'free'},{queue:'wait'}]);
const width=measurement('同じ量の知らせを同じ塔へ届けます。一度に線へ乗せられる印を増やすと、何にかかる時間が短くなるか調べよう。',
 [['link','線に乗せられる印の数',{'1':'今まで通り','2':'一刻に二倍'}]],
 ({link})=>{
  const result=deliveryTimes({linkGbps:Number(link)});
  return [['道を光が進む刻み',end(result.propagation)],['印を線に乗せる刻み',end(result.serialization)],
   ['返事が戻るまで',end(result.network)]];
 },[{link:'1'},{link:'2'}]);
const places=['計算中に手に持つ札','いちばん近い控え','次に近い広い控え','作業場の大棚','しまっておく保管庫'];
const whereabouts={near:1,middle:2,whole:3,store:4};
const locate=measurement('計算を始めるには、使う札が手元に要ります。欲しい札が近くの控え、広い控え、大棚、保管庫にある場合を試し、どこから順に探すかを比べよう。',
 [['place','欲しい札がある場所',{near:places[1],middle:places[2],whole:places[3],store:places[4]}]],
 ({place})=>{
  const found=whereabouts[place];
  return [['探した場所の順',places.slice(1,found+1).join(' → ')],['見つけた札を移す先',places[0]]];
 },[{place:'near'},{place:'middle'},{place:'whole'},{place:'store'}]);
const shelfOptions={sram:'速い灯り石の棚',dram:'安く多く置ける灯り石の棚'};
const cells=measurement('手元に4枠と、大きな倉に12枠を作ります。手元は1刻で読み、銅貨は合わせて30枚まで。両方の棚を替え、4刻後にも同じ印が残るか試そう。',
 [['fast','手元の棚',shelfOptions],['large','倉の棚',shelfOptions],
  ['care','倉の印をなぞり直すか',{none:'書いたままにする',refresh:'二刻ごとになぞる'}]],
 row=>{
  const {cost,latency,ok}=ramPlacement(row);
  const record=ramState(row.large,row.care,4);
  return [['銅貨',cost],['手元を読む時間',end(latency)],['倉の四刻後の印',record.known?'残った':'残っているか分からない'],
   ['速さと費用の条件',ok?'そろった':'そろわない']];
 },[{fast:'sram',large:'sram'},{fast:'sram',large:'dram',care:'none'},{fast:'sram',large:'dram',care:'refresh'},{fast:'dram',large:'dram'}]);
const grouping=measurement('手元に置けるのは4頁です。隣を順に読む場合と、一頁飛ばしで読む場合に、一頁ずつ運ぶ方法と隣の頁まで一緒に運ぶ方法を試そう。',
 [['pattern','ページを読む順',{sequential:'隣を順に読む',stride:'一頁ずつ飛び越す'}],
  ['size','一度に運ぶ頁',{'1':'欲しい頁だけ','2':'隣の頁も一緒に'}]],
 ({pattern,size})=>{
  const result=compareForgeBlocks(pattern,Number(size));
  return [['控えから読めた回数',result.hits],['書庫まで取りに行った回数',result.misses],['全体を読む刻み',result.time]];
 },[{pattern:'sequential',size:'1'},{pattern:'sequential',size:'2'},{pattern:'stride',size:'2'},{pattern:'stride',size:'1'}]);
const benches={small:{lookup:2,extra:0.35},mid:{lookup:4,extra:0.1},big:{lookup:8,extra:0.02}};
const average=measurement('小・中・大の棚があります。広い棚では欲しい札が見つかりやすいけど、棚を調べる時間も延びます。書庫へ取りに行く場合は24刻を足して、平均を比べよう。',
 [['shelf','使う棚',{small:'小さい棚',mid:'中くらいの棚',big:'大きい棚'}]],
 ({shelf})=>{
  const {lookup,extra}=benches[shelf];
  return [['毎回棚を調べる刻み',lookup],['100回のうち書庫まで行く回数',Math.round(extra*100)],
   ['平均で掛かる刻み',round(meanMemoryTime(lookup,extra,24))]];
 },[{shelf:'small'},{shelf:'mid'},{shelf:'big'}]);
const deeper=measurement('近い控えにない札だけを、次の広い控えで探します。それでも見つからなければ大棚へ行きます。途中で見つかる割合を変えると、平均がどうなるか比べましょう。',
 [['near','近い控えにない割合',{'20':'20％','40':'40％'}],
  ['further','広い控えまで来ても見つからない割合',{'10':'10％','30':'30％'}]],
 ({near,further})=>{
  const small=Number(near)/100,big=Number(further)/100;
  return [['100回のうち大棚まで行く回数',round(100*small*big)],
   ['毎回の平均でかかる刻み',round(meanMemoryTime(1,small,meanMemoryTime(5,big,50)))]];
 },[{near:'20',further:'10'},{near:'20',further:'30'},{near:'40',further:'30'}]);

const devices={sram:{speed:1,capacity:8},dram:{speed:4,capacity:32},stone:{speed:6,capacity:64}};
const tech=measurement('目の前ですぐ読む記録、作業中のたくさんの記録、灯りを消したあとも残す控えを置く場所を用意します。三種類の道具を同じ手順で試そう。',
 [['device','試す置き場所',{sram:'早く取り出せる小棚',dram:'置ける石が多い大棚',stone:'閉じても残る石の保管庫'}]],
 ({device})=>{
  const {speed,capacity}=devices[device];
  return [['置ける札の枚数',capacity],['読むまでの刻み',speed],
   ['灯りを消した後の記録',device==='stone'||ramState(device,'poweroff',4).known?'残る':'残らない']];
 },[{device:'sram'},{device:'dram'},{device:'stone'}]);
const address=measurement('記録を四つずつ一組にして、棚を四区画に分けます。番号54の記録の場所を求め、番号が小さい控えも同じ場所を使うか試そう。',
 [['address','欲しい記録の番号',{'54':'54番','22':'22番','55':'55番'}]],
 ({address})=>{
  const result=decodeMemoryAddress(Number(address),4,4);
  return [['表の組番号',result.block],['棚の区画',result.index],['組の中の位置',result.offset],['区画の札に書く印',result.tag]];
 },[{address:'54'},{address:'22'},{address:'55'}]);
const page=measurement('同じ四つの番号から二度ずつ読みます。欲しい四枚だけ取り寄せる方法と、隣も含め八枚ずつ取り寄せる方法で、書庫への往復と時間を比べよう。',
 [['size','一度に運ぶ枚数',{'4':'4枚ずつ','8':'8枚ずつ'}]],
 ({size})=>{
  const n=Number(size),requests=[0,4,8,12,0,4,8,12].map(number=>['D',number]);
  const result=traceDirectCache(requests,{blockBytes:n,capacity:16,penalty:8+n});
  return [['手元で見つからなかった回数',result.misses],['全体を読む刻み',result.time]];
 },[{size:'4'},{size:'8'}]);
function trays(pattern,prompt){
 return measurement(prompt,
  [['shelf','棚の使い方',{all:'指示と記録を同じ棚に',own:'指示と記録を別の棚に'}]],
  ({shelf})=>{
   const result=traceDirectCache(forgeMemoryTraces[pattern],{separate:shelf==='own'});
   return [['指示が見つからなかった回数',result.samples.I.misses],['記録が見つからなかった回数',result.samples.D.misses],
    ['全部を読む刻み',result.time],['一回あたりの刻み',round(result.mean)]];
  },[{shelf:'all'},{shelf:'own'}]);
}
const mixed=trays('A','0番の指示と8番の記録を交互に読みます。二つが同じ場所に置かれるとよけることになります。置く棚を共通にする時と、別にする時を試そう。');
const instructions=trays('B','今度は指示0と4を交互に三度読んでから、記録8と指示4を読みます。記録より指示を読む回数が多い仕事で、同じ棚と別々の棚を比べよう。');
const banks=measurement('一つの塔にお願いすると、受け取るまで4刻です。担当の塔を四つに増やし、違う塔に届く番号と、ひとつの塔へ集まる番号の列で、八件を運んでみよう。',
 [['banks','使う塔の数',{'1':'一つ','4':'四つ'}],
  ['pattern','八件の順',{sequential:'番号がひとつずつ続く',stride:'番号が4つずつ飛ぶ',dependent:'次は前の返事が来てから頼む'}]],
 ({banks,pattern})=>{
  const result=bankSchedule(pattern,Number(banks));
  return [['使った塔の数',new Set(result.map(row=>row.bank)).size],
   ['最初に届く時刻',end(result[0].finish)],['八件がそろう時刻',end(result.at(-1).finish)]];
 },[{banks:'1',pattern:'sequential'},{banks:'4',pattern:'sequential'},{banks:'4',pattern:'stride'},{banks:'4',pattern:'dependent'}]);

export const forgeRecordsPlay={
 'forge-memory-latencies':changingConditions([light,route,width,locate,cells,grouping,average,deeper]),
 'forge-memory-workloads':changingConditions([tech,address,page,mixed,instructions,banks]),
};
