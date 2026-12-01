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
  title:'地図を預かる書庫の名前を調べる',
  prompt:`地図の札には ${mapUri.href} とあります。名前の窓口に、どの名前の番地を尋ねますか？`,
  options:{scheme:mapUri.scheme,host:mapUri.host,path:mapUri.path},
  answer:'host',
  explanation:`先頭の ${mapUri.scheme} はやり取りの方法です。名前の窓口に尋ねるのは、書庫の名前 ${mapUri.host} の番地です。`
 },
 {
  title:'書庫へつなぐ番地が変わる',
  prompt:`書庫の名前も地図の札も同じですが、名前の窓口からの返事は192.0.2.42から192.0.2.84に変わりました。新しい返事を受け取った道具は、次にどこを開きますか？`,
  options:{old:'以前の番地にある書庫を開く',rename:'地図を指す札の道を、新しい番地に書き換える',reuse:'地図を指す札はそのまま使い、新しい番地にある書庫を開く'},
  answer:'reuse',
  explanation:'名前の窓口が新しい番地を教えてくれます。書庫の名前や地図を指す札は、書き換えなくても使えます。'
 },
 {
  title:'今いる頁から地図の場所をたどる',
  prompt:`今開いている頁は ${uriBase} です。次の地図を指す札には ${uriExamples.relative.reference} とあります。札をたどると、どこを開きますか？`,
  options:{nested:resolveUriExample('nested').href,resolved:mapUri.href,base:uriBase},
  answer:'resolved',
  explanation:`「../」はページのある /herbs/ から１段上へ戻ります。そこから ${mapUri.path} を開き、? の後ろにある条件と、# の後ろにある地図の中の目印も引き継ぎます。`
 },
 {
  title:'書庫に頼む内容を選ぶ',
  prompt:`書庫へ直接、地図 ${mapUri.href} を頼みます。注文の最初の行に GET と書いたあと、どの部分を続けますか？`,
  options:{path:mapUri.path,target:mapUri.requestTarget,fragment:mapUri.requestTarget+'#'+mapUri.fragment},
  answer:'target',
  explanation:`書庫の中の道と、? から始まる条件を書きます。書庫の名前は Host の欄で伝え、# から始まる目印は注文の最初の行に書きません。`
 },
 {
  title:'地図の中の目印を探す',
  prompt:`書庫から地図が届き、頁には bridge という目印があります。地図の札に付いた #${mapUri.fragment} は、どちら側がいつ使いますか？`,
  options:{browser:'地図が届いた後に、読む人の道具が使う',dns:'名前の窓口が別の番地を探すために使う',server:'書庫が地図を送る前に受け取って使う'},
  answer:'browser',
  explanation:'# の目印は届いた地図の一部分を指します。読む人の道具が、地図の中の橋の位置を表示します。'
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
