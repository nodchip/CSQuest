import {emulationOutcome} from './emulation-isolation.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const visits=measurement('仕事だけなら1000刻です。門番に頼むたび40刻余分にかかります。頼まない場合、八回に分ける場合、二回にまとめる場合で、全部の時間を見よう。',
  [['mode','門番に頼む方法',{base:'仕事だけ進める',single:'八回に分けて頼む',grouped:'二回にまとめて頼む'}]],({mode})=>{
    const count={base:0,single:8,grouped:2}[mode];
    return [['門番に頼んだ回数',count+'回'],['全部の時間',1000+40*count+'刻']];
  },['base','single','grouped'].map(mode=>({mode})));

const rules=[n=>n+2,n=>n*2,n=>n-1];
const calculation=measurement('数を二つ増やし、二倍にして、一つ引きます。四つの数と八つの数を選び、直接計算する場合と、印を一枚ずつ読んで計算する場合の合計を比べよう。',
  [['size','仕事の数',{small:'0から3までの四つ',large:'0から7までの八つ'}],['mode','手順の進め方',{direct:'続けて計算する',read:'印を一枚ずつ読む'}]],
  ({size,mode})=>{
    const count=size==='small'?4:8;
    let total=0,decoded=0;
    for(let value=0;value<count;value++){
      if(mode==='direct')total+=(value+2)*2-1;
      else total+=rules.reduce((n,rule)=>{decoded++;return rule(n);},value);
    }
    return [['合計',total],['読み分けた印',decoded+'枚']];
  },['small','large'].flatMap(size=>['direct','read'].map(mode=>({size,mode}))));

const workload=measurement('計算、棚の案内、荷の受取りを一つずつ試そう。手助けを用意して、棚の案内を控えた場合や荷を一度に届けた場合に、何が変わるかも見てね。',
  [['job','仕事',{cpu:'同じ計算を繰り返す',memory:'同じ棚を何度も開く',io:'四つの荷を受け取る'}],['support','仕事の進め方',{once:'毎回頼む',reuse:'控えや一度の受取りを使う'}]],
  ({job,support})=>{
    if(job==='cpu')return [['時間が増える所','門番との往復'],['門番に渡した回数',support==='reuse'?'1回':'4回']];
    if(job==='memory'){
      const route=[0,1,0,1];
      const lookups=support==='reuse'?new Set(route).size:route.length;
      return [['時間が増える所','棚の案内を調べる'],['調べ直した案内',lookups+'件']];
    }
    const loads=['布','糸','針','木枠'];
    const trips=support==='reuse'?1:loads.length;
    return [['時間が増える所','荷を受け取る'],['台に荷が届いた回数',trips+'回'],['受け取った荷',loads.join('、')]];
  },[{job:'cpu',support:'once'},{job:'memory',support:'once'},{job:'memory',support:'reuse'},{job:'io',support:'reuse'}]);

const queues=measurement('四件の荷が0・1・2・3刻に届きます。札を渡すのに一回2刻、荷を仕上げるのに一件1刻。すぐ渡す方法と全部が届くまで待つ方法で、最初と全部の仕上がりを比べよう。',
  [['mode','札の渡し方',{one:'一枚ずつ渡す',grouped:'そろってからまとめて渡す'}]],({mode})=>{
    const arrivals=[0,1,2,3];
    const groups=mode==='one'?arrivals.map(tick=>[tick]):[arrivals];
    const finished=[];
    let tick=0;
    for(const group of groups){
      tick=Math.max(tick,group.at(-1))+2;
      for(const arrival of group)finished.push({tick:++tick,wait:tick-arrival});
    }
    return [['最初の一件',finished[0].tick+'刻'],['全部の仕上がり',finished.at(-1).tick+'刻'],['最も長く待った荷',Math.max(...finished.map(x=>x.wait))+'刻']];
  },[{mode:'one'},{mode:'grouped'}]);

const start=()=>({room:'amber',values:{amber:0,blue:0}});
const turns={
  prompt:'最初は琥珀の工房です。琥珀の仕事は数を一つ、青の仕事は二つ増やします。琥珀で一度作業し、青へ交代して一度作業したら、二人の控えを記そう。琥珀に戻って、前の続きから作業してね。',
  controls:{work:'今の工房が一回作業する',switch:'もう一方の工房に交代する',reset:'作業を始める前に戻す'},
  start,
  send(s,a){
    if(a==='reset')return {...start(),note:'両方の控えを最初に戻しました。'};
    if(a==='switch'){
      const room=s.room==='amber'?'blue':'amber';
      return {...s,room,note:'もう一方の工房へ交代しました。その工房の控えから続けます。'};
    }
    const increment=s.room==='amber'?1:2;
    return {...s,values:{...s.values,[s.room]:s.values[s.room]+increment},note:'今の工房の控えを読み、その数から続けました。'};
  },
  read:s=>[['作業台を使っている工房',s.room==='amber'?'琥珀':'青'],['琥珀の控え',s.values.amber],['青の控え',s.values.blue]],
  checks:{'一回ずつの仕事の控えを記した':s=>s.values.amber===1&&s.values.blue===2,
    '琥珀に戻り、前の数から再開した':s=>s.room==='amber'&&s.values.amber===2&&s.values.blue===2},
};

const managers=measurement('二つの工房を動かす台を用意します。台のそばに管理人を置く場合、建物全体の係に頼む場合、計算役と道具係に分ける場合で、頼みがどこに届くか見よう。',
  [['layout','管理を頼む先',{base:'台のそばの管理人',host:'建物を管理する係',parts:'計算役と道具係に分ける'}]],({layout})=>{
    const table={base:['台のそばの管理人','管理人が手配する係'],host:['建物を管理する係','建物の道具を借りる係'],
      parts:['台と建物を管理する計算役','離れた道具係']};
    const [allocation,devices]=table[layout];
    return [['台の割当て',allocation],['道具の仕事',devices]];
  },['base','host','parts'].map(layout=>({layout})));

const engines=measurement('旅の図案とこの工房の図案を持ってきました。工房の台をそのまま使うか、印を読む道具で読み替えるかを選び、どちらの図案が動くか試そう。',
  [['plan','図案',{foreign:'旅の図案',local:'この工房の図案'}],['engine','動かす方法',{assisted:'台の助けを借りる',translate:'印を読み替える'}]],({plan,engine})=>{
    const result=emulationOutcome(plan==='foreign'?'foreign':'same',engine==='translate'?'emulated':'native','wall');
    const reply=result==='stopped'?'図案の印を読めない':engine==='translate'?'印を読み替えて動いた':'台の助けを借りて動いた';
    return [['返事',reply]];
  },[{plan:'foreign',engine:'assisted'},{plan:'foreign',engine:'translate'},{plan:'local',engine:'assisted'}]);

const features=measurement('台を調べて、工房がその助けを使えるという知らせがあるか確かめます。知らせがあっても、必要な道具をそろえてから、仕事を始められるか試そう。',
  [['support','台から届いた知らせ',{unknown:'使えるという知らせがない',shown:'使えるという知らせがある'}],
    ['tool','工房を動かす道具',{no:'まだそろっていない',yes:'そろえた'}]],({support,tool})=>{
    const reported=support==='shown';
    const reply=!reported?'今の工房では使えると確認できない':tool==='no'?'台の助けは使えると確認できた':'この模型の条件で仕事を始められた';
    return [['返事',reply],['仕事の状態',reported&&tool==='yes'?'始めた':'始めていない']];
  },[{support:'unknown',tool:'no'},{support:'shown',tool:'no'},{support:'shown',tool:'yes'}]);

const managementConditions=changingConditions([managers,engines,features]);
const managementEvents=playEvents([turns]);
const managementType=i=>i===0?managementEvents:managementConditions;
const managementIndex=i=>Math.max(0,i-1);
export const workshopWorkroomTiming={
  'workshop-measure-what-the-virtual-workroom-adds':changingConditions([visits,calculation,workload,queues]),
  'workshop-choose-who-runs-the-virtual-machine':{
    prompts:[turns.prompt,managers.prompt,engines.prompt,features.prompt],
    start:i=>managementType(i).start(managementIndex(i)),
    controls:i=>managementType(i).controls(managementIndex(i)),
    apply:(s,a,i)=>managementType(i).apply(s,a,managementIndex(i)),
    view:(s,i)=>managementType(i).view(s,managementIndex(i)),
    complete:(i,s)=>managementType(i).complete(managementIndex(i),s),
    pending:(i,s)=>managementType(i).pending(managementIndex(i),s),
  },
};
