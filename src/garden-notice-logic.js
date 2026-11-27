import {truthInputs} from './normal-forms.js';
import {domainLogicValue} from './logic-domains.js';

export const noticeImplies=(a,b)=>!a||b;

export function deliveryTruth(){
 return truthInputs.flatMap(([p,q])=>[0,1].map(r=>[`${p}${q}${r}`,Boolean((p||q)&&!r)]));
}

export function keeperQuantifiers(rows){
 return {
  each:rows.every(row=>row.some(Boolean)),
  shared:rows[0].some((_,column)=>rows.every(row=>row[column])),
  unserved:rows.flatMap((row,index)=>row.some(Boolean)?[]:[index]),
 };
}

const keepers=[[true,false],[false,true]];
const extended=[...keepers,[false,false]];
const named=domainLogicValue(3,3);
const reportRows=[['北','あり','なし'],['南','なし','あり']];
const ternaryRows=deliveryTruth().map(([input,value])=>[input,value?'真':'偽']);

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const noticeLogicTrials={
 wording:trial([
  'P ∧ Q ∧ ¬R。水路と門の両方が使えるときだけ',
  '(P ∨ Q) ∧ ¬R。水路または門の少なくとも一方が使え、長雨はない',
  'P ∨ (Q ∧ ¬R)。水路が使えるなら長雨でもよい',
 ],1,index=>({lines:[
  ['「少なくとも一方」は両方を要求しません。水路だけ使える日も対象です。','二つの経路を「または」で結び、できた全体を長雨でない条件と「かつ」で結びます。','長雨でないことはどちらの経路にも必要です。かっこの位置で条件の効く範囲が変わります。'][index],
  '∨ はどちらか一方が真でも両方が真でも真。∧ は両方が真のとき真。¬ は真偽を反転します。この条件では長雨が真なら、経路の状態にかかわらず配達できません。',
 ]})),
 implication:trial([
  'P が真で Q が偽の行だけで、P→Q は偽。P が偽ならいずれの Q でもこの含意は真',
  'P が偽なら Q も偽にする規則なので、P が偽で Q が真なら矛盾',
  'P と Q の組のうち、P と Q が等しくない行ではいつでも偽',
 ],0,index=>({lines:[
  ['「P なら Q」に反するのは、P が成り立ったのに Q が成り立たなかった場合です。','前提が成り立たない場合に Q がどうなるかは、この条件だけでは求められません。','二つの値が等しいかどうかを調べる同値と、片方向の含意を区別します。'][index],
  'P→Q は ¬P ∨ Q と同じです。どちら向きの含意も真であることを求めるときは P↔Q と書きます。',
 ],plot:{caption:'含意と同値の真理値表',columns:['P,Q','含意','同値'],rows:truthInputs.map(([p,q])=>[p+','+q,noticeImplies(p,q)?'真':'偽',p===q?'真':'偽'])}})),
 forms:trial([
  '選言標準形は P ∨ Q。連言標準形は ¬R だけ',
  '選言標準形は (P ∧ Q) ∨ ¬R。連言標準形は P ∧ Q ∧ R',
  '選言標準形は (P ∧ ¬R) ∨ (Q ∧ ¬R)。連言標準形は (P ∨ Q) ∧ ¬R',
 ],2,index=>({lines:[
  ['経路条件の前に、長雨でないことも必要です。一つの条件だけを残せません。','最初の式は経路がどちらも閉じていても、雨がなければ真になります。二番目の式は水路だけが使えて雨がないときに偽になります。','D と同じ真理値を返します。選言標準形では「かつ」で作った項を「または」で結び、連言標準形では「または」で作った節を「かつ」で結びます。'][index],
  'P,Q,R の順で真１、偽０と書くと、D が真の行は 010、100、110。真の行ごとに三つの条件を「かつ」で作ってから「または」で結ぶ形でも表せます。偽の行を一つずつ除く節を作って「かつ」で結ぶ方法もあります。',
 ],plot:{caption:'配達条件 D の真理値表',columns:['PQR','D'],rows:ternaryRows}})),
 quantifiers:trial([
  '∃y ∀x C(x,y)。一人の係がどの村にも入るという意味なので、村ごとに係が違っても成り立つ',
  '∀x ∃y C(x,y)。どの村 x にも係 y がいるが、村ごとに別の係でもよい',
  '∃x ∃y C(x,y)。どこかで一つ担当が決まれば、全ての村に係がいることになる',
 ],1,index=>({lines:[
  ['先に係を一人選ぶと、全ての村を同じ人が担当できるかを調べます。','先に村を指定するので、その村ごとに担当を選べます。','どこか一つの村で担当がいる条件では、他の村の担当まで確かめられません。'][index],
  'x の範囲は村、y は係の候補。C(x,y) は y が x の担当という意味です。北はミナ、南はハルだけが担当する表では、村ごとに担当がいる式は '+(keeperQuantifiers(keepers).each?'真':'偽')+'、共通の係がいる式は '+(keeperQuantifiers(keepers).shared?'真':'偽')+' です。',
 ],plot:{caption:'北と南の担当',columns:['村','ミナ','ハル'],rows:reportRows}})),
 negate:trial([
  '∃x ∀y ¬C(x,y)。どの係も担当しない村が少なくとも一つある',
  '∀x ∃y ¬C(x,y)。どの村にも、その村を担当しない人が一人いる',
  '∀x ∀y ¬C(x,y)。どの村にも一人も係がいない',
 ],0,index=>({lines:[
  ['「全ての村で担当がいる」の否定は「担当が誰もいない村がある」。量化記号を入れ替え、いちばん内側を否定します。','担当しない係が一人いても、別の係が担当していることがあります。','一つの村に担当がいないなら、他の村に担当がいても元の全称条件は偽になります。'][index],
  '東を追加し、東の担当が誰もいない記録に変えます。全ての村に係がいるという式は '+(keeperQuantifiers(extended).each?'真':'偽')+' となり、東が反例です。',
 ],plot:{caption:'東を加えた担当',columns:['村','ミナ','ハル'],rows:[...reportRows,['東','なし','なし']]}})),
 scope:trial([
  '北と南についての命題は、村の範囲が増えても全村を表す。全称量化といつでも同じ',
  '命題論理なら新しく来た村の担当も、北と南だけの真理値から決まる',
  '北と南だけを名指しした命題の連言は、その二村を表せる。対象が増える場合の「全村」は、村を変数にする述語と全称量化で表せる',
 ],2,index=>({lines:[
  ['北と南は前から担当が決まっています。式にない東が加わっても、その二つの真偽は変わりません。','名指しの二村の記録からは、東に担当がいるか分かりません。','対象を固定し明示的に列挙できるなら命題の連言で表せます。対象が変わるときは、変数で村を表した全称条件を評価し直します。'][index],
  '三村の表で、北と南に担当がいる命題の連言は '+(named.named?'真':'偽')+'。全村の条件は '+(named.all?'真':'偽')+' です。式の意味を決めるには、変数に入る対象と担当の関係の両方を明示する必要があります。',
 ]})),
};

export function drawNoticeLogicTable(report,data){
 if(!data)return;
 const table=document.createElement('table');
 table.className='quest-study-table';
 table.createCaption().textContent=data.caption;
 const columns=table.createTHead().insertRow();
 for(const label of data.columns){
  const header=document.createElement('th');
  header.scope='col';
  header.textContent=label;
  columns.append(header);
 }
 const body=table.createTBody();
 for(const [label,...values] of data.rows){
  const row=body.insertRow();
  const header=document.createElement('th');
  header.scope='row';
  header.textContent=label;
  row.append(header);
  for(const value of values)row.insertCell().textContent=value;
 }
 report.append(table);
}
