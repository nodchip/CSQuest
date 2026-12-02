import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function playEvents(scenes) {
  const remaining = (stage,state) => Object.keys(scenes[stage].checks).filter(label=>!state.done.includes(label));
  return {
    prompts:scenes.map(scene=>scene.prompt),
    controls:stage=>({...scenes[stage].controls,run:'今の結果を記す'}),
    start:stage=>({event:scenes[stage].start(),done:[],show:false}),
    apply(state,action,stage){
      const scene=scenes[stage];
      if(action!=='run'){
        const event=scene.send(state.event,action);
        return [{...state,event,show:true},event.note];
      }
      const done=remaining(stage,state).filter(label=>scene.checks[label](state.event));
      return [{...state,done:[...state.done,...done],show:true},scene.read(state.event).map(([key,value])=>key+' '+value).join('、')];
    },
    complete:(stage,state)=>remaining(stage,state).length===0,
    pending:remaining,
    view:(state,stage)=>scenes[stage].read(state.event),
    picture:(stage,state)=>state.show?scenes[stage].draw?.(state.event):undefined,
  };
}
const readingButtons = Object.fromEntries([30,49,50,51,70].map(value=>['light'+value,'光の値 '+value+' を送る']));
const statusOfLamp = lit => lit?'点いている':'消えている';
const rangeLamp = (lit,light) => light<40?true:light>60?false:lit;
function measureLight(state,action) {
  if(action==='single'||action==='range'){
    return {...state,rule:action,value:null,note:'点灯の決まりを替えた。'};
  }
  const light=Number(action.slice(5));
  const lit=state.rule==='single'?light<50:rangeLamp(state.lit,light);
  return {...state,value:light,lit,note:'光の値 '+light+' を受け取った。'};
}
function lampPicture(state) {
  return picture(state.lit?'灯りが点いている':'灯りが消えている',ctx=>{
    ctx.fillStyle='#515061';
    ctx.fillRect(98,22,124,130);
    ctx.fillStyle=state.lit?'#ffd778':'#6e7085';
    ctx.beginPath();
    ctx.arc(160,84,37,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#f9f2dc';
    ctx.fillText(state.lit?'点灯':'消灯',145,139);
  });
}
const gateReplies={
  old:{type:'sensor',id:1,light:70},
  current:{type:'sensor',id:3,light:70},
  noReply:{type:'lost'},
  refusal:{type:'reply',status:404},
  wrongNote:{type:'reply',status:200,body:{task:'倉'}},
  good:{type:'reply',status:200,body:{task:'橋',board:'橋が開きました'}},
};
function routeEvent(state,action) {
  const event=gateReplies[action];
  const next={...state,event:action};
  if(event.type==='sensor'){
    return event.id<=state.last?{...next,note:'古い光の知らせを使わなかった'}:
      {...next,lit:rangeLamp(state.lit,event.light),last:event.id,note:'新しい光の知らせを受け取った'};
  }
  if(event.type==='lost')return {...next,note:'途中で途切れ、返事は届かなかった'};
  if(event.status!==200)return {...next,note:'番所から「見つからない」と返事が来た'};
  if(event.body?.task!=='橋'||typeof event.body.board!=='string')return {...next,note:'返事は来たが橋の知らせが入っていない'};
  return {...next,board:event.body.board,note:'新しい橋の知らせを掲示した'};
}
const sensor = playEvents([
  {
    prompt:'工房が暗くなると道の灯りを点けます。まず40より小さいと点け、60を超えると消す決まりで、値50が来る前に灯りが点いている場合と消えている場合を比べよう。そのあと、境目を50だけにして、49と51でどうなるか試そう。',
    controls:{...readingButtons,range:'40と60を境目にする',single:'50だけを境目にする'},
    start:()=>({rule:'range',lit:false,value:null,note:'光の知らせを待っています。'}),
    send:measureLight,
    read:s=>[['今の灯り',statusOfLamp(s.lit)],['受け取った光の値',s.value??'なし'],['仕事の記録',s.note]],
    checks:{
      '値30を送り、点いた灯りを記す':s=>s.rule==='range'&&s.value===30&&s.lit,
      '点いたあと、値50を送って記す':s=>s.rule==='range'&&s.value===50&&s.lit,
      '値70を送り、消えた灯りを記す':s=>s.rule==='range'&&s.value===70&&!s.lit,
      '消えたあと、値50を送って記す':s=>s.rule==='range'&&s.value===50&&!s.lit,
      '境目を50だけにして値49を記す':s=>s.rule==='single'&&s.value===49&&s.lit,
      '境目を50だけにして値51を記す':s=>s.rule==='single'&&s.value===51&&!s.lit,
    },
    draw:lampPicture,
  },
  {
    prompt:'灯りの知らせと、橋の掲示を頼んだ番所からの返事が来ます。古い光の知らせを先に試し、新しい番号と比べよう。番所からは、届かない場合、見つからないと返る場合、中身が足りない場合、新しい橋の知らせを受け取る場合を届けてください。',
    controls:{old:'１番の光を届ける',current:'３番の光を届ける',noReply:'途中で道を切る',refusal:'見つからないという返事',wrongNote:'倉の知らせが入った返事',good:'橋が開いたという返事'},
    start:()=>({last:2,lit:true,board:'橋の知らせを待っています',note:'２番の光を受け取っています。',event:null}),
    send:routeEvent,
    read:s=>[['受付の記録',s.note],['最後に使った光の番号',s.last],['灯り',statusOfLamp(s.lit)],['橋の掲示',s.board]],
    checks:Object.fromEntries([['古い光', 'old'],['新しい光','current'],['返事が届かない','noReply'],['見つからない返事','refusal'],
      ['関係のない返事','wrongNote'],['橋の知らせ','good']].map(([label,event])=>[label+'を記す',s=>s.event===event])),
  },
]);

const harborNames = {east:'東',west:'西'};
const message = {east:'東 09:10',west:'西 09:35'};
const fresh = () => ({counter:0,requests:{},active:0,visible:true,display:'まだ時刻を頼んでいない',note:'知らせを待っています。',rule:'current',last:null});
function harborStep(state,action) {
  if(action==='all'||action==='current')return {...fresh(),rule:action,note:'返事の扱いを替えた。'};
  if(action==='close')return {...state,visible:false,active:0,display:'案内を閉じた',note:'案内を閉じた。',last:'close'};
  if(action==='east'||action==='west'){
    const id=state.counter+1;
    return {...state,counter:id,active:id,visible:true,requests:{...state.requests,[id]:action},
      display:harborNames[action]+'の時刻を確認中',note:id+'番の依頼を出した。',last:action};
  }
  const [,token,outcome]=action.split('-'), id=Number(token), port=state.requests[id];
  if(!port)return {...state,note:'その番号の返事を頼んでいない。',last:null};
  if(!state.visible)return {...state,note:'閉じた案内には返事を出さなかった。',last:action};
  if(state.rule==='current'&&id!==state.active)return {...state,note:'前の依頼の返事を保留した。',last:action};
  return {...state,display:outcome==='ok'?message[port]:harborNames[port]+'の時刻を読めない。もう一度頼めます。',
    note:id+'番の返事を出した。',last:action};
}
const harborRead = s => [['札に出ている文',s.display],['知らせの記録',s.note]];
const harborPicture = s => picture('旅人の手元に残る案内札',ctx=>{
  ctx.fillStyle='#e8cea0';
  ctx.fillRect(24,41,272,98);
  ctx.fillStyle='#294c40';
  ctx.fillText('港の時刻',41,74);
  ctx.fillText(s.display,41,110,241);
});
const moves = {reverse:['reply-2-ok','reply-1-ok'],fail:['reply-2-fail'],closed:['close','reply-2-ok']};
const harbor = playEvents([
  {
    prompt:'東の時刻を頼み、返事を待つ間に西へ替えます。西の返事が先、東の返事が後に来るように操作しよう。「届いた返事をそのまま出す」と「最後に頼んだ返事だけ」の両方で、最後に残った案内を記します。',
    controls:{all:'届いた返事をそのまま出す',current:'最後に頼んだ返事だけ出す',east:'東の時刻を頼む',west:'西の時刻を頼む',
      'reply-1-ok':'１番の時刻を届ける','reply-2-ok':'２番の時刻を届ける'},
    start:fresh,send:harborStep,read:harborRead,
    checks:{
      '最後に着いた東の返事をそのまま出した結果を記す':s=>s.rule==='all'&&s.requests[1]==='east'&&s.requests[2]==='west'&&s.last==='reply-1-ok'&&s.display===message.east,
      '古い東の返事を使わず西を残した結果を記す':s=>s.rule==='current'&&s.last==='reply-1-ok'&&s.display===message.west,
    },
    draw:harborPicture,
  },
  {
    prompt:'東を頼んだあと、西を頼みました。東の依頼に「読めない」という返事が来たときと、西の依頼が失敗したときで、出る文を比べよう。もう一度西を頼んだら、案内を閉じてから最新の返事を届けてください。',
    controls:{'reply-1-fail':'東の失敗を届ける','reply-2-fail':'西の失敗を届ける',west:'もう一度西を頼む',close:'案内を閉じる','reply-3-ok':'頼み直した西の時刻を届ける'},
    start:()=>['east','west'].reduce(harborStep,fresh()),send:harborStep,read:harborRead,
    checks:{
      '前に頼んだ東の失敗を届けて記す':s=>s.last==='reply-1-fail'&&s.display==='西の時刻を確認中',
      '今頼んでいる西の失敗を届けて記す':s=>s.last==='reply-2-fail'&&s.display.startsWith('西の時刻を読めない'),
      '頼み直して案内を閉じたあとに西の返事を届けて記す':s=>s.last==='reply-3-ok'&&!s.visible,
    },
  },
  {
    prompt:'試しの伝令に、返事の順と結果を決めて渡します。番号２、番号１の順で時刻を届ける場合と、番号２が失敗する場合、窓を閉じてから番号２を届ける場合を再現し、残る文が手元の記録と合うか確かめよう。',
    controls:{reverse:'２番のあと１番の時刻',fail:'２番の失敗',closed:'閉じてから２番の時刻'},
    start:()=>({...fresh(),scenario:null}),
    send:(_,scenario)=>({...['east','west',...moves[scenario]].reduce(harborStep,fresh()),scenario}),
    read:s=>[['伝令が通った順',s.scenario?moves[s.scenario].map(move=>move==='close'?'閉じる':move[6]+'番').join(' → '):'まだ試していない'],...harborRead(s)],
    checks:{
      '２番、１番の順に届けて記す':s=>s.scenario==='reverse',
      '２番の失敗を届けて記す':s=>s.scenario==='fail',
      '窓を閉じてから２番を届けて記す':s=>s.scenario==='closed',
    },
  },
]);

export const workshopLanternAndHarborEvents = {
  'workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions': sensor,
  'workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close': harbor,
};
