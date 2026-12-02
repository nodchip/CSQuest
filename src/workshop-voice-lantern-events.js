import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const names={blue:'青の灯り',aoi:'葵の灯り'};
const initial=()=>({session:0,phase:'idle',chosen:null,note:'まだ灯りを選んでいない'});
const keep = (state,note) => ({...state,note});
const listening = state => state.phase==='listening'||state.phase==='partial';
function handle(state,action){
  if(action==='start')return {...state,session:state.session+1,phase:'listening',note:'聞き取りを始めた'};
  if(action==='deny')return {...state,phase:'denied',note:'声を聞く許しがない。一覧から選べる'};
  if(action==='cancel'){
    if(!['listening','partial','candidates'].includes(state.phase))return keep(state,'取り消せる聞き取りがない');
    return {...state,phase:'cancelled',cancelled:state.session,lateIgnored:false,note:'聞き取りを取り消した'};
  }
  if(action==='late'){
    if(!state.cancelled)return keep(state,'取り消した聞き取りの返事はまだない');
    if(state.cancelled!==state.session||!listening(state))return {...state,lateIgnored:true,note:state.cancelled+'番の結果を使わなかった'};
    return state;
  }
  if(action.startsWith('list:')){
    const chosen=action.split(':')[1];
    return {...state,chosen,phase:'listed',note:'一覧から'+names[chosen]+'を選んだ'};
  }
  if(action.startsWith('confirm:')){
    if(state.phase!=='candidates')return keep(state,'聞き取りが終わってから名前を確かめる');
    const chosen=action.split(':')[1];
    return {...state,chosen,phase:'confirmed',note:'名前を確かめて'+names[chosen]+'を選んだ'};
  }
  if(!listening(state))return keep(state,'聞き取りを始めてからこの知らせを届ける');
  if(action==='partial')return {...state,phase:'partial',note:'途中の聞き取りを表示した'};
  if(action==='final')return {...state,phase:'candidates',note:'候補が二つ残ったので名前を確かめる'};
  return {...state,phase:'silent',note:'名前を聞き取れなかった。一覧から選べる'};
}
function read(state){
  const hearing = {listening:'聞き取り中',partial:'「青の…」まで聞こえた',candidates:'青の灯り、葵の灯り'};
  return [['聞き取りの表示',hearing[state.phase]??'候補の表示なし'],['選んだ灯り',names[state.chosen]??'まだ選んでいない'],
    ['聞き取りの記録',state.note]];
}
function lanterns(state){
  return picture('左が青の灯り、右が葵の灯り。選んだ灯りだけが点く',ctx=>{
    for(const [i,key] of ['blue','aoi'].entries()){
      const x=90+i*140;
      ctx.fillStyle='#425061';
      ctx.fillRect(x-30,27,60,86);
      ctx.fillStyle=state.chosen===key?(key==='blue'?'#8acbec':'#ffe18d'):'#697488';
      ctx.beginPath();
      ctx.arc(x,70,17,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#29493e';
      ctx.fillText(names[key],x-35,143);
    }
  });
}
const start='聞き取りを始める';
const quest=playEvents([
  {
    prompt:'展示の二つの灯りは「青の灯り」と「葵の灯り」です。聞き取りを始めて、途中と、話し終わったあとの知らせを順に届けよう。候補が二つ残ったら、頼んだ人が選んだ名前を確かめて点けます。',
    controls:{start,partial:'途中の聞き取りを届ける',final:'話し終わったあとの候補を届ける',
      'confirm:blue':'青の灯りだと確かめる','confirm:aoi':'葵の灯りだと確かめる'},
    start:initial,send:handle,read,
    checks:{
      '途中の聞き取りを受けて記す':s=>s.phase==='partial'&&!s.chosen,
      '話し終わったあとの二つの候補を記す':s=>s.phase==='candidates'&&!s.chosen,
      '名前を確かめてから灯りを選ぶ':s=>s.phase==='confirmed',
    },
    draw:lanterns,
  },
  {
    prompt:'聞き取りを使えないときも、名前の一覧から同じ灯りを選べます。許しが得られない場合と声がよく聞こえない場合を試そう。聞き取りを取り消して始め直し、前の結果が届く場面も確かめてね。',
    controls:{start,deny:'声を聞く許しが得られない',noise:'声を聞き取れない',cancel:'聞き取りを取り消す',
      late:'取り消した聞き取りの結果を届ける','list:blue':'一覧から青の灯りを選ぶ','list:aoi':'一覧から葵の灯りを選ぶ'},
    start:initial,send:handle,read,
    checks:{
      '声を聞く許しが得られない場合を記す':s=>s.phase==='denied',
      '聞き取りを始め、声が聞こえない場合を記す':s=>s.phase==='silent',
      '取り消して始め直し、前の結果を届けて記す':s=>s.lateIgnored&&s.phase==='listening'&&s.cancelled!==s.session,
      '一覧の名前から灯りを選んで記す':s=>s.phase==='listed',
    },
    draw:lanterns,
  },
]);

export const workshopVoiceLanternEvents={
  'workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike':quest,
};
