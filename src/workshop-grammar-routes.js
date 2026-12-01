const bnf={
 If:[['if','(','Cond',')','Block','Tail']],
 Tail:[[],['else','Block']],
 Decl:[['Type','name','Init',';']],
 Type:[['int'],['long']],
 Init:[[],['=','num']],
 Loop:[['while','(','Cond',')','Block']],
 Cond:[['name']],
 Block:[['{','}']],
};

function ends(part,tokens,start){
 if(!Object.hasOwn(bnf,part))return tokens[start]===part?[start+1]:[];
 return bnf[part].flatMap(sequence=>sequence.reduce(
  (positions,child)=>positions.flatMap(position=>ends(child,tokens,position)),[start]));
}
function accepts(root,example){
 // The fixed examples use 'x' for name and '3' for num; space is only a separator.
 const tokens=example.match(/[a-z]+|[0-9]+|[(){}=;]/g)??[];
 if(tokens.join('')!==example.replace(/ /g,''))return false;
 const byKind=tokens.map(token=>token==='x'?'name':token==='3'?'num':token);
 return ends(root,byKind,0).includes(byKind.length);
}

const flow={
 caption:'Cの小さな構文図。矢印に沿って通る',
 columns:['構文','はじめから通る道','途中の分岐と出口'],
 rows:[
  ['条件文','開始 → if → ( → 条件 → ) → ブロック → 分岐','分岐 → 終了 ／ 分岐 → else → ブロック → 終了'],
  ['宣言','開始 → int または long → 名前 → 分岐','分岐 → ; → 終了 ／ 分岐 → = → 数 → ; → 終了'],
  ['反復文','開始 → while → ( → 条件 → ) → ブロック','ブロック → 終了。構文上、条件とブロックは一つずつ'],
 ],
};
const rules={
 caption:'同じ道を二つの書き方で表す',
 columns:['構文','通り方を一つずつ並べる書き方','省ける部分を [ ] で囲む書き方'],
 rows:[
  ['条件文','If ::= "if" "(" Cond ")" Block Tail ／ Tail は何も置かず終えるか、"else" Block を置く','If ::= "if" "(" Cond ")" Block [ "else" Block ]'],
  ['宣言','Decl ::= Type name Init ";" ／ Init は何も置かないか、"=" num を置く','Decl ::= Type name [ "=" num ] ";"'],
  ['反復文','Loop ::= "while" "(" Cond ")" Block','Loop ::= "while" "(" Cond ")" Block'],
  ['ここで使う札','Type ::= "int" | "long" ／ Cond ::= name ／ Block ::= "{" "}"','name は名前、num は整数の札。ブロックを空のものに限定する'],
 ],
};
const spellings=[
 ['If','if (x) {}'],['If','if (x) {} else {}'],['If','if (x) {} else'],
 ['Decl','int x;'],['Decl','long x = 3;'],['Decl','int x = ;'],['Decl','int x'],
 ['Loop','while (x) {}'],['Loop','while x {}'],['Loop','while (x)'],
];
const examples={
 caption:'選んだ文法に巻物を通した結果',
 columns:['構文','巻物の記述','読み取り'],
 rows:spellings.map(([root,input])=>[root,input,accepts(root,input)?'受理':'拒否']),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGrammarRoutesTrials={
 if:single([
  'elseは必ず通る道に置き、後ろのブロックだけを省略可にします。',
  '最初のブロックまでは必須です。後ろは終了へ直行するか、else とブロックの両方を経由します。',
  'elseだけを省略可にすると、同じ組を表せます。',
 ],1,[
  '構文図からは else を通らず終了できます。else を通るなら後ろにブロックが必要です。',
  'Tail には、何も置かない道と、else に続けてひとまとまり書く道があります。[ "else" Block ] なら、その一組を省けると示せます。',
  'elseだけを省略するとブロックが二つ続く巻物も通ってしまいます。',
 ],flow),
 declaration:single([
  '型と名前の後ろに、省略できる「= と数の組」と、必須の ; を置きます。',
  '型と名前の後ろの「= と数と ;」を一緒に省略できるようにします。',
  '型と名前の後ろには = を必須にし、数を省略できるようにします。',
 ],0,[
  '初期値の分岐を通らないときも、どちらの道も ; に合流します。int x; と long x = 3; の両方が通ります。',
  '初期値なしの宣言でも ; は必ず通ります。int x だけでは終わりません。',
  '= があれば、続けて数まで通らなければいけません。',
 ],rules),
 loop:single([
  '繰り返しなので、ブロックを0回以上書ける { Block } を文法に入れます。',
  '条件が偽のこともあるので、( Cond ) を省略できます。',
  'while、括弧で囲んだ条件、ブロックを一つずつ書きます。繰り返すのは実行時です。',
 ],2,[
  'ブロックを複数回実行しても、巻物にブロックを複数書くことにはなりません。',
  '条件の真偽は読み取ったあとの話です。構文上、括弧と条件は必須です。',
  '構文図は条件とブロックを一度ずつ通ります。実行時は条件を調べ直し、真ならブロックを実行します。',
 ],rules),
 check:single([
  'if (x) {} else と、int x = ; はどちらも通ります。',
  'if (x) {} else と int x は通りません。while (x) {} は条件が偽になり得ても構文は通ります。',
  'while x {} は条件の名前があるので通ります。',
 ],1,[
  'elseの後ろにはブロックが、= の後ろには数が必要です。',
  '構文図を最後までたどれるかを確かめられました。構文の受理は、実行して終わるかどうかの判定とは別です。',
  '条件は ( と ) の両方の間に置かなければなりません。',
 ],examples),
};
