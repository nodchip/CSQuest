const n=value=>({kind:'literal',value});
const ref=name=>({kind:'name',name});
const binary=(op,left,right)=>({kind:'binary',op,left,right});
const spell={
 name:'glow',parameter:{name:'n',type:'Int'},returns:'Int',description:'灯り一組の光を数える',
 body:binary('*',ref('n'),binary('+',n(2),n(3))),
};
const wrong={...spell,body:binary('*',ref('n'),n(true))};
const missing={...spell,body:binary('*',ref('m'),n(5))};
const source='fn glow(n: Int) -> Int { n * (2 + 3) }';

function typeOf(node,environment){
 if(node.kind==='literal')return typeof node.value==='boolean'?'Bool':'Int';
 if(node.kind==='name'){
  if(!environment.has(node.name))throw new TypeError('未定義の名前 '+node.name);
  return environment.get(node.name);
 }
 if(typeOf(node.left,environment)!=='Int'||typeOf(node.right,environment)!=='Int')
  throw new TypeError(node.op+' には Int が二つ必要');
 return 'Int';
}
function check(program){
 try{
  const env=new Map([[program.parameter.name,program.parameter.type]]);
  return typeOf(program.body,env)===program.returns?'Intを返す':'宣言した返す答えの種類と違う';
 }catch(err){if(!(err instanceof TypeError))throw err;return err.message;}
}
function calculate(op,left,right){return op==='+'?left+right:left*right;}
function interpret(node,environment){
 if(node.kind==='literal')return node.value;
 if(node.kind==='name')return environment.get(node.name);
 return calculate(node.op,interpret(node.left,environment),interpret(node.right,environment));
}
function fold(node){
 if(node.kind!=='binary')return node;
 const left=fold(node.left),right=fold(node.right);
 if(left.kind==='literal'&&right.kind==='literal')return n(calculate(node.op,left.value,right.value));
 return binary(node.op,left,right);
}
function compile(node){
 if(node.kind==='literal')return [1,node.value];           // CONST value
 if(node.kind==='name')return [2];                         // ARG, the only parameter
 return [...compile(node.left),...compile(node.right),node.op==='+'?3:4]; // ADD or MUL
}
function machine(code,argument){
 const stack=[];
 for(let i=0;i<code.length;i++){
  const instruction=code[i];
  if(instruction===1)stack.push(code[++i]);
  if(instruction===2)stack.push(argument);
  if(instruction===3||instruction===4){
   const right=stack.pop(),left=stack.pop();
   stack.push(calculate(instruction===3?'+':'*',left,right));
  }
 }
 return stack[0];
}
function document({name,parameter,returns,description}){
 return name+'('+parameter.name+': '+parameter.type+') → '+returns+'。'+description;
}
function display(node){
 if(node.kind==='literal')return String(node.value);
 if(node.kind==='name')return node.name;
 return node.op+'('+display(node.left)+', '+display(node.right)+')';
}
const optimized=fold(spell.body);
const bytecode=Uint8Array.from(compile(spell.body));
const shorter=Uint8Array.from(compile(optimized));
const received=JSON.parse(new TextDecoder().decode(new TextEncoder().encode(JSON.stringify(spell))));

const tools={
 caption:'同じ手順書を渡したときの、道具ごとの答え',
 columns:['道具','入力','出力'],
 rows:[
  ['インタプリタ','木と渡す値 n=4',String(interpret(spell.body,new Map([['n',4]])))],
  ['コンパイラ','型を確かめた木','命令バイト '+Array.from(bytecode).join(' ')],
  ['型検査器','木、渡す値の宣言、返す答えの宣言',check(spell)],
  ['説明書の生成器','関数名、渡す値と返す答えの宣言、説明',document(spell)],
 ],
};
const formats={
 caption:'仕事を引き受ける相手に合わせて手順書の形を選ぶ',
 columns:['表し方','この巻物の例','どこで使うか'],
 rows:[
  ['ソースの文字列',source,'人が読み、空白や記号も含めて編集する'],
  ['仕事のまとまりを残した木',display(spell.body),'演算の子をたどり、型を調べたり一部の枝を書き換えたりする'],
  ['中間コード（バイトコード）',Array.from(bytecode).join(' '),'小さな仮想機械で実行。2 は渡す値、1 2 と 1 3 は定数、3 は加算、4 は乗算'],
  ['伝送用データ','ASTと宣言をJSONに直し、UTF-8にして送る','受信側で構造を復元。glow(4) の結果は '+interpret(received.body,new Map([['n',4]]))],
 ],
};
const checks={
 caption:'宣言を文脈にして各部分式の型を確認',
 columns:['戻す式','宣言のある名前','検査結果'],
 rows:[spell,wrong,missing].map(program=>[display(program.body),program.parameter.name+': '+program.parameter.type,check(program)]),
};
const results={
 caption:'式の書き換えと実行結果を比較',
 columns:['渡す数 n','元のASTとその命令','定数をまとめたASTとその命令'],
 rows:[0,4,7].map(argument=>[String(argument),
  display(spell.body)+' ／ '+Array.from(bytecode).join(' ')+' ／ 値 '+machine(bytecode,argument),
  display(optimized)+' ／ '+Array.from(shorter).join(' ')+' ／ 値 '+machine(shorter,argument),
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopProgramToolsTrials={
 tools:single([
  'インタプリタは値を返し、コンパイラは命令を出します。型を調べる道具と説明書を作る道具も、元のプログラムの情報を入力にします。',
  '四台とも、渡した巻物を実行して、灯りの数だけを返します。',
  '説明書の生成器は、式を実行しないので、元のプログラムを入力にしません。',
 ],0,[
  '値、命令、型の診断、説明書が、それぞれの道具の出力です。',
  'コンパイラは実行する前の命令を、説明書の道具は宣言から案内を作ります。',
  '型の宣言や説明を抽出することも、プログラムをデータとして処理する仕事です。',
 ],tools),
 formats:single([
  '書き換えも伝送も元の字の順番だけに頼ると、演算のまとまりが見つけやすくなります。',
  '書き換えには演算ごとの木、決められた機械に渡すには中間コードを使います。木を伝えるときは決めた形式に直します。',
  '命令の数字を文字に直せば、どの機械でも同じ命令として実行できます。',
 ],1,[
  '字の並びを読み直すより、演算とその子が木に分かれているほうが部分式を見つけやすい場合があります。',
  '式の枝、機械の命令、送信先で構造を復元するデータは、それぞれ目的が違います。',
  'バイトコードの意味は、その命令を読める仮想機械の約束で決まります。',
 ],formats),
 types:single([
  '返す答えを Int と書いたので、式の中身を読まなくても掛け算の型は Int で決まります。',
  'n と m は一文字なので、渡す値の宣言と同じ名前として扱えます。',
  '宣言を探して名前の型を知り、掛け算の両方の子が Int かを調べます。無い名前や真偽値には診断を出します。',
 ],2,[
  '返す答えの宣言に合うかどうかを調べるには、式の子の型が必要です。',
  '名前が一致する宣言を探します。m の宣言はありません。',
  '木を内側から調べると、周りの宣言にない名前や、真偽値を掛ける式が見つかります。',
 ],checks),
 fold:{
  choices:[
   '左右とも定数なら、この演算だけを計算して一つの定数に置き換える',
   'n の値を5に決めて、木のすべてを一つの定数にする',
   '木の枝を下までたどり、子の式から調べる',
   '定数にならない式の枝をつなぎ直し、元の木と同じ値が出るか複数の渡す値で確かめる',
   '計算に渡す値が必要な掛け算も消して、最後は常に5を返す',
  ],
  answer:[2,0,3],
  run(selected){
   const ok=selected.length===3&&selected[0]===2&&selected[1]===0&&selected[2]===3;
   return {ok,lines:[ok
    ?'枝の内側から、値が決まっている部分だけを計算できました。違う数を渡しても、元の答えと一致します。'
    :'枝を先にたどり、値が決まった部分だけを計算します。あとで受け取る数が必要な枝は残してください。'],plot:results};
  },
 },
};

// Keep the activity's output tied to the same interpreter, type checker and machine.
export function runProgramTools(tool,sample='ok'){
 const program={ok:spell,wrong,missing}[sample];
 if(tool==='read')return [['計算結果',String(interpret(program.body,new Map([['n',4]])))]];
 if(tool==='punch')return [['帯に入る刻み',Array.from(bytecode).join(' ')]];
 if(tool==='copy')return [['案内札',program.description+'。数を一つ受け取り、数を一つ返す。']];
 const result=check(program);
 return [['巻物の検査',result==='Intを返す'?'掛け算に使うのはどちらも数':
  result.startsWith('未定義')?'受け取っていない数を使っている':'「はい」は掛け算に使えない']];
}
export function inspectProgramTool(format){
 if(format==='ink')return [['巻物の文','受け取った数 ×（２ ＋ ３）']];
 if(format==='branches')return [['札の組','外側は掛け算、右の札は２と３の足し算']];
 if(format==='band')return [['帯を機械へ渡した結果',String(machine(bytecode,4))]];
 return [['箱から巻物を開き、４を渡した結果',String(interpret(received.body,new Map([['n',4]])))]];
}
export function compareProgramTools(amount){
 return [['元の帯',machine(bytecode,amount)+'、刻み '+bytecode.length+'個'],
  ['短くした帯',machine(shorter,amount)+'、刻み '+shorter.length+'個']];
}
