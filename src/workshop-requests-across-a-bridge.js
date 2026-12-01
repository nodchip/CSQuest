const bridgeWidths={north:4,south:2};

// The exercise implements one read-only procedure and the selected reply cases.
export function readBridgeRequest({method,params,id}){
 const base={jsonrpc:'2.0',id};
 if(method!=='bridge.width')return {...base,error:{code:-32601,message:'Method not found'}};
 if(!Array.isArray(params)||params.length!==1||!Object.hasOwn(bridgeWidths,params[0])){
  return {...base,error:{code:-32602,message:'Invalid params'}};
 }
 return {...base,result:bridgeWidths[params[0]]};
}
const fixtures=[
 {jsonrpc:'2.0',method:'bridge.width',params:['north'],id:7},
 {jsonrpc:'2.0',method:'bridge.width',params:['south'],id:8},
 {jsonrpc:'2.0',method:'bridge.weight',params:['north'],id:9},
 {jsonrpc:'2.0',method:'bridge.width',params:['west'],id:10},
];
const calls={
 caption:'同じ手順に違う値を渡し、別の場所から頼む',
 columns:['要求ID','頼む手順と、渡す値','返事のID','受け取る内容'],
 rows:fixtures.map(request=>{
  const serverRequest=JSON.parse(JSON.stringify(request));
  const reply=JSON.parse(JSON.stringify(readBridgeRequest(serverRequest)));
  return [String(request.id),request.method+' / '+request.params[0],String(reply.id),Object.hasOwn(reply,'result')?'幅'+reply.result:'エラー '+reply.error.code];
 }),
};
const stepsChoices=[
 '受け取った要求を読み、橋の台帳で幅を調べる',
 'アプリが北の橋の幅を問い合わせる',
 '渡す値と要求IDを書いた通信をOSの機能で送る',
 '要求と同じIDの返事を確認し、係に幅かエラーを知らせる',
];
const stepsOrder=[1,2,0,3];
const steps={
 caption:'橋の幅を聞く仕組みをつなぐ',
 columns:['段階','引き受ける仕事','境界で渡すもの'],
 rows:[
  ['1 アプリ','確認したい橋を選ぶ','手続きに渡す橋の名'],
  ['2 通信ライブラリとOS','要求を符号化し通信路へ渡す','手続き名、渡す値、要求ID'],
  ['3 遠隔の係','台帳を読み、結果またはエラーを返す','同じIDの返事'],
  ['4 呼び出した側','要求を照合し、係へ結果を示す','幅の値または失敗時の案内'],
 ],
};
const handling={
 caption:'待っている要求のIDは7です',
 columns:['確かめたこと','呼び出した側の判断','係へ伝えること'],
 rows:[
  ['ID 7の結果は4','要求した幅を受け取った','北の橋の幅は4'],
  ['ID 7のエラー −32602','指定した渡す値が受け付けられなかった','橋の指定を確認してください'],
  ['ID 8の結果は2','別の要求への返事','北の橋の幅としては表示しない'],
  ['期限までに返事なし','この呼出しの結果は確認できない','幅を確認できませんでした'],
 ],
};
const ending={
 caption:'橋の窓口に渡す値と、受け取る答えや失敗を組にして試す',
 columns:['試す場面','選んだ表示が保証すること'],
 rows:[
  ['有効な橋名','正しい橋のIDと幅が合うとき出発できる'],
  ['存在しない橋','渡す値を直す手がかりを係に返す'],
  ['期限切れ','結果は未確認と伝え、幅に基づく出発を保留する'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRequestsAcrossABridgeTrials={
 calls:step([
  '台帳にある幅を一度すべて写し、その後は同じ写しを使います。',
  '橋名を渡す値にして、台帳を持つ係の手続きを呼び、同じIDの結果かエラーを待ちます。',
  '別の土地へ送った要求は、いつもその場で用意した幅を返すものとして扱います。',
 ],1,[
  'この依頼では、必要な幅を調べる手続きを相手側で実行してもらいます。',
  '相手側で処理し、要求IDと結果を呼び出した側へ戻せました。',
  '通信の向こうで処理する結果と、手元で選んだ値は区別します。',
 ],calls),
 steps:{
  choices:stepsChoices,
  answer:stepsOrder,
  run(selected){
   const ok=selected.length===stepsOrder.length&&stepsOrder.every((option,index)=>option===selected[index]);
   return {ok,lines:[ok?'画面、通信、相手側の処理、表示までつながりました。':'アプリが頼む内容から始め、送る、受けて処理する、返事を確認する順に見ます。'],plot:steps};
  },
 },
 handling:step([
  'いちばん先に届いた返事を、すべて北の橋の幅とします。',
  '返事が来なければ、北の橋の幅を0と表示します。',
  'IDが合う返事を確かめ、結果、エラー、期限切れを区別します。',
 ],2,[
  '返事は送った順で届くとは限らないので、要求IDを照らし合わせます。',
  '返事がない間は、幅を確認できていません。',
  '返事がない時と、返事でエラーが届いた時を分けられました。',
 ],handling),
 ending:step([
  '正常な橋名、見つからない橋名、返事のない時を試し、係が取る行動をそれぞれ確かめます。',
  '正常に送れた時だけ試し、幅が返れば他の場面も合格にします。',
  '通信が途切れたら、「遠隔の処理は一度も動かなかった」と知らせます。',
 ],0,[
  '成功と二種類の失敗を試し、係が判断できる案内にできました。',
  '失敗時の判断を確認できるよう、返事の種類を分けて試します。',
  '返事が届かなくても、相手で処理が始まったかどうかは分かりません。',
 ],ending),
};
