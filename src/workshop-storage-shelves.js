import {storageCreate,storageNext,storageStep} from './storage-scheduling.js';
import {flashCreate,flashCurrent,flashStep} from './flash-translation.js';
import {virtualBlockMap} from './virtual-block-devices.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tools=measurement('7番の記録を、帯、回る板、水晶で順に開こう。帯は0から送り、板の読み取り口は2番から動きます。',
  [['tool','道具',{ribbon:'巻いて読む帯',wheel:'回る板',stone:'印を浮かべる水晶'}]],({tool})=>{
    const requested=7;
    const travel={
      ribbon:['帯を送った長さ',requested+'目盛り'],
      wheel:['読み取り口の移動',Math.abs(requested-2)+'目盛り'],
      stone:['読み取り口の移動','なし'],
    };
    return [['開いた記録',requested+'番'],travel[tool]];
  },['ribbon','wheel','stone'].map(tool=>({tool})));

const order=measurement('82・10・70・20番の記録が、この順に頼まれました。板と水晶で、頼まれた順と今いる場所に近い順を一回ずつ試し、かかった時間を比べよう。',
  [['device','道具',{wheel:'回る板',stone:'水晶'}],['mode','取寄せの順',{fifo:'頼まれた順',near:'今いる場所に近い順'}]],
  ({device,mode})=>{
    const id=(device==='wheel'?'disk':'flash')+(mode==='fifo'?'Fifo':'Near');
    const trial=storageCreate().trials[id];
    for(let next=storageNext(id,trial);next!==null;next=storageNext(id,trial))storageStep(id,trial,next);
    return [['取り寄せた順',trial.order.join('→')],['かかった時間',trial.cost+'刻']];
  },['wheel','stone'].flatMap(device=>['fifo','near'].map(mode=>({device,mode}))));

const flashActions={red:['write','A',2],blue:['write','B',3],move:['move','A',4],erase:['erase','',0]};
const startFlash=()=>({...flashCreate(),last:null,early:false});
const flash={
  prompt:'0～2番が一つの棚、3～5番がもう一つの棚です。赤と青の記録を書き直してから、最初の棚を消してみよう。もし残っている印があれば、隣の棚に移してから消してね。',
  controls:{red:'赤の新しい印を2番へ書く',blue:'青の新しい印を3番へ書く',move:'赤の今の印を4番へ移す',erase:'0～2番の棚を消す',reset:'書き直す前に戻す'},
  start:startFlash,
  send(s,action){
    if(action==='reset')return {...startFlash(),note:'赤と青の書き直しを始める前に戻しました。'};
    const next=structuredClone(s);
    if(!flashStep(next,...flashActions[action])){
      const early=action==='erase'&&s.pages.slice(0,3).some(page=>page?.valid);
      const denied={red:'2番には印があり、書き直せなかった',blue:'3番には印があり、書き直せなかった',
        move:'4番に印があるか、赤の印がすでに隣の棚にある',erase:'この棚はすでに空いている'};
      next.last=early?'使っている印があるため消せなかった':denied[action];
      return {...next,early:s.early||early&&s.written.length===2,note:next.last};
    }
    const labels={red:'赤を2番に書き直した',blue:'青を3番に書き直した',move:'赤を4番に移した',erase:'0～2番の棚を空けた'};
    return {...next,last:labels[action],note:labels[action]+'。'};
  },
  read:s=>[['赤の今の印',flashCurrent(s,'A')+'番'],['青の今の印',flashCurrent(s,'B')+'番'],
    ['書き直し',s.hostWrites+'回'],['書き写し',s.copies+'回'],['片づけた棚',s.erases[0]+'つ'],['直前の結果',s.last??'まだ試していない']],
  checks:{'今の印が残った棚は消せない':s=>s.early,'二つの印を残して最初の棚を空けた':s=>s.reclaimed&&s.erases[0]===1},
};

const desks=measurement('水晶には八つの置き場があり、東と西の窓口で四つずつ使います。両方の0番と、東の4番を開いてみよう。次に水晶を休ませ、両方の0番がどうなるか確かめてね。',
  [['desk','窓口',{east:'東',west:'西'}],['number','窓口に伝える番号',{'0':'0番','4':'4番'}],
    ['stone','奥の水晶',{active:'使える',offline:'休ませる'}]],({desk,number,stone})=>{
    const slot=virtualBlockMap(desk==='east'?'A':'B',Number(number));
    if(slot===null)return [['返事','窓口が扱う番号の外']];
    if(stone==='offline')return [['返事','水晶が使えない']];
    return [['水晶の置き場',slot+'番'],['返事','記録が届いた']];
  },[{desk:'east',number:0,stone:'active'},{desk:'west',number:0,stone:'active'},{desk:'east',number:4,stone:'active'},
    {desk:'east',number:0,stone:'offline'},{desk:'west',number:0,stone:'offline'}]);

const conditions=changingConditions([tools,order,desks]);
const events=playEvents([flash]);
const at=i=>i===2?events:conditions;
const pos=i=>[0,1,0,2][i];
export const workshopStorageShelves={
  'workshop-choose-the-shelf-behind-the-storage':{
    prompts:[tools.prompt,order.prompt,flash.prompt,desks.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
