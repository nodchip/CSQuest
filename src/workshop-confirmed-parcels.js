export function serve(messages){
 let stock=2;
 const replies=new Map();
 return messages.map(({id,amount,delivered})=>{
  const repeated=replies.has(id);
  if(!repeated){
   stock-=amount;
   replies.set(id,stock);
  }
  return [String(id),repeated?'記録を読み直す':'在庫を更新する',String(stock),
   delivered?String(id)+' を受信':'返信が届かない'];
 });
}
const transfer={
 caption:'一通だけ入るチャネルを使う',
 columns:['順','送る側','チャネル','受ける側'],
 rows:[
  ['1','番号41を送る','41が入る','まだ取り出していない'],
  ['2','次の送信を試す','満杯なので待つ','まだ取り出していない'],
  ['3','空きができたら送れる','41を取り出すと空く','41を処理する'],
 ],
};
const messages=[
 {id:41,amount:1,delivered:false},
 {id:41,amount:1,delivered:true},
 {id:42,amount:1,delivered:true},
];
const protocol={
 caption:'返信を失った場合に、依頼番号で再送を見分ける',
 columns:['受け取った番号','受付の仕事','残り','依頼元が確認した返信'],
 rows:serve(messages),
};
const architecture={
 caption:'受付が自分の記録と受信箱を持つ',
 columns:['役割','操作','制約'],
 rows:[
  ['送り手','番号と個数を送る','受付の在庫を直接書き換えない'],
  ['チャネル','予約の知らせを運ぶ','容量がいっぱいなら待つ'],
  ['受付のアクター','一通ずつ処理し返信','在庫と受理した番号を自分で持つ'],
  ['依頼元','返信の番号で確認','同じ仕事の再送は同じ番号'],
 ],
};
const after={
 caption:'返信を受けた側で、どの仕事が済んだかを見る',
 columns:['観察','依頼元が分かること'],
 rows:[
  ['41の返信が来ない','まだ確認できない。仕事の有無は決められない'],
  ['41の返信が届く','41の記録を確認できる'],
  ['42の返信だけが届く','42を確認できる。41の確認には41を待つ'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopConfirmedParcelsTrials={
 actor:step([
  '別々の送り手が、それぞれ受付の在庫を直接変更します。',
  '依頼は受信箱に入れ、受付が一通ずつ処理します。在庫と返信の記録は受付自身が持ちます。',
  '受信箱は共有の一個の数字なので、依頼の番号は送れません。',
 ],1,[
  '送り手は知らせを送って受付へ依頼します。',
  'アクターの状態と、外から受け取る伝言を分けられました。',
  '番号や個数を含むメッセージを届けられます。',
 ],architecture),
 channel:step([
  '容量1のチャネルが満杯なら、空きができるまで次の送信を待ちます。',
  '満杯でも次の送信が届き、前の伝言は無条件に消えます。',
  '受け取りで一通取り出してもチャネルはずっと満杯です。',
 ],0,[
  '次の送信は、受け取る側が先の知らせを箱から出すまで待ちました。',
  'ここでは満杯のときは順を待ち、入った伝言は消しません。',
  '一つ取り出すと、次の送信が入る場所ができました。',
 ],transfer),
 retry:step([
  '41の返信が届かないので、41では一度も在庫を更新していません。',
  '同じ41を再送したら独立の仕事として受け付け、2件分減らします。',
  '41で受付先を確かめ直し、前の返信を再び送り、在庫を減らしません。新しい42では在庫を一つ減らします。',
 ],2,[
  '受付で仕事が済んでも、返事だけが失われる場合を考えます。',
  '同じ仕事は番号で見つけ、処理を繰り返さない決まりです。',
  '返信の再送と在庫の更新を分け、重複して処理しないことを確かめました。',
 ],protocol),
 correlation:step([
  '42の返事が来れば、41も当然確認できたことになります。',
  '返信に同じ番号を入れ、41と42を別々に確認します。返信がないだけで失敗とは決めません。',
  '同じ受付の返事は全て同じ目的なので、番号を取り除きます。',
 ],1,[
  'この例では返信の有無を依頼ごとに確認します。',
  '一つの返信が、どの依頼への返事かを判断できました。',
  '受け取る順番が変わっても、どの依頼かを番号で調べられます。',
 ],after),
};
