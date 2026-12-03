import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const bench={
  prompt:'同じ机で、東の職人は仕分け、西の職人は包みを進めます。一手ごとに共用の束から札を一枚使います。東を二手進めて記し、次に西を一手進めて、それぞれの手数と札の残りを見ましょう。',
  controls:{east:'東の仕分けを一手進める',west:'西の包みを一手進める',reset:'札を四枚に戻して試し直す'},
  start:()=>({east:0,west:0}),
  send(s,action){
    if(action==='reset')return {east:0,west:0,note:'机に四枚の札を並べ直しました。'};
    if(s.east+s.west>=4)return {...s,note:'机の札は使い切りました。'};
    return {...s,[action]:s[action]+1,note:'この職人の仕事が一手進み、机の札が一枚減りました。'};
  },
  read:s=>[['東の職人',s.east+'手'],['西の職人',s.west+'手'],['共用の束',(4-s.east-s.west)+'枚']],
  checks:{'東を二手進め、西の仕事は始めない':s=>s.east===2&&s.west===0,'東を二手、西を一手進める':s=>s.east===2&&s.west===1},
};

const ways={shared:'共用の札で始める',copy:'札の写しで始める',pipe:'伝言筒を使って始める'};
const startNotes=mode=>({mode,desk:4,other:mode==='pipe'?null:4,reply:null});
const notes={
  prompt:'机の札には4と書いてあります。共用の札に2を足し、写しの札には9を書いて、それぞれ机の札を見ましょう。伝言筒では4を送り、奥の部屋で2を足した時点と、返事を送り返した時点をそれぞれ記してね。',
  controls:{...ways,add:'手元の札の数に2を足す',mark:'写しに9を書く',send:'机の札の数を奥の部屋へ送る',reply:'奥の部屋から返事を送る'},
  start:()=>startNotes('shared'),
  send(s,action){
    if(Object.hasOwn(ways,action))return {...startNotes(action),note:'机の札を4に戻して始めます。'};
    if(action==='mark'&&s.mode==='copy')return {...s,other:9,note:'写しに9を書きました。'};
    if(action==='send'&&s.mode==='pipe')return {...s,other:s.desk,reply:null,note:'奥の部屋へ机の札の数を送りました。'};
    if(action==='reply'&&s.mode==='pipe'&&s.other!==null)return {...s,reply:s.other,note:'奥の部屋から返事が届きました。'};
    if(action==='add'&&s.other!==null){
      const other=s.other+2;
      return {...s,other,desk:s.mode==='shared'?other:s.desk,note:'手元の札に2を足しました。'};
    }
    return {...s,note:'今の受け渡し方では、この操作はまだできません。'};
  },
  read:s=>[['机の札',s.desk],['手元の結果',s.other??'まだ届いていない'],['返事',s.reply??'まだ届いていない']],
  checks:{'共用の札を6にする':s=>s.mode==='shared'&&s.desk===6,
    '写しを9にし、机の札は4のまま':s=>s.mode==='copy'&&s.other===9&&s.desk===4,
    '奥の部屋で6になり、返事はまだ':s=>s.mode==='pipe'&&s.other===6&&s.reply===null,
    '返事の6を受け取る':s=>s.mode==='pipe'&&s.reply===6&&s.desk===4},
};

const wait=measurement('仕分けには台帳の到着まで二刻、そのあと作業に二刻かかります。包みは二刻でできます。一つの台でそのまま待つ、待つ間に包みを進める、二つの台で進める、の三つを試しましょう。待つ間に包む場合は、道具を片付けて仕分けへ戻るのに一刻使います。',
  [['plan','進め方',{idle:'一つの台で台帳を待つ',switch:'一つの台で待つ間に包む',two:'二つの台で進める'}]],
  ({plan})=>{
    const arrival=2,sort=2,wrap=2;
    const change=plan==='switch'?1:0;
    const sortEnd=arrival+change+sort;
    const wrapEnd=(plan==='idle'?sortEnd:0)+wrap;
    return [['仕分けの終了',sortEnd+'刻'],['包みの終了',wrapEnd+'刻'],['二件が終わるまで',Math.max(sortEnd,wrapEnd)+'刻']];
  },['idle','switch','two'].map(plan=>({plan})));

const design=measurement('奥の部屋には荷の合計だけを知らせ、誰が届けたかを書いた控えは仕分け机に残します。一便目は二個、二便目は三個。控えを渡す場合と、伝言筒で合計だけ送る場合を試し、二便目を待たずに送ると何個と伝わるかも確かめましょう。',
  [['plan','渡すもの',{shared:'仕分けの控えを渡す',pipe:'伝言筒で合計だけを送る'}],
    ['when','知らせる時刻',{early:'一便目が届いたとき',wait:'二便とも届いてから'}]],
  ({plan,when})=>{
    const deliveries=[{count:2,time:1},{count:3,time:2}];
    const time=when==='early'?1:2;
    const arrived=deliveries.filter(item=>item.time<=time);
    const sent=plan==='shared'?arrived:arrived.reduce((sum,item)=>sum+item.count,0);
    const received=Array.isArray(sent)?sent.reduce((sum,item)=>sum+item.count,0):sent;
    return [['受け取った合計',received],['到着を待つ便',deliveries.length-arrived.length+'便'],
      ['仕分け先で見える控え',Array.isArray(sent)?sent.length+'件':'0件']];
  },[{plan:'shared',when:'wait'},{plan:'pipe',when:'early'},{plan:'pipe',when:'wait'}]);

const events=playEvents([bench,notes]), comparisons=changingConditions([wait,design]);
const at=stage=>stage<2?events:comparisons;
const pos=stage=>stage%2;

export const workshopBenchMessages={
  'workshop-share-the-bench-or-send-a-note':{
    prompts:[...events.prompts,...comparisons.prompts],
    start:stage=>at(stage).start(pos(stage)),
    controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),
    view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),
    pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};
