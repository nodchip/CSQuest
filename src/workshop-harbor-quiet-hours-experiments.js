import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const updates=[
  {kind:'urgent',name:'今夜の西行きの欠航'},
  {kind:'routine',name:'明朝の船の支度'},
  {kind:'routine',name:'祭りの会場のお知らせ'},
];
const previewNight=(policy,connected)=>updates.filter(({kind})=>connected&&(policy==='all'||policy==='urgent'&&kind==='urgent'));
const rest=measurement('夜に三つの知らせが届きました。すべて鳴らす、急ぐ便だけ鳴らす、鳴らさない、の違いを試そう。光の道が切れたら、掲示板や係から同じ欠航を知れるか確かめよう。',
  [['policy','夜の携帯札',{all:'すべて鳴らす',urgent:'今夜の便の変更だけ鳴らす',silent:'鳴らさない'}],
   ['connection','光の道',{online:'つながっている',offline:'途切れている'}]],
  ({policy,connection})=>{
    const connected=connection==='online', delivered=previewNight(policy,connected);
    const pending=updates.filter(update=>!delivered.includes(update));
    return [['夜に携帯札で鳴った知らせ',delivered.map(({name})=>name).join('・')||'なし'],
      ['携帯札でまだ確認していない知らせ',pending.map(({name})=>name).join('・')||'なし'],
      ['港の掲示板と係',updates[0].name],['光の道',connected?'通じている':'携帯札に新しい知らせが届かない']];
  },
  [{policy:'all',connection:'online'},{policy:'urgent',connection:'online'},{policy:'silent',connection:'online'},
    {policy:'urgent',connection:'offline'}]);

const evidence=measurement('知らせを替えたあと、配った記録を確認します。携帯札を持つ人からは「夜に急かされにくかった」と聞きました。次に、札を持たない人が、掲示板や係から欠航を確かめられるか試そう。',
  [['check','確かめる手段',{delivery:'配った記録を照らす',interview:'札を持つ人に聞く',notice:'札を持たず港へ行く'}]],
  ({check})=>{
    if(check==='delivery'){
      const before=previewNight('all',true).length, after=previewNight('urgent',true).length;
      return [['夜に鳴った知らせ',before+'件から'+after+'件'],['この記録で分かること','知らせを減らせた'],['まだ分からないこと','眠りや人付き合いがどう変わったか']];
    }
    if(check==='interview')return [['話を聞いた相手','携帯札を持ち、協力してくれた旅人'],['旅人の話','夜に急かされにくかった'],
      ['次に確かめたいこと','札を持たない人へも欠航が届くか']];
    return [['携帯札','持っていない'],['港の掲示板','今夜の西行きは欠航'],['係に聞いた場合','掲示板と同じ知らせを聞けた']];
  },
  [{check:'delivery'},{check:'interview'},{check:'notice'}]);

const names={duty:'夜の当番',rest:'休みの係',west:'西行きの旅人',east:'東行きの旅人'};
const people=[
  {id:'duty',crew:true,onDuty:true,boat:null,offers:false},
  {id:'rest',crew:true,onDuty:false,boat:null,offers:false},
  {id:'west',crew:false,onDuty:false,boat:'west',offers:false},
  {id:'east',crew:false,onDuty:false,boat:'east',offers:true},
];
const notices=[
  {id:'cancel',name:'今夜の西行きの欠航'},
  {id:'shift',name:'明朝の引き継ぎ'},
  {id:'offer',name:'祭りの店の案内'},
];
function routeNotice(notice,policy,offers){
  if(policy==='all')return {night:people,day:[]};
  if(notice==='cancel')return {night:policy==='halt'?[]:people.filter(p=>p.onDuty||p.boat==='west'),day:[]};
  if(notice==='shift')return {night:[],day:people.filter(p=>p.crew)};
  return {night:[],day:people.filter(p=>p.offers&&offers)};
}
const list=recipients=>recipients.map(p=>names[p.id]).join('・')||'なし';
const crews={
  prompt:'夜の当番と休みの係、東行きと西行きの旅人がいます。知らせを一枚ずつ送り、今夜すぐ届く相手と、朝に読む相手を確かめよう。店の案内を希望した人が取りやめた場合も試します。',
  controls:{all:'誰にでも夜すぐ送る',target:'便と当番を見て送る',halt:'夜の知らせをすべて止める',
    cancel:'西行きの欠航を入れる',shift:'明朝の引き継ぎを入れる',offer:'祭りの店の案内を入れる',
    subscribe:'東行きの旅人が店の案内を希望する',unsubscribe:'東行きの旅人が店の案内を断る',send:'入れた知らせを配る'},
  start:()=>({policy:'target',notice:null,offers:true,delivery:null,note:''}),
  send(state,action){
    if(action==='all'||action==='target'||action==='halt')return {...state,policy:action,delivery:null,note:'送り方を替えた。'};
    if(action==='unsubscribe')return {...state,offers:false,delivery:null,note:'店の知らせを受け取らない設定に替えた。'};
    if(action==='subscribe')return {...state,offers:true,delivery:null,note:'店の知らせを受け取る設定に替えた。'};
    if(action!=='send')return {...state,notice:action,delivery:null,note:'知らせを一枚入れた。'};
    if(!state.notice)return {...state,note:'先に知らせを入れよう。'};
    return {...state,delivery:routeNotice(state.notice,state.policy,state.offers),note:'送り先を確かめた。'};
  },
  read:({notice,delivery,note})=>[['配る知らせ',notices.find(item=>item.id===notice)?.name??'まだ選んでいない'],
    ['夜に届く相手',delivery?list(delivery.night):'まだ配っていない'],['朝に届く相手',delivery?list(delivery.day):'まだ配っていない'],['したこと',note]],
  checks:{
    '欠航を全員に送った場合を記す':s=>s.notice==='cancel'&&s.policy==='all'&&s.delivery!==null,
    '欠航が当番と西行きの旅人に夜届くことを記す':s=>s.notice==='cancel'&&s.policy==='target'&&s.delivery!==null,
    '引き継ぎを朝の係に届けたことを記す':s=>s.notice==='shift'&&s.policy==='target'&&s.delivery!==null,
    '店の案内が希望した人だけに届くことを記す':s=>s.notice==='offer'&&s.policy==='target'&&s.offers&&s.delivery?.day.length===1,
    '取りやめると店の案内が止まることを記す':s=>s.notice==='offer'&&s.policy==='target'&&!s.offers&&s.delivery?.day.length===0,
  },
};

const handoff={
  prompt:'西行きが欠航し、振り替えの知らせを朝の当番が継ぎます。試し台で、休みの係にも返事を求めた場合を記します。それから夜の初めに戻し、休みの係に返事を求めず引き継ごう。',
  controls:{dispatch:'夜の当番に欠航を届ける',ask:'休みの係にも、夜のうちに返事を頼む',
    queue:'振り替えの用件を朝の帳面に残す',morning:'朝の当番に交代する',read:'朝の帳面を開く',reset:'試し台を夜の初めに戻す'},
  start:()=>({watch:false,day:false,entries:[],outside:0,received:false,note:''}),
  send(state,action){
    switch(action){
      case 'reset':return {...handoff.start(),note:'試し台を夜の初めに戻した。'};
      case 'dispatch':return state.day?{...state,note:'夜の当番の時間は終わった。'}:{...state,watch:true,note:'夜の当番が西行きの欠航を受け取った。'};
      case 'ask':return state.day?{...state,note:'もう朝なので、夜の返事は頼めない。'}:{...state,outside:state.outside+1,note:'休みの係に時間外の返事を求めた。'};
      case 'queue':return state.watch&&!state.day?{...state,entries:['西行きの振り替えを知らせる'],note:'終わっていない仕事を朝の帳面に残した。'}:{...state,note:'朝へ引き継ぐ用件は、夜の当番が受け取ってから帳面に残す。'};
      case 'morning':return {...state,day:true,note:'朝になり、当番が交代した。'};
      case 'read':
        if(!state.day)return {...state,note:'朝の当番になってから帳面を開く。'};
        return {...state,received:state.entries.length>0,note:state.entries.length?'朝の当番が振り替えの用件を受け取った。':'帳面に仕事が残っていない。'};
    }
  },
  read:({day,watch,entries,outside,received,note})=>[['今の当番',day?'朝の当番':'夜の当番'],
    ['夜の当番への欠航',watch?'届いた':'まだ届いていない'],['朝に継ぐ仕事',entries.join('・')||'まだない'],
    ['休みの係への返信の頼み',outside+'件'],['朝の当番が受け取った仕事',received?'振り替えの知らせ':'まだない'],['したこと',note]],
  checks:{
    '夜の当番が欠航を受け取って記す':s=>s.watch&&!s.day,
    '休みの係に返事を頼むと時間外の頼みが増えることを記す':s=>s.outside>0,
    '休みの係に頼まず、朝の帳面から振り替えの用件を受け取ったことを記す':s=>s.received&&s.outside===0,
  },
};

export const workshopHarborQuietHoursExperiments={
  'workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route':changingConditions([rest,evidence]),
  'workshop-separate-emergency-notices-from-routine-work-on-pocket-devices':playEvents([crews,handoff]),
};
