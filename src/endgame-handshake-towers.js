import {handshakeExpected} from './tcp-handshake.js';

export const tcpRecoverySteps=[
 {
  title:'連続して届いたバイトを確認する',
  prompt:'別の TCP 接続で、受信側は順序番号100からのデータを待っています。最初に100・101の２バイトが届きました。返す確認番号はどれですか？',
  options:{last:'ACK 101',next:'ACK 102',start:'ACK 100'},
  answer:'next',
  hint:'TCP の確認番号は、順にそろった最後のバイトの次です。101までそろったので102です。'
 },
 {
  title:'途中に欠けがあるときの返事',
  prompt:'102・103の区間は途中で消え、104・105が先に届きました。この例の受信側は届いた分を保持します。累積の確認番号はどうなりますか？',
  options:{received:'ACK 106 に進む',gap:'ACK 102 をもう一度返す',ignored:'届いた分を破棄して返事もしない'},
  answer:'gap',
  hint:'104・105が届いていても、102からの欠けが残ります。連続して受け取った範囲を示す番号は102のままです。'
 },
 {
  title:'返事の繰り返しから欠けを推定する',
  prompt:'さらに106・107と108・109が届きました。送信側の最初の ACK 102 に続いて、同じ ACK 102 が３回届きました。時間切れ前に再送する方式ではどうしますか？',
  options:{tail:'最後に送った108・109を再送する',wait:'ACK 110 が自動で来るまで待つ',fast:'欠けていると推定した102・103を再送する'},
  answer:'fast',
  hint:'この例の高速再送では、３回の重複 ACK を使い、次に期待される102からの区間を再送します。'
 },
 {
  title:'欠けを埋めた後の返事',
  prompt:'再送した102・103が届きました。受信側には104から109までが残っています。次に返す確認番号はどれですか？',
  options:{filled:'ACK 110',part:'ACK 104',last:'ACK 109'},
  answer:'filled',
  hint:'欠けが埋まり、109まで連続しました。保持していた分も含めると次に期待する番号は110です。'
 },
 {
  title:'最後のデータが消えたとき',
  prompt:'別の送信では ACK 108 が返った後、最後の108・109が途中で消えました。後続のデータはなく、同じ確認番号が繰り返し返ることもありません。再送タイマーが切れたら何を送りますか？',
  options:{early:'確認済みの100・101から送り直す',tail:'未確認の108・109を再送する',none:'重複 ACK が来るまで再送しない'},
  answer:'tail',
  hint:'タイマーが切れた場合は、確認の取れていないうち最も古い区間を再送します。'
 },
 {
  title:'再送後のタイマーを決める',
  prompt:'最後の区間を送り直す前の待ち時間は１秒でした。この例では、時間切れの直後に待ち時間を２倍にしてタイマーを動かします。次は何秒待ちますか？',
  options:{short:'0.5秒',same:'１秒',backoff:'２秒'},
  answer:'backoff',
  hint:'時間切れのたびに待ち時間を延ばす方法です。この例では１秒の２倍で２秒になります。'
 }
];

export function replayHandshakeTowers(kind,history){
 if(!['first','second','compare'].includes(kind)||!Array.isArray(history))return null;
 if(kind==='compare'){
  if(history.length>tcpRecoverySteps.length+1)return null;
  if(history.length&&history[0]!=='answer:next')return null;
  const answers=history.slice(1);
  if(answers.some((action,index)=>action!==`recovery:${tcpRecoverySteps[index].answer}`))return null;
  return {stage:history.length,done:answers.length===tcpRecoverySteps.length};
 }
 let stage=0,done=false;
 for(const action of history){
  if(done)return null;
  if(stage===3&&action==='check'){done=true;continue;}
  if(stage>=3)return null;
  const v=handshakeExpected(kind,stage),want=`send:${v.flag}:${v.seq}:${v.ack===null?'none':v.ack}`;
  if(action!==want)return null;
  stage++;
 }
 return {stage,done};
}
export function advanceHandshakeTowers(kind,history,action){const p=replayHandshakeTowers(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayHandshakeTowers(kind,next)?next:null;}
