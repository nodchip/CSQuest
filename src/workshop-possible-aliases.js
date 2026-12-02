const cellTypes={A:'灯油の記録',B:'知らせの記録'};
const constraints=[['p','A'],['q','p'],['p','B']];
export function collect(){
 const sets={A:new Set(['A']),B:new Set(['B']),p:new Set(),q:new Set()};
 let changed=true;
 while(changed){
  changed=false;
  for(const [destination,source] of constraints){
   const previous=sets[destination].size;
   for(const cell of sets[source])sets[destination].add(cell);
   changed ||= sets[destination].size!==previous;
  }
 }
 return sets;
}
const cells=collect();
const setText=items=>[...items].join('、')||'なし';
const summary={
 caption:'前後の位置を無視し、代入が作る指し先を合わせる',
 columns:['札','手順全体を見て分かる指し先','この例で考えられる種類'],
 rows:['p','q'].map(name=>[name,setText(cells[name]),setText([...cells[name]].map(cell=>cellTypes[cell]))]),
};
const program={
 caption:'実行では、代入を行った時点で札の指し先が決まる',
 columns:['順','操作','p の指し先','q の指し先'],
 rows:[['1','p にAの番地を入れる','A','なし'],['2','p の番地を q に写す','A','A'],['3','p にBの番地を入れる','B','A']],
};
const pairs={
 caption:'同じ一つの箱を指す可能性を、集合の重なりから調べる',
 columns:['比べる二つ','指し先の組','重なり','判定'],
 rows:[['A','B'],['A','p'],['B','p']].map(([a,b])=>{
  const overlap=[...cells[a]].filter(cell=>cells[b].has(cell));
  return [a+' と '+b,setText(cells[a])+' ／ '+setText(cells[b]),setText(overlap),overlap.length?'同じかもしれない':'別々'];
 }),
};
const reads={
 caption:'二つの枝で、書く前の読みを後の読みでも使えるか',
 columns:['p が指す箱','書く前の A','p で9を書いた後のA','前の値で置き換えられる'],
 rows:['A','B'].map(cell=>{
  const initial={A:3,B:7},after={...initial,[cell]:9};
  return [cell,String(initial.A),String(after.A),initial.A===after.A?'はい':'いいえ'];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPossibleAliasesTrials={
 summary:step([
  '最後の行だけを見て、どの位置でも p と q は B だけを指すと判断します。',
  '前後を区別しない解析では、代入を合わせて p と q の候補に A、B を入れます。候補の種類も二つです。',
  '新しい候補が一つ届くたび、それまでの候補を全部捨てます。',
 ],1,[
  '実行場所を区別しない近似では、その変数への別の代入も使います。',
  '既知の指し先とその種類を安全側にまとめられました。',
  'どの位置で使うかを分けないため、候補は合わせて持ちます。',
 ],summary),
 program:step([
  '実行の二行目では p の番地がAなので q にAが入り、その後pをBへ変えても q はAのままです。',
  '最後に p がBを指すと、二行目で写した q の番地も必ずBへ変わります。',
  '実行順が分かっても q の指し先はどんなときも決められません。',
 ],0,[
  '全体の候補集合と、決まった時点で実際に読んだ番地の違いを確かめました。',
  '番地の値をコピーした後、p 自体を違う番地へ付け替えています。',
  'この決まった実行では二行目で p の中にAの番地があります。',
 ],program),
 pairs:step([
  '二つの変数名が違えば、指す箱は常に別々です。',
  'AとBが違う箱である場合、p はどちらとも同じ場所を指せません。',
  'AとBは別々です。p は枝によってAまたはBなので、pとそれぞれの箱は同じかもしれません。',
 ],2,[
  '同じ箱を指すか考えるときは、札の名前より、札が示す置き場所を比べます。',
  'どちらか一方を指す p は、各箱と同じ場所を指す場合があります。',
  '同じ場所を指し得る組と、候補が重ならない組を区別できました。',
 ],pairs),
 reads:step([
  'p がAを指すときも、書いた後にAを再読込みせず、前の3を使えます。',
  'p がAの場合だけAが9へ変わります。p がどちらか不明なうちは、後の読取りをいつも前の3へ置き換えられません。',
  'p がBを指すと確認できた場合も、Aは必ず9に変わります。',
 ],1,[
  '同じ箱への書込みで、後の読取りの値が変わります。',
  '別名の候補が最適化を制約する具体的な結果を確かめられました。',
  'Bへ書くとAは3のままです。箱が別であることを確認します。',
 ],reads),
};
