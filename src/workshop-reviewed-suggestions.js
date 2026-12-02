// Three concrete Codex candidates for the fixed guild-label task.
function rawNames(names){
 return [...new Set(names)].filter(Boolean);
}
function trimmedNames(names){
 return [...new Set(names.map(name=>name.trim()).filter(Boolean))];
}
function sortedNames(names){
 return [...new Set(names.map(name=>name.trim()).filter(Boolean))].toSorted();
}
export const suggestions=[
 {name:'案A',rules:'書き方はそのままで、重なった項目と何も書いていない項目を除く',apply:rawNames},
 {name:'案B',rules:'両端の空白を除き、空欄と重複を除いて元の順番で返す',apply:trimmedNames},
 {name:'案C',rules:'両端の空白、空欄、重複を除いてから名前順に並べる',apply:sortedNames},
];
export const fixtures=[
 {name:'両端の空白と空欄',input:[' lamp',' ','lamp ','path'],expected:['lamp','path']},
 {name:'受付順を保つ',input:['path','lamp','path'],expected:['path','lamp']},
 {name:'空欄だけ',input:[' ',''],expected:[]},
];
export function fits(actual,expected){
 return actual.length===expected.length&&actual.every((name,i)=>name===expected[i]);
}
const format=names=>names.length?names.map(name=>`「${name.replaceAll(' ','␠')}」`).join('、'):'なし';
const tests={
 caption:'三つの生成案を同じ入力で試す（␠は半角空白）',
 columns:['例','入力','期待値',...suggestions.map(s=>s.name)],
 rows:fixtures.map(({name,input,expected})=>[name,format(input),format(expected),
  ...suggestions.map(s=>format(s.apply(input))) ]),
};
const specification={
 caption:'札の名前を受け付ける要件',
 columns:['観点','確かめること'],
 rows:[
  ['空白','名前の両端の空白を除き、何も残らない札は外す'],
  ['重複','空白を除いた名前がすでにあれば、その札は外す'],
  ['順番','残った名前を、最初に現れた順に返す'],
 ],
};
const reviews={
 caption:'生成案を採用するときに確認すること',
 columns:['確認','この依頼で確認したこと'],
 rows:[
  ['仕様','元の記録を変えず、両端の空白、空欄、重複、受付順を扱う'],
  ['試験','仕様が崩れる例を含め、同じ入力で候補を比べた'],
  ['残る範囲','日本語名の表記揺れ、無効な入力の扱い、実際の受付との連携は別の要件'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const best=suggestions.findIndex(s=>fixtures.every(({input,expected})=>fits(s.apply(input),expected)));
export const workshopReviewedSuggestionsTrials={
 request:step([
  '名前の表を作ってください。',
  '最も短い方法なら、入力の書き換えや受付順の変更もしてかまいません。',
  '名前の両端の空白を除き、空欄と重複を捨て、初めに現れた順を保ってください。元の記録は変更しません。',
 ],2,[
  '何を同じ名前と考えるか、どの順に返すかまで伝えます。',
  '処理の長さは、受付で必要な性質と別です。',
  'どの名前を残すか、どの順で返すか、元の記録をどう扱うかを指定できました。',
 ],specification),
 compare:step(suggestions.map(({name,rules})=>`${name}：${rules}`),best,[
  '案Aでは空白を除かないため、同じ名前でも別の名前として残ります。',
  '案Bはこの三つの試験に通り、手順から空欄と重複を除きながら受付順を守ることも確認できました。',
  '案Cは名前順に並べるため、最初に現れた順と違う場合があります。',
 ],tests),
 review:step([
  '両端の空白、空欄、重複、受付順を調べたと記録し、表記揺れや無効入力は別に仕様を決めて試します。',
  '三例を通れば、将来追加するすべての入力規則が満たされます。',
  '生成案が行っている処理を読む必要はありません。',
 ],0,[
  '何を確認したかと、追加で決めることを記録できました。',
  '入力規則を増やすと、別の判断と試験が必要になることがあります。',
  '仕様とコードの手順を照合して、選んだ例で通る理由を調べます。',
 ],reviews),
};
