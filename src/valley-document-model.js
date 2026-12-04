const records=[
 {village:'東',herb:'薄荷',count:5},
 {village:'東',herb:'セージ',count:2},
 {village:'西',herb:'薄荷',count:3},
];
const documents=[
 {village:'東',deliveries:[{herb:'薄荷',count:5},{herb:'セージ',count:2}],note:'受け取り済み'},
 {village:'西',deliveries:[{herb:'薄荷',count:3}],carrier:'伝令'},
];
const reportText='東に着いた。薄荷は五束。向こうで受領した。';

export const dataKindCards=[
 '表には決まった欄があり、控えには村名や配達明細の欄がある。報告文は自由に書く',
 '表には決まった欄がある。控えは自由に書き、報告文には決まった欄がある',
 '見出しを付ければ、表、控え、報告文をすべて同じ欄で読める',
];
export const documentStoreCards=[
 'すべての村の配達明細を、一冊の控えにまとめる',
 '村ごとに一冊の控えを作り、その村の配達明細を載せる',
 '薬草ごとに一冊の控えを作り、届いた村と束数を載せる',
];
export const keyedCards=[
 'どちらの控えにも「配達」という同じ見出しを付ける',
 'どちらの控えにも「東の村」という同じ見出しを付ける',
 '控え番号を見出しにし、番号ごとに1枚ずつ置く',
];
export const documentFitCards=[
 '村ごとの控えを、村での確認にも全村の集計にも使う',
 '村での確認には村ごとの控えを使う。全村の集計では村の表と配達明細の表を照らし合わせる',
 '村での確認には全村の明細表を使い、全村の集計には村ごとの控えを使う',
];

export const nestedSchemaCards=[
 '外側の村名（village）と配達一覧（deliveries）を必須にする',
 '各配達では薬草名（herb）と束数（count）を必須にする',
 '束数は0以上の整数にする',
 '備考（note）は任意。あれば文字にする',
 '備考（note）を必須にする',
 '配達一覧は必ず1件以上にする',
];
export const modelSamples=[
 ['同じ村に2件、備考あり',documents[0]],
 ['備考なしで伝令名あり',documents[1]],
 ['配達が0件', {village:'東',deliveries:[]}],
 ['村名がない', {deliveries:[]}],
 ['配達一覧がない', {village:'東'}],
 ['配達一覧が配列でない', {village:'東',deliveries:{herb:'薄荷',count:0}}],
 ['1件の薬草名がない', {village:'東',deliveries:[{count:0}]}],
 ['2件目に束数がない', {village:'東',deliveries:[{herb:'薄荷',count:0},{herb:'セージ'}]}],
 ['束数が負', {village:'東',deliveries:[{herb:'薄荷',count:-1}]}],
 ['束数が小数', {village:'東',deliveries:[{herb:'薄荷',count:1.5}]}],
 ['束数が文字の「2」', {village:'東',deliveries:[{herb:'薄荷',count:'2'}]}],
 ['備考が数値', {village:'東',deliveries:[],note:2}],
 ['備考が NULL', {village:'東',deliveries:[],note:null}],
 ['束数が0の配達', {village:'東',deliveries:[{herb:'薄荷',count:0}]}],
];
const expectedSamples=[true,true,true,false,false,false,false,false,false,false,false,false,false,true];

export function nestedDocumentSchema(choice){
 const item={type:'object',properties:{herb:{type:'string'}}};
 if(choice.includes(1))item.required=['herb','count'];
 if(choice.includes(2))item.properties.count={type:'integer',minimum:0};
 const deliveries={type:'array',items:item};
 if(choice.includes(5))deliveries.minItems=1;
 const required=choice.includes(0)?['village','deliveries']:[];
 if(choice.includes(4))required.push('note');
 const properties={village:{type:'string'},deliveries};
 if(choice.includes(3))properties.note={type:'string'};
 const schema={$schema:'https://json-schema.org/draft/2020-12/schema',type:'object',properties};
 if(required.length)schema.required=required;
 return schema;
}

function schemaProblems(schema,value,path='記録'){
 const allowed={
  object:x=>x!==null&&typeof x==='object'&&!Array.isArray(x),
  array:Array.isArray,
  string:x=>typeof x==='string',
  integer:Number.isInteger,
 };
 if(!allowed[schema.type](value)){
  const label={object:'名前と値の組',array:'一覧',string:'文字',integer:'整数'}[schema.type];
  return [path+' は'+label+'にします。'];
 }
 if(schema.type==='array'){
  if(schema.minItems&&value.length<schema.minItems)return [path+' は1件以上にします。'];
  return value.flatMap((item,i)=>schemaProblems(schema.items,item,path+' の '+(i+1)+'件目'));
 }
 if(schema.type==='object'){
  const missing=(schema.required??[]).filter(key=>!Object.hasOwn(value,key));
  return [...missing.map(key=>path+' に '+key+' がありません。'),
   ...Object.entries(schema.properties).flatMap(([key,child])=>Object.hasOwn(value,key)?schemaProblems(child,value[key],path+' の '+key):[])];
 }
 if(schema.type==='integer'&&value<schema.minimum)return [path+' は0以上にします。'];
 return [];
}

export function nestedSchemaResults(choice){
 const schema=nestedDocumentSchema(choice);
 return modelSamples.map(([label,value])=>({label,issues:schemaProblems(schema,value)}));
}

export const documentCrudCards=[
 'その控え番号で読む（Read）',
 'その控えを削除する（Delete）',
 '新しい控えを0束で作る（Create）',
 '同じ控えの束数を2に変更する（Update）',
 '削除を確かめるため同じ番号で再び読む（Read）',
];
export function documentCrudTrial(choice){
 const entryId='P4',entries=new Map(),values=[];
 const operations=[
  ()=>entries.has(entryId)?'P4 は '+entries.get(entryId)+' 束。':'P4 は見つかりません。',
  ()=>entries.delete(entryId)?'P4 を削除しました。':'削除する控えがありません。',
  ()=>{entries.set(entryId,0);return 'P4 を0束で作りました。';},
  ()=>{if(!entries.has(entryId))return '更新する控えがありません。';entries.set(entryId,2);return 'P4 を2束に変更しました。';},
  ()=>entries.has(entryId)?'P4 はまだ '+entries.get(entryId)+' 束あります。':'P4 は見つかりません。',
 ];
 for(const step of choice)values.push(operations[step]());
 return values;
}

const needOne={ok:false,lines:['試す札を1枚選びましょう。']};
export function runDataKinds(choice){
 if(choice.length!==1)return needOne;
 return {ok:choice[0]===0,lines:[
  '決まった列の行　'+Object.values(records[0]).join('・')+'。全行で同じ列を使います。',
  '東の村の控えには、薄荷5束とセージ2束が別々の明細に載っています。備考には「受け取り済み」とあります。',
  '自由な報告文　「'+reportText+'」。「薄荷」と「五束」は読めますが、表の束数の列と同じ方法では合計できません。',
  '構造化は固定の項目、半構造化は項目名や木構造、非構造化は自由な文章などとして扱います。',
 ]};
}

export function runDocumentStore(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 const scopes=[
  [{deliveries:records}],documents,
  [...new Set(records.map(row=>row.herb))].map(herb=>({herb,deliveries:records.filter(row=>row.herb===herb)})),
 ];
 const examined=index===1?scopes[index].filter(doc=>doc.village==='東'):scopes[index];
 const scanned=examined.flatMap(doc=>doc.deliveries),deliveries=scanned.filter(row=>index===1||row.village==='東');
 return {ok:index===1,lines:[
  'この模型で東の村の配達を読むと、開く文書は '+examined.length+' 件、読む明細は '+scanned.length+' 件。',
  '取り出せた配達　'+deliveries.map(row=>row.herb+' '+row.count+'束').join('・')+'。',
  '一緒に読む少数の明細は、一つの文書に入れるとそのまま取り出せます。明細が際限なく増える場合や、別の記録から何度も参照する場合は、分けて参照する方法もあります。',
 ]};
}

export function runKeyedStorage(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 const keys=index===0?['配達','配達']:index===1?['東','東']:['P1','P2'];
 const store=new Map(keys.map((key,i)=>[key,records[i]]));
 const receipt=store.get('P2');
 return {ok:index===2,lines:[
  '付けた見出しは「'+keys.join('」「')+'」です。保存できた控えは '+store.size+' 件です。',
  '見出し「P2」で探すと、'+(receipt?receipt.village+'の村の'+receipt.herb+' '+receipt.count+'束の控えが見つかりました。':'控えが見つかりませんでした。'),
  'キーと値の組では、一意なキーから値を取得します。文書型の保存では、文書の中の項目も条件として使える場合があります。',
 ]};
}

export function runNestedSchema(choice){
 const results=nestedSchemaResults(choice);
 return {ok:results.every(({issues},i)=>(issues.length===0)===expectedSamples[i]),lines:[
  '選んだ決まりで、届いた控えを1件ずつ確認しました。',
  ...results.map(({label,issues})=>label+' → '+(issues.length?issues.join(' '):'受け付けました。')),
  '必須は欄があること、型は欄の値の種類を確かめます。任意の備考でも値があれば型を確認します。配列の中の各明細にも規則が働きます。',
 ]};
}

export function villageMintSummary(){
 const result=[];
 for(const {village,deliveries} of documents){
  const count=deliveries.filter(row=>row.herb==='薄荷').reduce((sum,row)=>sum+row.count,0);
  result.push([village,count]);
 }
 return result;
}

export function runDocumentFit(choice){
 if(choice.length!==1)return needOne;
 return {ok:choice[0]===1,lines:[
  '村ごとの表示。文書なら村と明細を一度に読みます。分けた表なら、その村の行を結合するか別に取得し、表示用に明細をまとめます。',
  '全村の集計。関係モデルなら村の表と配達の表を村番号でつなぎます。JSON なら各村の deliveries をたどります。薄荷の集計は '+villageMintSummary().map(([village,count])=>village+' '+count+'束').join('・')+'。',
  '文書型でも照会や集計を行える製品があります。頻繁に一緒に読む単位、横断する照会、重複と更新が必要な場所を基準に選びます。',
 ]};
}

export function runDocumentCrud(choice){
 const correct=[2,0,3,1,4];
 return {ok:choice.length===correct.length&&choice.every((step,i)=>step===correct[i]),lines:[
  ...documentCrudTrial(choice),
  '作成・読取り・更新・削除の4操作で、番号から控えを管理します。更新と削除は、番号に対応する控えがあるかを確認します。',
 ]};
}
