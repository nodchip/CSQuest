const actions={read:'読む',write:'1増やして書く',add:'原子的に加える',lock:'鍵を取る',unlock:'鍵を放す'};
function run(schedule){
 let count=0,owner;
 const values={};
 return schedule.map(([worker,action])=>{
  let note;
  switch(action){
   case 'read':values[worker]=count;note='読み取った値 '+count;break;
   case 'write':count=values[worker]+1;note='共有値を更新';break;
   case 'add':count++;note='読み取りと加算を一回で行う';break;
   case 'lock':
    if(owner===undefined){owner=worker;note='取得';}
    else note='使っているため待つ';
    break;
   case 'unlock':owner=undefined;note='解放';break;
  }
  return [worker,actions[action],note,String(count),owner??'なし'];
 });
}
const columns=['スレッド','操作','起きたこと','共有の数','鍵の持ち主'];
const racing={
 caption:'各読取りと書込みが個別に終わっても、二つの更新が重なる',
 columns,
 rows:run([['A','read'],['B','read'],['A','write'],['B','write']]),
};
const atomic={
 caption:'読み取りと更新を一つの原子的操作にする',
 columns,
 rows:run([['A','add'],['B','add']]),
};
const locked={
 caption:'同じ排他の鍵を使い、読取りと書込みをまとめて保護する',
 columns,
 rows:run([['A','lock'],['A','read'],['B','lock'],['A','write'],['A','unlock'],['B','lock'],['B','read'],['B','write'],['B','unlock']]),
};
const modes={
 caption:'二件の加算を、三つの手順で同じ共有の数に行う',
 columns:['手順','最後に記録した数','別の処理が間に入れるか'],
 rows:[
  ['読取りと更新を分ける',racing.rows.at(-1)[3],'読んでから書くまでに入る'],
  ['一つの原子的な加算',atomic.rows.at(-1)[3],'一回の加算の途中には入らない'],
  ['読取りと書込みを同じ mutex で保護',locked.rows.at(-1)[3],'鍵を取った作業だけが中で更新'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedCounterTrials={
 race:step([
  'AもBも、それぞれの読取りで別の値を見るので、最後は必ず2です。',
  'AとBが先に0を読み、どちらも1を書いた場合、二件の加算でも最後は1です。',
  '一つの読み取りが完了すると、その時点で共有値は自動で増えます。',
 ],1,[
  '二つとも書込みの前に同じ0を読めます。',
  '二つの仕事が同じ記録を使う場合の更新喪失を確かめました。',
  '読取りと書込みは別々の操作です。',
 ],racing),
 atomic:step([
  '各スレッドで、共有値の現在値を一回の原子的な加算で増やすと、最後は2です。',
  'それぞれの読取りと書込みを個別に原子的にすれば、その間の他の作業も必ず止まります。',
  '原子的な加算をすると、二つ目のスレッドは共有値を読めません。',
 ],0,[
  '一つの原子的な加算の途中に、もう一つの加算が入りません。',
  '二つの操作の間に他のスレッドが入れるかも考えます。',
  '二つの加算とも実行され、順に共有値を更新します。',
 ],atomic),
 mutex:step([
  'AとBがそれぞれ別の鍵を使えば、同じ共有値を守れます。',
  '読取りだけを同じ鍵で保護すると、書込みまで別のスレッドが入れません。',
  '同じ鍵を取ってから読み、更新してから放します。もう一方は解放まで更新せず、後で読みます。',
 ],2,[
  '同じ共有値を囲むには、両方が共通の鍵に従います。',
  '読取りのあとですぐ鍵を放すと、書く前に別のスレッドが入れます。',
  '同じ mutex で読取りから書込みまでを保護できました。',
 ],locked),
 compare:step([
  '共有メモリを選んだら、どの操作の組合せでも最終値は常に同じです。',
  '共有の数を二つのスレッドで読み書きできます。必要な結果を保つには、途中へ入ってよい操作の範囲を決めます。',
  '数字を一つだけ使う仕事なら、共有メモリへの二つの書込みが更新を失うことはありません。',
 ],1,[
  '操作が分かれているか、加算が一つになっているかで結果が変わります。',
  '二つのスレッドが同じ値を使うことと、更新を一つのまとまりとして扱うことを区別できました。',
  '一つの共有値でも、両方が同じ元の値を読めます。',
 ],modes),
};
