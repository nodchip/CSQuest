const inputs=[
 'unsigned glow(unsigned n) { return n*5u; }',
 'unsigned pump(unsigned x) { return x*2u; }',
];
function read(source){
 const match=/^unsigned ([a-z_]\w*)\(unsigned ([a-z_]\w*)\) \{ return \2\*([0-9]+)u; \}$/.exec(source);
 if(!match)throw new SyntaxError('扱える宣言と式の形を確かめる');
 const [,name,argument,scale]=match;
 return {name,argument,scale:Number(scale)};
}
function transpile({name,argument,scale}){
 return ['def '+name+'('+argument+'):','return ('+argument+' * '+scale+') & 0xffffffff'].join(' ／ ');
}
const target={
 caption:'Windows の作業場から、どこで使う道具を組むか',
 columns:['指定したターゲット','組み上がった部品','整数の命令','どこへ渡すか'],
 rows:[
  ['x86_64-w64-windows-gnu','COFF x86-64','lea eax, [rcx+4*rcx] ／ ret','Windowsのx86-64向けの道具'],
  ['aarch64-unknown-linux-gnu','ELF64 AArch64','add w0, w0, w0, lsl #2 ／ ret','LinuxのAArch64向けの道具'],
 ],
};
const stages={
 caption:'同じCの関数を、どの形に変えるか',
 columns:['作るもの','入力','出力'],
 rows:[
  ['クロスコンパイル','Windows上のCのソース','別のCPUとOSに合わせたオブジェクト。ターゲットのリンカなどが必要'],
  ['ソース間翻訳','Cの宣言と、32ビットの符号なし乗算','Pythonのソース。Pythonを実行できる環境に渡す'],
 ],
};
const sources={
 caption:'C の手順を読み、同じ仕事をする Python の見本を作る',
 columns:['Cの入力','取り出した情報','Pythonの出力（／は改行）'],
 rows:inputs.map(source=>{
  const tree=read(source);
  return [source,[tree.name,tree.argument,tree.scale].join(' ／ '),transpile(tree)];
 }),
};
function check(n,scale){
 return (BigInt(n)*BigInt(scale))&0xffffffffn;
}
const arithmetic={
 caption:'上限の近くで、数の扱いの違いを確認',
 columns:['n','Cの結果と範囲を保つPython','上位を捨てないPython'],
 rows:[0,3,7,4294967295].map(n=>[String(n),String(check(n,5)),String(BigInt(n)*5n)]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCrossTargetsTrials={
 target:single([
  '作業台のWindows用を選ぶだけで、出来上がるファイルは必ずLinuxにも合います。',
  '違う機械に配るなら、作業するWindowsと、成果物を使うLinux AArch64を分けて指定します。',
  '計算役が同じなら、組み上がった部品の形や、数と答えの受け渡しの決まりは関係ない',
 ],1,[
  'コンパイラを動かす場所と、作ったものを動かす場所は別の指定です。',
  '同じ巻物から、WindowsのCOFFとLinuxのELFが作られました。対象のCPUとOSを確認します。',
  '部品の形、数と答えをどこで受け渡すか、必要なら借りる道具も、使う先に合わせます。',
 ],target),
 stages:single([
  'クロスコンパイルでは別の機械に向けた成果物を作ります。ソース間翻訳では高水準の言語から、別の高水準の言語のソースを出します。',
  'Pythonのソースを出す翻訳と、Linuxのオブジェクトを出す翻訳は同じ形式です。',
  'Windowsから他の機械用を作るには、すでに対象の機械でコンパイラを動かしている必要があります。',
 ],0,[
  '出力が機械用のファイルか別の言語のソースかを分けられました。',
  'オブジェクトとPythonのソースでは、次に処理する道具が異なります。',
  '工作用の機械が違っても、対象に合うコードを作るクロスコンパイラが使えます。',
 ],stages),
 sources:single([
  'Cの各記号を並べ替えずそのまま写すと、Pythonの文にもなります。',
  '名前と渡す値をどの関数でも glow と n に変え、数字も5にそろえます。',
  '関数名、渡す値、乗算の数を取り出してPythonの文にします。元のCの32ビットの結果を保つ処理も添えます。',
 ],2,[
  'それぞれ違う言語の宣言と式があります。意味を保って表し方を変えます。',
  '取った名前や数を使うので、glowの5倍とpumpの2倍を区別できます。',
  '高水準のソースから別の高水準のソースを作る方法を、二つの関数で確かめました。',
 ],sources),
 overflow:single([
  '小さい数の結果が合えば、最も大きい32ビットの数でも必ず合います。',
  'Pythonの整数は必要に応じて増えるので、このCの結果を再現するには下位32ビットを取り出します。',
  '大きい数を渡すとPythonでもCでも必ず0になります。',
 ],1,[
  '上限の近くでは、Cの符号なし整数と大きくなるPythonの整数の結果が分かれます。',
  '下位32ビットを選ぶ演算を足すと、この対象の符号なし整数の結果を保てます。',
  '最も大きい値を5倍した結果の下位32ビットは4294967291です。',
 ],arithmetic),
};
