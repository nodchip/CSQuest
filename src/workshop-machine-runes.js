const wasm=[
 {name:'local.get 0',bytes:[0x20,0x00],effect:'渡す値 n をスタックへ'},
 {name:'i32.const 5',bytes:[0x41,0x05],effect:'32ビットの数5をスタックへ'},
 {name:'i32.mul',bytes:[0x6c],effect:'二つ取り出して積の下位32ビットを積む'},
 {name:'end',bytes:[0x0b],effect:'関数本体の末尾。積が残る'},
];
const native=[
 {name:'lea eax, [rcx+4*rcx]',bytes:[0x8d,0x04,0x89],effect:'番地を求めるときの書き方で、n の5倍の下位32ビットを EAX に置く'},
 {name:'ret',bytes:[0xc3],effect:'頼まれた場所へ戻る。この見本では EAX に答えを置く'},
];
const bits=n=>n.toString(2).padStart(8,'0');
const hex=n=>n.toString(16).padStart(2,'0');
const encode=(seq)=>seq.flatMap(instruction=>instruction.bytes);
const code={
 caption:'同じ関数を二つの命令セットで表す',
 columns:['対象','命令の表記','16進数のバイト','各バイトの2進数'],
 rows:[['WebAssemblyの関数本体',wasm],['Windows x86-64の関数本体',native]].map(
  ([label,program])=>[label,program.map(line=>line.name).join(' ／ '),encode(program).map(hex).join(' '),encode(program).map(bits).join(' ')],
 ),
};
export function virtualTrace(n){
 const stack=[],trace=[];
 stack.push(n);
 trace.push([wasm[0].name,wasm[0].effect,stack.join(' ／ ')]);
 stack.push(5);
 trace.push([wasm[1].name,wasm[1].effect,stack.join(' ／ ')]);
 stack.push(Math.imul(stack.pop(),stack.pop())>>>0);
 trace.push([wasm[2].name,wasm[2].effect,stack.join(' ／ ')]);
 trace.push([wasm[3].name,wasm[3].effect,stack.join(' ／ ')]);
 return {result:stack[0],trace};
}
export function registers(n){
 const rcx=n;
 const eax=(rcx+4*rcx)>>>0;
 return [String(rcx),String(eax)];
}
const stack={
 caption:'仮想機械で glow(3) を一手ずつ追う',
 columns:['命令','行うこと','積み札（右が上）'],
 rows:virtualTrace(3).trace,
};
const machine={
 caption:'Windows x86-64 の見本で、数をどの小棚へ渡すか',
 columns:['命令と場所','見ている値','結果'],
 rows:[
  ['呼び出し直後','ECX（RCXの下位32ビット）',registers(3)[0]],
  [native[0].name,native[0].effect,registers(3)[1]],
  [native[1].name,native[1].effect,registers(3)[1]],
 ],
};
const agreement={
 caption:'値は一致しても、バイトの読み方は異なる',
 columns:['n','WebAssemblyの結果（符号なし）','Windows x86-64の結果'],
 rows:[0,3,7,4294967295].map(n=>[String(n),String(virtualTrace(n).result),registers(n)[1]]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMachineRunesTrials={
 code:single([
  '同じ関数なら、どの実行環境でもバイト列はまったく同じになります。',
  'アセンブリ表記と16進・2進のバイト は命令を別の形で表します。WebAssemblyとx86-64は命令の作法が異なります。',
  '16進の 6c と2進の 01101100 は異なる命令を意味する二つのバイトです。',
 ],1,[
  '同じ元の式でも、目標の命令セットによって命令とそのバイトが変わります。',
  '16進の 6c を2進で書くと 01101100 です。このWebAssembly命令の意味は i32.mul です。',
  'どちらも同じ一つのバイトを表示しています。読み方は命令セットで決まります。',
 ],code),
 stack:single([
  'n が3ならスタックに3と5を積み、掛け算で二つを取り出して15を積みます。',
  'i32.mul は5を積むための命令なので、スタックの中に3と5が残ります。',
  '処理の終わりに、スタックに先に載せた3だけを結果として持ち帰ります。',
 ],0,[
  'この仮想機械は、渡す値、定数、積の順に命令を処理します。',
  '定数を積むのは i32.const です。i32.mul では先頭の二つを取り出します。',
  '掛け算で二つの値を取り出したので、最後に残るのは積の15です。',
 ],stack),
 native:single([
  'lea は式の先にあるメモリを読み、その番地に置いた値を使います。',
  'ネイティブの呼び出しでも、先に3と5をWebAssemblyのスタックへ積みます。',
  'x86-64 のこの見本では n + 4*n を計算し、約束どおり EAX に答えを置く',
 ],2,[
  'この指図は番地を求める形で計算します。番地にある値を読む仕事はしません。',
  'このバイト列はWindows x86-64用です。CPUのレジスタを使って結果を渡します。',
  '頼む側と引き受ける側で、渡す数と返す答えをどの小棚に置くか合わせます。',
 ],machine),
 execution:single([
  'どちらもネイティブの同じCPU命令としてそのまま実行できます。',
  '片方はx86-64が読めるネイティブ命令です。もう片方はWebAssemblyの規則を実装した実行環境で同じ値を求めます。',
  'CPUで実行する版だけ、32ビットの上限を超えた値をそのまま返せます。',
 ],1,[
  'WebAssemblyの命令を実行するには、その形式を扱う実行環境が要ります。',
  '仮想の命令セットには、解釈したりネイティブ命令に翻訳したりする実装があります。',
  'この関数の両方の実装では結果を32ビットにそろえて、収まらない上位を捨てます。',
 ],agreement),
};
