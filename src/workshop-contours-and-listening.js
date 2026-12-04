import {inpaintValues} from './image-inpaint.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const lineParts={bottom:[[0,0],[1,0]],right:[[1,0],[1,1]],top:[[1,1],[0,1]],left:[[0,1],[0,0]]};
const partNames={bottom:'下',right:'右',top:'上',left:'左'};
const samePoint=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function endOf(rim){
  return rim.length?lineParts[rim.at(-1)][1]:[0,0];
}
function loopClosed(rim){return rim.length===4&&samePoint(endOf(rim),[0,0]);}
function drawLines(rim){
  return workshopCanvasPicture('つないだ線を上から見た形',ctx=>{
    ctx.strokeStyle='#597569';ctx.lineWidth=4;
    for(const part of rim){
      const [first,last]=lineParts[part];
      ctx.beginPath();ctx.moveTo(124+first[0]*72,130-first[1]*72);ctx.lineTo(124+last[0]*72,130-last[1]*72);ctx.stroke();
    }
    ctx.fillStyle='#8d5740';ctx.fillRect(122,128,5,5);
  });
}
const closeContour={
  prompt:'短い線を同じ端でつなぎます。下の線を置いたら、隣の端まで届く線を足して一周してね。向かい側の線を先に選んだ場合も試そう。',
  controls:{bottom:'下の線を足す',right:'右の線を足す',top:'上の線を足す',left:'左の線を足す',clear:'線を外す'},
  start:()=>({rim:[],failed:false}),
  send(state,action){
    if(action==='clear')return {rim:[],failed:false,note:'線を外しました。'};
    const canAdd=!state.rim.includes(action)&&samePoint(endOf(state.rim),lineParts[action][0]);
    return canAdd?{rim:[...state.rim,action],failed:false,note:'同じ端に線をつないだ。'}:
      {...state,failed:true,note:'この端からはその線につながらない。'};
  },
  read:s=>[['つないだ線',s.rim.map(part=>partNames[part]).join('、')||'なし'],['輪郭',loopClosed(s.rim)?'閉じた':'開いたまま'],
    ['線を足した結果',s.failed?'端がつながらない':'つながる端を確かめた']],
  draw:s=>drawLines(s.rim),
  checks:{'端が違う線をつなげないことを確かめる':s=>s.rim.length===1&&s.failed,'四つの線が閉じることを確かめる':s=>loopClosed(s.rim)},
};
const cleanEmblem={tile:[1,1,1,1,1,1,1,1,1],ring:[1,1,1,1,0,1,1,1,1]};
function markEmblem(shape,view){
  if(view==='coarse')return shape.map((n,i)=>i===4?1:n);
  if(view==='hidden')return shape.map((n,i)=>i===1?'?':n);
  return shape;
}
function ringFacts(values){
  return [['濃い枠の数',values.filter(value=>value===1).length],['囲まれた空白',values[4]===0&&[1,3,5,7].every(i=>values[i]===1)?'一か所':'見えなかった'],
    ['上の端の見え方',values[1]==='?'?'一部が見えない':'つながっている']];
}
function shadeGrid(values,caption){
  return workshopCanvasPicture(caption,ctx=>{
    values.forEach((value,i)=>{
      ctx.fillStyle=value==='?'?'#be9869':value?'#4c695f':'#eee1c7';
      ctx.fillRect(110+i%3*32,29+Math.floor(i/3)*34,29,31);
    });
  });
}
const shapeLook=measurement('三つずつの同じ大きさの札ですが、色を全部ぬった札と、真ん中を空けた札を見比べよう。外側の大きさを調べ、真ん中に空白が囲まれたか記録してね。',
  [['shape','見る札',{tile:'全部をぬった札',ring:'輪をぬった札'}]],({shape})=>
    [['まわりの大きさ','横3、縦3'],...ringFacts(cleanEmblem[shape])],[{shape:'tile'},{shape:'ring'}],
    ({shape})=>shadeGrid(cleanEmblem[shape],'札の濃い場所と真ん中の空き'));
const lessDetail=measurement('輪を写すときに粗い枠を使うと真ん中が埋まることがあります。上を隠した札も試し、見えないときは答えに必要な部分をもう一度確かめよう。',
  [['view','札の写し方',{clear:'全体が見える',coarse:'粗い枠へ写した',hidden:'端が手で隠れた'}]],({view})=>
    [...ringFacts(markEmblem(cleanEmblem.ring,view)),['見分けた結果',view==='clear'?'真ん中の空いた札':'確かめるところが残った']],
  [{view:'clear'},{view:'coarse'},{view:'hidden'}],({view})=>shadeGrid(markEmblem(cleanEmblem.ring,view),'写しに見えた札'));
const linkedContour=playEvents([closeContour]),observedContour=changingConditions([shapeLook,lessDetail]);
function bothViews(forwards,later,firstLength){
  const select=stage=>stage<firstLength?[forwards,stage]:[later,stage-firstLength];
  return {
    prompts:[...forwards.prompts,...later.prompts],
    start(stage){const [mode,index]=select(stage);return mode.start(index);},
    controls(stage){const [mode,index]=select(stage);return mode.controls(index);},
    apply(state,action,stage){const [mode,index]=select(stage);return mode.apply(state,action,index);},
    view(state,stage){const [mode,index]=select(stage);return mode.view(state,index);},
    complete(stage,state){const [mode,index]=select(stage);return mode.complete(index,state);},
    pending(stage,state){const [mode,index]=select(stage);return mode.pending(index,state);},
    picture(stage,state){const [mode,index]=select(stage);return mode.picture?.(index,state);},
  };
}

const originalMosaic=[4,4,9,4,4];
const noiseLevels={little:'少しだけ色を散らす',much:'大きく色を散らす'};
function scramble(amount,repair){
  const noise=[1,-1,1,-1,1].map(v=>v*(amount==='little'?1:3));
  const seen=originalMosaic.map((v,i)=>v+noise[i]);
  if(!repair)return seen;
  return seen.map((v,i)=>(v+seen[Math.max(0,i-1)]+seen[Math.min(i+1,seen.length-1)])/3);
}
const alterMosaic=measurement('見本の模様を写し、わざと濃さを少し変えます。周りの色を少しずつ混ぜて戻す試しもして、絵がどこまで元どおりか見よう。',
  [['amount','濃さを変える量',noiseLevels],['restore','調べる段階',{noise:'写しに乱れを加えたあと',average:'周りの濃さを一度混ぜたあと'}]],({amount,restore})=>{
    const result=scramble(amount,restore==='average');
    const error=result.reduce((sum,value,i)=>sum+(value-originalMosaic[i])**2,0);
    return [['色の並び',result.map(x=>Number(x.toFixed(2))).join('、')],['見本との差を二乗して足した数',Number(error.toFixed(2))]];
  },['little','much'].flatMap(amount=>['noise','average'].map(restore=>({amount,restore}))));
const restoreCandidates={a:[8,5],b:[10,3],contrast:[7,3]};
const compareMosaic=measurement('修復の案が三つ届きました。まだ残っている二色の濃さは9と4です。残っている色との差を数え、同じだけ合う案を一つに決められるか見よう。',
  [['candidate','修復の案',{a:'明るさ8と5',b:'明るさ10と3',contrast:'明るさ7と3'}]],({candidate})=>{
    const selected=restoreCandidates[candidate];
    const sq=[9,4].map((value,i)=>(value-selected[i])**2);
    return [['残ったところの差を二乗した数',sq.join('、')],['二か所の合計',sq.reduce((a,b)=>a+b,0)]];
  },Object.keys(restoreCandidates).map(candidate=>({candidate})));
const showMosaic=measurement('中央の二枠が欠けた絵を展示します。周りの色から何度か埋めてみても、欠けた場所は元から見えていたとは言えません。札にどこを直したか残そう。',
  [['step','補う回数',{0:'補う前',2:'二回',6:'六回'}]],({step})=>{
    const values=inpaintValues('edge',Number(step));
    return [['補った二か所の濃さ',[values[12],values[13]].map(x=>Number(x.toFixed(4))).join('、')],['分けて残した記録','元の23枠と、欠けを補った2枠']];
  },[0,2,6].map(step=>({step})));

const sampleRate=8000,beatLength=1400;
const examples={mina:'ミナ役の「荷が来た」の見本',yuri:'ユリ役の「荷が来た」の見本',bell:'呼び鈴の見本',covered:'呼び鈴と話し声が重なった見本'};
function notesToWave(chords){
  return Float32Array.from({length:chords.length*beatLength},(_,i)=>{
    const position=i%beatLength;
    const envelope=Math.min(position/48,(beatLength-position)/48,1);
    return chords[Math.floor(i/beatLength)].reduce((sum,[frequency,volume])=>sum+volume*Math.sin(2*Math.PI*frequency*position/sampleRate),0)*envelope;
  });
}
function audioExample(scene){
  const voice=base=>[[[280,.085],[base,.06]],[[520,.085],[base,.06]]];
  const models={mina:voice(120),yuri:voice(200),bell:[[[900,.12]],[[900,.12]]],covered:[voice(120)[0],[[900,.12],[520,.015]]]};
  return notesToWave(models[scene]);
}
async function playWaveform(samples){
  const audio=new AudioContext();
  try{
    await audio.resume();
    const buffer=audio.createBuffer(1,samples.length,sampleRate);
    buffer.getChannelData(0).set(samples);
    const player=audio.createBufferSource();
    player.buffer=buffer;
    player.connect(audio.destination);
    const ended=new Promise(resolve=>player.onended=resolve);
    player.start();
    await ended;
  }finally{
    if(audio.state!=='closed')await audio.close();
  }
}
function soundPicture(samples,caption){
  return {...workshopCanvasPicture(caption,ctx=>{
    ctx.strokeStyle='#46635a';ctx.lineWidth=1.3;
    ctx.beginPath();
    for(let i=0;i<278;i++){
      const sample=samples[Math.floor(i*samples.length/278)];
      const x=21+i,y=76-200*sample;
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.stroke();
  }),listen:()=>playWaveform(samples)};
}
function frequencyEnergy(block,hz){
  let re=0,im=0;
  for(let i=0;i<block.length;i++){
    const angle=2*Math.PI*hz*i/sampleRate;
    re+=block[i]*Math.cos(angle);
    im+=block[i]*Math.sin(angle);
  }
  return 2*Math.hypot(re,im)/block.length;
}
const strongest=(range,frequencies)=>frequencies.reduce((a,b)=>frequencyEnergy(range,a)>frequencyEnergy(range,b)?a:b);
function soundFacts(scene){
  const wave=audioExample(scene),first=wave.subarray(0,beatLength),second=wave.subarray(beatLength);
  const bellCount=[first,second].filter(block=>frequencyEnergy(block,900)>.06).length;
  const tokens=[first,second].map(block=>frequencyEnergy(block,280)>.04?'荷':frequencyEnergy(block,520)>.04?'が来た':'聞き取れない');
  const firstHasWord=tokens[0]!=='聞き取れない';
  const allWords=tokens.every(token=>token!=='聞き取れない');
  const speaker=allWords&&firstHasWord?(strongest(first,[120,200])===120?'ミナ役':'ユリ役'):'確認中';
  return {wave,bellCount,tokens,allWords,speaker};
}
const whatToHear=measurement('二人が同じ知らせを言ったときと、鈴だけが鳴ったときの音を比べます。声、ことば、誰の声かを、調べる道具ごとに分けてね。音は見本の音の印で表しています。',
  [['example','読む音',{mina:examples.mina,yuri:examples.yuri,bell:examples.bell}],['ask','調べること',{event:'何が鳴ったか',words:'何の知らせか',speaker:'誰の見本か'}]],({example,ask})=>{
    const result=soundFacts(example);
    return [['この道具で分かったこと',ask==='event'?(result.bellCount?'呼び鈴':'話し声の見本'):ask==='words'?
      (result.allWords?result.tokens.join(''):'話し声のことばはない'):result.speaker]];
  },['mina','yuri','bell'].flatMap(example=>['event','words','speaker'].map(ask=>({example,ask}))),
  ({example})=>soundPicture(audioExample(example),'選んだ音の見本の強さ'));
const listenFeatures=measurement('同じ音でも、鈴の強さ、ことばの順、誰の見本らしいかで残す印が違います。ミナ役とユリ役の音を切り替え、帳面に出る印を視てね。',
  [['example','読む音',{mina:examples.mina,yuri:examples.yuri,bell:examples.bell}],['ask','見比べる印',{bell:'鈴の音の数',words:'前と後のことば',tone:'見本を聞き分ける低い音'}]],({example,ask})=>{
    const r=soundFacts(example);
    const value=ask==='bell'?r.bellCount:ask==='words'?r.tokens.join('、'):r.speaker==='確認中'?'声を表す印がそろわない':strongest(r.wave.subarray(0,beatLength),[120,200]);
    return [['残した印',value]];
  },[{example:'bell',ask:'bell'},{example:'mina',ask:'words'},{example:'mina',ask:'tone'},{example:'yuri',ask:'tone'}]);
const hearMissing=measurement('鈴がことばと重なった音を調べます。鈴は聞こえても、ことばの後ろが分かりません。分かったものと、もう一度聞きたいものを分けよう。',
  [['example','読む音',{clear:examples.mina,covered:examples.covered}]],({example})=>{
    const r=soundFacts(example==='clear'?'mina':'covered');
    return [['呼び鈴の鳴った区間',r.bellCount],['聞き取れたことば',r.tokens.join('、')],['声の主',r.speaker]];
  },[{example:'clear'},{example:'covered'}],({example})=>soundPicture(audioExample(example==='clear'?'mina':'covered'),'声の見本と呼び鈴を分けて読む'));

const armPress=measurement('人形の指を同じ位置へ曲げても、品物が無ければ指先は何にも触れません。指の位置と触れた印を、同じ場所で別に調べよう。',
  [['stand','人形の前',{present:'台に品物を置いた',empty:'台を空けた'}],['finger','指の位置',{'3':'3まで曲げる','1':'1まで曲げる'}]],({stand,finger})=>{
    const contact=stand==='present'&&Number(finger)>=3;
    return [['指の曲がった位置',finger],['先の印',contact?'触れた':'何も触れていない']];
  },[{stand:'present',finger:3},{stand:'empty',finger:3},{stand:'present',finger:1}]);
const touchMaps={bottom:[0,0,1,1],left:[1,0,1,0]};
function pressurePicture(data,mode){
  return workshopCanvasPicture(mode==='full'?'触れた場所を写した札':'触れた数だけの札',ctx=>{
    if(mode==='number'){
      ctx.fillStyle='#59604f';ctx.font='30px sans-serif';ctx.fillText(String(data.reduce((a,b)=>a+b,0)),152,91);
      return;
    }
    data.forEach((value,i)=>{
      ctx.fillStyle=value?'#4c695f':'#eee1c7';ctx.fillRect(121+i%2*39,40+Math.floor(i/2)*42,37,38);
    });
  });
}
const movePressure=measurement('人形の指先に四つの印があります。下の二つを押した場合と、左の二つを押した場合で、押した場所を写すか、数だけを記すか選ぼう。',
  [['press','押し方',{bottom:'下の二枠を押す',left:'左の二枠を押す'}],['mode','札の書き方',{full:'押した場所を写す',number:'いくつ押したかだけ記す'}]],({press,mode})=>{
    const cells=touchMaps[press];
    return [['押した枠の数',cells.reduce((a,b)=>a+b,0)],['札で分かる場所',mode==='number'?'場所は分からない':press==='bottom'?'下の横一列':'左の縦一列']];
  },['bottom','left'].flatMap(press=>['full','number'].map(mode=>({press,mode}))),
  ({press,mode})=>pressurePicture(touchMaps[press],mode));
const lanternPositions={left:[0,1],right:[1,2]};
function lampNotes(side,mode){
  return mode==='space'?lanternPositions[side].map(i=>[220,330,440][i]):lanternPositions[side].map(()=>330);
}
const turnTones=measurement('光った場所を音で知らせます。数だけを伝える場合と、左・真ん中・右で音の高さを変える場合で、二つの灯りの違いが聞き分けられるか試そう。',
  [['lamp','光った場所',{left:'左と真ん中',right:'真ん中と右'}],['mode','音に変える決まり',{space:'場所ごとに高さを変える',count:'光った数だけ同じ音を鳴らす'}]],({lamp,mode})=>{
    const notes=lampNotes(lamp,mode);
    return [['音の順',notes.map(value=>({220:'低い音',330:'中くらいの音',440:'高い音'}[value])).join('、')],['出した音の数',notes.length]];
  },['left','right'].flatMap(lamp=>['space','count'].map(mode=>({lamp,mode}))),
  ({lamp,mode})=>soundPicture(notesToWave(lampNotes(lamp,mode).map(note=>[[note,.11]])),'灯りの位置を音にした記録'));

export const workshopContoursAndListening={
  'workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile':bothViews(linkedContour,observedContour,1),
  'workshop-compare-generated-repairs-with-the-details-that-survived':changingConditions([alterMosaic,compareMosaic,showMosaic]),
  'workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately':changingConditions([whatToHear,listenFeatures,hearMissing]),
  'workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones':changingConditions([armPress,movePressure,turnTones]),
};
