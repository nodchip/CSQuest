import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const scheduleA=[550,615,740];
const next=minutes=>minutes.find(departure=>departure>=540);
const time=minute=>String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
const timetable={
  prompt:'真鍮の札と木の札で、朝九時に次の船を探します。札ごとに別の仕掛けで時刻を出したあと、一つの仕掛けを共用して比べよう。時刻が同じでも、手入れの箇所は変わるかな？',
  controls:{separate:'時刻を出す仕掛けを札ごとに付ける',share:'二つの札で同じ仕掛けを使う',show:'両方の札で次の船を読む'},
  start:()=>({shared:false,result:null}),
  send(s,a){
    if(a!=='show')return {shared:a==='share',result:null,note:'時刻を出す仕掛けのつなぎ方を替えた。'};
    const plans={brass:'真鍮',wood:s.shared?'真鍮':'木'};
    const rules=new Map([...new Set(Object.values(plans))].map(id=>[id,next(scheduleA)]));
    return {...s,result:{times:Object.values(plans).map(id=>time(rules.get(id))),pieces:rules.size},note:'二つの仕掛けが出した時刻と、手入れの箇所を控えた。'};
  },
  read:s=>[['時刻の仕掛け',s.shared?'共用':'札ごと'],['真鍮の札',s.result?.times[0]??'未確認'],
    ['木の札',s.result?.times[1]??'未確認'],['手入れする仕掛け',s.result?s.result.pieces+'か所':'未確認']],
  checks:{'二つに別々の仕掛けを付け、同じ時刻を読む':s=>s.result?.pieces===2,
    '共用する仕掛けで二つの札に時刻を出す':s=>s.result?.pieces===1},
};
const bell={
  prompt:'今度は時刻の仕掛けを共用したまま、急ぐ知らせを三拍以内に届けたい。二つの札で鳴るまでの拍を測り、木の札に合う呼び鈴を付けよう。時刻を直したときも二つの札に届くか試してね。',
  controls:{fit:'木の札に合う呼び鈴を付け足す',remove:'木の札を元の呼び鈴に戻す',update:'共用の時刻を朝09:20に直す',
    ring:'両方の呼び鈴と時刻を調べる',reset:'最初の時刻と呼び鈴に戻す'},
  start:()=>({adapted:false,updated:false,result:null}),
  send(s,a){
    if(a==='reset')return bell.start();
    if(a==='ring'){
      const times=s.updated?[560,...scheduleA.slice(1)]:scheduleA;
      const result={brass:2,wood:s.adapted?2:5,time:time(next(times))};
      return {...s,result,note:'それぞれの呼び鈴を鳴らし、共用の時刻を開いた。'};
    }
    const settings={fit:{adapted:true},remove:{adapted:false},update:{updated:true}};
    return {...s,...settings[a],result:null,note:'木の呼び鈴か、共用の時刻を手入れした。'};
  },
  read(s){
    const result=n=>n+'拍、'+(n<=3?'間に合った':'間に合わない');
    return [['真鍮の札',s.result?result(s.result.brass):'未確認'],['木の札',s.result?result(s.result.wood):'未確認'],
      ['二つの札の時刻',s.result?.time??'未確認']];
  },
  draw:s=>s.result?workshopCanvasPicture('上が真鍮の札、下が木の札。右に伸びる帯は音が出るまでの時間で、縦線が三拍の締め切りです。',ctx=>{
    const left=65,scale=43;
    for(const [name,delay,y] of [['真鍮',s.result.brass,57],['木',s.result.wood,113]]){
      ctx.fillStyle='#293f44';ctx.fillText(name,24,y+15);
      ctx.fillStyle='#567c66';ctx.fillRect(left,y,delay*scale,24);
    }
    const x=left+3*scale;
    ctx.strokeStyle='#8a442a';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(x,32);ctx.lineTo(x,148);ctx.stroke();
  }):undefined,
  checks:{'二つの札を比べ、木の札が三拍に間に合わないと確かめる':s=>s.result?.wood>3,
    '木の札の呼び鈴だけを替え、両方で間に合うと確かめる':s=>s.result?.wood<=3&&!s.updated,
    '共用の時刻だけを直し、二つの札で読み直す':s=>s.updated&&s.result?.time==='09:20'&&s.result.wood<=3},
};

const window={
  prompt:'広場では誰でも出航時刻を読めます。受付では持ち主を確かめてから控えを渡します。別の旅人として時刻と控えを尋ね、次に控えの持ち主として尋ねよう。',
  controls:{public:'広場で時刻表を読む',private:'受付で予約の控えを尋ねる',
    owner:'控えの持ち主として窓口に立つ',visitor:'別の旅人として窓口に立つ'},
  start:()=>({own:false,result:null,kind:null}),
  send(s,a){
    if(a==='public')return {...s,result:'時刻だけを知らせた',kind:a,note:'広場の棚を見た。誰の控えも置いていない。'};
    if(a==='private')return {...s,result:s.own?'本人に控えを渡した':'持ち主にだけ控えを渡す',kind:a,note:'窓口で、頼んだ人と控えの持ち主を照らし合わせた。'};
    return {own:a==='owner',result:null,kind:null,note:'窓口に来た旅人を替えた。'};
  },
  read:s=>[['旅人',s.own?'持ち主':'別の旅人'],['訪れた場所',s.kind==='public'?'広場':s.kind==='private'?'受付':'未確認'],
    ['返事',s.result??'未確認']],
  checks:{'広場では時刻だけを読めることを確かめる':s=>s.kind==='public',
    '持ち主以外に控えを渡さないことを点検する':s=>s.kind==='private'&&!s.own,
    '持ち主が自分の控えを受け取れることを点検する':s=>s.kind==='private'&&s.own},
};

const receiptNumber='渡し-5';
const gate={
  prompt:'控えの持ち主が、昼の便へ変更したいと申し出ています。印の期限、掛け札の空欄、同じ申し出が再び届いた場面を試し、受付の返事と帳面に残った変更を別々に確かめよう。',
  controls:{expire:'期限切れの印を出す',valid:'今日まで使える印を出す',blank:'申し出の掛け札の番号を空欄にする',
    filled:'今回の申し出の番号を書いた掛け札を出す',update:'受付で便の変更を点検する',reset:'変更する前に戻す'},
  start:()=>({valid:true,request:receiptNumber,ledger:{},result:null,log:null}),
  send(s,a){
    if(a==='reset')return gate.start();
    if(a!=='update'){
      const changes={expire:{valid:false},valid:{valid:true},blank:{request:null},filled:{request:receiptNumber}};
      return {...s,...changes[a],result:null,note:'受付で調べる印か、掛け札を替えた。'};
    }
    if(!s.valid)return {...s,result:'印の期限が切れている',log:'期限切れ',note:'受付は頼みを止め、帳面に手を加えなかった。'};
    if(!s.request)return {...s,result:'掛け札の番号を確かめてください',log:'番号なし',note:'空欄のため、受付は変更を保留した。'};
    if(Object.hasOwn(s.ledger,s.request))return {...s,result:'同じ札で済んだ変更を返した',log:'受付済み',note:'同じ札の変更が残っていた。帳面に足さなかった。'};
    return {...s,ledger:{...s.ledger,[s.request]:'昼の便'},result:'昼の便に変更した',log:'変更済み',note:'受付で申し出を確認し、昼の便に変更した。'};
  },
  read:s=>[['印の期限',s.valid?'今日まで':'切れている'],['掛け札の番号',s.request??'空欄'],['返事',s.result??'未確認'],
    ['帳面の変更',Object.keys(s.ledger).length+'件'],['点検の控え',s.log?'結果だけを記した（'+s.log+'）':'まだない']],
  checks:{'期限を過ぎた印では変更できないことを確かめる':s=>s.log==='期限切れ'&&Object.keys(s.ledger).length===0,
    '掛け札が空欄のときも変更しないことを確かめる':s=>s.log==='番号なし'&&Object.keys(s.ledger).length===0,
    '印と掛け札がそろった頼みを一件確定する':s=>s.log==='変更済み'&&Object.keys(s.ledger).length===1,
    '同じ掛け札で再び頼んでも、帳面の変更を増やさない':s=>s.log==='受付済み'&&Object.keys(s.ledger).length===1},
};

export const workshopMobileBuildExperiments={
  'workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work':playEvents([timetable,bell]),
  'workshop-protect-a-mobile-ferry-booking-with-server-side-authorization':playEvents([window,gate]),
};
