import {playEvents} from './workshop-measurements.js';

const labels={west:'西',east:'東',hill:'丘'};
const bookControls={single:'西の記録所だけに帳面を置く',triple:'三つの記録所に写しを置く',
  stop:'代表を務める西の記録所を閉める',stopHill:'丘の記録所も閉める',read:'動いている記録所の帳面を照合する',
  write:'新しい数を書き込むよう頼む',restore:'丘の記録所を開き直す',reset:'最初から試す'};
function warehouse({prompt,layout=3,initial=7,update=9,closed=[],actions,checks}){
  function start(count=layout){
    const sites=count===1?['west']:['west','east','hill'];
    return {sites,closed:[...closed],value:initial,copies:Object.fromEntries(sites.map(site=>[site,initial])),
      result:null,deadline:false,note:''};
  }
  const active=state=>state.sites.filter(site=>!state.closed.includes(site));
  const quorum=state=>Math.floor(state.sites.length/2)+1;
  const views=(state,sites)=>sites.map(site=>state.copies[site]);
  return {
    prompt,start,controls:Object.fromEntries([...actions,'reset'].map(action=>[action,bookControls[action]])),
    send(state,action){
      if(action==='reset')return start(state.sites.length);
      if(action==='single'||action==='triple')return {...start(action==='single'?1:3),note:'帳面の置き場所を決めた。'};
      const sites=active(state);
      if(action==='stop'||action==='stopHill'){
        const site=action==='stop'?'west':'hill';
        if(!sites.includes(site))return {...state,note:labels[site]+'の記録所はすでに閉まっている。'};
        return {...state,closed:[...state.closed,site],result:null,note:labels[site]+'の記録所が閉まった。'};
      }
      if(action==='restore'){
        if(!state.closed.includes('hill'))return {...state,note:'丘の記録所は開いている。'};
        return {...state,closed:state.closed.filter(site=>site!=='hill'),copies:{...state.copies,hill:state.value},
          result:null,note:'丘の記録所が戻り、最後に確かめた帳面を受け取った。'};
      }
      if(sites.length<quorum(state)){
        if(action==='read')return {...state,result:'unavailable',note:sites.length?'過半数がそろわず、今の数は確かめられない。':'帳面を開ける記録所がない。'};
        return {...state,deadline:true,result:'unknown',note:update+'に変わったかは期限内に確かめられない。'};
      }
      if(action==='write')return {...state,value:update,copies:{...state.copies,...Object.fromEntries(sites.map(site=>[site,update]))},
        result:'written',note:'開いている記録所に新しい数を書き、過半数で確かめた。'};
      const readings=views(state,sites);
      if(!readings.every(value=>value===readings[0]))return {...state,result:'unavailable',note:'開いた帳面の数がそろわない。'};
      const value=readings[0];
      const note=state.deadline?'復旧後に照合すると、帳面の数は'+value+'。':
        value===9?'残った二か所とも9を読めた。':(sites.length===2?'二':sites.length)+'か所で確かめ、'+value+'を読んだ。';
      return {...state,result:'read',note};
    },
    read:state=>[['帳面を置く記録所',state.sites.map(site=>labels[site]).join('、')],
      ...state.sites.map(site=>[labels[site]+'の記録所',state.closed.includes(site)?'閉まっている':'開いている・'+state.copies[site]]),
      ['確かめるのに必要な数',quorum(state)+'か所'],['今回の結果',state.note]],
    checks,
  };
}
const placement=warehouse({
  prompt:'西だけに帳面を置く場合と、西、東、丘に写しを置く場合を試します。どちらも代表の西を閉め、帳面を確認できる場所が残るか比べましょう。',
  actions:['single','triple','stop','read'],
  checks:{'西だけに置くと、閉まったあとに読めないと確かめる':s=>s.sites.length===1&&s.result==='unavailable',
    '三か所に置くと、残る二か所で7を読めると確かめる':s=>s.sites.length===3&&s.closed.length===1&&s.result==='read'&&s.value===7},
});
const handoff=warehouse({
  prompt:'三つの記録所に青い荷の数7が載っています。西を閉め、東と丘で7を読んでから、9に書き替えて二か所で照合しましょう。',
  actions:['stop','read','write'],
  checks:{'西を閉めたあとも7を読めることを記録する':s=>s.closed.length===1&&s.result==='read'&&s.value===7,
    '残った二か所で新しい数9を読む':s=>s.closed.length===1&&s.result==='read'&&s.value===9},
});
const uncertainty=warehouse({
  prompt:'西はすでに閉まり、東と丘の帳面に9が載っています。今度は丘も閉めて、一つの記録所で11への変更を確かめられるか試します。丘が再開したら読み直しましょう。',
  initial:9,update:11,closed:['west'],actions:['stopHill','write','restore','read'],
  checks:{'残りが一か所では、期限内に変更を確かめられないと記録する':s=>s.closed.length===2&&s.result==='unknown',
    '丘が戻ったあと、帳面に9が残っているか読む':s=>s.deadline&&s.closed.length===1&&s.result==='read'&&s.value===9},
});

const cards=['一枚目','二枚目','三枚目'];
const slotControls={offer:'次の依頼札を空き枠へ届ける',take:'棚を確かめ、先頭の札を取る',other:'別の係が先頭の札を取る',
  bell:'札を置かずに鈴だけ鳴らす',reset:'空の棚から試す'};
function receiving({prompt,actions,checks,mode}){
  const start=()=>({queue:[],posted:0,bell:0,other:false,last:null,note:''});
  return {
    prompt,start,controls:Object.fromEntries([...actions,'reset'].map(action=>[action,slotControls[action]])),
    send(state,action){
      if(action==='reset')return start();
      if(action==='bell')return {...state,bell:state.bell+1,last:null,note:'鈴を鳴らした。棚には何も置いていない。'};
      if(action==='offer'){
        const card=cards[state.posted];
        if(!card)return {...state,note:'三枚とも受け付けた。'};
        if(state.queue.length===2)return {...state,last:'full',note:card+'はまだ受け付けられない。二つとも埋まっている。'};
        const queue=[...state.queue,card];
        const note=mode==='permits'?'空きは'+(2-queue.length)+'、札は'+queue.length+'枚。':'空いた枠に'+card+'を置いた。';
        return {...state,queue,posted:state.posted+1,bell:state.bell+1,last:'offered',note};
      }
      const [card,...queue]=state.queue;
      if(card===undefined){
        const note=mode==='permits'&&state.bell?'鈴が鳴っても空きは2、札は0枚。':
          state.other?'鈴は鳴ったが、先に別の係が取った。':'棚が空なので、次の札を待つ。';
        return {...state,last:'empty',note};
      }
      const note=mode==='permits'?'空きは'+(2-queue.length)+'、札は'+queue.length+'枚に戻った。':
        action==='other'?'別の係が'+card+'を先に取った。':'棚を確かめて'+card+'を取った。';
      return {...state,queue,other:action==='other',last:action,note};
    },
    read:({queue,bell,note})=>[['空いた枠',(2-queue.length)+'つ'],['棚の札',queue.join('、')||'なし'],['鈴が鳴った回数',bell+'回'],['今回の結果',note]],
    checks,
  };
}
const filling=receiving({
  prompt:'空き枠が二つの棚へ三枚の札を運びます。三枚目を置けなかったら、係が先頭の札を取ったあとでもう一度渡しましょう。',
  actions:['offer','take'],
  checks:{'棚が埋まった時は三枚目を受け取れない':s=>s.posted===2&&s.last==='full',
    '先頭を取り、空いた所に三枚目を受け取る':s=>s.posted===3&&s.last==='offered'&&s.queue.length===2},
});
const reading=receiving({
  prompt:'係が空の棚を見ます。次に札が届いて鈴が鳴ったあと、別の係が先に取った場合も見ます。次の札が届いたら、自分で棚を確かめて取りましょう。',
  actions:['offer','take','other'],
  checks:{'まだ札が来ていない棚を見て待つ':s=>s.last==='empty'&&s.bell===0,
    '鈴のあとでも他の係が先に取ると棚は空だと確かめる':s=>s.other&&s.last==='empty',
    '次の札を棚で見つけて取る':s=>s.posted===2&&s.last==='take'&&s.queue.length===0},
});
const permits=receiving({
  prompt:'札を置かずに鈴だけ鳴らし、棚と空き枠を数えます。その後に一枚届け、係が取った時まで数を確かめましょう。',
  actions:['bell','offer','take'],mode:'permits',
  checks:{'鈴だけでは棚と空き数が変わらないことを確かめる':s=>s.bell>0&&s.posted===0&&s.last==='empty',
    '札が一枚入ると空きが一つになる':s=>s.posted===1&&s.queue.length===1&&s.last==='offered',
    '札を取ると空き枠が戻る':s=>s.posted===1&&s.queue.length===0&&s.last==='take'},
});

export const workshopWarehouseAndSlotsExperiments={
  'workshop-keep-the-warehouse-map-after-the-leader-stops':playEvents([placement,handoff,uncertainty]),
  'workshop-keep-the-incoming-work-within-two-open-slots':playEvents([filling,reading,permits]),
};
