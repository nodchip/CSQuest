import {serve} from './workshop-confirmed-parcels.js';
import {playEvents} from './workshop-measurements.js';

const waitMode={
  prompt:'倉庫の係に荷物の数を尋ねます。その場で答えを待つ場合と、答えはあとで受け取る場合を選び、知らせが届く前に荷札をそろえられるか試そう。',
  controls:{wait:'係の前で答えを待つ',leave:'答えをあとで受け取る',tags:'空いた作業台で荷札をそろえる',reply:'倉庫の答えを届ける'},
  start:()=>({mode:null,tags:false,blocked:false,reply:false}),
  send(s,a){
    if(a==='wait'||a==='leave')return {...waitMode.start(),mode:a,note:'倉庫に荷物の数を尋ねた。'};
    if(!s.mode)return {...s,note:'先に倉庫へ尋ねよう。'};
    if(a==='reply')return {...s,reply:true,note:'倉庫から荷物は3個だと返事が来た。'};
    return s.mode==='wait'&&!s.reply?{...s,blocked:true,note:'倉庫の係を待っているので、その場を離れられない。'}:
      {...s,tags:true,note:'別の作業台で荷札をそろえた。'};
  },
  read:s=>[['倉庫の返事',s.reply?'荷物は3個':'まだ届かない'],['荷札',s.tags?'そろえた':s.blocked?'返事を待っているのでそろえられない':'まだそろえていない']],
  checks:{'その場で答えを待つ間は荷札をそろえられない':s=>s.blocked,
    '後で答えを受け取る場合は、返事より先に荷札をそろえる':s=>s.mode==='leave'&&s.tags&&!s.reply},
};

const continuation={
  prompt:'倉庫の返事が要る仕事と、先にできる荷札の仕事があります。返事を届けた係の手が空いてから、待っていた仕事を再開するところまで進めてね。',
  controls:{suspend:'返事を待つ仕事をいったん止める',tags:'別の作業台で荷札をそろえる',
    reply:'倉庫から荷物は3個だと知らせる',return:'知らせた係が今の作業を終える',resume:'荷物の数を使う仕事を続ける',reset:'返事を待ち始める前に戻す'},
  start:()=>({phase:0,tags:false}),
  send(s,a){
    if(a==='reset')return {...continuation.start(),note:'倉庫へ尋ねる前に戻した。'};
    if(a==='tags')return {...s,tags:true,note:'返事を待たずに荷札をそろえた。'};
    const next={suspend:1,reply:2,return:3,resume:4}[a];
    return next===s.phase+1?{...s,phase:next,note:'倉庫の返事を使う手順を一つ進めた。'}:
      {...s,note:'いまはその仕事を進められない。先に残った手順を終えよう。'};
  },
  read:s=>[['荷札',s.tags?'そろえた':'まだそろえていない'],['荷物の数を使う仕事',
    ['まだ始めていない','返事を待っている','返事は来たが、続きは始まっていない','知らせた係が作業を終え、続きができる','3個として続きを終えた'][s.phase]]],
  checks:{'返事を待ちながら荷札をそろえる':s=>s.phase===1&&s.tags,'返事が来た直後は続きを待つ':s=>s.phase===2,
    '知らせた係の作業後に続きを進める':s=>s.phase===4},
};

const decisions={
  prompt:'倉庫の返事をまだ出さない場合、荷物が3個と答える場合、倉庫を開けられないと知らせる場合を比べます。受け取った係が何を控えられるか試そう。',
  controls:{pending:'倉庫からの返事を待つ',success:'荷物は3個だと届ける',failure:'倉庫を開けられないと届ける'},
  start:()=>({outcome:null}),
  send:(s,outcome)=>({outcome,note:'返事を待つ係の控えを確かめた。'}),
  read:s=>s.outcome?[['係の控え',{pending:'返事が来るまで待つ',success:'荷物は3個',failure:'倉庫を開けられない'}[s.outcome]]]:[],
  checks:{'答えが決まるまで待つ':s=>s.outcome==='pending','答えが来たら数を控える':s=>s.outcome==='success',
    '数を読めない場合は理由を控える':s=>s.outcome==='failure'},
};
const collect={
  prompt:'別の係が倉庫を調べています。答えを取りに行く前と、取りに行って待っている間に、荷札をそろえられるか試そう。最後は、倉庫を開けられなかった場合の返事も確かめます。',
  controls:{ask:'倉庫の答えを取りに行く',tags:'荷札をそろえる',success:'倉庫の係が荷物は3個と答える',
    failure:'倉庫の係が開けられないと答える',reset:'調べ始めに戻す'},
  start:()=>({waiting:false,outcome:null,note:null}),
  send(s,a){
    if(a==='reset')return {...collect.start(),note:'倉庫を調べ始めた時点に戻した。'};
    if(a==='ask')return {...s,waiting:true,note:s.outcome?'答えを受け取った。':'答えを受け取るまで、その場で待つ。'};
    if(a==='tags')return {...s,note:s.waiting&&!s.outcome?'答えを取りに来て待っているので、荷札をそろえられない。':'荷札をそろえた。'};
    return s.outcome?{...s,note:'返事はもう確定している。別の場合を試すなら調べ始めに戻そう。'}:
      {...s,outcome:a,note:'倉庫の係が作業を終え、返事を残した。'};
  },
  read:s=>[['倉庫の返事',s.outcome==='success'?'荷物は3個':s.outcome==='failure'?'倉庫を開けられない':s.waiting?'取りに来て待っている':'まだ取りに行っていない'],
    ['取りに来た係の様子',s.waiting&&s.outcome?'返事を受け取った':s.waiting?'返事を受け取るまで待つ':'ほかの仕事ができる']],
  checks:{'取りに行くまでは荷札の仕事ができる':s=>!s.waiting&&s.note==='荷札をそろえた。',
    '取りに行ったあと、返事が来るまでは待つ':s=>s.waiting&&!s.outcome,
    '調べ終えた数を受け取る':s=>s.waiting&&s.outcome==='success',
    '調べられなかった理由も受け取る':s=>s.waiting&&s.outcome==='failure'},
};

const inbox={
  prompt:'予約する係は札を箱に入れ、在庫は受付の係だけが帳面に書きます。予約を箱に入れた時点と、受付が取り出した時点の残りを比べよう。',
  controls:{send:'番号41で一つ予約する札を入れる',take:'受付が予約を取り出す',reset:'予約する前に戻す'},
  start:()=>({queued:false,received:false}),
  send(s,a){
    if(a==='reset')return {...inbox.start(),note:'予約する前の箱と帳面に戻した。'};
    if(a==='send'&&!s.received)return {...s,queued:true,note:'予約の札を箱に入れた。'};
    if(a==='take'&&s.queued)return {queued:false,received:true,note:'受付が札を取り出し、在庫を一つ減らして返事を書いた。'};
    return {...s,note:'いまは箱に入れるか取り出す仕事がない。'};
  },
  read:s=>[['箱の札',s.queued?'41':'なし'],['受付の在庫',s.received?1:2],['受付の返事',s.received?'41を受け付けた':'まだない']],
  checks:{'札を箱に入れた時点では数量が変わらない':s=>s.queued&&!s.received,'受付が札を取り出し数量を更新する':s=>s.received&&!s.queued},
};
const channel={
  prompt:'箱には札が一通だけ入ります。41を入れ、そのまま42を送ってね。受付が41を取り出したあと、待っていた42がどうなるか確かめよう。',
  controls:{first:'番号41を送る',second:'番号42を送る',take:'受付が箱から一枚取り出す',reset:'二通とも送る前に戻す'},
  start:()=>({slot:null,waiting:false,received:[]}),
  send(s,a){
    if(a==='reset')return {...channel.start(),note:'二通とも送る前に戻した。'};
    if(a==='take'&&s.slot!==null)return {slot:s.waiting?42:null,waiting:false,received:[...s.received,s.slot],note:'箱の札を一枚取り出した。空きがあれば次の札が入る。'};
    if(a==='first'&&s.slot===null&&!s.received.includes(41))return {...s,slot:41,note:'箱に番号41を入れた。'};
    if(a==='second'&&s.slot===41)return {...s,waiting:true,note:'箱がいっぱいなので、番号42は空きを待つ。'};
    if(a==='second'&&s.slot===null&&!s.received.includes(42))return {...s,slot:42,note:'箱に番号42を入れた。'};
    return {...s,note:'札が箱に入っているか、すでに受け付け済み。'};
  },
  read:s=>[['箱にある札',s.slot??'なし'],['空きを待つ札',s.waiting?'42':'なし'],['取り出した札',s.received.join('、')||'なし']],
  checks:{'番号42は番号41が出るまで待つ':s=>s.slot===41&&s.waiting,'番号41を出すと番号42が入る':s=>s.received.includes(41)&&s.slot===42,
    '受付が番号42も取り出す':s=>s.received.join(',')==='41,42'},
};

const requests={first:{id:41,amount:1,delivered:false},retry:{id:41,amount:1,delivered:true},second:{id:42,amount:1,delivered:true}};
const receiptRows=s=>serve(s.requests.map(key=>requests[key]));
const retry={
  prompt:'受付に41を届けましたが、返事だけが届きませんでした。同じ番号で送り直し、次に42を届けます。どのときに在庫が減るか確かめよう。',
  controls:{first:'番号41の予約を届け、返事を失う',retry:'同じ番号41で送り直す',second:'別の予約を番号42で届ける',reset:'予約前の受付に戻す'},
  start:()=>({requests:[]}),
  send(s,a){
    if(a==='reset')return {...retry.start(),note:'予約前の受付に戻した。'};
    if(s.requests.includes(a)||a==='retry'&&!s.requests.includes('first'))return {...s,note:'同じ操作は済んでいるか、まず番号41を届ける必要がある。'};
    return {requests:[...s.requests,a],note:'番号を照らし合わせ、受付の帳面と返事を確かめた。'};
  },
  read:s=>{
    const rows=receiptRows(s),last=rows.at(-1);
    return [['在庫',last?.[2]??2],...(last?[['受付の仕事',last[1]],['依頼元の返事',last[3]]]:[])];
  },
  checks:{'番号41の予約で一つ減り、返事だけ届かない':s=>s.requests.join(',')==='first',
    '番号41を送り直しても残りは一つ':s=>s.requests.join(',')==='first,retry'&&receiptRows(s).at(-1)[2]==='1',
    '別の予約で最後の一つが減る':s=>s.requests.join(',')==='first,retry,second'&&receiptRows(s).at(-1)[2]==='0'},
};
const match={
  prompt:'41と42を予約しました。42の返事だけを届けたとき、番号41の予約も確かめられるかな。二つの返事を別々に届けて、依頼元の控えを見よう。',
  controls:{one:'番号41の返事を届ける',two:'番号42の返事を届ける',reset:'返事が届く前に戻す'},
  start:()=>({received:[]}),
  send:(s,a)=>a==='reset'?{...match.start(),note:'返事が届く前に戻した。'}:
    {received:[...new Set([...s.received,a==='one'?41:42])],note:'返事と予約を番号で照らし合わせた。'},
  read:s=>[41,42].map(id=>['番号'+id,s.received.includes(id)?'返事で確認した':'まだ確認できない']),
  checks:{'42の返事だけでは41を確認できない':s=>s.received.length===1&&s.received[0]===42,
    '二つの返事を別々に確認する':s=>s.received.length===2},
};

export const workshopRepliesAndReservations={
  'workshop-waiting-results':playEvents([waitMode,continuation,decisions,collect]),
  'workshop-confirmed-parcels':playEvents([inbox,channel,retry,match]),
};
