import {anomalyRun} from './ledger-anomalies.js';
import {attributeClosure,decompositionResult,normalFormResult} from './fd-closure.js';
import {parcelAttributes,parcelClosure,parcelRules} from './valley-ledger-keys.js';

const allParcels=31;
const [id,town,herb,name,amount]=parcelAttributes.map(([bit])=>bit);
const attributesIn=mask=>parcelAttributes.filter(([bit])=>mask&bit);
const show=mask=>attributesIn(mask).map(([,label])=>label).join('・')||'なし';
const subset=(small,large)=>(small&large)===small;
const parcelRows=[
 ['P1','E','薄荷','東の村',5],['P2','E','セージ','東の村',2],['P3','W','薄荷','西の村',4],
];
const layouts=[
 [id|town|herb|amount,herb|name],
 [town|name,id|town|herb|amount],
 [id|town|name,id|herb|amount],
];
export const parcelLayoutCards=layouts.map(([left,right])=>'表１（'+show(left)+'） ／ 表２（'+show(right)+'）');
export const parcelNormalCards=['第３正規形（3NF）','第１正規形（1NF）','ボイス・コッド正規形（BCNF）','第２正規形（2NF）'];
const abbreviations=['3NF','1NF','BCNF','2NF'];

export const parcelAnomalyCards=[
 '名前を１か所だけ直すと、同じ講座が違う名前で記録される',
 '登録者がいない講座でも、同じ台帳にすぐ追加できる',
 '登録者欄が必須だと、誰も登録していない講座そのものを追加できない',
 '最後の登録を消すと、講座そのものの記録も消える',
];
export const parcelAtomicCards=[
 '一つの薬草欄に、村のすべての薬草の一覧を入れる',
 '一つの行に一種類の薬草を置き、村番号と薬草の組ごとに札を作る',
 '一つの数の欄に、その村のすべての薬草の束数の一覧を入れる',
];

const shelfRules=(1<<5)|(1<<6);
const shelfLayouts=[
 {first:3,second:5},
 {first:6,second:5},
 {first:3,second:6},
];
export const shelfLayoutCards=[
 '村・薬草 ／ 村・棚',
 '薬草・棚 ／ 村・棚',
 '村・薬草 ／ 薬草・棚',
];

function projectRules(part){
 const rules=[];
 for(let left=0;left<=allParcels;left++){
  if(!subset(left,part))continue;
  const right=parcelClosure(left)&part&~left;
  if(right)rules.push({left,right});
 }
 return rules;
}

export function parcelLayout(index){
 const parts=layouts[index],shared=parts[0]&parts[1],commonClosure=parcelClosure(shared);
 const combinedRules=parts.flatMap(projectRules);
 const missing=parcelRules.filter(({left,right})=>!subset(right,attributeClosure(left,combinedRules,allParcels)));
 const lossless=parts.some(part=>subset(part,commonClosure));
 return {parts,shared,commonClosure,lossless,missing};
}

export function parcelLayoutRows(index){
 const parts=layouts[index],shared=parts[0]&parts[1];
 const projected=parts.map(part=>{
  const selected=parcelRows.map(row=>Object.fromEntries(row.flatMap((value,column)=>{
   const [bit]=parcelAttributes[column];
   return part&bit?[[bit,value]]:[];
  })));
  return [...new Map(selected.map(row=>[JSON.stringify(row),row])).values()];
 });
 const [left,right]=projected;
 const joined=left.flatMap(first=>right.filter(second=>attributesIn(shared).every(([bit])=>first[bit]===second[bit]))
  .map(second=>parcelAttributes.map(([bit])=>first[bit]??second[bit])));
 const known=new Set(parcelRows.map(row=>JSON.stringify(row)));
 return {projected,joined,spurious:joined.filter(row=>!known.has(JSON.stringify(row)))};
}

export function shelfNormalForm(){
 return normalFormResult({rules:shelfRules,guess:null,checked:false});
}
export function shelfLayout(index){
 const {first,second}=shelfLayouts[index];
 const outcome=decompositionResult({rules:shelfRules,first,second,lossless:null,preserved:null,checked:false});
 const labels=['村','薬草','棚'];
 const names=mask=>labels.filter((_,i)=>mask&(1<<i)).join('・')||'なし';
 const forms=[first,second].map(part=>{
  for(let left=0;left<8;left++){
   if(!subset(left,part))continue;
   const known=attributeClosure(left,[{left:3,right:4},{left:4,right:2}])&part;
   if(known!==left&&known!==part)return 'BCNF に違反';
  }
  return 'BCNF';
 });
 return {...outcome,forms,names};
}

const needOne={ok:false,lines:['試す札を１枚選びましょう。']};
export function runParcelAnomalies(choice){
 const cases=[['update','星の講座の名前を変える'],['insert','登録者がいない月の講座を作る'],['delete','太陽の講座の最後の登録を取り消す']];
 const reports=cases.map(([operation,label])=>{
  const single=anomalyRun('combined',operation),split=anomalyRun('split',operation);
  return label+'。元の一枚の台帳は '+single.rows.join(' ／ ')+'。分けた後の講座台帳は '+split.courses.join(' ／ ')+'。';
 });
 return {ok:choice.length===3&&[0,2,3].every(index=>choice.includes(index)),lines:[...reports,
  '講座名を一度だけ保存すれば、書き直しの食い違いを減らせます。登録と講座を分ければ、登録者がいない講座も追加したり残したりできます。',
 ]};
}

export function runParcelAtomic(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 const lines=[
  '村 E の薬草欄は ［薄荷、セージ］ になり、一覧が１つの欄に残っています。',
  '村 E・薄荷・5 ／ 村 E・セージ・2。各行の各欄は一つの値です。',
  '村 E の束数欄は ［5、2］ になり、一覧が１つの欄に残っています。',
 ];
 return {ok:index===1,lines:[lines[index],'ここでは、薬草と束数を１件ずつ検索できる値として扱います。１つの欄にその一覧を置けば、１件ずつ別の行として扱う表の第１正規形を満たしません。']};
}

export function runParcelNormal(choice){
 if(choice.length!==1)return needOne;
 return {ok:abbreviations[choice[0]]==='1NF',lines:[
  '５列はどの欄も一つの値です。候補キーは札番号と村番号・薬草です。',
  '村名はどの候補キーにも入りません。村番号・薬草の一部分である村番号だけで村名が決まります。',
  '候補キーの一部分が、キーに入らない列を決めるので第２正規形を満たしません。この表は第１正規形です。',
 ]};
}

export function runParcelLayout(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{shared,commonClosure,lossless,missing}=parcelLayout(index),{joined,spurious}=parcelLayoutRows(index);
 return {ok:lossless&&missing.length===0,lines:[
  '選んだ分け方　'+parcelLayoutCards[index]+'。共通の列 '+show(shared)+' から決まるのは '+show(commonClosure)+'。',
  '結合すると '+joined.length+' 行。'+(spurious.length?'元の台帳になかった行　'+spurious.map(row=>row.join('・')).join(' ／ '):'この記録ではすべて元の行です。'),
  lossless?'共通の列で片方の表の全列が決まるので、どの合法な台帳でも元の行が正しく復元できます。':'共通の列でどちらの表も決まりません。この分け方は無損失といえません。',
  missing.length?'各表で分かる規則だけでは導けない規則　'+missing.map(({left,right})=>show(left)+' → '+show(right)).join(' ／ ')+'。':
   '各表で分かる規則を合わせると、元の規則がすべて導けます。',
 ]};
}

export function runSingleKeyNormal(choice){
 if(choice.length!==1)return needOne;
 const result=normalFormResult({rules:(1<<0)|(1<<3),guess:null,checked:false});
 return {ok:abbreviations[choice[0]]===result.highest,lines:[
  'この表の列は札番号・村番号・村名です。候補キーは札番号だけです。',
  '唯一の候補キーは１列なので、その一部に依存する列はありません。第２正規形を満たします。',
  '村番号だけで村名が決まります。村番号はスーパーキーではなく、村名は候補キーに入らないので第３正規形を満たしません。',
 ]};
}

export function runShelfNormal(choice){
 if(choice.length!==1)return needOne;
 const result=shelfNormalForm();
 return {ok:abbreviations[choice[0]]===result.highest,lines:[
  '候補キーは村・薬草と村・棚。どの列も少なくとも一つの候補キーに入ります。',
  '棚だけで薬草が決まります。棚は全列を決めるスーパーキーではないので、BCNF に違反します。',
  '決まる列である薬草は候補キーに入るので、この規則があっても第３正規形を満たします。',
 ]};
}

export function runShelfLayout(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,result=shelfLayout(index);
 return {ok:result.lossless&&result.forms.every(form=>form==='BCNF'),lines:[
  '選んだ分け方　'+shelfLayoutCards[index]+'。共通の列 '+result.names(result.shared)+' から '+result.names(result.closure)+' が決まります。',
  '分けた表は '+result.forms.join(' ／ ')+'。'+(result.lossless?'結合で元の行を復元できます。':'結合で元の行を復元できる保証がありません。'),
  result.preserved?'独立した表の規則で、元の規則も守れます。':
   '独立した表の規則だけでは、'+result.missing.map(({left,right})=>result.names(left)+' → '+result.names(right)).join('、')+' を確認できません。',
  '二つの表とも BCNF にして無損失に分けても、元の規則を守るには結合して確認する場合があります。',
 ]};
}
