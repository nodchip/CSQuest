import {createReentrantTrial,reentrantStep,reentrantTrialComplete} from './reentrant-work.js';
import {createSpinTrial,spinStep,spinTrialComplete} from './spinlock.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const furnaces={A:'東の炉',B:'西の炉'};
const phaseNames={check:'入口にいる',set:'空きを見た',inside:'戸棚を使っている',done:'戸棚を出た'};
const entrance={
  prompt:'東と西の係が交互に戸棚へ近づきます。まず空きを見る手と、使用中の札を立てる手を分け、同時に入れるか試しましょう。二人とも出たら今度は、空きを見たらすぐ札を立てる方法で、片方が待つところを確かめてね。',
  controls:{A:'東の炉の係を一手進める',B:'西の炉の係を一手進める',split:'空きを見てから札を立てる方式で試し直す',atomic:'空きを見たらその場で札を立てる方式で試し直す'},
  start:()=>createSpinTrial('split'),
  send(s,a){
    if(a==='split'||a==='atomic')return {...createSpinTrial(a),note:'戸棚を空けて、入口から試し直します。'};
    if(s.workers[a]==='done'||s.history.length>=20)return {...s,note:'別の係を進めるか、初めから試しましょう。'};
    const next=spinStep(s,a);
    const phase=next.workers[a];
    const note=next.waits>s.waits?'戸棚は使用中。入口で待ちます。':phase==='set'?'空きを確かめました。札はまだ立てていません。':
      phase==='inside'?'使用中の札を立てて中に入りました。':'戸棚を出て、札を倒しました。';
    return {...next,note:furnaces[a]+'の係：'+note};
  },
  read:s=>[...Object.entries(s.workers).map(([who,phase])=>[furnaces[who]+'の係',phaseNames[phase]]),
    ['同時に入った',s.overlap?'はい':'いいえ'],['待った回数',s.waits+'回']],
  checks:{'空きを見る手を分けると二人が入る':s=>s.mode==='split'&&spinTrialComplete('split',s),
    '札をすぐ立てるともう一人が待つ':s=>s.mode==='atomic'&&spinTrialComplete('atomic',s)},
};

const wait=changingConditions([measurement('戸棚が空くまで一刻の日と、四刻の日があります。毎刻空きを見に行くと、その間は別の仕事ができません。呼ばれるまで別の仕事をする場合は、空いてから戻るのに一刻かかります。両方の待ち方で、戸棚へ入る時刻と別の仕事に使えた刻を見ましょう。',
  [['held','戸棚が空くまで',{'1':'一刻','4':'四刻'}],
    ['mode','待ち方',{spin:'毎刻空きを見に行く',sleep:'呼ばれるまで別の仕事をする'}]],
  ({held,mode})=>{
    const ticks=Number(held), spin=mode==='spin';
    return [['戸棚へ入れた時刻',(ticks+Number(!spin))+'刻'],['空きを見に来た回数',(spin?ticks:0)+'回'],
      ['待つ間に別の仕事',(spin?0:ticks)+'刻']];
  },[1,4].flatMap(held=>['spin','sleep'].map(mode=>({held,mode}))))]);

const color={A:'赤',B:'青'};
const stamp={
  prompt:'赤い注文の印を作っている途中で、青い注文も始めます。青、赤の順に印を返し、共用の札を使う場合と、注文ごとの札を使う場合を比べてね。',
  controls:{callA:'赤い注文の印を作り始める',callB:'青い注文も作り始める',return:'いま作っている印を返す',broken:'共用の札で試し直す',local:'注文ごとの札で試し直す'},
  start:()=>createReentrantTrial('broken'),
  send(s,a){
    if(a==='broken'||a==='local')return {...createReentrantTrial(a),note:'返した印を片付け、最初から試します。'};
    if(s.history.length>=4)return {...s,note:'二つの印を返しました。'};
    const next=reentrantStep(s,a);
    if(next.history.length===s.history.length)return {...s,note:'赤い注文から始め、一件につき一つ印を返しましょう。'};
    const output=next.outputs.at(-1);
    return {...next,note:a==='return'?color[output.who]+'い注文に'+color[output.value]+'い印を返しました。':'注文の色を札に残しました。'};
  },
  read:s=>[['いまの注文',s.stack.length?color[s.stack.at(-1).who]:'なし'],
    ...Object.entries(color).map(([who,paint])=>{
      const output=s.outputs.find(item=>item.who===who);
      return [paint+'い注文',output?color[output.value]+'い印':'まだ返していない'];
    })],
  checks:{'共用の札では赤い注文に青い印が返る':s=>s.id==='broken'&&reentrantTrialComplete('broken',s),
    '注文ごとの札では両方に合う印が返る':s=>s.id==='local'&&reentrantTrialComplete('local',s)},
};

const startPassing=()=>({held:true,sign:'古い札',observed:null,call:null});
const passing={
  prompt:'東の係は鍵を持っていて、戸棚に古い札が残っています。鍵を返してから次の係に読んでもらった場合と、先に新しい札へ替えた場合を記しましょう。作業中に鐘が鳴るときは、その場で鍵を待つ場合と、鍵を返したあとへ読み取りを回す場合を試してね。',
  controls:{write:'鍵を持っている間に札を替える',pass:'戸棚の鍵を返す',read:'次の係が札を読む',call:'鐘の注文がその場で鍵を待つ',defer:'鐘の注文をあとへ回す',reset:'古い札と鍵を用意し直す'},
  start:startPassing,
  send(s,a){
    if(a==='reset')return {...startPassing(),note:'東の係が鍵を預かる場面に戻しました。'};
    if(s.call==='blocked')return {...s,note:'鐘の注文と東の係は、どちらも動けません。'};
    if(a==='write'&&s.held)return {...s,sign:'新しい札',note:'東の係が札を替えました。'};
    if(a==='pass'&&s.held)return {...s,held:false,note:'戸棚の鍵を返しました。'};
    if(a==='call'&&s.held)return {...s,call:'blocked',note:'鐘の注文が鍵を待つ間、東の係は作業に戻れません。'};
    if(a==='defer'&&s.held)return {...s,call:'queued',note:'鍵を返してから札を読むように頼みました。'};
    if(a==='read'&&!s.held)return {...s,observed:s.sign,call:s.call==='queued'?'done':s.call,note:'東の係が返した鍵で戸棚を開け、札を読みました。'};
    return {...s,note:'東の係が鍵を持っているか確かめましょう。'};
  },
  read:s=>[['戸棚にある札',s.sign],['次の係が読んだ札',s.observed??'まだ読んでいない'],
    ['鐘の注文',s.call==='blocked'?'鍵を待ったまま':s.call==='queued'?'返却後に読む':s.call==='done'?s.observed+'を読めた':'まだ鳴っていない']],
  checks:{'先に鍵を返すと古い札が残る':s=>s.observed==='古い札'&&s.call===null,
    '札を替えてから鍵を返すと新しい札が読める':s=>s.observed==='新しい札'&&s.call===null,
    '鐘の注文が鍵を待つと引き継ぎが止まる':s=>s.call==='blocked',
    '読み取りを後に回すと新しい札を読める':s=>s.call==='done'&&s.observed==='新しい札'},
};

const events=playEvents([entrance,stamp,passing]);
const at=i=>i===1?wait:events;
const pos=i=>[0,0,1,2][i];
export const workshopFurnaceRecords={
  'workshop-keep-two-forges-working-safely':{
    prompts:[events.prompts[0],wait.prompts[0],...events.prompts.slice(1)],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
