import {createParserTrial,parserCases,parserStep} from './predictive-parser.js';

// Token rules, chosen against the unconsumed beginning of the scroll.
const specifications=[
 ['名前',/^[a-z]+/],
 ['数',/^[0-9]+/],
 ['等号',/^=/],
];
function scan(source){
 const tokens=[];
 let rest=source;
 while(rest.length){
  rest=rest.trimStart();
  if(!rest.length)break;
  const matched=specifications.map(([kind,rule])=>({kind,text:rest.match(rule)?.[0]})).filter(token=>token.text);
  const longest=matched.sort((a,b)=>b.text.length-a.text.length)[0];
  if(!longest)return {tokens,error:rest[0]};
  if(longest.kind==='名前'&&longest.text==='if')longest.kind='予約語';
  tokens.push(longest);
  rest=rest.slice(longest.text.length);
 }
 return {tokens,error:null};
}
const statements=[
 ['名前','等号','数'],
 ['予約語','名前','等号','数'],
];
const spellbook=['ifx=12','if x=12','x=if','x==12','x=12@'];
const tokens={
 caption:'文字の列から種類の付いた札へ',
 columns:['巻物','読み取った札','文の規則と照合'],
 rows:spellbook.map(source=>{
  const {tokens,error}=scan(source);
  const record=tokens.map(t=>t.kind+' '+t.text).join(' ／ ');
  const legal=statements.some(rule=>rule.length===tokens.length&&rule.every((kind,i)=>kind===tokens[i].kind));
  return [source,record,error?'字句の誤り '+error:legal?'文として受け取る':'構文の規則に合わない'];
 }),
};
const patterns={
 caption:'文字の種類を決める正規表現',
 columns:['規則','現在の位置から読む範囲','入力例'],
 rows:[
  ['^[a-z]+','英小文字が1文字以上続く所','ifxを名前、if全体を予約語にする'],
  ['^[0-9]+','数字が1文字以上続く所','12を数の札にする'],
  ['^=','等号1文字','等号を一つの札にする'],
 ],
};
const terms={
 caption:'巻物の文字と規則で使う言葉',
 columns:['何を指すか','この巻物での例'],
 rows:[
  ['字母','a〜z、0〜9、等号と空白など、記述に使う文字'],
  ['区切り','空白で単語を分ける。等号は単語の境目でもあり、それ自体が一つの札になる'],
  ['トークン','ifxという文字列を、名前という種類の札にする'],
  ['文','決まった文法に置ける札の列。例えば 名前、等号、数'],
  ['構文','文として並べられる札の規則'],
  ['意味','例えば、名前が指す所に数を記録するという動作'],
 ],
};
function parseParentheses(id,text){
 let trial=createParserTrial();
 const input=text+'$';
 while(trial.status==='running'){
  const top=trial.stack[0],next=input[trial.position];
  const action=top==='S'?next==='('?'expand':'empty':top!==next?'reject':top==='$'?'accept':'match';
  trial=parserStep(id,trial,action);
 }
 return trial.status==='accepted';
}
const languages={
 caption:'繰り返しと入れ子を区別する',
 columns:['文字列','平らな括弧組を繰返す規則','入れ子を許す文脈自由文法'],
 rows:Object.entries(parserCases).map(([id,{text}])=>[
  text,/^(?:\(\))*$/.test(text)?'受理':'拒否',parseParentheses(id,text)?'受理':'拒否',
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTokenRulesTrials={
 pieces:single([
  '予約語ifを最初に切り取り、ifxでも先頭をifとして扱います',
  '連続する英字は最も長いまとまりを読み、全体がifの場合だけ予約語にします。ifxは名前、if xでは予約語と名前です',
  '空白を無視してつなげるので、ifxとif xは同じ名前になります',
 ],1,[
  '先頭がifと同じでも、続いてxがあれば最長の名前として読みます。',
  '読む先頭から英字が続く限り取る正規表現を使います。空白は名前の中には入らず、読み進めるときに取り除きます。',
  '空白は名前を分けられます。分けた前半が全体でifなら予約語になります。',
 ],tokens),
 patterns:single([
  '^[a-z]+で今の位置の英小文字を一続きに読み、^[0-9]+で数字を一続きに読みます',
  '[a-z]+だけを使い、次にどんな文字があるかを飛ばして最後に見つかった名前を読みます',
  '数字の規則に ^[0-9] を使えば、12は必ず一枚の札として読めます',
 ],0,[
  '^は今読んでいる所の先頭を示します。+は連続する文字を一文字以上まとめます。',
  '字句の読み取りは現在位置から進みます。別の文字まで飛ばすと、対応できない文字を見落とします。',
  'この札には二桁分が入ります。一文字だけの規則では1と2を分けてしまいます。',
 ],patterns),
 vocabulary:single([
  '使う文字の集合が字母、文字を分ける空白などが区切りです。札の並びを決めるのが構文で、実際に何をするかが意味です',
  '一文字が一文です。空白や等号があっても意味や文章の区切りには関係しません',
  '文法は書いた命令の結果だけを表し、札の順を決める約束はありません',
 ],0,[
  '文字、区切り、種類の付いた札、文と、その働きを一段ずつ分けます。',
  '一枚のトークンに複数の文字が含まれ、一文を複数の札で作れます。',
  '構文で並びを決めます。並びと、命令が実行されるときの働きは区別します。',
 ],terms),
 handoff:single([
  'x=12@はすべて読めるので、後の文法だけで誤りを見つけます',
  'x==12は二つの等号を読めないので、字句の検査で止まります',
  'x=12@は@を札にできない字句の誤りです。x==12は札を読めても、等号が二つあるため構文の規則に合いません',
 ],2,[
  '@はこの巻物の字句の規則にありません。文章の規則を調べる前に止まります。',
  '等号は一枚ずつ読めます。解析器で、文に置ける等号の数と位置を確かめます。',
  '字句解析で文字を札にし、構文解析で札の順を調べます。正しい札だけを並べても文になるとは限りません。',
 ],tokens),
 grammar:single([
  '括弧の組を任意に重ねるためには、一つの平らな正規表現で「()の繰り返し」にすれば十分です',
  '規則で開き括弧と閉じ括弧の間にもう一度Sを置けば、回数の上限なく入れ子を作れます。平らな()の繰り返しとは区別します',
  '名前の英字だけを読む正規表現と、入れ子になった括弧を作る文法は同じ規則を書きます',
 ],1,[
  '()を横に何度並べても、(())のように組の中に別の組がある形は作れません。',
  '平らな組は R → ( T または空、T → ) R と書けます。入れ子には S → ( S ) S または空を使い、開き括弧と閉じ括弧の間にもSを置きます。',
  '単語を作る規則と、対応する括弧をいくつでも重ねる規則では表したい構造が違います。',
 ],languages),
};
