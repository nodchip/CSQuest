import {cowSnapshot} from './copy-on-write.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const steps={
  prompt:'東と西で同じ帳面を開き、紙が何枚あるか記そう。次に西が品数を9へ直そうとして止まった所を記し、西に写しを渡してから二人が読む数を確かめよう。',
  controls:{open:'二人で同じ帳面を開く',write:'西が品数を9に直そうとする',copy:'西に写しを渡して、9と書く',reset:'帳面を開く前に戻す'},
  start:()=>({stage:0}),
  send(s,action){
    if(action==='reset')return {stage:0,note:'帳面を開く前に戻しました。'};
    const next={open:0,write:1,copy:2};
    if(next[action]!==s.stage)return {...s,note:'まだこの作業はできません。二人が帳面を開くところから順に進めましょう。'};
    return {stage:s.stage+1,note:['二人で一枚の紙を読み始めました。','原本が変わらないように、西の書き直しを止めました。','西は写しに9と書きました。'][s.stage]};
  },
  read(s){
    const page=cowSnapshot('cow',s.stage);
    return [['使っている紙',page.frames+'枚'],['東の品数',page.parentValue],['西の品数',page.childValue??'まだ開いていない'],
      ['工房の返事',page.fault?'写しを作るまで書き直せない':s.stage===3?'西の写しに書いた':'書き直しはまだない']];
  },
  checks:{'二人で一枚の紙を読んだ':s=>s.stage===1,'書き直しを止めた':s=>s.stage===2,'西の写しだけを直した':s=>s.stage===3},
};
const change=measurement('西が品数を9に直します。西の写しに書いたときと、二人で使う原本に直接書いたときで、原本に残る数を比べよう。',
  [['mode','書く場所',{cow:'西だけの写し',shared:'二人が読む原本'}]],({mode})=>{
    const page=cowSnapshot(mode,3);
    return [['西の品数',page.childValue],['原本の品数',page.parentValue]];
  },[{mode:'cow'},{mode:'shared'}]);

const rooms=measurement('東と西には、それぞれ「3番の帳面」があります。各部屋の案内で帳面の印を探し、建物の案内で印から棚を探そう。二つの部屋で、どの棚に着くか比べてね。',
  [['room','案内をたどる部屋',{east:'東',west:'西'}]],({room})=>{
    const roomGuide={east:{3:'若葉'},west:{3:'雫'}};
    const buildingGuide={若葉:8,雫:12};
    const mark=roomGuide[room][3];
    return [['探す番号','3番'],['帳面の印',mark],['着いた棚',buildingGuide[mark]+'番']];
  },[{room:'east'},{room:'west'}]);

const paper=measurement('四つの升目が並んだ帳面を使います。升目一つずつで紙を分ける場合と、四つとも一枚に入れる場合で、左端の数を一つだけ直してみよう。四つが一枚のときは、読むだけの場合も試してね。',
  [['width','紙一枚の幅',{narrow:'升目一つ',wide:'升目四つ'}],['work','西の仕事',{write:'左端の数を直す',read:'読むだけ'}]],({width,work})=>{
    const cells=width==='wide'?4:1;
    return [['四つの升目を開くのに必要な案内',4/cells+'件'],['写す升目',work==='write'?cells:0]];
  },[{width:'narrow',work:'write'},{width:'wide',work:'write'},{width:'wide',work:'read'}]);

const events=playEvents([steps]);
const conditions=changingConditions([change,rooms,paper]);
const scene=i=>i===0?events:conditions;
const stage=i=>Math.max(0,i-1);
export const workshopCopyWhenWriting={
  'workshop-copy-a-page-only-when-it-changes':{
    prompts:[steps.prompt,change.prompt,rooms.prompt,paper.prompt],
    start:i=>scene(i).start(stage(i)),
    controls:i=>scene(i).controls(stage(i)),
    apply:(s,a,i)=>scene(i).apply(s,a,stage(i)),
    view:(s,i)=>scene(i).view(s,stage(i)),
    complete:(i,s)=>scene(i).complete(stage(i),s),
    pending:(i,s)=>scene(i).pending(stage(i),s),
  },
};
