import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function panels(title,labels,active){
  return picture(title,ctx=>{
    for(const [i,label] of labels.entries()){
      const width=280/labels.length;
      const x=20+i*width;
      ctx.fillStyle=i===active?'#eac783':'#cbdcc9';
      ctx.fillRect(x+3,30,width-6,91);
      ctx.strokeStyle='#416458';
      ctx.strokeRect(x+3,30,width-6,91);
      ctx.fillStyle='#29493e';
      ctx.textAlign='center';
      ctx.fillText(label,x+width/2,80,width-12);
      if(i===active)ctx.fillText('●',x+width/2,107);
    }
    ctx.fillText(title,160,150,296);
  });
}

const tools={
  grip:{name:'震える持ち手',signals:['選んだ合図'],description:'持ち手が一度震えた'},
  glove:{name:'革手袋',signals:['指先が触れた'],description:'人差し指の先だけに触れた感触が返った'},
  brace:{name:'曲げられる腕具',signals:['手が押し返された'],description:'ひじを曲げると押し返された'},
};
const tasks={select:'選んだ合図',touch:'指先が触れた',force:'手が押し返された'};
const equipment={
  prompt:'展示では、道具を選んだこと、指先が触れた場所、押し返される力をそれぞれ手元に伝えたいそうです。持ち手、手袋、腕具をつけ替えて確かめよう。',
  start:()=>({task:null,tool:null,note:'動きと、合図を受ける道具を選んでください'}),
  controls:{select:'展示品を選ぶ',touch:'展示品に指先を触れる',force:'展示品を手で押す',grip:'震える持ち手を付ける',glove:'革手袋をつける',brace:'曲げられる腕具を付ける'},
  send(state,action){
    const setup=Object.hasOwn(tools,action)?{...state,tool:action}:{...state,task:action};
    if(!setup.task||!setup.tool)return setup;
    const tool=tools[setup.tool];
    const signal=tool.signals.includes(tasks[setup.task]);
    return {...setup,signal,note:signal?tool.description:'この道具では、その感触は返らない'};
  },
  read:state=>[['動き',tasks[state.task]??'まだ試していない'],['道具',tools[state.tool]?.name??'まだ付けていない'],['手元の合図',state.note]],
  checks:{
    '持ち手を使い、指先が触れた場所は伝わらないことを記す':s=>s.task==='touch'&&s.tool==='grip'&&!s.signal,
    '手袋をつけ、指先に感触が返ったところを記す':s=>s.task==='touch'&&s.tool==='glove'&&s.signal,
    '腕具を付け、押したときの感触が返ったところを記す':s=>s.task==='force'&&s.tool==='brace'&&s.signal,
    '持ち手で、展示品を選んだ合図を受けて記す':s=>s.task==='select'&&s.tool==='grip'&&s.signal,
  },
  draw:state=>panels('合図が返った道具',Object.values(tools).map(tool=>tool.name),state.signal?Object.keys(tools).indexOf(state.tool):-1),
};
const confirmTool={
  prompt:'展示の小槌を選ぶ仕掛けを試すよ。確かめる前に合図が返らないことを見たら、選んだ道具を確定しよう。持ち手を外した場合と、合図を止めた場合も、立て札の文を読んでね。',
  start:()=>({selected:false,done:false,connected:true,enabled:true,note:'まだ道具を選んでいない'}),
  controls:{choose:'展示の小槌を選ぶ',confirm:'小槌に決める',disconnect:'持ち手を外す',connect:'持ち手を付け直す',stop:'手元への合図を止める'},
  send(state,action){
    if(action==='choose')return {...state,selected:true,done:false,signal:false,note:'小槌を選んだ。確かめる前なので合図はまだない'};
    if(action==='disconnect')return {...state,connected:false,signal:false,note:'持ち手を外した'};
    if(action==='connect')return {...state,connected:true,signal:false,note:'持ち手を付け直した'};
    if(action==='stop')return {...state,enabled:false,signal:false,note:'手元への合図を止めた'};
    if(!state.selected)return {...state,note:'先に展示の小槌を選ぶ'};
    if(state.done)return {...state,note:'小槌はもう決まっています。試し直すなら小槌を選び直してください'};
    const signal=state.enabled&&state.connected;
    return {...state,done:true,signal,confirmedWith:{connected:state.connected,enabled:state.enabled},
      note:signal?'確定したので持ち手に短い合図を返した':'手元の合図を出さずに確定した'};
  },
  read:state=>[['立て札',state.done?'小槌に決まりました':state.selected?'小槌を確かめてください':'道具を選んでください'],
    ['手元',state.signal?'持ち手が震えた':'震えていない'],['記録',state.note]],
  checks:{
    '選んでから確かめるまで、手元の合図がないことを記す':s=>s.selected&&!s.done&&!s.signal,
    '小槌に決めて、持ち手で合図を受けて記す':s=>s.done&&s.signal,
    '持ち手を外しても確定できることを記す':s=>s.done&&!s.confirmedWith.connected,
    '手元の合図を止めても立て札を読めることを記す':s=>s.done&&s.confirmedWith.connected&&!s.confirmedWith.enabled,
  },
};
const haptic=playEvents([equipment,confirmTool]);

const flowers={violet:'すみれの札',oak:'かしの札'};
const looking={
  prompt:'展示に、すみれとかしの札があります。眼鏡は見つめた札に印を出します。見るだけ、札を開く、鏡が目を見失う、一覧から選ぶ、の順に試そう。',
  start:()=>({focus:null,opened:null,note:'まだ札を見ていない'}),
  controls:{look:'すみれの札を見る',confirm:'印の付いた札を開く',lost:'目の動きが見えなくなる',list:'一覧からかしの札を開く'},
  send(state,action){
    if(action==='look')return {...state,focus:'violet',lost:false,note:'見つめた札に印が付いた'};
    if(action==='lost')return {...state,focus:null,lost:true,note:'眼鏡が目を見失ったので印を外した'};
    if(action==='list')return {...state,opened:'oak',via:'list',note:'眼鏡を使わず一覧から札を開いた'};
    if(!state.focus)return {...state,note:'見る札が決まっていない。一覧から開ける'};
    return {...state,opened:state.focus,via:'confirm',note:'印の付いた札を確かめて開いた'};
  },
  read:state=>[['印の付いた札',flowers[state.focus]??'なし'],['開いた札',flowers[state.opened]??'なし'],['記録',state.note]],
  checks:{
    '札を見つめ、開かずに印を付けて記す':s=>s.focus==='violet'&&!s.opened,
    '印を確かめ、札を開いて記す':s=>s.opened==='violet'&&s.via==='confirm',
    '目の動きが見えず、印が消えたところを記す':s=>s.lost&&!s.focus,
    '一覧から別の札を開いて記す':s=>s.opened==='oak'&&s.via==='list'&&s.lost,
  },
  draw:s=>panels('見つめた札の印',Object.values(flowers),Object.keys(flowers).indexOf(s.focus)),
};
const doorNames=['緑の戸','白い戸','青い戸'];
const guide={
  prompt:'展示を出る道は白い戸です。眼鏡を合わせ、戸に目印を重ねてみよう。片側がまぶしいときや、戸の位置を見失ったときは、目印や文字がどこに出るか確かめてね。',
  start:()=>({tracked:false,glare:false,chosen:null,note:'戸の位置がまだ分からない'}),
  controls:{align:'白い戸に眼鏡を合わせる',glare:'戸の横がまぶしくなる',lost:'戸の位置が分からなくなる',list:'一覧で白い戸を確かめる'},
  send(state,action){
    if(action==='align')return {...state,tracked:true,glare:false,note:'白い戸に目印を置いた'};
    if(action==='glare'&&!state.tracked)return {...state,note:'先に眼鏡を戸に合わせる'};
    if(action==='glare')return {...state,glare:true,note:'まぶしい場所を避け、短い案内を戸の下に出した'};
    if(action==='list')return {...state,chosen:'白い戸',note:'戸の名前を一覧で確かめた'};
    return {...state,tracked:false,note:'位置が分からないので戸の上の目印を外した'};
  },
  read:state=>[['戸の上の目印',state.tracked?'白い戸に目印':'なし'],['案内の文字',!state.tracked?'戸の名前の一覧':state.glare?'白い戸の下':'白い戸の横'],
    ['一覧で確かめた戸',state.chosen??'なし'],['記録',state.note]],
  checks:{
    '白い戸に目印を置いて記す':s=>s.tracked&&!s.glare,
    'まぶしい場所を避けて案内を出して記す':s=>s.tracked&&s.glare,
    '戸の位置を見失って目印が外れたら記す':s=>!s.tracked&&s.glare,
    '戸の名前を一覧で確かめて記す':s=>!s.tracked&&s.chosen==='白い戸',
  },
  draw:s=>panels(s.tracked?(s.glare?'文字は白い戸の下':'戸の上の目印'):'戸の上の目印は消えています',doorNames,s.tracked?1:-1),
};
const gaze=playEvents([looking,guide]);

const places={bridge:'南の橋',slope:'北の坂'};
const directions={bridge:'南へ曲がる道を案内した',slope:'北へ上る道を案内した'};
const routeStart=()=>({at:0,points:[],candidates:[],route:null,note:'まだ道を案内していない'});
const point=(state,place)=>({...state,points:[...state.points,{place,at:state.at}],requested:false,note:places[place]+'を指した'});
function requestRoute(state,named){
  const fresh=state.points.filter(point=>state.at-point.at<=500).map(point=>point.place);
  const candidates=[...new Set(named?[...fresh,named]:fresh)];
  const route=candidates.length===1?candidates[0]:null;
  const note=route?directions[route]:candidates.length===0?'声をかけた時に、近い時刻に指した場所がない':'どちらの道か尋ねた';
  return {...state,candidates,route,note,requested:true};
}
const routeRead=state=>[['合図の時刻',state.at/1000+'秒'],['案内の候補',state.candidates.map(key=>places[key]).join('、')||'なし'],
  ['案内した道',places[state.route]??'なし'],['記録',state.note]];
const routeDraw=state=>panels('案内した道',Object.values(places),Object.keys(places).indexOf(state.route));

const joining={
  prompt:'指してから半秒以内なら、「この道」という声と結び付きます。南の橋を指し、0.65秒待って声をかけよう。次は北の坂を指し、0.15秒待って声をかけてね。',
  start:routeStart,
  controls:{bridge:'南の橋を指す',slope:'北の坂を指す',wait650:'0.65秒待つ',wait150:'0.15秒待つ',ask:'「この道を見せて」と声をかける'},
  send(state,action){
    if(action==='ask')return requestRoute(state);
    if(Object.hasOwn(places,action))return point(state,action);
    return {...state,at:state.at+Number(action.slice(4)),requested:false,note:'少し待った'};
  },
  read:routeRead,
  checks:{
    '南の橋を指し、合図が古くなってから声をかけた結果を記す':s=>s.points.some(p=>p.place==='bridge')&&s.candidates.length===0&&s.requested,
    '北の坂を指し、時刻の近い声で道を案内して記す':s=>s.requested&&s.route==='slope'&&s.candidates.length===1,
  },
  draw:routeDraw,
};
const resolving={
  prompt:'今度は、南の橋を指しながら「北の坂」と頼みます。二つの候補を見てから、本当に行きたい道を選ぼう。指や声を使わず、一覧だけでも案内を出してみてね。',
  start:routeStart,
  controls:{bridge:'南の橋を指す',ask:'「北の坂を見せて」と声をかける',choose:'南の橋でいいと伝える',list:'一覧だけで北の坂を選ぶ'},
  send(state,action){
    if(action==='bridge')return point(state,action);
    if(action==='ask')return {...requestRoute(state,'slope'),via:'ask'};
    if(action==='list')return {...state,candidates:[],route:'slope',via:'list',note:directions.slope};
    if(!state.candidates.includes('bridge'))return {...state,note:'南の橋を指し、声をかけて候補を出す'};
    return {...state,route:'bridge',via:'confirm',note:directions.bridge};
  },
  read:routeRead,
  checks:{
    '二つの合図が食い違い、候補を出すところを記す':s=>s.via==='ask'&&s.candidates.length===2&&!s.route,
    '確認して南の橋の案内を出して記す':s=>s.route==='bridge'&&s.via==='confirm',
    '一覧だけで北の坂を案内して記す':s=>s.route==='slope'&&s.via==='list',
  },
  draw:routeDraw,
};
const directionsQuest=playEvents([joining,resolving]);

export const workshopExhibitSignals={
  'workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo':haptic,
  'workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together':directionsQuest,
  'workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes':gaze,
};
