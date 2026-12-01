const pattern=/^(lamp|map)-(\d{2})$/;
const labels=['lamp-04','map-12','lamp-4','lamp-04-extra'];
const matches=labels.map(text=>({text,match:pattern.exec(text)}));
const extracting={
 caption:'決まった形に合う札から、種類と番号を抜き出す',
 columns:['札','形に合うか','種類','番号'],
 rows:matches.map(({text,match})=>[text,match?'合う':'合わない',match?.[1]??'なし',match?.[2]??'なし']),
};
const replacing={
 caption:'形に合う札だけ、番号、種類の順に並べ替える',
 columns:['元の札','置換後'],
 rows:labels.map(text=>[text,text.replace(pattern,'$2 / $1')]),
};
const expression='stock + 2';
const interpreting={
 caption:'同じ文字を表示する場合と、現在の数を使って評価する場合',
 columns:['現在のstock','文字として表示','計算する決まりとして評価'],
 rows:[4,9].map(stock=>[String(stock),expression,String(stock+2)]),
};
const difference={
 caption:'文字を読むために使う道具を、仕事ごとに選ぶ',
 columns:['したいこと','選ぶ道具'],
 rows:[
  ['決まった形の札を調べる','文字の並びが合うか見て、必要な部分を取り出す'],
  ['新しい順番で札を表示する','抜き出した部分で文字を置き換える'],
  ['現在の数に2を足す処理だけを行う','許可された計算を選ぶ'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWritingAsPatternOrRuleTrials={
 extracting:step([
  'lamp-04とmap-12から、種類と2桁の番号を取り出せます。',
  'lamp-4も、形が同じなのでそのまま受け入れます。',
  'lamp-04-extraも、先頭の部分が似ていれば札全体が合います。',
 ],0,[
  '二つの種類と、ちょうど2桁の番号に合う札を見つけられました。',
  '番号は2桁必要です。1桁では決めた形に合いません。',
  '札全体が合うかを調べるので、末尾の余分な文字まで確認します。',
 ],extracting),
 replacing:step([
  '合った札があれば、すべての札を同じ固定の文字へ変えます。',
  '取り出した番号と種類を並べて、合った札だけを置き換えます。',
  '種類と番号は捨て、元の文字をそのまま二つ書きます。',
 ],1,[
  '置換の材料には、それぞれの札から抜き出した文字を使えます。',
  '抜き出した番号と種類を、新しい順番で使えました。',
  '決まった形に合ったときは、抜き出した部分を置換に使います。',
 ],replacing),
 interpreting:step([
  '文字のまま表示すれば、stockに合わせて6や11に変わります。',
  '同じ式を読み込めば、現在のstockが変わっても答えは違いません。',
  '文字の表示は同じです。評価すればstockが4なら6、9なら11になります。',
 ],2,[
  '文字の表示では、現在の値を読み取る処理は起きません。',
  '現在の値を式から参照する場合は、その値に応じて評価結果が変わります。',
  '文字として扱うことと、計算として実行することを区別できました。',
 ],interpreting),
 difference:step([
  '受け取る文字はすべて、実行する決まりとして扱います。',
  '札にできる文字の並びは、決めた形を目印に調べます。計算には、工房で許された手順を使います。',
  '札の置換には、置き換えたい文字を計算として実行する必要があります。',
 ],1,[
  '札は文字として確認し、この仕事に必要な計算を別に選べます。',
  '文字の検査と、値に対して許可した操作を使い分けられました。',
  '種類と番号を並べ替えるには、抜き出した文字を使えば足ります。',
 ],difference),
};
