import {playEvents} from './workshop-measurements.js';

const distribution={
  prompt:'北の台で12束を3箱に等しく分けよう。次は箱がない状態で分けようとして、出荷できないことを西と東に知らせよう。',
  controls:{boxes:'空の箱を3つ置く',divide:'材料を等しく分ける',stop:'西と東へ止める合図を送る',reset:'箱を置く前に戻る'},
  start:()=>({boxes:0,perBox:null,failed:false,stopped:false,note:''}),
  send(state,action){
    if(action==='reset')return distribution.start();
    if(action==='boxes')return {...distribution.start(),boxes:3,note:'箱を3つ置いた。'};
    if(action==='divide')return state.boxes===0?
      {...state,failed:true,note:'箱が一つもないので材料を分けられない。'}:
      {...state,perBox:12/state.boxes,note:'3箱に同じ数ずつ入れた。'};
    return state.failed?{...state,stopped:true,note:'西と東に合図が届いた。'}:
      {...state,note:'北から出荷を止める知らせは来ていない。'};
  },
  read:s=>[['北の箱',s.boxes+'箱'],['1箱あたり',s.perBox===null?'未確認':s.perBox+'束'],
    ['西と東',s.stopped?'止める合図を受けた':'合図なし'],['帳場',s.note]],
  checks:{'箱を用意して、1箱に何束入るか調べる':s=>s.perBox!==null,
    '箱がなくて分けられない時に二つの台へ知らせる':s=>s.failed&&s.stopped},
};
const returnScales={
  prompt:'止める合図が届き、西と東が量りを片づけています。西の量りだけ戻った時に報告し、東の量りが戻ったら改めて知らせよう。',
  controls:{west:'西の量りを棚に戻す',east:'東の量りを棚に戻す',report:'片づけの様子を帳場に報告する',reset:'片づけを始めた時に戻る'},
  start:()=>({west:false,east:false,report:null}),
  send(state,action){
    if(action==='reset')return returnScales.start();
    if(action==='report'){
      const report=state.west?(state.east?'done':'east'):(state.east?'west':'both');
      return {...state,report};
    }
    return {...state,[action]:true,report:null};
  },
  read:s=>[['西の量り',s.west?'棚':'作業台'],['東の量り',s.east?'棚':'作業台'],['帳場への報告',{
    done:'二つの量りを返し終えた。',east:'東の量りがまだ戻っていない。',west:'西の量りがまだ戻っていない。',
    both:'二つとも量りを返していない。',
  }[s.report]??'報告待ち']],
  checks:{'西の量りだけ戻った時の報告を記す':s=>s.report==='east',
    '二つの量りが戻った時に片づけを終える':s=>s.report==='done'},
};
const distantReply={
  prompt:'離れた帳場に、箱の用意ができるか尋ねました。返事の締め切りは2刻です。3刻目まで待ち、次は先に「用意できない」と知らせた場合を試そう。',
  controls:{wait:'1刻待つ',reject:'向こうの帳場が用意できないと知らせる',reset:'使いを出した時に戻る'},
  start:()=>({time:0,rejected:false}),
  send(state,action){
    if(action==='reset')return distantReply.start();
    if(action==='reject')return state.time===0?{...state,rejected:true}:state;
    return {...state,time:state.time+1};
  },
  read:s=>[['経過',s.time+'刻'],['締め切り','2刻'],['届いた知らせ',
    s.rejected&&s.time>=1?'箱を用意できなかったと連絡。':s.time>=3?'箱を用意できるとの返事が締め切り後に到着。':
      s.time===2?'締め切りまで返事なし。向こうの様子はまだ分からない。':'返事を待っている。']],
  checks:{'締め切りを迎えても返事がない場合を記す':s=>s.time===2&&!s.rejected,
    '締め切り後に返事が届いた場合を記す':s=>s.time>=3&&!s.rejected,
    '箱を用意できないと知らせが届いた場合を記す':s=>s.time>=1&&s.rejected},
};

const width={
  prompt:'北と南の旅人を一人ずつ呼び、二人とも門に入ってしまうか確かめよう。次は一人までの札を掛けて、同じ順に呼ぼう。',
  controls:{north:'北の旅人を通す',south:'南の旅人を通す',limit:'一人までの札を掛ける',reset:'門を空に戻す'},
  start:()=>({inside:[],limited:false,stopped:false}),
  send(state,action){
    if(action==='reset')return width.start();
    if(action==='limit')return {...state,limited:true};
    if(state.inside.includes(action))return state;
    if(state.limited&&state.inside.length>0)return {...state,stopped:true};
    return {...state,inside:[...state.inside,action]};
  },
  read:s=>[['門の中',s.inside.length+'人'],['一人までの札',s.limited?'あり':'なし'],
    ['次の案内',s.stopped?'先の旅人が出るまで待つ。':s.inside.length?'呼ばれた旅人が門に入った。':'まだ誰も呼んでいない。']],
  checks:{'札を掛けずに二人を呼んだ時、二人とも入るか確かめる':s=>s.inside.length===2,
    '一人までの札を掛け、二人目が門の外で待つことを確かめる':s=>s.stopped&&s.inside.length===1},
};
const startGate=()=>({inside:null,arrivalOrder:false,north:0,south:0,missedNorth:0,note:''});
function gate(prompt,checks,manual=false){
  const schedule=manual?{north:'北の旅人を呼ぶ',south:'南の旅人を呼ぶ'}:
    {next:'次の旅人を呼ぶ',turn:'先に来た旅人から呼ぶ'};
  return {
    prompt,
    controls:{...schedule,exit:'門の中の旅人を通す',reset:'北の旅人が待ち始めた時に戻る'},
    start:startGate,
    send(state,action){
      if(action==='reset')return startGate();
      if(action==='turn')return {...state,arrivalOrder:true,note:'先に来た旅人から呼ぶことにした。'};
      if(action==='exit'){
        if(state.inside===null)return {...state,note:'門の中に旅人はいない。'};
        const north=state.north+Number(state.inside==='north');
        const south=state.south+Number(state.inside==='south');
        return {...state,north,south,inside:null,note:state.inside==='north'?'北が通り、待ちが解消した。':'南の旅人が通った。'};
      }
      if(state.inside!==null)return {...state,note:'一人ずつ。門が空いてから呼ぼう。'};
      const inside=manual?action:state.arrivalOrder&&state.north===0?'north':'south';
      if(inside==='north'&&state.north>0)return {...state,note:'北で待っていた旅人はもう通った。'};
      const missedNorth=state.missedNorth+Number(inside==='south'&&state.north===0);
      return {...state,inside,missedNorth,note:inside==='south'?'南の旅人が門に入った。':'北の旅人が門に入った。'};
    },
    read:s=>[...(manual?[]:[['案内の順',s.arrivalOrder?'先に来た旅人から':'南を先に呼ぶ']]),['門の中',s.inside===null?'空':s.inside==='north'?'北の旅人':'南の旅人'],
      ['通り終えた人','北 '+s.north+'人、南 '+s.south+'人'],['北を呼べる機会',s.missedNorth+'回、南を呼んだ'],
      ['案内係',s.note]],
    checks,
  };
}
const waiting=gate('南から旅人が続けて来ます。南を先に二人通した時に北が何人通れたか調べよう。次は自分で北の旅人を呼んで通そう。',{
  '南の二人が通っても北が待っていることを記す':s=>s.south===2&&s.north===0&&s.inside===null,
  '北の旅人を呼ぶと通れることを記す':s=>s.north===1,
},true);
const turns=gate('南を先に呼ぶと、門が空くたびに北を呼べるのに南が先になります。二度繰り返してから、呼ぶ順を変えて北の旅人を通そう。',{
  '門が空いて北を呼べたのに南を呼んだ回数を記す':s=>s.missedNorth===2&&s.south===2&&s.inside===null,
  '呼ぶ順を変えて北の旅人を通す':s=>s.north===1,
});

export const workshopAccountsAndGateExperiments={
  'workshop-end-the-other-calculations-after-a-number-error':playEvents([distribution,returnScales,distantReply]),
  'workshop-test-whether-every-waiting-visitor-can-enter':playEvents([width,waiting,turns]),
};
