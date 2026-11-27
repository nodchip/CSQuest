import {shardFor,shardKeys} from './shard-routing.js';
import {federatedResult} from './federated-db.js';
import {createDistributedTrial,distributedStep} from './distributed-join.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const shelf=side=>side==='left'?'西':'東';
const placement=table('鍵を分けて保存する二つの方法',['鍵','奇数・偶数で分ける','範囲で分ける'],
 shardKeys.map(key=>[key,shelf(shardFor('parity',key)),shelf(shardFor('range',key))]));
const choices=['同種の接続で直接読む','異種の台帳へ同種の接続を使う','異種の台帳に合う仲介を使う','仲介があり、遠隔の台帳は停止している'];
const routes=[['same','native','up'],['different','native','up'],['different','gateway','up'],['different','gateway','down']];
const status={ok:'6束',mismatch:'方式が違い未取得',down:'停止中で未取得'};
const connections={
 choices,answer:[1,2,3],run(selected){
  if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>routes[index]===undefined)){
   return {ok:false,lines:['試す接続を選びましょう。']};
  }
  const rows=selected.map(i=>[choices[i],status[federatedResult(...routes[i]).status]]);
  return {
   ok:selected.length===3&&!selected.includes(0),
   lines:['異なる方式をつなぐには仲介が必要です。遠隔が止まっていれば、接続方法が合っても合計を返せません。'],
   plot:table('台帳へ接続した結果',['条件','二村の合計'],rows),
  };
 },
};
const order={
 choices:['西のサーバーは東に必要な記録を求めて受け取る','旅人の端末が西のサーバーへ合計を求める','西のサーバーが完成した結果を旅人へ返す','西のサーバーは自分の台帳も読んで二つの値を合わせる'],
 answer:[1,0,3,2],
 run(selected){
  const ok=selected.length===order.answer.length&&selected.every((index,i)=>index===order.answer[i]);
  return {ok,lines:[ok?'西は旅人にはサーバー、東に依頼するときはクライアントとして働きました。':'依頼する側、遠くへ依頼を転送する側、結果をまとめる側を順にたどりましょう。']};
 },
};
function runJoin(id,method){
 const count=id==='sparse'?3:6;
 const actions=method==='all'?['guess'+count,'ship','join']:['guess'+count,'keys','filter','ship','join'];
 return actions.reduce(distributedStep,createDistributedTrial(id,method));
}
const joinCases=[['sparse','all'],['sparse','semi'],['dense','all'],['dense','semi']];
const joinPlot=table('西の注文と東の薬草を結ぶ通信量',['注文の範囲','方式','転送数','結合結果'],
 joinCases.map(([id,method])=>{
  const result=runJoin(id,method);
  return [id==='sparse'?'一部だけ注文':'全種類が注文',method==='all'?'薬草の全行を送る':'番号を先に送って絞る',
   result.sent+' 個',result.result.length+' 行'];
 }));
export const valleyRemoteQueriesTrials={
 place:single([
  'K3は範囲方式で西なので、奇数・偶数方式では東から探す。K1とK2はどちらでも同じ場所にある',
  'K3だけなら奇数・偶数方式で西、範囲方式では東を調べる。K1とK2は奇数・偶数方式で二村、範囲方式では西だけを調べる',
  '二つの村に記録を分けたら、どの鍵を探すときも、いつも二村からすべての記録を取り寄せる必要がある',
 ],1,[
  '番号に従って配置を比べます。奇数のK3は西で、K1とK2は奇数・偶数方式では別の場所です。',
  'どの棚に保存するかで問い合わせる場所が変わります。同じ記録の写しを置く複製と、違う記録を分ける分割の役割も異なります。',
  '何をどこに置いたか分かれば、その条件で必要な場所だけに頼めます。',
 ],placement),
 connect:connections,
 order,
 cost:single([
  '一部の薬草だけに注文がある時は、番号で先に絞ると転送数は6から4。全種類の注文なら、薬草の全行を先に送ると12から6',
  '番号で絞ればどの注文でも一回の伝令で終わり、結合結果の行数も常に半分になる',
  '通信量は結合後の行数だけで決まるので、注文が一部でも全体でも、運ぶ個数を比べる必要はない',
 ],0,[
  '一部受注の絞込みは番号2個と薬草2行を送り、結果は注文の3行です。全体受注の絞込みは番号6個と薬草6行を送り、結果は6行です。ここでは番号一つと一行を同じ費用で数えます。',
  '絞込みを行う場合は、絞るための番号を先に届けます。両方の方式で同じ注文が結果になります。',
  '西で同じ結果が得られても、そこへ届くまでに交換する情報の量は異なります。',
 ],joinPlot),
};
