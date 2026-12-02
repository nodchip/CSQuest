export const parcels=[{id:'L1',route:'橋'},{id:'L2',route:'森'}];
const records=new Map();
export function put(record,book=records){
 const code=book.has(record.id)?200:201;
 book.set(record.id,{...record});
 return code;
}
export function read(id,book=records){
 const record=book.get(id);
 return record?[200,record.route]:[404,'記録なし'];
}
const resource={
 caption:'倉庫と台帳を、名前を付けた資源でつなぐ',
 columns:['目的','受付に渡す注文札','受け取る情報'],
 rows:[
  ['倉庫の荷物を読む','一覧を読む /warehouse/parcels','番号 L1 は橋、L2 は森'],
  ['台帳に L1 を置く','値を書き込む /archive/records/L1','指定した資源に書いた記録'],
  ['台帳を読み直す','記録を読む /archive/records/L1','L1 の番号と届け先'],
 ],
};
const first=put(parcels[0]);
const a=records.size;
const second=put(parcels[0]);
const b=records.size;
const retry={
 caption:'同じ番号に同じ内容を置いたときに残るもの',
 columns:['場面','応答','台帳の件数','中身'],
 rows:[
  ['初めて同じ番号を指定',String(first),String(a),read('L1')[1]],
  ['同じ要求を再送',String(second),String(b),read('L1')[1]],
 ],
};
const verification={
 caption:'台帳を読んで、受け取った番号と内容を確かめる',
 columns:['照合する資源','応答','読み出した内容'],
 rows:parcels.map(({id})=>{
  const [status,data]=read(id);
  return [id,String(status),data];
 }),
};
const process={
 caption:'二つのシステムをつなぐ自動処理',
 columns:['順','操作','使う結果'],
 rows:[
  ['1','倉庫を読む','200 で読み取った番号と届け先'],
  ['2','必要な番号だけを台帳へ置く','同じ番号と届け先を控えた記録'],
  ['3','結果と台帳を調べる','応答の状態と、対象の内容を照合'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopArchiveApiTrials={
 resource:step([
  '倉庫の一覧を頼むときに書き込む値も渡し、台帳への保存まで一度に行う',
  '倉庫の一覧を読み、番号 L1 の台帳に値を書き入れる。あとで同じ台帳を読み直す',
  '倉庫と台帳の資源の名前を分けず、いつも同じ空の要求を送ります。',
 ],1,[
  '読む要求と、別の資源へ記録する要求を分けましょう。',
  '資源と操作を指定して、二つのシステムをつなげました。',
  '読み取り先と、記録を置く先が異なります。',
 ],resource),
 retry:step([
  '同じ番号に同じ記録を置き直しても、最終的に記録は一つです。最初と再送の応答は異なる場合があります。',
  '同じ要求では、応答の番号も受付の記録も必ず一字も変わりません。',
  '毎回新しい別の資源が作られるので、この例で L1 の記録が二つになります。',
 ],0,[
  '繰返しの効果と応答の表示を別々に確認できました。',
  '新規と既存で、応答の状態が違っても結果は一つです。',
  '同じ場所へ同じ記録を置く要求なので、台帳には一つ残ります。',
 ],retry),
 verification:step([
  'L1 を保存したら、まだ保存していない L2 も必ず200になります。',
  '404 が返った台帳を、要求の内容と関係なく正常に見つかったと扱います。',
  '台帳から L1 を読むと内容が返ります。まだ保存していない L2 の404と区別します。',
 ],2,[
  'L1 だけを置いた後は、L2 を読むと見つかりません。',
  '返事の番号も読み、頼んだ台帳があるか確かめます。',
  '応答の値と、読み出した内容を確認できました。',
 ],verification),
 automate:step([
  '応答の番号を調べず、どんな出力でも次へ渡します。',
  '倉庫の読み取りが成功したら必要な番号と内容を取り、台帳へ置き、保存結果を照合します。',
  '台帳を先に空にしてから、倉庫が読めるか確かめます。',
 ],1,[
  '読み取りの失敗と必要な記録が見つかった場合を区別しましょう。',
  '読む、対象を選ぶ、記録する、確かめる手順を組めました。',
  '読んで確認した記録を使ってから反映します。',
 ],process),
};
