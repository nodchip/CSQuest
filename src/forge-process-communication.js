import {createEnvironmentTrial,stepEnvironment} from './environment.js';
import {pipeEofReplay} from './pipe-eof.js';

export const pipeUseCards=['起動時の設定欄に結果が出るたびに書く','子の出力口を親の読取り口につなぐパイプを使う','結果が出るたびに通知だけを送り、元の記録は渡さない'];
export const pipeEofCards=['筒が空なら、書き口が残っていても終端とする','筒が空でも書き口が残っている間は待ち、全て閉じてから終端とする','書き口が閉じたら、筒に残った印は読み捨てる'];
export const sharedUseCards=['共有メモリに記録を置き、書込みを終えた合図を待つ','記録全体を毎回もう一つの箱へ写す','起動時の設定欄だけを更新して、もう一方から読む'];
export const sharedOrderCards=['先頭を書いた時点で読み始める','全部を書き、同期の合図を渡してから読み始める','全部がそろう前に合図を送り、先に読み始める'];
export const signalUseCards=['同じ標準シグナルを送った回数を、記録の件数として使う','シグナルで確認が必要だと知らせ、正確な件数は別の場所から読む','件数を起動時の設定に置けば、親が変更するたびに子にも増える'];
export const inheritedConfigCards=['先に起動した子は青、次の子は赤になる','先に起動した子も次の子も赤になる','先に起動した子も次の子も青になる'];
export const mediaCompareCards=[
 '伝言は一度受け取ったら消える。共有変数の値は読んでも残り、分館の記録には更新が遅れて届くことがある',
 '伝言は繰り返し受け取れる。共有変数を読むと値は消え、分館の更新は遅れることがない',
 '伝言、共有変数、分館の記録は、どれも一度読むと値が消える',
];
export const processPlanCards=[
 '環境を渡して子を起動し、同じ環境欄に結果も書いてもらう',
 '環境を渡して子を起動し、親はパイプから結果と終端を読む',
 'シグナルだけで子の初期設定と結果のすべてを伝える',
];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
export function forgePipeReads(){
 const withWriter=['writeA','closeA','block'];
 const drained=['writeA','writeB','closeA','closeB','block','block'];
 return {
  open:pipeEofReplay([...withWriter,'block']),
  nonblocking:pipeEofReplay([...withWriter,'nonblock']),
  drained:pipeEofReplay(drained),
  eof:pipeEofReplay([...drained,'block']),
 };
}

export function forgeSharedHandOff(method){
 const shared=[0,0];
 shared[0]=7;
 const halfway=[...shared];
 if(method!==1)return {copied:halfway,ready:method===2};
 shared[1]=9;
 return {copied:[...shared],ready:true};
}

export function forgeSignalNotices(){
 // In this example both standard signals arrive while the same signal is blocked.
 const payload=[7,9];
 const pending=new Set();
 for(const _ of payload)pending.add('NOTICE');
 return {sent:payload.length,delivered:pending.size,payload};
}

export function forgeEnvironmentCopies(){
 let state=createEnvironmentTrial('copies');
 for(const action of ['blue','export','spawn','red','spawnAgain'])state=stepEnvironment(state,action);
 return {initial:state.atSpawn,first:state.child.value,second:state.second.value,parent:state.parent};
}

export function compareForgeMedia(){
 const mailbox=[1];
 const deliveries=[mailbox.shift(),mailbox.shift()??null];
 const shared={X:0};
 shared.X=1;
 const sharedReads=[shared.X,shared.X];
 const main=new Map([['X',0]]),replica=new Map(main);
 main.set('X',1);
 const before=replica.get('X');
 replica.set('X',main.get('X'));
 return {deliveries,sharedReads,mapReads:[before,replica.get('X'),replica.get('X')]};
}

const colors={blue:'青',red:'赤'};
export function forgeTransportPlan(method){
 const copied=forgeEnvironmentCopies().first;
 const value=copied==='blue'?7:4;
 if(method===0)return {childSetting:copied,result:null,state:'親の環境に結果は戻りません'};
 if(method===2)return {childSetting:null,result:null,state:'合図だけで結果の値は受け取れません'};
 const pipe=pipeEofReplay(['writeA','closeA','closeB','block','block']);
 return {childSetting:copied,result:pipe.reads.includes('A')?value:null,
  state:pipe.sawEof?'最後の書き口も閉じると EOF':'結果が残っています'};
}

export function runForgePipeUse(choice){
 if(choice.length!==1)return oneCard;
 const states=forgePipeReads();
 return {ok:choice[0]===1,lines:[
  'パイプで受け取った印　'+states.drained.reads.join('・')+'。',
  '子の出力を親が読むために、片方向の流れを作れます。パイプの中はバイトの列です。長さや改行など、受け取る側が使う区切りは別に決めます。',
  '起動時の設定は最初に一度伝えます。通知だけでは印の中身を読めません。',
 ]};
}

export function runForgePipeEof(choice){
 if(choice.length!==1)return oneCard;
 const {open,nonblocking,drained,eof}=forgePipeReads();
 return {ok:choice[0]===1,lines:[
  open.last,nonblocking.last,
  '二つの書き口を閉じても、残った印 '+drained.reads.join('・')+' は順に読めます。',
  eof.last,
  '使わない書き口も閉じます。書き口が別の担当に残っていると、読み終わりを知らせる条件がそろいません。',
 ]};
}

export function runForgeSharedUse(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,{copied}=forgeSharedHandOff(1);
 return {ok:method===0,lines:[
  '共有した１か所の記録から '+copied.join('・')+' を読みました。',
  method===1?'全体を別の箱へ写す場合、受け渡しのたびに記録をコピーします。':
   method===2?'子の起動時の設定だけでは、書き変わる記録を読み続けられません。':
   '同じ端末の別プロセスが一つの共有領域に対応づければ、記録全体をメッセージで送り直さずに済みます。',
  '書込み中の値を読まないように、使える状態になったという合図も必要です。',
 ]};
}

export function runForgeSharedOrder(choice){
 if(choice.length!==1)return oneCard;
 const {copied,ready}=forgeSharedHandOff(choice[0]);
 return {ok:choice[0]===1,lines:[
  '受け取った値　'+copied.join('・')+'。合図 '+(ready?'あり':'なし')+'。',
  '書込み途中では７だけが更新され、後ろに古い０が残ります。二つとも書いてから同期の合図を渡し、その後で読むと、新しい７・９がそろいます。',
 ]};
}

export function runForgeSignalUse(choice){
 if(choice.length!==1)return oneCard;
 const {sent,delivered,payload}=forgeSignalNotices();
 return {ok:choice[0]===1,lines:[
  '受信側が通知を受け取れない間に '+sent+' 回送りました。通知を受けられる状態に戻すと、この例では '+delivered+' 回届きました。',
  'POSIX の標準シグナルでは、同じ通知が保留されたまま重なると一つにまとまることがあります。件数や順番の必要な記録は、別途パイプなどに残します。',
  '記録を置いた所から読むと '+payload.join('・')+' がそろいます。',
 ]};
}

export function runForgeEnvironment(choice){
 if(choice.length!==1)return oneCard;
 const {initial,first,second,parent}=forgeEnvironmentCopies();
 return {ok:choice[0]===0,lines:[
  '起動時に最初の子へ '+colors[initial]+' を渡しました。親を '+colors[parent]+
   ' に変えた後も、最初の子は '+colors[first]+'。次に起動した子は '+colors[second]+' です。',
  '環境変数は子を起動するときに渡せる設定です。それぞれのプロセスが自分のコピーを持ちます。',
 ]};
}

export function runForgeMediaCompare(choice){
 if(choice.length!==1)return oneCard;
 const {deliveries,sharedReads,mapReads}=compareForgeMedia();
 return {ok:choice[0]===0,lines:[
  '伝言 X。最初に '+deliveries[0]+' を受け取り、２回目は '+(deliveries[1]===null?'伝言なし':'伝言あり')+'。',
  '共有変数 X。読取りのたびに '+sharedReads.join('・')+' を返します。',
  '分散した記録のキー X。分館では更新が届く前に '+mapReads[0]+'、届いた後に '+mapReads.slice(1).join('・')+' を返します。',
  'どの方法も１を伝えられます。受け取ったら消えるか、名前を使って読み直せるか、別の場所への更新を待つかが変わります。',
 ]};
}

export function runForgeTransportPlan(choice){
 if(choice.length!==1)return oneCard;
 const {childSetting,result,state}=forgeTransportPlan(choice[0]);
 return {ok:childSetting==='blue' && result===7,lines:[
  '子の設定　'+(colors[childSetting]??'なし')+'。親が読んだ結果　'+(result??'なし')+'。',
  state+'。',
  '起動時の環境で最初の設定を渡し、計算してから生まれる結果はパイプで受け取れます。',
 ]};
}
