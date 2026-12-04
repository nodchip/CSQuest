import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tell=measurement('一つの刻には、一人の声だけを聞き取れる塔です。何人も同じ刻に声を出すと、どの知らせも聞き取れません。誰も送らない時、一人の時、二人の時を試そう。',
 [['count','同じ刻に送る人',{none:'誰も送らない',one:'Aだけ',two:'AとBが同時に送る'}]],
 ({count})=>{
  const senders={none:[],one:['A'],two:['A','B']}[count];
  return [['送った人',senders.join('と')||'なし'],['塔が聞き取れたか',senders.length===1?'Aが届いた':senders.length===0?'その刻は空いた':'声が重なった']];
 },[{count:'none'},{count:'one'},{count:'two'}]);
const retry={
 prompt:'くじに当たった刻だけ知らせを出し、返事が来たら帳面から札を外します。返事が来なかった場合に札を残せるか、届いた場合と比べよう。',
 controls:{win:'くじに当たり1通送る',ack:'届いたという返事を受け取る',loss:'返事がないまま次の刻へ進む',clear:'残りの札を捨てる',reset:'一通持っている時へ戻る'},
 start:()=>({sent:false,card:true,outcome:'次のくじを待つ'}),
 send(state,action){
  if(action==='reset')return {sent:false,card:true,outcome:'次のくじを待つ',note:'はじめの刻へ戻った。'};
  if(action==='win'&&state.card&&!state.sent)return {...state,sent:true,outcome:'返事を待つ',note:'当たった刻で送った。'};
  if(action==='ack'&&state.sent)return {sent:false,card:false,outcome:'届いたと確認できた',note:'札を外した。'};
  if(action==='loss'&&state.sent)return {sent:false,card:true,outcome:'届いたと分からず次のくじを待つ',note:'札を残した。'};
  if(action==='clear'&&state.card)return {sent:false,card:false,outcome:'届いたか不明のまま札を捨てた',note:'次の刻に送り直す札がない。'};
  return {...state,note:'先に当たった刻の札と返事を確かめよう。'};
 },
 read:state=>[['送る札',state.card?'手元にある':'もうない'],['今回の便',state.outcome]],
 checks:{'返事がなければ次の刻へ札を残す':state=>state.outcome==='届いたと分からず次のくじを待つ',
  '返事を受け取って札を外す':state=>state.outcome==='届いたと確認できた'},
};
function draws(count,faces){
 const counts=[0,0,0],total=faces**count;
 for(let draw=0;draw<total;draw++){
  let remainder=draw,sends=0;
  for(let i=0;i<count;i++){
   sends+=Number(remainder%faces===0);
   remainder=Math.floor(remainder/faces);
  }
  counts[Math.min(sends,2)]++;
 }
 return counts;
}
const tally=(count,faces)=>{
 const [idle,one,collided]=draws(count,faces),total=faces**count;
 return [['空いた組',idle],['一人だけ送った組',one],['二人以上送った組',collided],
  ['全部のくじの組',total],['届いた割合',(100*one/total).toFixed(2)+'％']];
};
const two=measurement('いつもAとBに一通ずつあります。二枚の札から一枚引き、当たりなら送ります。別々に引いた場合と、二人で一枚の札を見て一緒に送ると決めた場合で、届けられる組を比べよう。',
 [['draw','くじの引き方',{each:'それぞれ一枚引く',shared:'同じ一枚を二人で見る'}]],
 ({draw})=>draw==='each'?tally(2,2):[['空いた組',1],['一人だけ送った組',0],
  ['二人以上送った組',1],['全部のくじの組',2],['届いた割合','0.00％']],
 [{draw:'each'},{draw:'shared'}]);
const odds=measurement('今度は四人が一通ずつ持っています。当たりを二枚に一枚にする場合と、四枚に一枚にする場合を比べよう。一人だけ当たる組と、誰も当たらない組を数えます。',
 [['lot','一人のくじ',{half:'二枚に一枚',quarter:'四枚に一枚',eighth:'八枚に一枚'}]],
 ({lot})=>tally(4,{half:2,quarter:4,eighth:8}[lot]),[{lot:'half'},{lot:'quarter'},{lot:'eighth'}]);
function scheduled(load,share){
 const waiting=[...load];
 return waiting.map((_,i)=>{
  const old=waiting[i]>0?i:share?waiting.findIndex(n=>n>0):-1;
  if(old===-1)return '空き';
  waiting[old]--;
  return 'ABCD'[old];
 });
}
const full=measurement('A・B・C・Dに一刻ずつ順番を渡します。全員が一通持つ日と、AとBだけが持つ日を試そう。空いた刻が分かるよう、誰が送ったか控えます。',
 [['load','知らせを持つ人',{all:'4人とも一通',first:'AとBだけ一通'}]],
 ({load})=>{
  const slots=scheduled(load==='all'?[1,1,1,1]:[1,1,0,0],false);
  return [['各刻に送った人',slots.join('、')],['届いた知らせ',slots.filter(n=>n!=='空き').length+'通']];
 },[{load:'all'},{load:'first'}]);
const uneven=measurement('Aだけが三通持ち、ほかの係には知らせがありません。一人ずつ持つ刻を固定する場合と、持ち主が空けた刻をAが使えると決めた場合を比べよう。',
 [['rule','送り方',{fixed:'持ち主が空けるとそのまま',shared:'空いた刻は待っている人に渡す'}]],
 ({rule})=>{
  const slots=scheduled([3,0,0,0],rule==='shared');
  return [['各刻に送った人',slots.join('、')],['Aが送れた数',slots.filter(n=>n==='A').length+'通']];
 },[{rule:'fixed'},{rule:'shared'}]);
const plan=measurement('四刻に四人で送る案を決めます。決まった順で送るなら、塔と四人の時計はそろっていますか。時計がずれた時と、Aだけ待つ時に空いた刻を使えるかも調べよう。',
 [['clock','塔と使いの時計',{same:'そろっている',shift:'使いの一人だけずれている'}],
  ['rule','使わない刻',{fixed:'空いたままにする',shared:'待つ人に渡す'}]],
 ({clock,rule})=>{
  const slots=scheduled([3,0,0,0],rule==='shared');
  return [['いつ送るか同じ意味で分かるか',clock==='same'?'分かる':'刻の境目がずれ、知らせが重なることがある'],
   ['そろっている場合に空く刻',slots.filter(n=>n==='空き').length+'刻']];
 },[{clock:'same',rule:'fixed'},{clock:'shift',rule:'fixed'},{clock:'same',rule:'shared'}]);
const comparisons=changingConditions([tell,two,odds,full,uneven,plan]);
const order=playEvents([retry]);
const model=stage=>stage===1?order:comparisons;
const index=stage=>stage<2?0:stage-1;
export const towerChannelPlay={
 prompts:[comparisons.prompts[0],...order.prompts,...comparisons.prompts.slice(1)],
 start:stage=>model(stage).start(index(stage)),
 controls:stage=>model(stage).controls(index(stage)),
 apply:(state,action,stage)=>model(stage).apply(state,action,index(stage)),
 view:(state,stage)=>model(stage).view(state,index(stage)),
 complete:(stage,state)=>model(stage).complete(index(stage),state),
 pending:(stage,state)=>model(stage).pending(index(stage),state),
};
