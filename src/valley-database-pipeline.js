import {pipelineActions} from './query-pipeline.js';

export const databaseComponentCards=[
 '解析器が問い合わせの形と列の名前を調べる',
 '計画器が、どの索引や読み取り方を使うか比べる',
 '記憶装置だけで、問い合わせを受けて結果を送るまでの処理をすべて行う',
 '実行器・バッファ管理・保存管理・取引管理がそれぞれ処理を受け持つ',
];
export const databaseOrderCards=[
 pipelineActions.send,
 pipelineActions.validate,
 '索引と全ページの読み取りを比べて計画を決める',
 '公開用の表の定義に沿って、内部の表を使う形に書き換える',
 '計画を実行し、必要なページをバッファから読む',
];
export const databasePlanCards=[
 'どの正しい計画も、同じ条件で同じ行を返す',
 '索引があれば、どんな問い合わせでも必ずページを読む回数が減る',
 'この問い合わせでは、種類と数量を合わせて探せる索引のほうが読むページが少ない',
 '検索条件がゆるい場合は、最初からすべてのページを読む方が少なく済むこともある',
];
export const databaseBufferCards=[
 '必要なページがバッファにあれば、そこから読める',
 'バッファにページを置くことが、その注文の変更を確定する操作に当たる',
 'バッファになければ保存先から読み込み、場所がいっぱいなら古いページを外すことがある',
 '同じ処理の２回目でも、前に読んだページが残っているかで読み込み回数が変わる',
];
export const databaseJournalCards=[
 '在庫を変更してから注文の記録に失敗した場合、在庫だけを減らしたまま確定する',
 '在庫の引き当てと注文記録を一つの取引としてまとめる',
 '注文が記録できないときは、途中の在庫変更も取り消す',
 '保存先やバッファへの読み書きと、注文の取引を確定する判断は役割が違う',
];
export const databaseIndependenceCards=[
 'ページの置き方や索引を変えても、同じ表と条件から同じ結果を返せる',
 '台帳を複数の表に分けても、窓口には同じ列名と意味の表を見せられる',
 '窓口の表が同じなら、内部の索引や計画も必ず同じになる',
 '窓口が必要な列名や値の意味まで変えると、既存の問い合わせは影響を受ける',
];

const townNames={E:'東の村',W:'西の村',N:'北の村'};
const receipts=[
 [1,'E','薬草',12],[2,'W','布',3],[3,'E','薬草',9],[4,'N','薬草',11],
 [5,'W','茶',14],[6,'N','薬草',13],[7,'E','茶',7],[8,'W','薬草',4],
 [9,'W','布',6],[10,'N','薬草',7],[11,'W','茶',8],[12,'E','薬草',9],
];
const flatRecords=receipts.map(([id,town,kind,quantity])=>({id,town:townNames[town],kind,quantity}));
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const requiredOrder=[1,3,2,4,0];
const publicColumns=['id','town','kind','quantity'];
const planNames={scan:'全ページを読む',kind:'種類の索引を使う',combined:'種類と数量の索引を使う'};

export function herbalView(layout){
 if(layout==='flat')return flatRecords.map(row=>({...row}));
 return receipts.map(([id,town,kind,quantity])=>({id,town:townNames[town],kind,quantity}));
}

export function checkLedgerRequest(columns,min){
 if(columns.some(column=>!publicColumns.includes(column)))return '窓口に存在しない列';
 if(!Number.isSafeInteger(min)||min<0)return '数量の条件は０以上の整数';
 return '';
}

export function ledgerAccessPlan(mode,rows,kind,min){
 const page=id=>Math.floor((id-1)/2)+1;
 const candidates=mode==='scan'?rows:rows.filter(row=>row.kind===kind&&(mode==='kind'||row.quantity>=min));
 const visits=[...new Set(candidates.map(row=>page(row.id)))];
 if(mode!=='scan')visits.unshift('index');
 return {visits,candidates,returned:candidates.filter(row=>row.kind===kind&&row.quantity>=min)};
}

export function ledgerReadPages(visits,oldestFirst,capacity){
 const cache=[...oldestFirst],reads=[];
 for(const page of visits){
  const previous=cache.indexOf(page);
  if(previous<0)reads.push(page);
  else cache.splice(previous,1);
  cache.push(page);
  if(cache.length>capacity)cache.shift();
 }
 return {reads,cache};
}

export function ledgerReservation(stock,quantity,orderWritten){
 if(quantity>stock||!orderWritten)return {stock,orders:[],committed:false};
 return {stock:stock-quantity,orders:[quantity],committed:true};
}

function describeResults(rows){
 return rows.map(({id,town,quantity})=>'札 '+id+'、'+town+'、'+quantity+' 束').join(' ／ ');
}

export function runDatabaseComponents(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  '解析器は問い合わせの形、札が指す場所、値の種類を調べます。書き換えは、公開用の表を内部の表に読み替えます。',
  '計画器は読み取り方や結び付け方を選び、実行器がそれを進めます。',
  'バッファ管理は使うページの写しを作業場所で持ち、保存管理は保存先のページや索引の読み書きを担当します。',
  '取引管理は、複数の変更を一緒に確定したり、失敗した変更を戻したりします。',
 ]};
}

export function runDatabaseOrder(choice){
 const rows=herbalView('split'),valid=ledgerAccessPlan('combined',rows,'薬草',10);
 const ok=choice.length===requiredOrder.length&&requiredOrder.every((index,step)=>choice[step]===index);
 return {ok,lines:[
  '解析。公開用の表に「届け先」に当たる列と数量の列があります。もし「棚の色」を求めると「'+
   checkLedgerRequest(['shelfColor'],10)+'」で止まります。',
  '書き換え。配達札の村番号から、村の表の名前を取り出す形に変えます。',
  '計画。種類と数量の両方に使える索引を選びます。',
  '実行。索引のページと配達札の '+valid.visits.slice(1).join('・')+' 番のページを読み、必要な列をそろえます。',
  '返却。結果は '+describeResults(valid.returned)+'。',
 ]};
}

export function runDatabasePlans(choice){
 const rows=herbalView('split');
 const lines=[10,0].flatMap(min=>Object.entries(planNames).map(([mode,name])=>{
  const plan=ledgerAccessPlan(mode,rows,'薬草',min);
  return '薬草 '+min+' 束以上で「'+name+'」。候補 '+plan.candidates.length+' 件、読むページ '+plan.visits.length+
   ' 枚、返す札 '+plan.returned.map(row=>row.id).join('・')+'。';
 }));
 return {ok:exact(choice,[0,2,3]),lines:[...lines,
  'この模型では索引の読み込みに１ページかかります。候補が多くて全ページを読むときは、その分だけ余計に読みます。',
 ]};
}

export function runDatabaseBuffer(choice){
 const rows=herbalView('split');
 const lines=['scan','combined'].map(mode=>{
  const {visits}=ledgerAccessPlan(mode,rows,'薬草',10);
  const first=ledgerReadPages(visits,[],4),second=ledgerReadPages(visits,first.cache,4);
  return planNames[mode]+'。１回目の保存先からの読み込みは '+first.reads.length+' 枚、２回目は '+second.reads.length+' 枚。';
 });
 return {ok:exact(choice,[0,2,3]),lines:[
  '作業場所には４ページまで置け、使っていない期間が最も長いページから外します。',...lines,
  '索引と３つのデータページが残っていると、同じ問い合わせは保存先を読み直さなくて済みます。',
 ]};
}

export function runDatabaseJournal(choice){
 const results=[false,true].map(orderWritten=>{
  const {stock,orders,committed}=ledgerReservation(12,4,orderWritten);
  return '４束を引き当て、注文記録に'+(orderWritten?'成功':'失敗')+'。'+(committed?'取引を確定':'取引を取り消し')+
   '、公開する在庫 '+stock+' 束、確定した注文 '+orders.length+' 件。';
 });
 return {ok:exact(choice,[1,2,3]),lines:[...results,
  '取引管理は、在庫と注文の両方がそろったときだけ、ほかの窓口に確定した変更を見せます。',
 ]};
}

export function runDatabaseIndependence(choice){
 const before=ledgerAccessPlan('scan',herbalView('flat'),'薬草',10),after=ledgerAccessPlan('combined',herbalView('split'),'薬草',10);
 return {ok:exact(choice,[0,1,3]),lines:[
  '前の内部台帳には各札に村名があります。新しい台帳は札に村番号だけを置き、別の村の表から名前を結び付けます。',
  '窓口には前と同じ列を出すビューを用意します。前の結果は '+describeResults(before.returned)+'。',
  '新しい結果は '+describeResults(after.returned)+'。表の内訳と読み取り方を変えても、窓口からは同じ問い合わせで使えます。',
  '窓口で表示する列名や値の意味を変更する場合は、既存の利用がどこに依存しているか確かめます。',
 ]};
}
