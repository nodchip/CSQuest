import {gqlResponse,gqlPeople} from './graphql-selection.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const schema=table('受付が返せる記録の型',['記録','欄','欄の種類'],[
 ['冒険者','名前、出身地','文字'],
 ['冒険者','所属先','所属先の記録。入っていなければ空の値 null'],
 ['所属先','名前、設立年','文字と整数'],
]);
const requests=[
 ['ari',['name','guild'],'アリの名前と所属先だけ。所属先の中身を選ばない'],
 ['ari',['name','guild','guildName'],'アリの名前と所属先の名前を選ぶ'],
 ['luna',['name','guild','guildName'],'ルナの名前と所属先の名前を選ぶ'],
 ['luna',['name'],'ルナの名前だけを選ぶ'],
];
function renderResponse(response){
 if(response.error)return response.error;
 const {adventurer}=response.data;
 if(!Object.hasOwn(adventurer,'guild'))return adventurer.name+'。所属先の欄は返らない';
 if(adventurer.guild===null)return adventurer.name+'。所属先の欄は null';
 return adventurer.name+'。所属先の名前は'+adventurer.guild.name;
}
function request(person,fields){
 if(person===null)return {error:'冒険者を指定する番号が必要'};
 if(!Object.hasOwn(gqlPeople,person))return {error:'この例の台帳に該当する人がいない'};
 return gqlResponse(person,fields);
}
function compareRequests(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>requests[index]===undefined)){
  return {ok:false,lines:['確かめる要求を選びましょう。']};
 }
 const result=selected.map(index=>{
  const [person,fields,label]=requests[index];
  return [label,renderResponse(request(person,fields))];
 });
 return {
  ok:selected.length===3&&!selected.includes(0),
  lines:result.map(([,message])=>message),
  plot:table('同じ型でも選んだ項目で結果が変わる',['今回の要求','返った結果'],result),
 };
}
const ids=table('冒険者を指す番号を決める',['番号の条件','要求で分かること'],
 [[null,'番号なし'],['absent','見つからない番号'],['ari','記録あり']].map(([id,label])=>[label,renderResponse(request(id,['name']))]));
export const valleyObjectRequestsTrials={
 types:single([
  '所属先を文字として返し、所属先の名前や設立年を別の欄として調べない',
  '冒険者の名前は文字、所属先は名前や年を持つ別の型の記録。受付が返せる項目や型を先に決める',
  'どの値も同じ型と見なすので、所属先を指定したときに選べる項目を考えない',
 ],1,[
  '所属先に名前や年などを持つ場合、どの項目を使うか決められます。',
  '文字や整数の欄と、複数の欄を持つオブジェクトを区別します。GraphQL では型で選べる欄を決めます。',
  '型で問い合わせられる項目や形式を確かめます。',
 ],schema),
 query:{choices:requests.map(([, ,label])=>label),answer:[1,2,3],run:compareRequests},
 ids:single([
  '番号を指定しなければ、近くに載っていて名前が似た人の記録をいつでも返す',
  '番号が必要な場合も、ない場合も、見つからない値も、選ばなかった欄も、すべて同じ状態とみなす',
  '必要な番号がない要求、番号で対象が見つからない場合、番号で人が見つかる場合を分ける',
 ],2,[
  '誰を指定したかは問い合わせの条件であり、返す欄の選択とは別に確かめます。',
  '対象に関する入力と、結果に含める欄や空の値を区別します。',
  '番号は欄への渡す値として渡せます。固定の型と必要な渡す値の条件を調べ、返す項目を指定します。',
 ],ids),
 reflect:single([
  '所属先を選んでいて実際にない場合は null。所属先を選ばない要求では所属先の欄自体が返らない。どの欄を見られるかは権限の条件も確かめる',
  '選べると表示された項目なら、見る人の役割や用途を確かめず、どんな値も返してよい',
  '選んでいない欄や存在しない欄は、実際に値がないと確定する',
 ],0,[
  '選んだ結果の形と、値が空のときを区別しました。型で指定できることと、どの人へ返してよいかは別に確認します。',
  '要求できる項目でも、読み取る人の権限や公開する範囲を確かめます。',
  '選ばなかった欄の値は結果から分かりません。',
 ]),
};
