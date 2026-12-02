import {playEvents} from './workshop-measurements.js';

const departures={east:'東行き 09:10',west:'西行き 09:40'};
const board={
  prompt:'まず文字を大きくして、案内の見出しとしても読めるか確かめよう。次に見出しの印を付けて、行き先を替える仕掛けをつなぎ、西行きの時刻を出そう。',
  controls:{paint:'案内の文字を大きくする',heading:'案内の見出しの印を付ける',switch:'行き先を替える仕掛けをつなぐ',
    east:'東行きの時刻を選ぶ',west:'西行きの時刻を選ぶ',clear:'飾りも仕掛けも外す'},
  start:()=>({large:false,heading:false,switches:false,route:'east'}),
  send(s,a){
    if(a==='clear')return board.start();
    if(a==='east'||a==='west'){
      if(!s.switches)return {...s,note:'札を選んだが、案内板はまだ切り替わらない。'};
      return {...s,route:a,note:'選んだ行き先に合わせて時刻を書き替えた。'};
    }
    return {...s,...{paint:{large:true},heading:{heading:true},switch:{switches:true}}[a],note:'案内板に細工を加えた。'};
  },
  read:s=>[['見出し',s.heading?'案内の見出しとして読める':s.large?'大きな文字だが見出しの印がない':'印なし'],
    ['案内の文字',s.large?'大きい':'ふつう'],['時刻',departures[s.route]],
    ['行き先を替える仕掛け',s.switches?'つないだ':'外した']],
  checks:{'文字を大きくしても見出しとしては読めないと確かめる':s=>s.large&&!s.heading,
    '見出しの印を付け、案内の始まりを伝える':s=>s.large&&s.heading,
    '仕掛けをつなぎ、西行きの時刻を表示する':s=>s.heading&&s.switches&&s.route==='west'},
};

const seats={
  prompt:'二つの窓口には、空き一席と書いた同じ控えがあります。一人ずつ受付へ申し込み、二人目にも席が取れるか試そう。そのあと窓口の控えを新しくしてね。',
  controls:{first:'東の窓口から一人分申し込む',second:'西の窓口から一人分申し込む',refresh:'両方の空きの控えを取り直す',reset:'最後の一席が空いていたときに戻す'},
  start:()=>({cached:1,confirmed:null,last:null,staleRejection:false}),
  send(s,a){
    if(a==='reset')return seats.start();
    if(a==='refresh')return {...s,cached:s.confirmed?0:1,last:'refresh',note:'台帳を読み、両方の窓口の控えを替えた。'};
    if(s.cached===0)return {...s,last:'desk',note:'窓口の控えに空きがないので、申し込みを送らなかった。'};
    if(s.confirmed)return {...s,last:'rejected',staleRejection:s.confirmed!==a,note:'台帳には空きがなく、受付で断った。'};
    return {...s,confirmed:a,last:'booked',note:'台帳を確かめ、最後の一席に予約を一件入れた。'};
  },
  read:s=>[['両方の窓口に見える空き',s.cached+'席'],['台帳に残った予約',s.confirmed?'1件':'0件'],
    ['受付の返事',({booked:'一席を受け付けた',rejected:'空きがなく、申し込みを受けなかった',desk:'申し込みなし',refresh:'空きの控えを渡した'})[s.last]??'未確認']],
  checks:{'台帳を使い、最後の一席を一人分受け付ける':s=>s.last==='booked',
    'もう一方の窓口から申し込み、古い空き表示が残っていても二重にならないと確かめる':s=>s.last==='rejected'&&s.staleRejection,
    '両窓口の控えを今の台帳にそろえる':s=>s.cached===0&&s.last==='refresh'},
};

const tables={
  prompt:'東の札を押して時刻を読み、西の札はまだ変わらないか確かめよう。それから西の札を押して、受け取れたものを比べてね。',
  controls:{east:'東の受付',west:'西の受付'},
  start:()=>({east:false,west:false,last:null}),
  send:(s,side)=>({...s,[side]:true,last:side,note:side==='east'?'東の受付の返事を読んだ。':'西の受付の返事を読んだ。'}),
  read:s=>[['東の受付',s.east?'運航予定 09:10':'まだ確認していません。'],
    ['西の受付',s.west?'利用できません。前回の確認 08:50。':'まだ確認していません。']],
  checks:{'東の札で現在の時刻を読む':s=>s.east&&s.last==='east',
    '西の札で、前の控えだと分かる表示を読む':s=>s.west&&s.last==='west'},
};

const replies={old:{time:'09:10'},rename:{departure:'09:10'},extend:{time:'09:10',pier:2}};
const readers={
  prompt:'東の受付の返事を三通り用意したよ。「時刻」の欄を探す古い札と、着き場まで読める新しい札を並べます。時刻の欄の名を変えた場合と、欄を一つ足した場合を同じ札で試そう。',
  controls:{old:'これまでどおりの返事を用意する',rename:'「時刻」の欄の名前を変える',extend:'「時刻」は残し、船着き場の欄を足す',decode:'古い札と新しい札で同じ返事を読む'},
  start:()=>({type:'old',result:null}),
  send(s,a){
    if(a!=='decode')return {type:a,result:null,note:'受付の返事の形を替えた。'};
    const reply=replies[s.type];
    const basic=typeof reply.time==='string'?'運航予定 '+reply.time:'時刻を受け取れない';
    const detail=reply.pier?'、船着き場'+reply.pier:'';
    return {...s,result:{basic,extended:basic+detail},note:'二枚の札が、同じ返事をそれぞれの読み方で確かめた。'};
  },
  read:s=>[['受付の返事',({old:'時刻だけ',rename:'「時刻」の欄は別の名前',extend:'時刻と船着き場'})[s.type]],
    ['古い札',s.result?.basic??'未確認'],['新しい札',s.result?.extended??'未確認']],
  checks:{'いつもの返事が読めることを確かめる':s=>s.type==='old'&&s.result!==null,
    '時刻の欄の名を変え、前の札で読めるか確かめる':s=>s.type==='rename'&&s.result!==null,
    '時刻の欄は残し、着き場を追加して読み比べる':s=>s.type==='extend'&&s.result!==null},
};

export const workshopHarborLayersExperiments={
  'workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer':playEvents([board,seats]),
  'workshop-reuse-a-web-component-with-two-timetable-api-responses':playEvents([tables,readers]),
};
