function runMain(args,environment){
 const quantity=args[1];
 if(args.length!==2||quantity.length!==1||!/^[0-8]$/.test(quantity)){
  return {out:'',err:'invalid quantity',status:2};
 }
 return {out:quantity+' '+(environment.CSQUEST_FIXTURE_MODE??'normal'),err:'',status:0};
}
const pipeline={
 caption:'小さなCの道具を起動し、使い終わるまで',
 columns:['段階','どこが行うか','使うもの'],
 rows:[
  ['プロセスを起動する','OSとローダー','実行ファイルを読み込み、作業に使う記憶、渡す値や環境を用意する'],
  ['言語の処理を準備する','Cランタイム','標準の入出力などを準備し、渡す値をそろえて main を呼ぶ'],
  ['指示を読み実行する','アプリケーション','渡された数、近くの設定、結果を送る先を使う'],
  ['終了する','ランタイムとOS','終了の片付けと終了状態の受け渡しを行う'],
 ],
};
const results={
 caption:'同じ道具に、違う数を渡し、違う仕事場で動かす',
 columns:['最初に渡す数','環境','標準出力','標準エラー','終了値'],
 rows:[
  [['launch','5'],{CSQUEST_FIXTURE_MODE:'quiet'}],
  [['launch','5'],{}],
  [['launch','9'],{CSQUEST_FIXTURE_MODE:'quiet'}],
  [['launch'],{}],
 ].map(([args,env])=>{
  const {out,err,status}=runMain(args,env);
  return [args[1]??'渡す値なし',env.CSQUEST_FIXTURE_MODE??'設定なし',out||'空',err||'空',String(status)];
 }),
};
const services={
 caption:'手順を動かしている間、世話役が受け持つ仕事',
 columns:['場面','世話役の仕事','仕事場の管理役との関係'],
 rows:[
  ['開始する','渡す札と答えの受け口をそろえる。使う指示書も読むことがある','工房の管理役が指示書の置き場を整える'],
  ['値と呼び出しを管理する','戻る場所を控える枠、必要に応じて場所を取る箱、途中の失敗を扱う。一部の道具では、要らなくなった箱を片付ける','必要な棚は工房の管理役に借りる'],
  ['複数の仕事や処理の変化を扱う','複数の仕事の順番を決めたり、動きながら指示書を直したりすることがある','工房の管理役から、それぞれの仕事の時間を借りることがある'],
  ['作業を終える','必要な後片付けや出力の確定を行う','工房の管理役を通じて、頼んだ人へ終わった知らせを渡す'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopStartingToolsTrials={
 order:{
  choices:[
   'mainの仕事を実行し、結果を返したら終了の情報を渡す',
   'OSとローダーが実行環境を準備してプログラムを起動する',
   'mainを呼んだあとで、プログラムの置き場所を初めて決める',
   'ランタイムが入出力と渡す値などを用意し、mainを呼べるようにする',
   '終了値が決まってから、プログラムの最初の命令を読む',
  ],
  answer:[1,3,0],
  run(selected){
   const ok=selected.length===3&&selected[0]===1&&selected[1]===3&&selected[2]===0;
   return {ok,lines:[ok?'開始時に誰が何をそろえるかを順に確かめました。':'プロセスが動き始め、言語の準備が進んだあとに、mainが処理をします。'],plot:pipeline};
  },
 },
 input:single([
  '使う数は渡す値で、部屋の既定の設定は環境で受け取れます。設定を省けば normal になります。',
  '渡す値で渡す数は、実行する前にソースを書き換えないと変えられません。',
  '実行するたび環境の設定が必ず上書きされ、quietのままにはできません。',
 ],0,[
  '使う数5は二つの例で同じです。環境の設定が有る場合と、無い場合を区別します。',
  '渡す値の並びは同じ実行ファイルに別の入力を渡すために使えます。',
  'この道具は渡された環境を読みます。quietが無ければ自分の既定の値を使います。',
 ],results),
 result:single([
  '範囲を外れた場合も、成功の結果と同じ標準出力へ数を送って0で終わります。',
  '範囲を外れた場合は標準エラーへ知らせ、2で終わります。呼ぶ側は出力と終了値を別に見られます。',
  '呼んだ側はいつも画面を読むしかなく、終了値は受け取れません。',
 ],1,[
  '失敗したときは標準出力に成功の数を出さず、終了値でも区別します。',
  'この道具では成功の0と、使い方が正しくない2を使います。別の道具は別の値を決められます。',
  'OSやランタイムの仕組みにより、呼んだ側は終了状態を調べられます。',
 ],results),
 services:single([
  'OSが全ての言語で、自動回収や、どの型の例外かわかる仕組みをまったく同じ形で実装します。',
  'ランタイムは起動時しか動かず、処理の途中の値や呼び出しは扱いません。',
  '言語の実行環境が、読み込み、記憶、呼び出しと例外、並行処理などを必要に応じて扱います。',
 ],2,[
  'OSが用意する記憶やスレッドで、言語ランタイムが独自の規則を扱うことがあります。',
  'ランタイムは、実行中も値の配置や記憶の管理などを行うことがあります。',
  '起動や終了に加えて、記憶や例外、処理の進み方に関わる役目を区別できました。',
 ],services),
};
