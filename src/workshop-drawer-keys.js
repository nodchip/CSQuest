import {abaExecute,abaInitial} from './aba-stack.js';
import {createPreventionTrial,stepPrevention} from './deadlock-prevention.js';
import {hazardDone,hazardNext,hazardReplay} from './hazard-reclaim.js';
import {replayGranularity} from './lock-granularity.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const serial=['acquireA','acquireB','tick','tick','releaseA','tick','tick','releaseB'];
const parallel=['acquireA','acquireB','tick','tick','releaseA','releaseB'];
const drawers=measurement('二人の片づけには、それぞれ二刻かかります。赤と青で別々の引き出しを使う場合と、同じ引き出しを使う場合を比べよう。どちらも、共通の鍵と引き出しごとの鍵で試してください。',
  [['job','職人が使う引き出し',{different:'東が赤、西が青',same:'二人とも赤'}],
    ['mode','鍵の分け方',{coarse:'二つに共通の鍵一本',fine:'引き出しごとに一本'}]],
  ({job,mode})=>{
    const overlap=job==='different'&&mode==='fine';
    const state=replayGranularity(mode,job,overlap?parallel:serial);
    return [['二人が終わるまで',state.time+'刻'],['西が鍵を待った時間',(state.time-2)+'刻']];
  },['different','same'].flatMap(job=>['coarse','fine'].map(mode=>({job,mode}))));

const names={A:'東',B:'西'};
const orders={
  prompt:'二人とも赤と青の引き出しを使う仕事です。東は赤から、西は青から借りるとどうなるか、交互に操作しましょう。次は赤から借りる順にそろえ、二人とも仕事を終えてから記してください。',
  controls:{A:'東の職人を一手進める',B:'西の職人を一手進める',ordered:'二人とも赤から借りる',opposing:'別々の色から借りる方式へ戻す'},
  start:()=>createPreventionTrial('opposing'),
  send(s,a){
    if(a==='ordered'||a==='opposing')return {...createPreventionTrial(a),note:'鍵を両方棚に戻して試し直します。'};
    const next=stepPrevention(s,a);
    if(!next)return {...s,note:'この職人は先へ進めません。'};
    const worker=next.workers[a];
    return {...next,note:names[a]+'の職人：'+(worker.waiting?'鍵を待っています。':worker.stage===3?'仕事を終えて鍵を返しました。':'鍵を借りました。')};
  },
  read:s=>[['赤い鍵',names[s.owners.red]??'棚にある'],['青い鍵',names[s.owners.blue]??'棚にある'],
    ['二人の仕事',s.status==='done'?'完了':s.status==='deadlocked'?'鍵を待ったまま':'途中']],
  checks:{'違う順で取ると二人が待つ':s=>s.status==='deadlocked','同じ順で二人とも終える':s=>s.mode==='ordered'&&s.waited&&s.status==='done'},
};

const cards={A:'月の札',B:'星の札'};
const card=s=>cards[s]??'札なし';
const head={
  prompt:'先頭の月と、その次の星を控えます。別の係が月と星を取り、月だけを山へ戻します。古い控えで月を外すと次に何が出るでしょう。先頭の札と書き替え番号を両方見る方式でも試し、控えが古ければ読み直してください。',
  controls:{observe:'先頭を控える',next:'次の札を控える',popA:'別の係が月の札を取る',popB:'別の係が星の札を取る',
    pushA:'別の係が月の札だけ戻す',compare:'控えと照らしてから先頭を外す',refresh:'先頭と次の札を読み直す',
    plain:'先頭の札だけ照らす方法でやり直す',tagged:'書き替え番号も照らす方法でやり直す'},
  start:()=>abaInitial('plain'),
  send(s,a){
    if(a==='plain'||a==='tagged')return {...abaInitial(a),note:'月、星の順に並べ直しました。'};
    const op=a==='compare'&&s.stage==='compare2'?'compare2':a;
    if(op!==s.stage)return {...s,note:'札が動く順番を確かめましょう。'};
    const compare=op==='compare'||op==='compare2';
    const matches=s.head===s.seen&&(s.id==='plain'||s.stamp===s.seenStamp);
    const action=compare?op+':'+(matches?'success':'fail'):op;
    const next=abaExecute(structuredClone(s),action);
    return {...next,note:compare?(matches?'先頭を書き替えました。':'控えが古いので書き替えませんでした。'):'札と控えの様子が変わりました。'};
  },
  read:s=>[['山の先頭',card(s.head)],['控えにある次の札',card(s.seenNext)],
    ...(s.id==='tagged'?[['今の書き替え番号',s.stamp],['控えの番号',s.seenStamp??'まだ控えていない']]:[]),
    ['控えとの照合',s.firstResult==='fail'&&s.finalResult===null?'読み直し':s.firstResult?'確認済み':'まだ照らしていない']],
  checks:{'外したはずの星が先頭になる':s=>s.id==='plain'&&s.firstResult==='success'&&s.head==='B',
    '番号が違うので古い控えでは進めない':s=>s.id==='tagged'&&s.firstResult==='fail'&&s.finalResult===null,
    '読み直し、月だけを外す':s=>s.id==='tagged'&&s.finalResult==='success'&&s.head===null},
};

const clear={
  prompt:'読み手が先頭の札を控えたあと、別の係がその札を山から外します。まず目印がないまま片づけ、読み手があとで読めるか見ましょう。次は読み手が目印を置いて、山の先頭をもう一度確認してから、別の係が札を外します。片づけは目印を消してから行います。',
  controls:{read:'読み手が先頭を控える',publish:'読み手が札に目印を付ける',validate:'読み手が先頭を確かめ直す',retire:'別の係が札を山から外す',
    scan:'目印を見て片づける',touch:'読み手が札を確認する',clear:'読み手が使い終えて目印を消す',
    unsafe:'目印なしの方法で試し直す',protected:'目印を置く方法で試し直す'},
  start:()=>({mode:'unsafe',history:[]}),
  send(s,a){
    if(a==='unsafe'||a==='protected')return {mode:a,history:[],note:'札を山に戻して試し直します。'};
    const view=hazardReplay(s.mode,s.history);
    if(hazardNext(view)!==a)return {...s,note:'読み手と片づけ係が今することを確かめましょう。'};
    const history=[...s.history,a];
    const next=hazardReplay(s.mode,history);
    const notes={read:'読み手が月の札を控えました。',publish:'月の札に読み手の目印を付けました。',
      validate:'目印を付けてから、月の札がまだ先頭にあることを確かめました。',
      retire:'月の札を山から外しました。札はまだ片づけていません。',
      scan:next.freed?'目印がないので札を片づけました。':'読み手の目印があるので、札の片づけは待ちます。',
      touch:next.freed?'月の札は片づけ済みで読めません。':'月の札が残っているので読めます。',
      clear:'読み手が札を読み終わり、目印を消しました。'};
    return {mode:s.mode,history,note:notes[a]};
  },
  read:s=>{
    const view=hazardReplay(s.mode,s.history);
    return [['外した札',view.freed?'片づけ済み':view.retired?'片づけ待ち':'まだ外していない'],
      ['読み手',s.history.includes('clear')?'読み終えた':view.touch==='unsafe'?'読めない':view.touch==='safe'?'読める':'まだ確かめていない']];
  },
  checks:{'片づけが早いと控えた札を読めない':s=>s.mode==='unsafe'&&hazardDone(s.mode,s.history),
    '読む札は山から外しても片づけを待つ':s=>s.mode==='protected'&&s.history.length===6,
    '読み手が使い終えた札を片づける':s=>s.mode==='protected'&&hazardDone(s.mode,s.history)},
};

const measurements=changingConditions([drawers]);
const events=playEvents([orders,head,clear]);
const at=i=>i===0?measurements:events;
const pos=i=>Math.max(0,i-1);
export const workshopDrawerKeys={
  'workshop-choose-how-to-guard-shared-drawers':{
    prompts:[drawers.prompt,...events.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
