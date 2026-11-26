import {resolveUriExample,uriBase,uriExamples} from './uri-paths.js';

// A fixed, read-only application-layer model; no real network requests are sent.
export const records = {river:'水辺の水位は穏やか',hill:'丘の道は通れます'};
export const paths = {river:'/reports/river',hill:'/reports/hill',missing:'/reports/old'};
export const httpCases = {
 request:[{target:'river'},{target:'hill'},{target:'missing'}],
 compare:[{target:'river'},{target:'hill'}],
 repair:[{target:'hill',fault:'missing'},{target:'river',fault:'content'}],
};
const mapUri=resolveUriExample('relative');
export const uriReview=[
 {
  title:'ホストの名前を調べる',
  prompt:`地図の URL は ${mapUri.href} です。端末はどの名前の IP アドレスを DNS に問い合わせますか？`,
  options:{scheme:mapUri.scheme,host:mapUri.host,path:mapUri.path},
  answer:'host',
  explanation:`先頭の ${mapUri.scheme} は通信の方法を表すスキームです。DNS に渡すのは書庫のホスト名 ${mapUri.host} です。`
 },
 {
  title:'接続先の IP アドレスが変わる',
  prompt:`書庫は同じホスト名と URL で地図を提供し続けます。DNS の答えが 192.0.2.42 から 192.0.2.84 に変わり、端末は新しい答えを受け取りました。次の接続はどうしますか？`,
  options:{old:'以前の IP アドレスに接続する',rename:'地図のパスを新しい IP アドレスに置き換える',reuse:'同じ URL を開き、新しい IP アドレスに接続する'},
  answer:'reuse',
  explanation:'ホスト名は接続先を調べる手がかりです。この例では、その名前や地図を指す URL を保ったまま接続先の IP アドレスを変更できます。'
 },
 {
  title:'相対参照から URL を求める',
  prompt:`今いるページは ${uriBase}。リンクには ${uriExamples.relative.reference} とあります。開く URL はどれですか？`,
  options:{nested:resolveUriExample('nested').href,resolved:mapUri.href,base:uriBase},
  answer:'resolved',
  explanation:`「../」はページのある /herbs/ から１段上へ戻ります。そこから ${mapUri.path} を開き、クエリとフラグメントも引き継ぎます。`
 },
 {
  title:'書庫に頼む内容を選ぶ',
  prompt:`書庫に直接 HTTP/1.1 の GET を送ります。${mapUri.href} を開くとき、要求行で GET の次に書く部分はどれですか？`,
  options:{path:mapUri.path,target:mapUri.requestTarget,fragment:mapUri.requestTarget+'#'+mapUri.fragment},
  answer:'target',
  explanation:`パスと、? で始まるクエリを送ります。ホスト名は HTTP/1.1 の Host ヘッダーで別に伝え、# で始まるフラグメントは要求行から外します。`
 },
 {
  title:'地図の中の目印を探す',
  prompt:`書庫から HTML の地図が届き、ページに bridge という目印があります。URL の #${mapUri.fragment} は誰が使いますか？`,
  options:{browser:'地図が届いた後にブラウザーが使う',dns:'DNS が別の IP アドレスを探すために使う',server:'書庫が地図を送る前に受け取って使う'},
  answer:'browser',
  explanation:'フラグメントは受け取った資源の一部分を指します。この HTML の例ではブラウザーが地図の橋の位置を表示します。'
 }
];
export function responseFor(method,path) {
 if(!['GET','HEAD'].includes(method)||!Object.hasOwn(paths,path))return null;
 const found=Object.hasOwn(records,path),status=found?200:404;
 return {method,path,status,contentType:'text/plain',body:method==='HEAD'?null:found?records[path]:'見つかりません'};
}
export function replayHttp(kind,history) {
 if(!Object.hasOwn(httpCases,kind)||!Array.isArray(history))return null;
 const cases=httpCases[kind],review=kind==='compare'?uriReview:[];
 let scene=0,path=null,method=null,response=null,seen=[],observed={},diagnosed=false,uriIndex=0;
 const reset=()=>{path=null;method=null;response=null;seen=[];observed={};diagnosed=false;};
 for(const action of history){
  if(typeof action!=='string')return null;
  const c=cases[scene];
  if(!c){
   const question=review[uriIndex];
   if(!question||action!==`uri:${question.answer}`)return null;
   uriIndex++;
   continue;
  }
  if(action==='reset'){reset();continue;}
  if(kind==='repair'&&!diagnosed){if(action===`judge:${c.fault}`){diagnosed=true;continue;}return null;}
  let m=/^path:(river|hill|missing)$/.exec(action);
  if(m){path=m[1];continue;}
  m=/^method:(GET|HEAD)$/.exec(action);
  if(m){method=m[1];continue;}
  if(action==='send'&&path&&method){response=responseFor(method,path);if(path===c.target&&response.status===200){observed[method]=response;if(!seen.includes(method))seen.push(method);}continue;}
  if(action==='check'&&response&&response.path===c.target&&(kind==='compare'?seen.includes('GET')&&seen.includes('HEAD'):response.method==='GET')){scene++;if(scene<cases.length)reset();continue;}
  return null;
 }
 return {scene,path,method,response,seen,observed,diagnosed,uriIndex,done:scene===cases.length&&uriIndex===review.length};
}
