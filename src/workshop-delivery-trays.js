import {ioBufferTimeline} from './io-double-buffer.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const trays=measurement('三組とも、受取りに2刻、仕上げに3刻かかります。皿の数を替え、受取りと仕上げが重なった時間と、全部終わった時刻を比べよう。',
  [['mode','受け皿',{single:'一枚',double:'二枚'}]],({mode})=>{
    const timeline=ioBufferTimeline(mode);
    const overlap=timeline.filter(frame=>frame.device!==null&&frame.cpu!==null).length;
    return [['受取りと仕上げが重なった時間',overlap+'刻'],['終わった時刻',timeline.at(-1).tick+'刻']];
  },[{mode:'single'},{mode:'double'}]);

const freight=['赤','青','緑'];
const startQueue=()=>({waiting:[],finished:[],sent:0});
const queue={
  prompt:'荷は赤、青、緑の順です。赤と青を送り、どちらも届いていることを記そう。次の荷は受け皿が空いたという知らせを待ってから送り、三組とも仕上げてね。',
  controls:{send:'次の荷を送る',finish:'先に届いた荷を一組仕上げる',reset:'荷を送る前に戻す'},
  start:startQueue,
  send(s,a){
    if(a==='reset')return {...startQueue(),note:'荷を送る前に戻しました。'};
    if(a==='finish'){
      if(!s.waiting.length)return {...s,note:'仕上げを待つ荷はありません。'};
      const [item,...waiting]=s.waiting;
      return {...s,waiting,finished:[...s.finished,item],note:item+'を仕上げました。'+(waiting.length?'':'受け皿が空いたことを知らせました。')};
    }
    if(s.sent===freight.length)return {...s,note:'送る荷はもうありません。'};
    if(s.sent===2&&s.waiting.length)return {...s,note:'赤と青はすでに届いています。緑は、受け皿が空いた知らせが来るまで待ちます。'};
    return {...s,sent:s.sent+1,waiting:[...s.waiting,freight[s.sent]],note:freight[s.sent]+'を受け取りました。'};
  },
  read:s=>[['受け取って仕上げを待つ荷',s.waiting.join('、')||'なし'],['仕上がった荷',s.finished.join('、')||'なし'],
    ['送り手への合図',s.sent===2&&s.waiting.length?'いったん待つ':'次の荷を送れる']],
  checks:{'赤と青を受け取った':s=>s.waiting.length===2,'三組が順に仕上がった':s=>s.finished.length===3},
};

const startDevice=()=>({state:'off',last:null});
const device={
  prompt:'道具には、仕事を頼む札、仕上がりを見る札、荷を受け取る口があります。まず休んでいる道具の札を見よう。次に仕事を頼み、時を進めて、仕上がった荷を受け取ってね。',
  controls:{reset:'休んでいる道具に戻す',peek:'仕上がりの札を見る',start:'道具に仕事を頼む',work:'ひと刻進める',read:'受け取り口を開ける'},
  start:startDevice,
  send(s,a){
    if(a==='reset')return {...startDevice(),note:'道具を休ませました。'};
    if(a==='start'&&s.state==='off')return {state:'working',last:'道具が仕事を始めた',note:'仕事を頼みました。'};
    if(a==='work'&&s.state==='working')return {state:'ready',last:'赤い荷が届いた',note:'一刻が過ぎ、道具が赤い荷を届けました。'};
    if(a==='read'&&s.state==='ready')return {state:'taken',last:'赤い荷を受け取った',note:'受け取り口を開き、赤い荷を取り出しました。'};
    const replies={off:'まだ荷が届いていない',working:'道具が仕事をしている',ready:'赤い荷が受け取り口にある',taken:'受け取り口は空'};
    return {...s,last:replies[s.state],peeked:s.peeked||a==='peek',note:replies[s.state]+'。'};
  },
  read:s=>[['道具の状態',{off:'休んでいる',working:'作業中',ready:'荷が用意できた',taken:'引き渡し済み'}[s.state]],['返事',s.last??'まだ札を見ていない']],
  checks:{'休んでいる道具の札を見た':s=>s.state==='off'&&s.peeked,'仕事を頼んで荷を取り出した':s=>s.state==='taken'},
};

const handoff=measurement('荷は小包4つ、または64個です。係が一つずつ渡すなら一つに1刻。運び手にまとめて頼む場合、係が使う時間は準備と終わりの確認で合わせて7刻です。どちらの荷でも両方を試そう。',
  [['load','小包の数',{'4':'4個','64':'64個'}],['method','運び方',{hand:'係が一つずつ渡す',porter:'運び手にまとめて頼む'}]],
  ({load,method})=>[['係が使った時間',(method==='hand'?Number(load):7)+'刻']],
  ['4','64'].flatMap(load=>['hand','porter'].map(method=>({load,method}))));

const startTransfer=()=>({state:'free',last:null});
const transfer={
  prompt:'荷を受け取る置き場を一つ取っておき、運び手に出発を頼もう。途中で荷を開こうとしてどうなるか記し、到着を確かめてから改めて荷を開けよう。',
  controls:{reserve:'荷の置き場を取っておく',start:'運び手に出発を頼む',open:'置き場の荷を開ける',finish:'運び手の到着を確かめる',reset:'置き場を取る前に戻す'},
  start:startTransfer,
  send(s,a){
    if(a==='reset')return {...startTransfer(),note:'置き場を取る前に戻しました。'};
    const steps={free:['reserve','reserved','置き場を取っておいた'],reserved:['start','moving','運び手が出発した'],
      moving:['finish','arrived','運び手が荷を置いた'],arrived:['open','delivered','荷を開いて引き渡した']};
    const step=steps[s.state];
    if(step?.[0]===a)return {state:step[1],last:step[2],note:step[2]+'。'};
    const last=s.state==='moving'&&a==='open'?'まだ運んでいるので開けられない':s.state==='delivered'?'引き渡しは済んでいる':'先に置き場と荷の動きを確かめる';
    return {...s,last,note:last+'。'};
  },
  read:s=>[['置き場',{free:'空',reserved:'取り置き中',moving:'運び手に預けている',arrived:'荷が届いた',delivered:'引き渡し済み'}[s.state]],['直前の返事',s.last??'まだ頼んでいない']],
  checks:{'運んでいる間は開けない':s=>s.state==='moving'&&s.last==='まだ運んでいるので開けられない','到着後に開けた':s=>s.state==='delivered'},
};

const conditions=changingConditions([trays,handoff]);
const events=playEvents([queue,device,transfer]);
const at=i=>i===0||i===3?conditions:events;
const pos=i=>[0,0,1,1,2][i];
export const workshopDeliveryTrays={
  'workshop-keep-the-deliveries-moving':{
    prompts:[trays.prompt,queue.prompt,device.prompt,handoff.prompt,transfer.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
