import {deviceBridgeRun} from './device-bridge.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const lighting=measurement('窓口で「灯りを点ける」と頼みます。東と西の水晶に同じ頼みを届けて、どんな印が送られるか見よう。',
  [['crystal','水晶',{east:'東',west:'西'}]],({crystal})=>{
    const result=deviceBridgeRun('portable',crystal==='east'?'A':'B',true,true);
    return [['頼み','灯りを点ける'],['届いた印',result.lit?(crystal==='east'?'太陽の印':'月の印'):'なし'],['返事',result.lit?'灯りが点いた':'灯りは点かなかった']];
  },[{crystal:'east'},{crystal:'west'}]);

const reception=measurement('西の水晶に頼みます。西の係がいないとき、窓口で許しが出ないとき、両方そろったときで、頼みがどこまで届くか調べよう。',
  [['staff','西の水晶を扱う係',{no:'いない',yes:'いる'}],['permit','窓口の許し',{yes:'ある',no:'ない'}]],({staff,permit})=>{
    const result=deviceBridgeRun('portable','B',permit==='yes',staff==='yes');
    return [['止まった場所',{denied:'窓口の許し','no-driver':'西の水晶を扱う係',lit:'なし'}[result.status]],
      ['水晶',result.lit?'点いた':'消えたまま']];
  },[{staff:'no',permit:'yes'},{staff:'yes',permit:'no'},{staff:'yes',permit:'yes'}]);

const start=()=>({connected:true,request:'none',returned:false,last:null});
function act(s,a){
  let next=s;
  let last;
  if(a==='reset')return {...start(),note:'札を預かる前に戻しました。'};
  if(a==='send'&&s.connected&&s.request==='none'){
    next={...s,request:'working'};
    last='係が札を預かり、点灯を始めた';
  }else if(a==='disconnect'){
    next={...s,connected:false};
    last='水晶を外し、新しい頼みを止めた';
  }else if(a==='cancel'&&!s.connected&&s.request==='working'){
    next={...s,request:'stopping'};
    last='中止を頼んだ';
  }else if(a==='notice'&&s.request==='stopping'){
    next={...s,request:'stopped'};
    last='係から止まった知らせが届いた';
  }else if(a==='notice'&&s.request==='working'){
    next={...s,request:s.connected?'lit':'stopped'};
    last=s.connected?'点灯の知らせが届いた':'点灯できなかった知らせが届いた';
  }else if(a==='return'&&['lit','stopped'].includes(s.request)&&!s.returned){
    next={...s,returned:true};
    last='札を返した';
  }else{
    const replies={send:s.connected?'すでに頼みを預かっている':'窓口は新しい頼みを受け付けていない',
      cancel:'中止できる頼みがない',notice:'処理中の頼みがなく、新しい知らせはない',
      return:s.returned?'札はすでに返した':'まだ札を返せない'};
    last=replies[a];
  }
  return {...next,last,note:last+'。'};
}

const removal={
  prompt:'点灯を頼んだあと、途中で水晶を外して中止を頼みます。止まった知らせの前に札を返せるか試して記そう。それから、知らせを受け取って札を返すところまで進めてね。',
  controls:{send:'点灯を頼む',disconnect:'水晶を外す',cancel:'中止を頼む',notice:'係の知らせを受け取る',return:'預かった札を返す',reset:'札を預かる前に戻す'},
  start,send:act,
  read:s=>[['窓口',s.connected?'受付中':'受付を止めた'],['札',s.returned?'返した':s.request==='none'?'まだ預かっていない':'預かっている'],['返事',s.last??'まだ頼んでいない']],
  checks:{'中止を頼んだだけでは札を返せない':s=>s.request==='stopping'&&s.last==='まだ札を返せない',
    '止まった知らせの後に札を返した':s=>s.request==='stopped'&&s.returned},
};

const timing=measurement('もう一度点灯を頼み、知らせが届いてから水晶を外す場合と、先に外して止まった知らせを受け取る場合を比べよう。どちらも、係が使い終えた札を一度だけ返します。',
  [['timing','知らせが来る時期',{early:'水晶を外す前',late:'水晶を外した後'}]],({timing})=>{
    const actions=timing==='early'?['send','notice','disconnect','return']:['send','disconnect','cancel','notice','return'];
    const state=actions.reduce(act,start());
    return [['結果',state.request==='lit'?'灯りが点いた':'点灯の途中で止まった'],['係から受け取った知らせ',actions.filter(a=>a==='notice').length+'回'],
      ['札',state.returned?'返した':'預かったまま']];
  },[{timing:'early'},{timing:'late'}]);

const conditions=changingConditions([lighting,reception,timing]);
const events=playEvents([removal]);
const at=i=>i===2?events:conditions;
const pos=i=>[0,1,0,2][i];
export const workshopCrystalOrders={
  'workshop-send-one-request-to-different-machines':{
    prompts:[lighting.prompt,reception.prompt,removal.prompt,timing.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
