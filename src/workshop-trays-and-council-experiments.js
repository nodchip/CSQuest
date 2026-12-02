import {playEvents} from './workshop-measurements.js';

const slips=['月','星','竹','鳥'];
const placements={inside:{shelf:'受け皿',at:44},cross:{shelf:'受け皿',at:46},display:{shelf:'見本棚',at:44}};
const tray={
  prompt:'相手の受け皿は40から47まで空いています。札四枚を一目盛りに一枚ずつ置き、端を越えたり見本棚を選んだりするとどうなるか確かめましょう。',
  controls:{inside:'受け皿の44から置く',cross:'受け皿の46から置く',display:'見るだけの見本棚を選ぶ',place:'隣の工房へ四枚の札を送る',reset:'空の受け皿から試す'},
  start:()=>({choice:null,placed:{},status:null,note:''}),
  send(state,action){
    if(action==='reset')return tray.start();
    if(action!=='place')return {...state,choice:action,status:null,note:'四枚の札を置く先を選んだ。'};
    if(!state.choice)return {...state,note:'置く場所を選ぼう。'};
    const {shelf,at}=placements[state.choice];
    if(shelf!=='受け皿')return {...state,status:'readonly',note:'見本棚には札を置けない。'};
    const sites=slips.map((_,i)=>at+i);
    const outside=sites.filter(site=>site<40||site>47);
    if(outside.length)return {...state,status:'boundary',note:outside.join('と')+'が受け皿の外。札は一枚も置かなかった。'};
    const placed={...state.placed,...Object.fromEntries(sites.map((site,i)=>[site,slips[i]]))};
    return {...state,placed,status:'placed',note:sites[0]+'から'+sites.at(-1)+'に四枚を置いた。'};
  },
  read:({choice,placed,note})=>[['送り先',choice?placements[choice].shelf:'まだ選んでいない'],
    ['受け皿に置いた札',Object.entries(placed).map(([site,slip])=>site+'の'+slip).join('、')||'まだない'],['今回の結果',note]],
  checks:{'端を越える四枚を置けないと確かめる':s=>s.status==='boundary','見るだけの棚には置けないと確かめる':s=>s.status==='readonly',
    '空けてもらった44から47に四枚を置く':s=>s.status==='placed'&&Object.keys(s.placed).length===4},
};
const acknowledgment={
  prompt:'受け皿の44から47へ四枚の札が着いたら、送り手の控えに印が付きます。続けて隣の工房の鈴を鳴らし、係が札を読んだ返事を持ち帰りましょう。',
  controls:{place:'空けてもらった所へ四枚の札を送る',bell:'向こうの係に鈴で知らせる',read:'向こうの係が札を読み、返事を書き送る',reset:'何も届いていない時から試す'},
  start:()=>({placed:false,bell:false,ack:false,note:''}),
  send(state,action){
    if(action==='reset')return acknowledgment.start();
    if(action==='place')return state.placed?{...state,note:'札はもう置いてある。'}:
      {...state,placed:true,note:'札は着いたが、係はまだ読んでいない。'};
    if(!state.placed)return {...state,note:'先に相手の受け皿へ札を置こう。'};
    if(action==='bell')return {...state,bell:true,note:'向こうの係へ札が着いたと知らせた。'};
    if(!state.bell)return {...state,note:'係は札が届いたことにまだ気づいていない。'};
    return {...state,ack:true,note:'係が四枚の札を読んだと返事した。'};
  },
  read:({placed,bell,ack,note})=>[['送り手の到着の控え',placed?'着いた':'まだ'],['向こうへ知らせたか',bell?'知らせた':'まだ'],
    ['向こうの係の返事',ack?'札を読んだ':'まだない'],['今回の結果',note]],
  checks:{'到着した時は、係の返事がまだない':s=>s.placed&&!s.ack,'係に知らせ、読んだことを返事で確かめる':s=>s.ack},
};
const copied={
  prompt:'二つの工房で「明日の荷」という名前の帳面を使っています。手元の数を1から2に直し、隣の帳面へ写しを届ける前後で、両方の数を読んでみましょう。',
  controls:{write:'手元の帳面に2と書く',copy:'手元の写しを隣の工房へ届ける',read:'両方の工房で「明日の荷」を読む',reset:'両方とも1に戻して試す'},
  start:()=>({home:1,neighbor:1,read:false,note:''}),
  send(state,action){
    if(action==='reset')return copied.start();
    if(action==='write')return {...state,home:2,read:false,note:'手元の「明日の荷」を2に書き替えた。'};
    if(action==='copy')return {...state,neighbor:state.home,read:false,note:'新しい写しを隣に届けた。'};
    return {...state,read:true,note:state.home===state.neighbor?'手元と隣で'+state.home+'を読めた。':
      '手元は'+state.home+'、隣はまだ'+state.neighbor+'。'};
  },
  read:({home,neighbor,read,note})=>[['手元の帳面',read?String(home):'まだ読んでいない'],
    ['隣の帳面',read?String(neighbor):'まだ読んでいない'],['今回の結果',note]],
  checks:{'同じ名前でも別の数が読める時を記録する':s=>s.read&&s.home===2&&s.neighbor===1,
    '写しが届いたあと、両方で新しい数を読む':s=>s.read&&s.home===2&&s.neighbor===2},
};

const rooms=['a','b','c','d','e'];
const labels={a:'甲',b:'乙',c:'丙',d:'丁',e:'戊'};
const roomNames=list=>list.map(room=>labels[room]).join('、')||'なし';
const majority=Math.floor(rooms.length/2)+1;
const decision={
  prompt:'五つの記録所のうち、代表の甲は「舟を出す」の控えを持っています。控えを届けた場所を数え、二か所の時と三か所の時に決められるか試しましょう。',
  controls:{b:'乙へ控えを届ける',c:'丙へ控えを届ける',d:'丁へ控えを届ける',e:'戊へ控えを届ける',
    seal:'今ある控えで決められるか確かめる',reset:'甲だけが控えを持つ時から試す'},
  start:()=>({logged:['a'],checked:null,note:''}),
  send(state,action){
    if(action==='reset')return decision.start();
    if(action!=='seal'){
      if(state.logged.includes(action))return {...state,note:'その記録所には控えがある。'};
      return {logged:[...state.logged,action],checked:null,note:labels[action]+'に控えを届けた。'};
    }
    const count=state.logged.length;
    return {...state,checked:count,note:count===2?'二か所では決められない。過半数に届かない。':
      count>=majority?(count===3?'三':count)+'か所で舟を出すと決まった。':'一か所ではまだ決められない。'};
  },
  read:({logged,note})=>[['控えがある記録所',roomNames(logged)],['届いた数',logged.length+'か所'],['決めるのに必要な数',majority+'か所'],['今回の結果',note]],
  checks:{'二か所では過半数に届かないことを記録する':s=>s.checked===2,
    '過半数が控えを持ち、舟を出せることを記録する':s=>s.checked>=majority},
};
const firstGroup=['a','b','c'];
const overlap={
  prompt:'明日の舟は、甲・乙・丙で決めました。次の集まりに丁と戊を入れ、もう一か所を選びましょう。前の決まりを持っている記録所がどこか調べます。',
  controls:{...Object.fromEntries(rooms.map(room=>[room,labels[room]+'を次の集まりに加える・外す'])),
    inspect:'次の集まりの人数と、前の集まりとの重なりを確かめる'},
  start:()=>({selected:[],checked:null,note:''}),
  send(state,action){
    if(action!=='inspect'){
      const selected=state.selected.includes(action)?state.selected.filter(room=>room!==action):[...state.selected,action];
      return {selected,checked:null,note:labels[action]+'の出席を切り替えた。'};
    }
    const common=firstGroup.filter(room=>state.selected.includes(room));
    const count=state.selected.length;
    const large=count>=majority;
    const note=large?'前の集まりと重なるのは'+roomNames(common)+'。':
      count===2?'まだ二か所なので過半数ではない。':count+'か所なので過半数ではない。';
    return {...state,checked:{count,common},note};
  },
  read:({selected,checked,note})=>[['前の集まり',roomNames(firstGroup)],['次の集まり',roomNames(selected)],
    ['両方に入る記録所',checked?roomNames(checked.common):'まだ調べていない'],['今回の結果',note]],
  checks:{'丁・戊だけでは過半数にならないことを確かめる':s=>s.checked?.count===2&&s.selected.includes('d')&&s.selected.includes('e'),
    '三か所を選び、前の集まりと重なる場所を確かめる':s=>s.checked?.count===3&&s.checked.common.length>0},
};
const logs={b:2,c:2,d:1,e:1};
const accepted=[{room:'b',number:1,value:'舟を待つ'},{room:'c',number:2,value:'舟を出す'}, {room:'d',number:0}];
const election={
  prompt:'代表の甲は窓口を閉じました。新しい代表を決める時、残った四か所は自分より古い控えの候補に票を入れません。さらに別の引き継ぎ方として、先に受け付けた札のうち最も新しい番号を確認しましょう。',
  controls:{stale:'古い控えだけの丁を候補にする',current:'新しい控えを持つ丙を候補にする',
    vote:'残る四か所が控えを比べて票を入れる',pledge:'別の決め方で、受理済みの札の控えを調べる'},
  start:()=>({candidate:null,voters:[],checked:false,prior:null,note:''}),
  send(state,action){
    if(action==='stale'||action==='current')return {...state,candidate:action==='current'?'c':'d',checked:false,voters:[],note:'同じ状況からこの候補で投票を試す。'};
    if(action==='pledge'){
      const prior=accepted.reduce((best,card)=>card.number>best.number?card:best);
      return {...state,prior,note:'いちばん新しい受理済みの札は'+(prior.number===2?'二':prior.number)+'番、'+prior.value+'。これを引き継ぐ。'};
    }
    if(!state.candidate)return {...state,note:'先に候補を選ぼう。'};
    const voters=Object.keys(logs).filter(room=>logs[room]<=logs[state.candidate]);
    const note=voters.length>=majority?'控えがそろった丙に三票以上が集まった。':
      '古い控えだけでは票が二つ。前の決まりを持つ記録所は票を入れなかった。';
    return {...state,voters,checked:true,note};
  },
  read:({candidate,voters,checked,prior,note})=>[['甲の窓口','閉まった'],
    ['代表の候補',candidate?labels[candidate]:'まだ選んでいない'],['投票した記録所',checked?roomNames(voters):'まだ投票していない'],
    ['受理済みの札',prior?prior.number+'番「'+prior.value+'」':'まだ調べていない'],['今回の結果',note]],
  checks:{'古い控えの候補では過半数にならないと確かめる':s=>s.checked&&s.candidate==='d'&&s.voters.length<majority,
    '新しい控えの候補に過半数が集まると確かめる':s=>s.checked&&s.candidate==='c'&&s.voters.length>=majority,
    '受理済みの札を読み、最も新しい番号の決まりを引き継ぐ':s=>s.prior?.number===2},
};

export const workshopTraysAndCouncilExperiments={
  'workshop-place-a-record-in-the-other-workshops-allowed-tray':playEvents([tray,acknowledgment,copied]),
  'workshop-agree-on-the-entry-after-one-council-room-goes-quiet':playEvents([decision,overlap,election]),
};
