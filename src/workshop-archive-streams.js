export const starting=['lamp'];
export function operate(lines,operation){
 const file=lines?.slice();
 switch(operation){
  case 'read':return file===undefined?{file,status:'失敗',seen:'ファイルが存在しない'}:{file,status:'成功',seen:file.join('、')};
  case 'append':return {file:[...(file??[]),'oil'],status:'成功',seen:'追記'};
  case 'replace':return {file:['reed'],status:'成功',seen:'上書き'};
  case 'protected':return file===undefined?{file:['new'],status:'成功',seen:'新規作成'}:{file,status:'失敗',seen:'既存ファイルを保護'};
 }
}
const changes={
 caption:'同じ巻物の初めの状態から、読む、付け足す、書き直すを試す',
 columns:['操作','入力した内容','仕事が終わったときの巻物','結果'],
 rows:[['<：読込み','read','—'],['>>：追記','append','oil'],['>：上書き','replace','reed']].map(([name,op,line])=>{
  const {file,seen}=operate(starting,op);
  return [name,line,file.join('、'),seen];
 }),
};
const blocked={
 caption:'開けない場合の終了と、もとの記録',
 columns:['操作','結果','出す診断','巻物'],
 rows:[
  ['ないファイルを読む',undefined,'read'],
  ['既存ファイルを noclobber 中に上書き',starting,'protected'],
  ['新しいファイルを noclobber 中に作成',undefined,'protected'],
 ].map(([label,initial,op])=>{
  const {file,status,seen}=operate(initial,op);
  return [label,status,seen,file?.join('、')??'存在しない'];
 }),
};
const shortcuts={
 caption:'名前で巻物を見つけ、開いた口から値を送り込む',
 columns:['指定','つなぐ先','書いたり読んだりするもの'],
 rows:[['< origin.txt','入力','既存の内容'],['>> origin.txt','出力','末尾に追加する内容'],['2> diagnostic.txt','標準エラー','データと分けた診断']],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopArchiveStreamsTrials={
 read:step([
  'ファイルを標準入力の先へつなぎます。読み終わっても、内容はそのままです。',
  '標準出力の先に既存ファイルを指定すれば、もとの内容を読むことになります。',
  'ファイルは読んだ行を全て自動で消します。',
 ],0,[
  '名前で開いたファイルから読み、同じ内容を保てました。',
  '出力先にファイルを開くことと、既存の内容を入力として読むことを区別します。',
  'この読込みではファイルに書き込みません。',
 ],shortcuts),
 write:step([
  '追記も上書きも、もとの行を必ずそのまま残します。',
  '追記では元の lamp の後ろに oil が残ります。上書きではもとの行を消し、reed だけになります。',
  '追記を選んでも、元の lamp は自動で上書きされます。',
 ],1,[
  '上書きでファイルを開くと、もとの内容が切り詰められます。',
  '追記と上書きの結果を見比べられました。',
  '追記では、もとの行を保って末尾に書きます。',
 ],changes),
 failure:step([
  '入力のファイルがなければ、空として正常に読めます。',
  'noclobber を使うと、新しいファイルを作る出力も全て失敗します。',
  '入力がなければ開けません。既存ファイルの上書きが止められた場合も失敗し、診断を別に保存できます。',
 ],2,[
  'ファイルが存在しないことと、存在する空のファイルを分けます。',
  'この設定で拒否されるのは、ここでは既存ファイルの上書きです。',
  'データと診断を分け、拒否された書き込みでは既存の内容を保てました。',
 ],blocked),
};
