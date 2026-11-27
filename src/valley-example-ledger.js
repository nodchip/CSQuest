import {exampleQuery,exampleRows,exampleVillages} from './example-query.js';

const villages=['east','west','hill'];
const villageName={...exampleVillages,hill:'丘の村'};
const quantifiers={
 caption:'村を候補にして配達を調べる',
 columns:['村','配達の束数','2束以上が少なくとも一件','すべて2束以上','配達があり全件2束以上'],
 rows:villages.map(village=>{
  const counts=exampleRows.filter(r=>r.village===village).map(r=>r.count);
  const exists=counts.some(count=>count>=2);
  const all=counts.every(count=>count>=2);
  const label=flag=>flag?'含む':'含まない';
  return [villageName[village],counts.join('、')||'配達なし',label(exists),label(all),label(counts.length>0&&all)];
 }),
};
const templates={
 caption:'条件の欄と返す欄を比べる',
 columns:['札の組','条件','返す列','最初の日の結果'],
 rows:[
  ['一組目','東の村・2束以上','名前',exampleQuery('east','2','person').join('、')],
  ['二組目','東の村・2束以上','村',exampleQuery('east','2','village').map(v=>villageName[v]).join('、')],
  ['三組目','村は指定しない・2束以上','名前',exampleQuery('all','2','person').join('、')],
 ],
};

function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const valleyExampleLedgerTrials={
 exists:single([
  '2束以上の配達があるのは東の村と西の村です',
  '2束未満の配達が混じる東の村は除き、西の村だけです',
  '配達がない村にも、2束以上の配達があるとみなします',
 ],0,[
  '東には3束、西には4束と2束の配達があります。どちらの村にも少なくとも一件あります。',
  '一件でも条件に合えばよいので、東の3束で条件を満たします。',
  '配達がない村では、一件も見つかりません。',
 ],quantifiers),
 all:single([
  '西の村だけ。配達がない村はいつも条件に合いません',
  '西の村と丘の村。配達のある村だけに限れば、西の村だけです',
  '東と西の村。いずれも2束以上の配達があるからです',
 ],1,[
  '丘の村には条件を破る配達がありません。配達を少なくとも一件求めるなら、その条件も加えます。',
  '全件を調べて反例がなければ全称条件は成り立ちます。配達がない村を外すには存在条件を足します。',
  '東の村には1束の配達があり、全称条件の反例になります。',
 ],quantifiers),
 bounds:single([
  '配達にない村名を、思い付く限りすべて答えにします',
  '答えにする村を先に絞らず、配達がないという条件だけを使います',
  '村の名簿に載る村を候補とし、その中で配達の記録が存在しない村を返します',
 ],2,[
  '調べる村を名簿で決めておけば、答えが台帳にある情報の範囲に収まります。',
  '配達がないという条件だけには、候補となる村名を決める手掛かりがありません。',
  '答えの候補を名簿で限定するので、配達のない丘の村を拾い、名簿にない村名は調べません。',
 ],quantifiers),
 template:single([
  '村を東、束数を2以上にし、返す列は名前を選びます',
  '村を出力する札にし、束数を2以上にすれば名前も返ります',
  '束数を2以上にし、名前を出力すれば東の村だけに絞れます',
 ],0,[
  '返す列と絞り込みの条件を指定できました。QBEのような表形式の道具や、条件入力と帳票づくりを扱う環境で使う考え方です。',
  '村を返すと、条件に合った人の名前ではなく村名が出ます。',
  '村を指定しなければ、西の村で条件に合った名前も出ます。',
 ],templates),
};
