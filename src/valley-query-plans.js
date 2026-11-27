import {rewritePlan} from './query-rewrite.js';

export const accessPathCards=['台帳を先頭から読む','日数の索引で該当する札を読む','荷物の種類の索引で薬の札だけ読む'];
export const rangeEstimateCards=['1.8 行、全16行の約11％','3 行、全16行の約19％','5 行、全16行の約31％'];
export const conjunctionEstimateCards=['2 行','4 行','8 行'];
export const joinEstimateCards=['8 組','12 組','16 組'];
export const planRewriteCards=[
 '準備済みの札を村と結合し、１行ずつ開いている地区との結合へ渡す',
 '村と地区の結合結果を全てためる → 札と結合する → 準備済みで地区が開いている行を残す',
 '札を絞る → 荷物番号だけを残す → 村と地区を照合する',
];
export const outerRewriteCards=['準備済みという条件を結合の前に置く','準備済みという条件を結合の後に置く','依頼が一枚でもある人だけを先に残す'];

const ledgerPages=[
 [2,12],[2,14],[3,12],[5,15],[6,13],[7,14],[8,16],[19,9],
];
const ledger=ledgerPages.flatMap((days,page)=>days.map((days,slot)=>({
 id:page*2+slot+1,page,days,kind:slot===1?'薬':'本',
})));
const orderedLedger=[...ledger].sort((a,b)=>a.days-b.days);
const medicineLedger=ledger.filter(row=>row.kind==='薬');

export function selectShipmentPages(min,method){
 // Each toy index fits on one separate page and stores references to the heap.
 const candidates=method===1?orderedLedger.slice(firstAtLeast(orderedLedger,min)):
  method===2?medicineLedger:ledger;
 const rows=candidates.filter(row=>row.days>=min).map(row=>row.id).sort((a,b)=>a-b);
 const heapReads=new Set(candidates.map(row=>row.page)).size;
 return {rows,heapReads,reads:heapReads+Number(method!==0)};
}

function firstAtLeast(rows,min){
 let low=0,high=rows.length;
 while(low<high){
  const middle=Math.floor((low+high)/2);
  if(rows[middle].days<min)low=middle+1;
  else high=middle;
 }
 return low;
}

export function estimateShipmentRange(min){
 const bins=[0,5,10,15].map(start=>({
  start,end:start+5,count:ledger.filter(row=>row.days>=start && row.days<start+5).length,
 }));
 const estimate=bins.reduce((sum,{start,end,count})=>sum+count*Math.max(0,end-Math.max(start,min))/(end-start),0);
 return {bins,estimate,actual:ledger.filter(row=>row.days>=min).length,total:ledger.length};
}

export function estimateShipmentConjunction(){
 const late=ledger.filter(row=>row.days>=12);
 return {left:late.length,right:medicineLedger.length,total:ledger.length,
  estimate:late.length*medicineLedger.length/ledger.length,actual:late.filter(row=>row.kind==='薬').length};
}

const leftFrequency={A:4,B:1,C:1};
const rightFrequency={A:4,B:1,D:1};
export function estimateShipmentJoin(){
 const total=frequency=>Object.values(frequency).reduce((sum,count)=>sum+count,0);
 const allPairs=total(leftFrequency)*total(rightFrequency);
 const distinct=Math.max(Object.keys(leftFrequency).length,Object.keys(rightFrequency).length);
 const actual=Object.entries(leftFrequency).reduce((sum,[key,count])=>sum+count*(rightFrequency[key]??0),0);
 return {allPairs,distinct,estimate:allPairs/distinct,actual};
}

export const planningShipments=[
 {parcel:'甲',town:'A',ready:true},{parcel:'乙',town:'B',ready:true},{parcel:'丙',town:'A',ready:true},
 {parcel:'丁',town:'C',ready:false},{parcel:'戊',town:'B',ready:false},{parcel:'己',town:'C',ready:false},
];
export const planningTowns=[{town:'A',district:'東'},{town:'B',district:'西'},{town:'C',district:'東'}];
export const planningDistricts=[{district:'東',open:true},{district:'西',open:false}];

function* compareStream(left,right,key,onMatch,onCompare){
 for(const row of left)for(const candidate of right){
  onCompare();
  if(row[key]!==undefined && row[key]===candidate[key])yield onMatch(row,candidate);
 }
}

export function executeShipmentPlan(method){
 const parcels=[];
 const counts={townChecks:0,districtChecks:0,stored:0};
 const events=[];
 const countTown=()=>{counts.townChecks++;};
 const countDistrict=()=>{counts.districtChecks++;};
 if(method===1){
  const townDistricts=[...compareStream(planningTowns,planningDistricts,'district',
   (town,district)=>({...town,open:district.open}),countDistrict)];
  counts.stored=townDistricts.length;
  for(const {row,town} of compareStream(planningShipments,townDistricts,'town',(row,town)=>({row,town}),countTown)){
   if(row.ready && town.open)parcels.push(row.parcel);
  }
  return {parcels,...counts,events};
 }
 const input=planningShipments.filter(row=>row.ready);
 const shipments=method===2?input.map(({parcel})=>({parcel})):input;
 const districts=planningDistricts.filter(row=>row.open);
 const first=compareStream(shipments,planningTowns,'town',(row,town)=>{
  events.push(row.parcel+' が村 '+town.town+' と一致');
  return {...row,district:town.district};
 },countTown);
 // A pull from the outer loop uses each first join row before asking for another.
 const second=compareStream(first,districts,'district',row=>row.parcel,countDistrict);
 for(const parcel of second){
  parcels.push(parcel);
  events.push(parcel+' を結果へ渡す');
 }
 return {parcels,...counts,events};
}

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
export function runShipmentAccess(choice,min,expected){
 if(choice.length!==1)return oneCard;
 const [method]=choice,result=selectShipmentPages(min,method);
 return {ok:method===expected,lines:[
  '条件は '+min+' 日以上。該当した荷物番号　'+(result.rows.join('・')||'なし')+'。',
  '選んだ方法で読んだ頁は、索引 '+Number(method!==0)+'、台帳 '+result.heapReads+'、合計 '+result.reads+' 頁です。',
  '全件を読むと '+selectShipmentPages(min,0).reads+' 頁。日数の索引を使うと '+selectShipmentPages(min,1).reads+' 頁です。各方法で読む頁は１回だけ数えます。',
  method===2?'種類で薬だけに絞ると、日数の条件に合う本を調べられません。':'日数で並んだ索引なら最初に条件を満たす位置を探し、そこから末尾へ読めます。ほとんどの頁を読むなら索引ぶんの読取りが増えます。',
 ]};
}

export function runRangeEstimate(choice){
 if(choice.length!==1)return oneCard;
 const result=estimateShipmentRange(17);
 return {ok:choice[0]===0,lines:[
  '区間ごとの行数　'+result.bins.map(({start,end,count})=>start+'〜'+(end-1)+' 日に '+count+' 行').join(' ／ ')+'。',
  '15〜19 日の５つの日数に行が均等にあると仮定します。17 日以上は３つの日数なので、最後の区間の行数に５分の３を掛けます。',
  '見積もり '+result.estimate+' 行、実際は '+result.actual+' 行です。見積もった選択率は '+(result.estimate/result.total*100).toFixed(1)+'％です。',
 ]};
}

export function runConjunctionEstimate(choice){
 if(choice.length!==1)return oneCard;
 const {left,right,total,estimate,actual}=estimateShipmentConjunction();
 return {ok:choice[0]===1,lines:[
  '12 日以上が '+left+' / '+total+'、薬が '+right+' / '+total+'。２条件が独立と仮定して割合を掛けると、見積もり '+estimate+' 行です。',
  '実際は '+actual+' 行です。この台帳では日数の長い札に薬が多いので、独立の仮定では少なく見積もります。',
 ]};
}

export function runShipmentJoinEstimate(choice){
 if(choice.length!==1)return oneCard;
 const {allPairs,distinct,estimate,actual}=estimateShipmentJoin();
 return {ok:choice[0]===1,lines:[
  '集荷表は A が４行、B と C が１行ずつ。受取表は A が４行、B と D が１行ずつ。',
  '教科書の簡易推定では、鍵の頻度が均等で、少ない側の鍵が多い側に全部含まれると仮定します。',
  '選択率を大きい側の異なる鍵 '+distinct+' 種類の逆数と見て、候補 '+allPairs+' 組を割ると '+estimate+' 組。',
  '実際は A 同士が16 組、B 同士が１組で '+actual+' 組です。同じ番号に集中し、片側にしかない番号もあるので誤差が出ました。',
 ]};
}

export function runShipmentRewrite(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,result=executeShipmentPlan(method),late=executeShipmentPlan(1);
 return {ok:method===0,lines:[
  '荷物番号　'+(result.parcels.join('・')||'なし')+'。村との比較 '+result.townChecks+' 回、地区との比較 '+result.districtChecks+' 回。',
  ...result.events,
  '元の順番では荷物番号 '+late.parcels.join('・')+'。村と地区の結合結果を '+late.stored+' 行ため、比較は村 '+late.townChecks+' 回、地区 '+late.districtChecks+' 回です。',
  method===2?'村と結合する前に村番号を捨てると照合できません。':'用意済みの札と開いている地区を先に絞ります。左深木では次の結合の左側に前の結果が来ます。この入れ子結合では１行ごとに次へ渡せます。',
 ]};
}

export function runOuterShipmentRewrite(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice;
 const before=rewritePlan('outerBefore').at(-1).rows;
 const after=rewritePlan('outerWhere').at(-1).rows;
 return {ok:method===0,lines:[
  ...(method===2?['依頼が一枚でもある人だけを残すと、依頼がない C さんが消えます。']:[]),
  '準備済みを結合前に絞る方法　'+before.join(' ／ ')+'。',
  '結合後に絞る方法　'+after.join(' ／ ')+'。',
  '結合前なら準備済みの依頼がない人も残り、その人の依頼欄は空になります。結合後に準備済みだけを残すと空欄の人が消えます。',
  'この例では、右側の準備済み条件を左外部結合の ON に置いても同じです。内部結合で行った条件の移動は左外部結合では扱いが変わります。',
 ]};
}
