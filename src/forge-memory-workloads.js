import {bankPatterns,bankSchedule} from './bank-interleave.js';
import {meanMemoryTime} from './forge-memory-latencies.js';
import {ramTypes} from './memory-cells.js';

export function decodeMemoryAddress(address,blockBytes,sets){
 const block=Math.floor(address/blockBytes);
 return {block,offset:address%blockBytes,index:block%sets,tag:Math.floor(block/sets)};
}

const mixA=[['I',0],['D',8],['I',0],['D',8],['I',0],['D',8],['I',0],['D',8]];
const mixB=[['I',0],['I',4],['I',0],['I',4],['I',0],['I',4],['D',8],['I',4]];
export const forgeMemoryTraces={A:mixA,B:mixB};

export function traceDirectCache(requests,{separate=false,blockBytes=4,capacity=8,penalty=20}={}){
 const sets=capacity/blockBytes;
 const caches=separate?{I:Array(sets/2).fill(null),D:Array(sets/2).fill(null)}:{all:Array(sets).fill(null)};
 const access=requests.map(([kind,address])=>{
  const cache=caches[separate?kind:'all'];
  const {offset,index,tag}=decodeMemoryAddress(address,blockBytes,cache.length);
  const hit=cache[index]===tag;
  cache[index]=tag;
  return {kind,address,index,offset,tag,hit};
 });
 const samples={};
 for(const kind of ['I','D']){
  const group=access.filter(row=>row.kind===kind);
  const misses=group.filter(row=>!row.hit).length;
  samples[kind]={total:group.length,misses,mean:group.length?meanMemoryTime(1,misses/group.length,penalty):null};
 }
 const misses=access.filter(row=>!row.hit).length;
 return {
  access,samples,misses,time:requests.length+misses*penalty,
  mean:requests.length?meanMemoryTime(1,misses/requests.length,penalty):null,
 };
}

const ns=value=>value.toFixed(2)+' ns';
const labels={I:'命令',D:'データ'};
function traceReport(mix){
 const results=[['共通',traceDirectCache(mix)],['別々',traceDirectCache(mix,{separate:true})]];
 return {
  lines:[
   ...results.flatMap(([name,result])=>[
    name+'で命令は '+result.samples.I.total+' 回中 '+result.samples.I.misses+' ミス、データは '+result.samples.D.total+
    ' 回中 '+result.samples.D.misses+' ミス。全体は '+result.time+' ns、平均は '+ns(result.mean)+'。',
    name+'の順。'+result.access.map(({kind,address,hit})=>labels[kind]+' '+address+' は '+(hit?'命中':'ミス')).join(' → ')+'。',
   ]),
   '命令とデータの平均をそのまま半分ずつにしません。それぞれの回数で重み付けした平均は、全体の時間を全回数で割った値です。',
  ],
  plot:{
   caption:'キャッシュ構成ごとの平均アクセス時間',
   headers:['参照','共通','別々'],
   rows:[...['I','D'].map(kind=>[labels[kind],...results.map(([,result])=>ns(result.samples[kind].mean))]),
    ['全体',...results.map(([,result])=>ns(result.mean))]],
  },
 };
}

export function summarizeBanks(){
 return Object.entries(bankPatterns).map(([pattern,{name}])=>{
  const [one,four]=[1,4].map(n=>bankSchedule(pattern,n));
  return {name,one:one.at(-1).finish,four:four.at(-1).finish,first:four[0].finish};
 });
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,...describe(selection[0])};
  },
 };
}

export const memoryWorkloadTrials={
 technology:select([
  '速さが優先の棚は SRAM、大きな主記憶は DRAM、電源が切れても残す控えは SSD',
  '速さが優先の棚は DRAM、大きな主記憶は SRAM、控えは同じ DRAM に置いて電源を切る',
  '棚も主記憶も SSD に置く。残る記録なら、読取りの速さも同じだと考える',
 ],0,()=>({
  lines:[
   '小さくて速い SRAM を手元に置き、容量を求める主記憶には１枠当たりの費用が小さい DRAM を使う構成です。',
   '電源を切っても残す控えには SSD を使います。キャッシュや主記憶は通常、電源を切ると内容を失います。',
  ],
 })),
 address:select([
  'タグ３、組１、まとまりの中の位置２',
  'タグ１、組３、まとまりの中の位置２',
  'タグ３、組２、まとまりの中の位置１',
 ],0,()=>{
  const {block,offset,index,tag}=decodeMemoryAddress(54,4,4);
  return {lines:[
   '54を４で割るとまとまり番号 '+block+'、余り '+offset+' が中の位置。番号 '+block+' を４組で割ると組 '+index+'、残ったタグは '+tag+' です。',
   '16ビットのうち、下の２ビットが位置、次の２ビットが組、上の12ビットがタグです。組が空でなく、タグも一致すれば命中します。',
  ]};
 }),
 block:select([
  '４バイトの方が、１ミスが短いので合計も必ず短くなる',
  '８バイトの方が、隣を含むためこの列ではミスが減り、長い転送を含めても合計は短い',
  'どちらも同じ16バイトの容量なので、ミスの回数と待ち時間は等しい',
 ],1,()=>({
  lines:[4,8].map(blockBytes=>{
   const requests=[0,4,8,12,0,4,8,12].map(address=>['D',address]);
   const penalty=8+blockBytes;
   const result=traceDirectCache(requests,{blockBytes,capacity:16,penalty});
   return blockBytes+' バイトずつ運ぶと、ミス '+result.misses+' 回 × '+penalty+' ns に各回の確認１ ns を合わせ、計 '+result.time+' ns。';
  }).concat('この列では８バイト単位が有利です。大きなまとまりは転送にも空き枠にも費用が掛かるので、遠く離れた番地ばかり読む場合も有利とは限りません。'),
 })),
 mixed:select([
  '共通の棚も別々の棚も、約６ ns',
  '共通の棚は21 ns、命令とデータを分けた棚は６ ns',
  '共通の棚は６ ns、命令とデータを分けた棚は21 ns',
 ],1,()=>traceReport(mixA)),
 instruction:select([
  '共通の棚は18.50 ns、命令とデータを分けた棚は8.50 ns',
  '命令とデータを分けると必ず速くなるので、共通の棚の時間を調べる必要はない',
  '共通の棚は8.50 ns、命令とデータを分けた棚は18.50 ns',
 ],2,()=>traceReport(mixB)),
 banks:select([
  '塔を４つにすると各要求の所要時間は１刻になるので、どんな順序でも４倍速い',
  '４つの塔は連続する独立した要求を別々に受けられます。どの要求も発行から４刻で届きます',
  '４飛ばしの住所が全部同じ塔に届けば、別々の塔に送るより完了が速い',
 ],1,()=>{
  const data=summarizeBanks();
  return {
   lines:[
    '同じ一つの塔は発行後４刻で次を受けます。全体では１刻に１件まで発行できるので、違う塔なら前の要求を待たずに続けられます。',
    '連続した独立の８件は最後まで 32 刻と 11 刻。１件の所要は４刻のままで、受け終わる８件を時間で割ると約0.25件／刻と約0.73件／刻です。',
    '４飛ばしはすべて同じ塔へ行きます。前の結果が必要なときは別の塔でも待ちます。この二つでは最後まで32刻です。',
   ],
   plot:{caption:'８件がすべて届く時刻（刻）',headers:['要求の並び','１塔','４塔'],rows:data.map(({name,one,four})=>[name,one,four])},
  };
 }),
};

export function memoryTechnologyMarkup(){
 return `<figure class="memory-technology"><figcaption>計算器に近い記憶から順に並べた図</figcaption>
  <ol>
   <li><strong>プロセッサ内のキャッシュ</strong> SRAM。１枠の費用 ${ramTypes.sram.cost}、読取り ${ramTypes.sram.latency} 刻。</li>
   <li><strong>主記憶</strong> DRAM。１枠の費用 ${ramTypes.dram.cost}、読取り ${ramTypes.dram.latency} 刻。</li>
   <li><strong>記録装置</strong> SSD。電源を切っても控えを保つ。読み出しは主記憶より遅い。</li>
  </ol></figure>`;
}

export function drawMemoryComparison(report,plot){
 if(!plot)return;
 const table=document.createElement('table');
 table.className='memory-comparison';
 table.createCaption().textContent=plot.caption;
 const header=table.createTHead().insertRow();
 for(const name of plot.headers){
  const cell=document.createElement('th');
  cell.scope='col';
  cell.textContent=name;
  header.append(cell);
 }
 const body=table.createTBody();
 for(const [label,...values] of plot.rows){
  const row=body.insertRow();
  const title=document.createElement('th');
  title.scope='row';
  title.textContent=label;
  row.append(title);
  for(const value of values)row.insertCell().textContent=value;
 }
 report.append(table);
}
