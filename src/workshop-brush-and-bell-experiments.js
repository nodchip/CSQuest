import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {playBellPhrase} from './workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase.js';

const stroke=[[42,115],[95,49],[150,92],[209,62],[270,107]];
const drawing={
  prompt:'曲がった線を引くと、筆の通った五つの点が一度に届きます。重い描き直しは一拍に二回までです。点が届くたびに描く、最後の点だけ残す、全ての点をためて一度で描く、の三つを試そう。',
  controls:{each:'点が届くたびに描く',last:'最後の点だけ残す',batch:'全ての点をためて一度で描く',stroke:'五つの点を通る線を引く'},
  start:()=>({mode:'each',result:null,note:''}),
  send(state,action){
    if(action!=='stroke')return {mode:action,result:null,note:'描き方を替えた。'};
    const points=state.mode==='last'?stroke.slice(-1):stroke;
    const redraws=state.mode==='each'?points.length:1;
    return {...state,result:{points,redraws,frames:Math.ceil(redraws/2)},note:'五つの点を通る線を引いた。'};
  },
  read({result,note}){
    if(!result)return [['線','まだ引いていない'],['したこと',note]];
    return [['描くときに残った点',result.points.length+'点'],['描き直し',result.redraws+'回'],['描き終わるまで',result.frames+'拍'],['したこと',note]];
  },
  draw({result}){
    if(!result)return;
    return workshopCanvasPicture('試し台に残った筆の跡',ctx=>{
      ctx.strokeStyle='#315a50';ctx.lineWidth=4;ctx.beginPath();
      const [start,...rest]=result.points;
      ctx.moveTo(...start);for(const point of rest)ctx.lineTo(...point);ctx.stroke();
      ctx.fillStyle='#315a50';
      for(const [x,y] of result.points){ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();}
    });
  },
  checks:{
    '毎回描くと五つの点が残り、何拍か待つことを記す':s=>s.mode==='each'&&s.result!==null,
    '最後だけ残すと曲がったところが消えることを記す':s=>s.mode==='last'&&s.result!==null,
    '全部ためて描くと五つの点が残り、一拍で済むことを記す':s=>s.mode==='batch'&&s.result!==null,
  },
};

const placement={
  prompt:'飾りを一つ動かします。動かしている間は、軽い見本だけを更新します。置く場所を決めてから絵を仕上げ、取り消しを一度押して動かす前に戻るか確かめよう。',
  controls:{move:'飾りを右に一つ動かす',place:'ここに飾りを置いて仕上げる',undo:'一つ前の置き場所に戻す'},
  start:()=>({placed:0,preview:0,prior:[],undone:false,note:''}),
  send(state,action){
    if(action==='move')return {...state,preview:Math.min(3,state.preview+1),undone:false,note:'動かした飾りを軽い見本に映した。'};
    if(action==='place'){
      if(state.preview===state.placed)return {...state,note:'飾りの場所は変わっていない。'};
      return {...state,prior:[...state.prior,state.placed],placed:state.preview,undone:false,note:'置く場所を一回分の作業として残した。'};
    }
    if(!state.prior.length)return {...state,note:'取り消せる置き場所の変更がない。'};
    const placed=state.prior.at(-1);
    return {...state,placed,preview:placed,prior:state.prior.slice(0,-1),undone:true,note:'動かす前の置き場所に戻した。'};
  },
  read:({placed,preview,prior,note})=>[['見本の位置',preview],['仕上げた絵の位置',placed],['残した置き直し',prior.length+'回'],['したこと',note]],
  checks:{
    '見本だけ二つ右へ動いたところを記す':s=>s.preview===2&&s.placed===0,
    '仕上げた絵と取り消し一回分を記す':s=>s.placed===2&&s.prior.length===1,
    '一度取り消すと初めの位置に戻ることを記す':s=>s.undone&&s.placed===0&&s.preview===0,
  },
};

const hits=[1,3];
const matches=beats=>beats.length===2&&hits.every(beat=>beats.includes(beat));
function scorePicture(beats,volume){
  return {...workshopCanvasPicture('鐘と伴奏を鳴らす拍',ctx=>{
    ctx.fillStyle='#30291d';ctx.fillText('鐘',15,78);ctx.fillText('伴奏',15,118);
    for(let i=0;i<4;i++){
      const x=65+i*60;
      ctx.fillStyle='#30291d';ctx.fillText(i+1+'拍',x,42);
      ctx.fillStyle='#765433';if(i<3)ctx.fillRect(x,64,22,16);
      ctx.fillStyle='#315a50';if(beats.includes(i+1))ctx.fillRect(x,104,22,16);
    }
  }),listen:()=>playBellPhrase(beats,volume)};
}
const pattern={
  prompt:'高い鐘は一、二、三拍目に鳴り、四拍目は休みます。低い鐘を一拍目と三拍目だけに合わせます。鳴らす拍を一つずつ選び、休みに音が入った場合と、意図した二つの拍だけの場合を試そう。',
  controls:{one:'一拍目の低い鐘を入れる・外す',two:'二拍目の低い鐘を入れる・外す',
    three:'三拍目の低い鐘を入れる・外す',four:'四拍目の低い鐘を入れる・外す',play:'鐘を合わせて拍を確かめる'},
  start:()=>({beats:[],played:false,note:''}),
  send(state,action){
    if(action==='play')return {...state,played:true,note:matches(state.beats)?'低い鐘が一拍目と三拍目に合った。':state.beats.includes(4)?'休みの四拍目にも低い鐘が鳴る。':'出したい拍と、選んだ拍が違う。'};
    const beat=['one','two','three','four'].indexOf(action)+1;
    const beats=state.beats.includes(beat)?state.beats.filter(n=>n!==beat):[...state.beats,beat].sort((a,b)=>a-b);
    return {beats,played:false,note:'低い鐘を鳴らす拍を変えた。'};
  },
  read:({beats,note})=>[['高い鐘','1・2・3拍目'],['低い鐘',beats.length?beats.join('・')+'拍目':'まだ入れていない'],
    ['低い鐘が鳴り始める時刻',beats.length?beats.map(beat=>((beat-1)*0.5).toFixed(1)).join('・')+'秒':'—'],['したこと',note]],
  draw:({beats,played})=>played?scorePicture(beats,0.05):undefined,
  checks:{
    '休みの四拍目にも低い鐘が鳴ることを記す':s=>s.played&&s.beats.includes(4),
    '低い鐘が一拍目と三拍目だけに鳴ることを記す':s=>s.played&&matches(s.beats),
  },
};

const gains={loud:1,quiet:0.05};
const balance={
  prompt:'低い鐘を一拍目と三拍目に置けました。いつも通りに鳴らす高い鐘に、強い低音と小さな低音を重ねてみます。音を重ねたときの最大の見積もりと、強さの違いを見比べよう。',
  controls:{loud:'強い低音にする',quiet:'低音を小さくする',mix:'二つの鐘の強さを比べる'},
  start:()=>({level:'loud',mixed:false,note:''}),
  send:(state,action)=>action==='mix'?{...state,mixed:true,note:'鐘を重ねたときの強さを見積もった。'}:
    {level:action,mixed:false,note:'低い鐘の強さを替えた。'},
  read:({level,mixed,note})=>{
    if(!mixed)return [['鐘','まだ重ねていない'],['したこと',note]];
    const peak=0.09+gains[level];
    return [['低い鐘',gains[level].toFixed(2)],['音が重なるときの上限',peak.toFixed(2)],
      ['重ねた音',peak>1?'出せる範囲を越えるおそれがある':'範囲内で、高い鐘より低音を小さくできた']];
  },
  draw:({level,mixed})=>mixed?scorePicture(hits,gains[level]):undefined,
  checks:{
    '強い低音が重なると上限を越えうることを記す':s=>s.level==='loud'&&s.mixed,
    '拍を変えず、音を小さく重ねられたことを記す':s=>s.level==='quiet'&&s.mixed,
  },
};

export const workshopBrushAndBellExperiments={
  'workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes':playEvents([drawing,placement]),
  'workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase':playEvents([pattern,balance]),
};
