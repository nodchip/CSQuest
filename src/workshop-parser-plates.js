import {createPredictionTable,predictTrace} from './workshop-ll-table.js';

const definitions=[
 ['MODE','set'],['WORD','[a-z]+'],['NUM','[0-9]+'],['EQ','='],[null,' +'],
];
function buildScanner(specification){
 const rules=specification.map(([kind,pattern])=>[kind,new RegExp('^(?:'+pattern+')')]);
 return source=>{
  const tokens=[];
  for(let rest=source;rest;){
   let match=null;
   for(const [kind,rule] of rules){
    const text=rule.exec(rest)?.[0];
    if(text&&(!match||text.length>match.text.length))match={kind,text};
   }
   if(!match)return {tokens,bad:rest[0]};
   if(match.kind)tokens.push(match);
   rest=rest.slice(match.text.length);
  }
  return {tokens,bad:null};
 };
}
const scan=buildScanner(definitions);
const raw={S:[['WORD'],['WORD','EQ','NUM'],['MODE','WORD','Tail']],Tail:[['EQ','NUM'],[]]};
const factored={S:[['WORD','Tail'],['MODE','WORD','Tail']],Tail:[['EQ','NUM'],[]]};
const required={...factored,Tail:[['EQ','NUM']]};
const generated={raw:createPredictionTable(raw,'S'),factored:createPredictionTable(factored,'S'),required:createPredictionTable(required,'S')};
const sourceExamples=['set lamp=12','setup=3','set lamp','lamp','lamp=','lamp=@'];
const scannerReport={
 caption:'文字の決まりに従って札を切り出す道具',
 columns:['巻物','生成された札','読み取れなかった文字'],
 rows:sourceExamples.map(source=>{
  const {tokens,bad}=scan(source);
  return [source,tokens.map(({kind,text})=>kind+' '+text).join(' ／ '),bad??'なし'];
 }),
};
const rulesFor=(table,key,symbol)=>(table[key].get(symbol)??[]).map(rule=>key+' → '+(rule.join(' ')||'ε')).join(' ／ ')||'規則なし';
const collisionReport={
 caption:'文法から生成した先読み表のセルを比べる',
 columns:['設定','S × WORD','S × MODE','Tail × 末尾'],
 rows:Object.entries(generated).map(([name,table])=>[
  {raw:'共通する先頭をそのままにする',factored:'先頭を共通化し、後ろは省略可',required:'先頭を共通化し、後ろは必須'}[name],
  rulesFor(table,'S','WORD'),rulesFor(table,'S','MODE'),rulesFor(table,'Tail','$'),
 ]),
};
function run(table,source){
 const {tokens,bad}=scan(source);
 if(bad!==null)return '字句の誤り '+bad;
 const trace=predictTrace(table,'S',tokens.map(t=>t.kind));
 return trace.ok?'受理':trace.rows.at(-1)[2];
}
const validatorReport={
 caption:'目印を拾う道具と、その並びを読む道具をつないだ結果',
 columns:['巻物','共通化前','後ろは省略可','後ろは必須'],
 rows:sourceExamples.map(source=>[source,...Object.values(generated).map(table=>run(table,source))]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopParserPlatesTrials={
 scanner:single([
  'set より後ろの小文字は必ず別の札にし、setup を MODE set、WORD up に分けます。',
  '最長一致で setup 全体を WORD にします。set は WORD と同じ長さで一致するので、先に宣言した MODE にします。',
  '数字の規則も WORD に含めて、set lamp=12 の最後を名前の札にします。',
 ],1,[
  '先に書いた定義を使うのは、読み取った長さが同じときです。',
  'MODE は set、WORD は [a-z]+、NUM は [0-9]+ と宣言しました。同じ最長なら宣言の順で選びます。',
  'WORD に使えるのは英字の小文字だけなので、12 は NUM の札になります。',
 ],scannerReport),
 conflict:single([
  'S → WORD と S → WORD EQ NUM は、最初に同じ札が見えるので衝突します。S → WORD Tail にまとめ、Tailで後ろを区別します。',
  '同じ WORD が二つの規則の先頭でも、読んだ札が一つなら先読み表のセルには規則が一つしか入りません。',
  'S → WORD EQ NUM を消せば衝突をなくしながら、受け付ける巻物も保てます。',
 ],0,[
  '二つの候補を同じセルに入れた状態が衝突です。先頭を共通化すると、次に見える EQ か末尾で分けられます。',
  '二つの候補が同じセルに入ります。左端の WORD だけでは選べません。',
  '消した規則は setup=3 のような入力に要るので、その巻物が通らなくなります。',
 ],collisionReport),
 generate:single([
  '「値が必須」に変えたら、正規表現から数字の規則を消すだけで値の省略を禁止できます。',
  '規則の札を変えたら、字句規則と文法が違っても同じ出力になるので、表を作り直す必要はありません。',
  '字句規則と文法を別々に渡して解析器を組み立てます。値を必須にするには Tail の空規則を外して表を作り直します。',
 ],2,[
  '字句で数字が読めなくなると、値のある巻物まで使えなくなります。',
  '表は文法から作るため、空規則の有無を変えたら、作り直すと判定が変わります。',
  '字句解析で記号と名前を取り出し、文法の表で並びを検証します。値の省略可否は文法で決まります。',
 ],validatorReport),
 verify:single([
  'lamp=@ は名前が先に見つかるので、最後まで構文解析します。',
  '値を省ける設定でも lamp= は規則を最後までたどれません。lamp=@ はその手前、字句解析で止まります。',
  '値を必須にすると lamp= を受理します。等号が値の代わりになります。',
 ],1,[
  '@ に合う字句規則がありません。構文解析に札を渡す前に止まります。',
  '等号を読んだ場合には数字も読まなければいけません。字句に合わない文字があれば先にその誤りを知らせます。',
  '等号のあとには NUM が必須です。等号は値になりません。',
 ],validatorReport),
};
