export const rows=['lamp-A12:blue','lamp-B05:amber','lamp-A02:blue','lamp-A02:blue',
 'burn-A07:blue','lamp-A123:blue','lamp-X88:green'];
export const pattern=/^lamp-([A-Z][0-9]{2}):(blue|amber)$/u;
const classified=rows.map(line=>[line,pattern.exec(line)]);
const matched=classified.flatMap(([,match])=>match?[{id:match[1],color:match[2]}]:[]);
const list=matched.map(({id,color})=>id+':'+color);
const sorted=list.toSorted();
const counts=new Map([['blue',0],['amber',0]]);
for(const {color} of matched)counts.set(color,counts.get(color)+1);
const capture={
 caption:'一行全体を調べて、札番号と色を取り出す',
 columns:['元の行','札番号','色','判定'],
 rows:classified.map(([line,match])=>[line,match?.[1]??'—',match?.[2]??'—',match?'残す':'除く']),
};
const order={
 caption:'列と並べ替えは、同じ行を二枚とも保つ',
 columns:['位置','取り出した先から並べた列','並べ替えた列'],
 rows:list.map((item,i)=>[String(i+1),item,sorted[i]]),
};
const totals={
 caption:'色の名前ごとに、何件あったかを数える',
 columns:['色','数えた枚数','繰り返しの扱い'],
 rows:[...counts].map(([color,n])=>[color,String(n),'同じ札が複数あれば枚数分']),
};
const summaries={
 caption:'同じ受取り記録から必要なものを作る',
 columns:['目的','操作','結果'],
 rows:[
  ['形式を検査','行の先頭から末尾までを確かめる決まり','四行を残し、三行を除く'],
  ['届け先順に並べる','札番号を取り出し、記録を並べ替える',sorted.join('、')],
  ['色の使用枚数','色をキーに数える',[...counts].map(([key,n])=>key+' '+n).join('、')],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPatternedNoticesTrials={
 match:step([
  'lamp の文字をどこかに含めば通します。三桁や緑も残ります。',
  '行頭から lamp-、大文字一つと数字二つ、色 blue または amber を行末まで確認します。',
  '数字の桁数や行頭は確かめず、最後が blue の行だけ残します。',
 ],1,[
  '行の一部に合っても、全体の形式を満たさない札が残ります。',
  '書式から外れた接頭辞、桁数、色をそれぞれ除けました。',
  '行頭と二桁を確認し、amber の行も残します。',
 ],capture),
 order:step([
  '札番号と色を取り出して配列に並べると、同じ A02 の行も二つ残せます。札番号で順に並べ替えます。',
  '札番号が同じ場合は、入力の枚数に関係なく一枚にまとめます。',
  '配列に入れると何もしなくても札番号の順に並びます。',
 ],0,[
  '配列で同じものを複数置き、並べ替えでも枚数を保ちました。',
  '同じ札番号の二枚も、今回の集計では別々に数えます。',
  '入力順に入れた列を並べ替える処理が必要です。',
 ],order),
 totals:step([
  'すべての行を一つの数字だけで数え、色ごとの枚数は4にします。',
  '同じ札番号は一つなので、blue は二枚になります。',
  '連想配列で色をキーにし、一枚ずつ加えます。blue は3、amber は1です。',
 ],2,[
  '合計の件数と、色別に数えた件数を区別します。',
  '同じ番号が二枚あります。両方とも青の枚数に入れます。',
  '色を使って対応する件数を探し、一枚ずつ足せました。',
 ],totals),
 summary:step([
  '並べ替えを行えば、形式と色の枚数も同時に確かめられます。',
  '書式検査、並べ替えて作る一覧、色をキーにした集計を別々の操作で作ります。',
  '形式の検査をすると、重複や並び順も必ず自動で変わります。',
 ],1,[
  '順に並べる操作と、形式や色の条件を評価する操作を分けます。',
  '同じ行を入力にして、目的の異なる三つの結果を作れました。',
  '検査では並べ替えや重複除去は行いません。',
 ],summaries),
};
