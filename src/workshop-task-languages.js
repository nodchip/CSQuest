export const lamps=[{id:'L1',power:4},{id:'L2',power:6},{id:'L3',power:3}];
const sql={
 caption:'台帳から、明るさ4以上を明るい順に取り出す',
 columns:['札','明るさ'],
 rows:lamps.filter(item=>item.power>=4).toSorted((a,b)=>b.power-a.power).map(({id,power})=>[id,String(power)]),
};
const formula={
 caption:'風と大きさを使うデータ分析の式から作った表',
 columns:['観測','切片','風 wind','大きさ size'],
 rows:[[1,4],[2,1]].map(([wind,size],index)=>[`観測${index+1}`,'1',String(wind),String(size)]),
};
const embedded={
 caption:'機器の入力を一つ読み、その値から点灯の指示を出す',
 columns:['明るさの入力','3未満か','次に出す信号'],
 rows:[2,3,5].map(level=>[String(level),level<3?'はい':'いいえ',level<3?'点灯':'消灯']),
};
export const alerts=[true,false,true];
const synchronous={
 caption:'一つ前の刻で受けた知らせを使う。最初の刻は「なし」',
 columns:['刻','今の知らせ','前の刻の知らせを使う出力'],
 rows:alerts.map((value,i,all)=>[String(i),value?'あり':'なし',all[i-1]?'あり':'なし']),
};
const circuit={
 caption:'二つの入力がそろったときに信号を出す回路',
 columns:['準備','要求','出力'],
 rows:[0,1].flatMap(ready=>[0,1].map(request=>[String(ready),String(request),String(ready&&request)])),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTaskLanguagesTrials={
 sql:step([
  '台帳用の言語で明るさ4以上を選び、明るい順に取り出します。',
  '時刻ごとの前の値を読む仕組みで、どの行も明るい順になります。',
  '明るさが小さい順で並べ、4未満の札を先に出します。',
 ],0,[
  '取り出す条件と並べる順を、台帳に対する指定でまとめられました。',
  '時刻ごとの値を調べることと、台帳の行を並べることは別です。',
  '条件を満たす行の中で、先に大きい数を出します。',
 ],sql),
 formula:step([
  '風と大きさの列の値を直接書き換えます。',
  '分析用の式で風と大きさを指定し、分析へ渡す表の列を作ります。',
  '機器の端子へ風と大きさの文字を直接出します。',
 ],1,[
  '使う列を指定する場合、元の観測値は書き換えません。',
  '分析用の式から、モデルに必要な列ができることを確認しました。',
  '分析用の式は、観測値から使う列を指定します。',
 ],formula),
 embedded:step([
  '明るさが2なら消灯し、3なら点灯します。',
  '台帳全体を並べてから、明るさに関係なく点灯します。',
  '機器の端子から値を読み、2なら点灯、3や5なら消灯します。',
 ],2,[
  '3未満のときに点灯します。境目の3での動きを見ます。',
  '組み込みの例では、機器に対応する入り口と出力を使います。',
  'どの値を読み、どの信号を出すかを、機器に合わせて選べました。',
 ],embedded),
 synchronous:step([
  '最初の出力をなしとし、その後は一つ前の刻の知らせを出します。',
  '今来た知らせを、その刻の出力にそのまま使います。',
  '最初の刻の出力を、最後に届く知らせに合わせます。',
 ],0,[
  '初めの値と、次の刻以降に引き継ぐ値を決められました。',
  '前の刻の値を使うには、今の知らせとは別に記録します。',
  '最初の出力は、後の入力が届く前に使える値で決めます。',
 ],synchronous),
 circuit:step([
  '準備か要求のどちらかが1なら、信号を出す回路を選びます。',
  '準備と要求が両方1のときだけ、信号を出す回路を選びます。',
  '準備と要求のどちらか一方だけが1なら信号を出します。',
 ],1,[
  '片方だけで信号を出してもよいか、仕様の表を確かめます。',
  '入力の組に対する回路の動きを選べました。',
  '両方が必要な仕様では、片方だけの組で信号を出しません。',
 ],circuit),
};
