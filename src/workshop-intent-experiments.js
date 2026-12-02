import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const tokens={left:'月の札',right:'星の札'};
const detectors={wide:{name:'広く照らす鏡',noise:36},narrow:{name:'近くを照らす鏡',noise:7}};
function readMark(detector,disturbed){
  const noise=disturbed?detectors[detector].noise:0;
  const left=87-noise;
  return {left,right:100-left,candidate:left-(100-left)>=20?'left':null};
}
const markView=mark=>mark?[['月の印',mark.left],['星の印',mark.right],['候補',tokens[mark.candidate]??'どちらか決められない']]:[];
function mirrorPicture(mark,chosen){
  return picture('二つの印の濃さと選んだ札',ctx=>{
    for(const [i,key] of Object.keys(tokens).entries()){
      const x=46+i*145;
      const value=mark?.[key]??0;
      const height=Math.round(value*0.9);
      ctx.fillStyle=chosen===key?'#efd093':'#d3e4d5';
      ctx.fillRect(x,20,86,108);
      ctx.fillStyle=key==='left'?'#2e6d64':'#a9633d';
      ctx.fillRect(x+16,111-height,54,height);
      ctx.fillStyle='#28483d';
      ctx.fillText(tokens[key]+' '+value,x+11,149);
    }
  });
}
const measure={
  prompt:'月の札を選ぶ動きを二枚の鏡で読みます。周りが静かな場合と、そばで光が揺れた場合を比べよう。印の濃さに20以上の差があれば、濃いほうを候補にします。',
  start:()=>({detector:null,disturbed:false,mark:null,note:'まだ鏡を使っていません'}),
  controls:{wide:'広く照らす鏡に替える',narrow:'近くを照らす鏡に替える',still:'周りの光を静かにする',flicker:'そばの光を揺らす',read:'二つの印の濃さを測る'},
  send(state,action){
    if(action!=='read'){
      const setup=Object.hasOwn(detectors,action)?{detector:action}:{disturbed:action==='flicker'};
      return {...state,...setup,mark:null,note:'条件を変えました。印の濃さを測ってください'};
    }
    if(!state.detector)return {...state,note:'先に鏡を選んでください'};
    const mark=readMark(state.detector,state.disturbed);
    return {...state,mark,note:mark.candidate?'月の札の印が濃い':'印の濃さが近く、候補を決められない'};
  },
  read:s=>[['鏡',detectors[s.detector]?.name??'まだ選んでいない'],['周りの光',s.disturbed?'揺れている':'静か'],...markView(s.mark),['記録',s.note]],
  checks:{
    '広く照らす鏡で、静かなときを測って記す':s=>s.mark&&s.detector==='wide'&&!s.disturbed,
    '広く照らす鏡で、光が揺れたときを測って記す':s=>s.mark&&s.detector==='wide'&&s.disturbed,
    '近くを照らす鏡でも、光が揺れたときを測って記す':s=>s.mark&&s.detector==='narrow'&&s.disturbed,
  },
  draw:s=>mirrorPicture(s.mark,s.mark?.candidate),
};
const confirmMark={
  prompt:'鏡の候補は、本人がうなずいてから札に残します。印が似ているときは、本人に一覧から選んでもらおう。最後に、札だけを帳面へ写します。',
  start:()=>({mark:null,chosen:null,ledger:null,via:null,note:'まだ印を受け取っていません'}),
  controls:{clear:'静かなときの印を読む',dim:'光が揺れたときの印を読む',confirm:'月の札でいいか本人に確かめる',list:'一覧から星の札を選ぶ',copy:'選んだ札だけを帳面に写す'},
  send(state,action){
    if(action==='clear'||action==='dim'){
      const mark=readMark('wide',action==='dim');
      return {...state,mark,chosen:null,via:null,note:mark.candidate?'月の札を候補に出した':'印の濃さが近い。どちらの札か本人に尋ねた'};
    }
    if(action==='list')return {...state,chosen:'right',via:'list',note:'一覧から星の札を選んだ'};
    if(action==='copy'){
      if(!state.chosen)return {...state,note:'本人が札を選んでから写す'};
      return {...state,ledger:tokens[state.chosen],note:'帳面には選んだ札の名前だけを写した'};
    }
    if(!state.mark?.candidate)return {...state,note:'候補が決まっていない。一覧から選べる'};
    return {...state,chosen:state.mark.candidate,via:'confirm',note:'本人に確かめて月の札を選んだ'};
  },
  read:s=>[...markView(s.mark),['選んだ札',tokens[s.chosen]??'なし'],['帳面',s.ledger??'まだ何も写していない'],['記録',s.note]],
  checks:{
    '候補が出ても、本人の確認を待つところを記す':s=>s.mark?.candidate&&!s.chosen,
    '本人に確かめて月の札を選んで記す':s=>s.chosen==='left'&&s.via==='confirm',
    '印が似ていて選べないときを記す':s=>s.mark&&!s.mark.candidate&&!s.chosen,
    '一覧から選んだ星の札を帳面に写して記す':s=>s.mark&&!s.mark.candidate&&s.chosen==='right'&&s.ledger===tokens.right,
  },
};
const marks=playEvents([measure,confirmMark]);

const books={river:'川のかたち',lake:'湖のしるし'};
const startArchive=()=>({request:null,book:null,returnBy:null,loan:null,note:'まだ頼み事を聞いていない'});
const request={
  prompt:'同じ「水の話」でも、棚を見たいだけの旅人と、本を借りたい旅人がいます。声を聞き、どちらの本かと、借りるならいつ返すかを確かめよう。',
  start:startArchive,
  controls:{search:'「水の話を見たい」と頼まれる',borrow:'「水の本を借りたい」と頼まれる',
    river:'「川のかたち」と確かめる',lake:'「湖のしるし」と確かめる',tomorrow:'明日の夕方に返すと聞く',lend:'貸出帳に書いて渡す'},
  send(state,action){
    if(action==='search'||action==='borrow')return {...startArchive(),request:action,note:'水の本を二冊見つけた。どちらか尋ねる'};
    if(!state.request)return {...state,note:'先に旅人の言葉を聞く'};
    if(Object.hasOwn(books,action))return {...state,book:action,note:books[action]+'を探していた'};
    if(action==='tomorrow')return {...state,returnBy:'明日の夕方',note:'明日の夕方に返すと分かった'};
    if(state.request==='search')return {...state,note:'この旅人は棚を見たい。貸出帳には書かない'};
    if(!state.book||!state.returnBy)return {...state,note:'どの本をいつまで借りるか確かめてから渡す'};
    return {...state,loan:{book:state.book,returnBy:state.returnBy},note:'貸出帳に書いて本を渡した'};
  },
  read:s=>[['旅人の頼み',s.request==='search'?'棚を見る':s.request==='borrow'?'本を借りる':'まだ聞いていない'],
    ['探している本',books[s.book]??(s.request?'川のかたち、湖のしるし':'なし')],['返す時刻',s.returnBy??'未確認'],
    ['貸出帳',s.loan?books[s.loan.book]+'、'+s.loan.returnBy:'まだ貸し出していない'],['記録',s.note]],
  checks:{
    '水の本が二冊見つかり、旅人に尋ねるところを記す':s=>s.request==='search'&&!s.book,
    '尋ねて本を見つけ、貸出帳には書かず記す':s=>s.request==='search'&&s.book&&!s.loan,
    '借りる本と返す時刻を確認し、貸出帳に書いて記す':s=>s.loan&&s.loan.book===s.book&&s.loan.returnBy===s.returnBy,
  },
  draw:s=>picture('水の本の候補と貸出帳',ctx=>{
    for(const [i,key] of Object.keys(books).entries()){
      const x=33+i*93;
      ctx.fillStyle=s.book===key?'#e8c081':'#c7d9c8';
      ctx.fillRect(x,27,70,102);
      ctx.fillStyle='#264a3e';
      ctx.fillText(books[key],x+6,76,58);
    }
    ctx.fillStyle=s.loan?'#e8c081':'#ece3cd';
    ctx.fillRect(219,30,78,89);
    ctx.fillStyle='#264a3e';
    ctx.fillText('貸出帳',234,70);
    ctx.fillText(s.loan?'返す時刻を記入':'未記入',224,97,66);
  }),
};

const examples=[
  {said:'「川のかたちを見たい」',expected:['探す','川'],heard:['探す','川']},
  {said:'「湖のしるしを借りたい」',expected:['借りる','湖'],heard:['借りる','湖']},
  {said:'「川のかたちを借りたい」',expected:['借りる','川'],heard:['借りる','湖']},
  {said:'「湖のしるしを見たい」',expected:['探す','湖'],heard:['借りる','湖']},
  {said:'「湖のしるしをもう一度見たい」',expected:['探す','湖'],heard:['探す','湖']},
];
const audit={
  prompt:'手伝いの精霊が旅人の頼みを五つ聞き取りました。一件ずつ元の言葉を読み、頼みと本がそれぞれどれだけ合っていたか比べよう。間違いがあった二件は、旅人に聞き直してね。',
  start:()=>({read:0,repaired:[],note:'まだ聞き取りを確かめていません'}),
  controls:{read:'次の聞き取りを照らし合わせる',book:'三件目で探している本を聞き直す',purpose:'四件目の頼みを聞き直す'},
  send(state,action){
    if(action==='read'){
      if(state.read===examples.length)return {...state,note:'五件すべて照らし合わせた'};
      const e=examples[state.read];
      return {...state,read:state.read+1,note:e.said+' → '+e.heard.join('・')};
    }
    const index=action==='book'?2:3;
    if(index>=state.read)return {...state,note:'その聞き取りを先に照らし合わせる'};
    return {...state,repaired:[...new Set([...state.repaired,index])],note:examples[index].said+'。聞き直して'+examples[index].expected.join('・')+'と確かめた'};
  },
  read:s=>{
    let purpose=0,book=0,both=0,firstBoth=0;
    examples.slice(0,s.read).forEach((e,i)=>{
      const heard=s.repaired.includes(i)?e.expected:e.heard;
      const rightPurpose=heard[0]===e.expected[0],rightBook=heard[1]===e.expected[1];
      purpose+=Number(rightPurpose);
      book+=Number(rightBook);
      both+=Number(rightPurpose&&rightBook);
      firstBoth+=Number(e.heard[0]===e.expected[0]&&e.heard[1]===e.expected[1]);
    });
    return [['照らし合わせた件数',s.read],['頼みが合った件数',purpose+' / '+s.read],['本が合った件数',book+' / '+s.read],
      ['最初から両方が合った件数',firstBoth+' / '+s.read],['両方が合った件数',both+' / '+s.read],['記録',s.note]];
  },
  checks:{
    '五つを照らし合わせ、最初の聞き取りの結果を記す':s=>s.read===5,
    '三件目は本を聞き直して記す':s=>s.repaired.includes(2),
    '四件目は頼みを聞き直して記す':s=>s.repaired.includes(3),
  },
};
const archive=playEvents([request,audit]);
export const workshopIntentExperiments={
  'workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal':marks,
  'workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result':archive,
};
