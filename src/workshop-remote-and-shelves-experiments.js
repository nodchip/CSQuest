import {playEvents} from './workshop-measurements.js';

const pieces=['松印','4｜鳥印6｜'];
const requestPattern=/^(松印|鳥印)([0-9]+)$/;
const stream={
  prompt:'伝言口から読める印は、まず「松印」、次に「4｜鳥印6｜」です。「｜」は一件の終わりの印です。一回に取れた印をすぐ一件とする場合と、終わりの印まで控える場合を比べましょう。',
  controls:{pieces:'一回に取れた印を一件として読む',lines:'終わりの印まで控えに残す',take:'伝言口から次の印を取る'},
  start:()=>({mode:null,index:0,pending:'',requests:[],invalid:0,note:''}),
  send(state,action){
    if(action!=='take')return {...stream.start(),mode:action,note:'同じ伝言を最初から試す。'};
    const part=pieces[state.index];
    if(!state.mode||part===undefined)return {...state,note:state.mode?'用意した印はこれですべて。':'印の区切り方を決めよう。'};
    const split=(state.pending+part).split('｜');
    const pending=split.pop();
    const candidates=state.mode==='pieces'?[part.replace(/｜$/,'')]:split;
    const valid=candidates.filter(s=>requestPattern.test(s));
    const requests=[...state.requests,...valid];
    const invalid=state.invalid+candidates.length-valid.length;
    const note=candidates.length!==valid.length?'依頼の途中で切れたか、二件がつながっていて一件として読めない。':
      requests.length===2?requests.join('と')+'の二件を読めた。':'完結していない印を、届いた控えに残して待つ。';
    return {...state,index:state.index+1,pending:state.mode==='lines'?pending:'',requests,invalid,note};
  },
  read:({index,pending,requests,invalid,note})=>[['取ったまとまり',index+'回'],['控えに残っている印',pending||'なし'],
    ['読めた依頼',requests.join('、')||'なし'],['一件として読めなかったまとまり',invalid+'件'],['今回の結果',note]],
  checks:{
    '一回に読めたまとまりだけでは依頼が途切れることを記録する':s=>s.mode==='pieces'&&s.invalid>0,
    '一回目の印を控えに残す':s=>s.mode==='lines'&&s.index===1&&s.pending===pieces[0],
    '終わりの印を使って松印と鳥印の依頼を二件読む':s=>s.mode==='lines'&&s.requests.length===2,
  },
};

const workers=[{team:'青',number:1},{team:'緑',number:1}];
const guilds={
  prompt:'青と緑の組に、それぞれ一番の係がいます。種類12の札を青の一番へ届けたいので、番号だけの場合と組も指定した場合を比べましょう。',
  controls:{blue:'青の組の一番を宛先にする',green:'緑の組の一番を宛先にする',number:'組を付けずに一番を宛先にする',send:'種類12の札を届ける'},
  start:()=>({team:null,sent:null,note:''}),
  send(state,action){
    if(action!=='send')return {team:({blue:'青',green:'緑',number:null})[action],sent:null,note:'宛先を書き直した。'};
    const matches=workers.filter(({team,number})=>number===1&&(!state.team||state.team===team));
    if(matches.length!==1)return {...state,sent:'ambiguous',note:'青と緑の二人が当てはまる。宛先を一つに決められない。'};
    return {...state,sent:matches[0].team,note:matches[0].team+'の一番に種類12の札が届いた。'};
  },
  read:({team,sent,note})=>[['組の指定',team??'なし'],['係の番号','1'],['札の種類','12'],
    ['札が届いた組',!sent||sent==='ambiguous'?'まだない':sent],['今回の結果',note]],
  checks:{'番号だけでは二人に当てはまることを確かめる':s=>s.sent==='ambiguous','青の一番へ種類12の札を届ける':s=>s.sent==='青'},
};

const requests=[{mark:'松印',value:4},{mark:'鳥印',value:6}];
const distant={
  prompt:'荷の数を二倍にする依頼は、松印が4、鳥印が6です。先に鳥印が仕上がる場合に、返事の順で控えに置く方法と、印で照合する方法を比べましょう。',
  controls:{dispatch:'二倍の依頼を二通送り直す',first:'松印の依頼を二倍する',second:'鳥印の依頼を二倍する',
    fileOrder:'返事を最初に空いている控えの欄へ置く',fileMark:'返事を同じ印の控えの欄へ置く'},
  start:()=>({waiting:[],inbox:[],replies:[],note:''}),
  send(state,action){
    if(action==='dispatch')return {...distant.start(),waiting:requests,note:'二つの印と数を付けて、二倍の仕事を頼んだ。'};
    if(action==='first'||action==='second'){
      const mark=requests[action==='first'?0:1].mark;
      const request=state.waiting.find(request=>request.mark===mark);
      if(!request)return {...state,note:'その印の未処理の依頼はない。'};
      const reply={mark,total:request.value*2};
      return {...state,waiting:state.waiting.filter(request=>request.mark!==mark),
        inbox:[...state.inbox,reply],note:'向こうから'+reply.mark+'の'+reply.total+'が届いた。'};
    }
    const [item,...inbox]=state.inbox;
    if(!item)return {...state,note:'まだ置いていない返事はない。'};
    const field=action==='fileMark'?item.mark:requests.find(request=>!state.replies.some(reply=>reply.field===request.mark)).mark;
    const replies=[...state.replies.filter(reply=>reply.field!==field),{...item,field,matched:action==='fileMark'}];
    const correct=requests.every(request=>replies.some(reply=>reply.mark===request.mark&&reply.field===request.mark));
    return {...state,inbox,replies,note:item.mark!==field?item.mark+'の'+item.total+'を'+field+'の控えに置いてしまった。':
      correct?'松印8、鳥印12がそろった。':item.mark+'の'+item.total+'を同じ印の欄に置いた。'};
  },
  read:({waiting,inbox,replies,note})=>[['向こうで待つ札',waiting.map(item=>item.mark).join('、')||'なし'],
    ['届いた返事',inbox.map(item=>item.mark+item.total).join('、')||'なし'],
    ...requests.map(({mark})=>[mark+'の控え',replies.find(reply=>reply.field===mark)?.total??'空欄']),['今回の結果',note]],
  checks:{
    '鳥印の返事を先に受け、届いた順で松印に置いてしまうことを確かめる':s=>s.replies.some(r=>r.mark==='鳥印'&&r.field==='松印'),
    '二通の返事を印で照合する':s=>s.replies.length===2&&s.replies.every(r=>r.matched&&r.mark===r.field),
  },
};

const parcels=[3,5,2,6];
const transfer={
  prompt:'別の部屋にある作業台は、届いた札だけ読めます。札を運ばずに始める場合、仕事のたびに札を戻す場合、一度届けた札を二度使う場合を試しましょう。',
  controls:{work:'向こうの台で次の仕事をする',ship:'向こうの台へ荷札を届ける',return:'荷札を手元へ戻す',reset:'最初から試す'},
  start:()=>({atBench:false,trips:0,results:[],firstTrip:null,blocked:false,note:''}),
  send(state,action){
    if(action==='reset')return transfer.start();
    if(action==='ship'){
      if(state.atBench)return {...state,note:'荷札はすでに台にある。'};
      return {...state,atBench:true,trips:state.trips+1,blocked:false,note:'台へ荷札の束を届けた。'};
    }
    if(action==='return')return {...state,atBench:false,blocked:false,note:'札の束を手元へ戻した。'};
    if(!state.atBench)return {...state,blocked:true,note:'向こうの台には札がない。'};
    if(state.results.length===2)return {...state,note:'数える仕事も、一番重い荷を調べる仕事も終わった。'};
    const result=state.results.length?Math.max(...parcels):parcels.reduce((sum,value)=>sum+value,0);
    const results=[...state.results,result];
    return {...state,results,firstTrip:state.firstTrip??state.trips,note:results.length===2?'札を'+state.trips+'回届け、二つの仕事を終えた。':'荷の重さを全部足した。'};
  },
  read:({atBench,trips,results,note})=>[['札の場所',atBench?'向こうの台':'手元'],['台へ届けた回数',trips+'回'],
    ['重さの合計',results[0]??'未確認'],['一番重い荷',results[1]??'未確認'],['今回の結果',note]],
  checks:{
    '札がないまま働こうとした結果を記録する':s=>s.blocked,
    '仕事のたびに札を運び、二つの仕事をする':s=>s.results.length===2&&s.firstTrip===1&&s.trips===2,
    '一度だけ札を運び、二つの仕事に使う':s=>s.results.length===2&&s.trips===1,
  },
};

const shelving={
  prompt:'色札も重さの札も、置く幅は4目盛りです。荷ごとに色と重さを並べる棚と、重さを先にまとめる棚を作り、重さの札の位置を比べましょう。',
  controls:{paired:'荷ごとに色と重さを隣り合わせに並べる',separate:'重さの札を棚の先頭にまとめる',read:'四枚の重さの札の位置を読む'},
  start:()=>({mode:null,positions:[],note:''}),
  send(state,action){
    if(action!=='read')return {mode:action,positions:[],note:'札の並べ方を替えた。'};
    if(!state.mode)return {...state,note:'先に並べ方を選ぼう。'};
    const positions=parcels.map((value,i)=>state.mode==='paired'?i*8+4:i*4);
    return {...state,positions,note:'重さの札は目盛り'+positions.join('、')+'から始まる。'};
  },
  read:({mode,positions,note})=>[['並べ方',mode==='paired'?'色と重さが交互':mode==='separate'?'重さを先にまとめた':'まだ選んでいない'],
    ['重さの札が始まる目盛り',positions.join('、')||'まだ読んでいない'],['今回の結果',note]],
  checks:{'交互に並べた棚で重さの位置を確かめる':s=>s.mode==='paired'&&s.positions.length===4,
    '重さをまとめた棚で札の位置を確かめる':s=>s.mode==='separate'&&s.positions.length===4},
};

const drawers={
  prompt:['東と西の係が交互に札を書き換えます。札を置く場所によって、相手が控えを何回取り直すか比べましょう。','引き出しは64目盛りごとに分かれ、係は引き出し全体を手元に写します。','同じ引き出しの札が書き換わると、相手は古い控えを捨てます。','西の札は32に置きます。東の札は36と96を試します。'],
  controls:{near:'東の札を36目盛りに置く',far:'東の札を96目盛りに置く',west:'西の係が自分の札を書き替える',east:'東の係が自分の札を書き替える'},
  start:()=>({position:null,caches:{west:null,east:null},edits:0,dropped:0,note:''}),
  send(state,action){
    if(action==='near'||action==='far')return {...drawers.start(),position:action==='near'?36:96,note:'札を置き直し、最初から試す。'};
    if(state.position===null)return {...state,note:'東の札を置く目盛りを決めよう。'};
    const other=action==='west'?'east':'west';
    const row=Math.floor((action==='west'?32:state.position)/64);
    const drop=state.caches[other]===row;
    return {...state,caches:{...state.caches,[action]:row,[other]:drop?null:state.caches[other]},edits:state.edits+1,
      dropped:state.dropped+Number(drop),note:drop?'同じ引き出しを直したので、相手は手元の控えを捨てた。':'相手が持っている控えを捨てる必要はなかった。'};
  },
  read:({position,edits,dropped,note})=>[['西の札','32目盛り'],['東の札',position===null?'まだ置いていない':position+'目盛り'],
    ['書き替えた回数',edits+'回'],['手元の控え','控えを捨てた回数は'+dropped+'回'],['今回の結果',note]],
  checks:{
    '同じ引き出しで、交互に書くと控えが二度捨てられることを確かめる':s=>s.position===36&&s.dropped>=2,
    '別の引き出しなら控えを捨てずに済むことを確かめる':s=>s.position===96&&s.edits>=3&&s.caches.west!==null&&s.caches.east!==null&&s.dropped===0,
  },
};

export const workshopRemoteAndShelvesExperiments={
  'workshop-choose-an-interface-for-a-distant-calculation':playEvents([stream,guilds,distant]),
  'workshop-put-each-kind-of-tag-near-the-work-that-uses-it':playEvents([transfer,shelving,drawers]),
};
