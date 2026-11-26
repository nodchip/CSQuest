import {attributeClosure} from './fd-closure.js';

export const parcelAttributes=[[1,'札番号'],[2,'村番号'],[4,'薬草'],[8,'村名'],[16,'束数']];
const columns=parcelAttributes;
const allColumns=31;
const bits=columns.map(([bit])=>bit);
const [R,V,H,N,Q]=bits;
const rule=(left,right)=>({left,right});
const show=mask=>columns.filter(([bit])=>mask&bit).map(([,name])=>name).join('・')||'なし';
const ruleText=rules=>rules.map(({left,right})=>show(left)+' → '+show(right)).join(' ／ ');
const covers=(set,subset)=>(set&subset)===subset;
const closure=(mask,rules)=>attributeClosure(mask,rules,allColumns);

export const parcelColumns=show(allColumns);
export const parcelRules=[
 rule(R,V|H),rule(R,Q),rule(V,N),rule(R,N),rule(R|V,H),rule(V|H,R),
];
export const parcelRuleText=ruleText(parcelRules);
const reducedRules=[rule(R,V|H|Q),rule(V,N),rule(V|H,R)];
const missingRule=[rule(R,V|H|Q),rule(V|H,R)];
const strongerRules=[rule(R,V|H|Q),rule(V,N),rule(V,R)];
export const parcelCovers=[missingRule,reducedRules,parcelRules,strongerRules];
export const coverCards=parcelCovers.map(ruleText);

const parcelRows=[
 ['P1','E','薄荷','東の村',5],
 ['P2','E','セージ','東の村',2],
 ['P3','W','薄荷','西の村',5],
 ['P4','E','樹皮','西の村',4],
];
const pairs=[[0,1],[1,3],[0,2],[2,3]];
export const counterexampleCards=pairs.map(pair=>pair.map(index=>parcelRows[index].join('・')).join(' ／ '));
export const closureCards=['村名','村番号・村名','村番号・薬草・村名','札番号・村番号・薬草・村名・束数'];
const keyCandidates=[V|H,R|Q,V,R,V|H|N];
export const parcelKeyCards=keyCandidates.map(show);
export const referenceCards=[
 '村番号は、別の表を参照するので配達台帳でも１行を特定できる',
 '村番号は、村の表を参照する。同じ村には薬草ごとの複数の配達札を作れる',
 '村番号は、配達台帳で重複するため村の表を参照できない',
];

export function parcelCounterexample(index){
 const [first,second]=pairs[index].map(i=>parcelRows[i]);
 return {sameTown:first[1]===second[1],sameTownName:first[3]===second[3]};
}

export function parcelClosure(start,rules=parcelRules){
 return closure(start,rules);
}

export function parcelKeyType(mask){
 if(closure(mask,parcelRules)!==allColumns)return '一意に決められない';
 return bits.some(bit=>(mask&bit)&&closure(mask&~bit,parcelRules)===allColumns)?'スーパーキーだが最小ではない':'候補キー';
}

export function parcelCandidateKeys(){
 return Array.from({length:allColumns+1},(_,mask)=>mask).filter(mask=>parcelKeyType(mask)==='候補キー');
}

export function inspectParcelCover(rules){
 const witness=Array.from({length:allColumns+1},(_,mask)=>mask).find(mask=>closure(mask,rules)!==closure(mask,parcelRules));
 const hasDuplicateLeft=new Set(rules.map(({left})=>left)).size!==rules.length;
 const hasExtraneous=rules.some(({left,right},index)=>bits.some(bit=>{
  if((left&bit)&&covers(closure(left&~bit,rules),right))return true;
  if(!(right&bit))return false;
  const replacement=rules.map((item,i)=>i===index?rule(left,right&~bit):item);
  return Boolean(closure(left,replacement)&bit);
 }));
 return {witness,hasDuplicateLeft,hasExtraneous,canonical:witness===undefined&&!hasDuplicateLeft&&!hasExtraneous};
}

const needOne={ok:false,lines:['試す札を１枚選びましょう。']};

export function runParcelCounterexample(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{sameTown,sameTownName}=parcelCounterexample(index);
 return {ok:sameTown&&!sameTownName,lines:[
  counterexampleCards[index],
  '村番号は'+(sameTown?'同じ':'異なる')+'、村名は'+(sameTownName?'同じ':'異なる')+'値です。',
  '村番号が同じなのに村名が異なる２行があれば、村番号 → 村名 に違反します。今の行がすべて一致しても、それだけで将来のすべての行に成り立つとは判断できません。',
 ]};
}

function traceParcelAttributes(start){
 let known=start,previous;
 const changes=[];
 do{
  previous=known;
  for(const {left,right} of parcelRules){
   if(covers(known,left)&&!covers(known,right)){
    known|=right;
    changes.push(show(left)+' → '+show(right)+' を使うと、分かった列は '+show(known)+'。');
   }
  }
 }while(known!==previous);
 return changes;
}

export function runParcelClosure(choice){
 if(choice.length!==1)return needOne;
 const actual=parcelClosure(V);
 return {ok:closureCards[choice[0]]===show(actual),lines:[
  '村番号から始めます。',...traceParcelAttributes(V),
  'これ以上当てはまる規則がないので、分かる列の集まり（閉包）は '+show(actual)+' です。',
  '村番号と薬草の組から始めると、札番号が決まり、続けて束数と村名も決まります。',
 ]};
}

export function runParcelKeys(choice){
 const candidates=parcelCandidateKeys(),required=choice.map(index=>keyCandidates[index]);
 return {ok:required.length===candidates.length&&candidates.every(mask=>required.includes(mask)),lines:[
  ...required.map(mask=>show(mask)+' の閉包は '+show(parcelClosure(mask))+'。'+parcelKeyType(mask)+'。'),
  'すべての列が決まる組がスーパーキーです。さらにどの列を除いても全列が決まらなくなる組が候補キーです。',
  '札番号だけで全列が決まります。村番号だけでは薬草が決まらず、薬草だけでは村番号が決まりません。２つを合わせると札番号が決まります。',
 ]};
}

export function runParcelReference(choice){
 if(choice.length!==1)return needOne;
 const townCodes=new Set(['E','W']),requested=[...parcelRows.slice(0,3),['P4','Q','樹皮','丘の村',4]];
 const valid=requested.filter(row=>townCodes.has(row[1]));
 return {ok:choice[0]===1,lines:[
  '村の表にある村番号　'+[...townCodes].join('・')+'。どれかの村を参照する配達札は '+valid.length+' 枚あります。',
  '村番号 E の配達札は '+valid.filter(row=>row[1]==='E').length+' 枚あり、同じ村を参照できます。村の表にない Q を参照する札 P4 は拒否します。',
  '外部キーは別の表などへの参照を確かめます。主キーに選んだ札番号は自分の表で一意で、未記入にできません。',
 ]};
}

export function runParcelCover(choice){
 if(choice.length!==1)return needOne;
 const rules=parcelCovers[choice[0]],result=inspectParcelCover(rules),{witness}=result;
 return {ok:result.canonical,lines:[
  '選んだ規則　'+ruleText(rules)+'。',
  witness===undefined?'すべての出発点から決まる列が元と同じです。':
   show(witness)+' から出発すると、元では '+show(parcelClosure(witness))+'、選んだ規則では '+show(parcelClosure(witness,rules))+' です。',
  result.hasExtraneous?'外しても結果が変わらない列があります。':'不要な列は見つかりません。',
  result.hasDuplicateLeft?'左側が同じ規則は、右側をまとめられます。':'左側が重複する規則はありません。',
  '正準被覆は元と同じ従属性を導ける、不要な列や規則を省いた表し方です。ここでは左側が同じ規則の右側をまとめます。',
 ]};
}
