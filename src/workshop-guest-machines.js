const loading={
 caption:'別に立ち上げた作業室で、新しい道具を使えるようにする',
 columns:['段階','処理','灯り工房の例'],
 rows:[
  ['設計を読む','道具の名前に合う設計図を探す','灯りの道具の設計図を開く'],
  ['部品をつなぐ','指示と道具で使える札を照らす','使う札の種類と枚数が合うことを確かめる'],
  ['最初の灯りを用意する','必要になったときに最初の支度をする','最初に使うときの明かりを決める'],
 ],
};
function check(code){
 const stack=[];
 for(const instruction of code){
  if(instruction==='add'){
   if(stack.at(-1)!=='Int'||stack.at(-2)!=='Int')return '足し算には数の札が二枚必要';
   stack.pop();
  }else stack.push(instruction);
 }
 return stack.length===1?'通す':'結果が一つ必要';
}
const types={
 caption:'実行を始める前に、命令に合う値の種類を確認する',
 columns:['命令の札','検査の結果'],
 rows:[['Int','Int','add'],['Int','Ref','add'],['Int','add']].map(code=>[
  code.map(word=>({Int:'数の札',Ref:'棚の札',add:'足し算の指示'}[word])).join(' ／ '),check(code),
 ]),
};
function runThreads(){
 const a={local:2},b={local:3},shared={count:0};
 return [['A',a],['B',b]].map(([name,frame])=>{
  const previous=shared.count;
  shared.count+=frame.local;
  return [name,String(frame.local),String(previous),String(shared.count)];
 });
}
const threads={
 caption:'別々の枠を持つ二つの実行の流れ',
 columns:['動かす順（更新を同期した例）','それぞれの枠の値','共用の箱の前の数','更新した後'],
 rows:runThreads(),
};
function start(host){
 if(!Object.hasOwn(host,'emit'))return ['知らせの受け口がなく、道具を動かせない','なし'];
 return ['使う機能を一つ渡せる',String(host.emit(3))];
}
const access={
 caption:'外から受け取った部品に、使ってよい操作を渡す',
 columns:['渡す機能','開始できるか','結果'],
 rows:[
  ['何も渡さない',...start({})],
  ['知らせの受け口だけ用意する',...start({emit:n=>n+5})],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGuestMachinesTrials={
 loading:single([
  'クラスの情報を探す前に、処理を全部実行して初期値を決めます。',
  'クラスを読み込み、適切な段階で形や型を確認し、最初に必要になったときなどに初期化します。',
  '読み込み、確認、初期化はどの処理系でも一つの命令で同時に起きます。',
 ],1,[
  '何を読み込むかを先に把握し、使える形かを検査します。',
  '設計を読み、使える形か確かめ、必要になったときに最初の灯りを用意します。',
  '各段階で受け持つことが異なり、処理系が行う時点にも約束があります。',
 ],loading),
 check:single([
  'この命令は Int と Int なら受理します。参照を積む場合や、値が一つしかない場合は拒否します。',
  '実行前は何も調べず、足し算してから型を調べます。',
  'Int が一つあれば、自動で次の数をコピーすることにします。',
 ],0,[
  '命令を動かす前に、必要な型と個数を調べられました。',
  '仮想機械は実行前に守るべき条件を検査する場合があります。',
  'ここで使う足し算の命令は、二つの入力を自分では補いません。',
 ],types),
 threads:single([
  '実行の流れが別なら、言語ランタイムに関係なく全ての値が別々になります。',
  '二人の仕事が別々でも、同じ作業枠にある手元の札を必ず上書きする',
  '流れごとに枠を持てます。同じ箱に触れる場合は、更新が重ならないよう順を決めます。',
 ],2,[
  '枠が別々でも、別に場所を取った箱を、二人で共用することがあります。',
  'この例ではそれぞれの枠に2、3を持ち、共用の箱に対して更新を順に行います。',
  'この順の更新では合計5になります。実行を同期する方法を用意して、共有の値を保ちます。',
 ],threads),
 access:single([
  '届いた部品なら、元の提供先に関係なく、工房のすべての道具をそのまま使わせます。',
  '部品を囲いの中で動かし、使わせる操作だけを渡します。元の工房の資源を読めるかは別に制御します。',
  '一つの操作を許せば、処理の時間も記憶もいつも制限内に収まります。',
 ],1,[
  '部品に必要な操作を確かめ、許可したものに限って渡します。',
  '囲いの中を自由に動くことと、外で許される仕事を分けます。',
  '外でできることを限るのに加え、実行時間や記憶を使いすぎない仕組みを考えます。',
 ],access),
};
