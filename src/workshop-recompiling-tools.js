function workload(inputs){
 let current=null,last=null,streak=0,compiled=0,fellBack=0,cost=0;
 for(const shape of inputs){
  if(current!==null&&current!==shape){
   fellBack++;
   cost+=2;
   current=null;
  }
  if(current===shape){
   cost++;
   continue;
  }
  cost+=5;
  streak=shape===last?streak+1:1;
  last=shape;
  if(streak===3){
   current=shape;
   compiled++;
   cost+=4;
  }
 }
 return [String(inputs.length*5),String(cost),String(compiled),String(fellBack)];
}
const sample1={n:3},sample2={decorated:true,n:7};
const light=box=>box.n*5;
const lifecycle={
 caption:'最適化した方法が前提を外れ、新しい方法を作るまで',
 columns:['段階','どちらの箱か','採用する処理','値'],
 rows:[
  ['初めの観測','A','標準の処理で進め、箱の形を記録',String(light(sample1))],
  ['1回目の最適化','A','Aに対応する処理を生成',String(light(sample1))],
  ['前提が違う','B','他の形で最初の処理を使い続けず、実行を戻す',String(light(sample2))],
  ['2回目の最適化','B','増えた観測結果から、改めて処理を作る',String(light(sample2))],
 ],
};
const costs={
 caption:'実行する物の形が変わる回数で、仮の費用を比較',
 columns:['仕事（A/Bは箱の形）','巻物を毎回読み直す台','途中で作業札を替える台','作業札を用意した回数','戻った回数'],
 rows:[
  ['Aが20回',Array(20).fill('A')],
  ['A4回、B4回、A4回','AAAABBBBAAAA'],
  ['AとBを交互に12回','ABABABABABAB'],
 ].map(([title,pattern])=>[title,...workload(pattern)]),
};
const strategies={
 caption:'速い処理を作り、切り替えて使うときに考えること',
 columns:['判断','よい点','かかる仕事'],
 rows:[
  ['よく使う形を観測する','実際の入力の傾向に合わせられる','観測する時間、記録のためのメモリ'],
  ['条件を置いて翻訳する','同じ形が続く間は、よく使う箇所を速くできる','翻訳した命令の保管と条件の確認'],
  ['前提が外れたら戻る','もとの言語の計算結果を保てる','どこから続けるか、途中の値を復元する'],
  ['もう一度翻訳するか選ぶ','入力の傾向が落ち着けば、別の形でも速くできる','判断を誤ると翻訳と戻りを繰り返す'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRecompilingToolsTrials={
 order:{
  choices:[
   '違う形が来たので前提を確かめ、別の実行へ戻る',
   'まず標準の処理で何度か動かし、使う形を調べる',
   '違う形でも条件を見ず、古い処理で同じ場所の値を読む',
   '同じ形が続いているなら、その形を扱う処理を翻訳する',
   '新しい観測を集め、必要なだけ使うならもう一度翻訳する',
  ],
  answer:[1,3,0,4],
  run(selected){
   const answer=[1,3,0,4],ok=selected.length===answer.length&&answer.every((value,i)=>value===selected[i]);
   return {ok,lines:[ok?'仕事を観察し、早い手順に組み直し、前提が変わったあとも動かして作り直す順をたどれました。':'動きを観察してから手順を組み直し、前提が変わったら道具を作り直すか考えます。'],plot:lifecycle};
  },
 },
 costs:single([
  '動的に翻訳すると、速い形が続かなくても、全ての例で合計の時間が減ります。',
  '同じ形が続く例では翻訳費用を後の実行で補えます。何度も前提が外れる例では、更新の費用が増えます。',
  'はじめの観測や、元の処理へ戻る場合の費用はありません。',
 ],1,[
  '最適化してすぐ違う形になると、翻訳を繰り返す費用の方が大きい場合があります。',
  'Aが20回では仮の作業36、4回ごとに形が変わる12回では64です。実際の時間は処理系で変わります。',
  '翻訳と戻るための作業を数えると、短い仕事では解釈だけの方が小さくなる場合があります。',
 ],costs),
 strategies:single([
  '実行途中の状態を保ち、前提が合わないときは元の計算を続けます。新しい翻訳は、同じ形が続くかと準備の費用を見て判断します。',
  '前提と違う形が来ても、最適化の途中だった値は全部捨て、最初と同じ結果にします。',
  '処理の命令を増やせば増やすほど、時間もメモリも必ず減ります。',
 ],0,[
  '速くできる所と、動きの正しさを保つ方法を分けて、どこで再コンパイルするか決めました。',
  '途中で計算した値がある場合は、続きの計算に必要な情報を保たなければなりません。',
  '生成するコードと記録の場所が増えるため、翻訳の回数や量も考えます。',
 ],strategies),
};
