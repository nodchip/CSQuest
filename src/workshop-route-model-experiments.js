import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const measurement={manual:null,approx:{distance:40,uncertainty:180},precise:{distance:40,uncertainty:20},far:{distance:200,uncertainty:25}};
const locating={
  prompt:'場所を使わずに港を探そう。次は、おおまかな場所、よく分かる場所、分かっていても港から遠い場所で、案内が何を勧めるか比べてね。',
  controls:{manual:'場所は使わない',approx:'大まかな場所だけを使う',precise:'近くで場所がよく分かる場面にする',
    far:'港から離れた所で場所がよく分かる場面にする',look:'どの港を案内できるか調べる'},
  start:()=>({mode:'manual',answer:null}),
  send(s,a){
    if(a!=='look')return {mode:a,answer:null,note:'使える場所の情報を替えた。'};
    const reading=measurement[s.mode];
    const answer=!reading?'名前で港を選べる':reading.uncertainty>100?'東の港、西の港を候補にする':
      reading.distance+reading.uncertainty<=120?'東の港を提案する':'近隣の港から選ぶ';
    return {...s,answer,note:reading?'東の港までの距離と、場所がずれるかもしれない範囲を調べた。':'場所を使わずに選べる港の名前を出した。'};
  },
  read(s){
    const reading=measurement[s.mode];
    return [['東の港までの目安',reading?reading.distance+'m':'場所を使っていない'],
      ['場所の誤差の目安',reading?reading.uncertainty+'m':'—'],['案内',s.answer??'未確認']];
  },
  checks:{'場所を使わず、名前で港を選べることを確かめる':s=>s.mode==='manual'&&s.answer!==null,
    '大まかな場所から一つには決めないと確かめる':s=>s.mode==='approx'&&s.answer!==null,
    '近くて場所が確かなときは東の港を提案する':s=>s.mode==='precise'&&s.answer!==null,
    '場所が確かでも遠いときは近隣の港を候補にする':s=>s.mode==='far'&&s.answer!==null},
};

const harbors={east:{label:'東の港',today:'09:10',old:'08:45'},west:{label:'西の港',today:'09:35',old:'08:50'}};
const timetable={
  prompt:'どの港へ行くか選んだら、その港の札を使って時刻を取り寄せよう。東と西で読み比べ、連絡が切れたときの控えも確かめてね。',
  controls:{east:'東の港の札を選ぶ',west:'西の港の札を選ぶ',
    cut:'港との連絡を止める',restore:'港との連絡をつなぎ直す',fetch:'選んだ港の時刻を読む'},
  start:()=>({port:null,connected:true,result:null}),
  send(s,a){
    if(a==='fetch'){
      if(!s.port)return {...s,note:'港の札を選んでから時刻を読もう。'};
      const harbor=harbors[s.port];
      const request=s.connected?{port:s.port}:null;
      const result={request,times:request?harbors[request.port].today:harbor.old};
      return {...s,result,note:s.connected?'選んだ港の札の番号だけを知らせた。':'つながらなかったので、手元にある昨日の写しを開いた。'};
    }
    return {...s,...(a in harbors?{port:a}:{connected:a==='restore'}),result:null,note:'読む港か、連絡の状態を替えた。'};
  },
  read:s=>[['選んだ港',harbors[s.port]?.label??'まだ選んでいない'],['問い合わせの内容',!s.result?'未確認':s.result.request?'選んだ港の札の番号だけ':'送らなかった'],
    ['読む時刻',!s.result?'未確認':harbors[s.port].label+' '+s.result.times+(s.result.request?'、今朝の知らせ':'、昨日の写し')]],
  checks:{'東の札を使い、今朝の時刻を受け取る':s=>s.port==='east'&&s.result?.request!=null,
    '西の札に替え、同じ方法で西の時刻を受け取る':s=>s.port==='west'&&s.result?.request!=null,
    'つながらないときは西の写しを昨日のものとして読む':s=>s.port==='west'&&s.result?.request===null},
};

const pier={across:0,forward:4};
const project=yaw=>160+80*Math.tan(Math.atan2(pier.across,pier.forward)-yaw*Math.PI/180);
const aiming={
  prompt:'桟橋は見張り窓の正面にあります。まず窓の真ん中に印を置き、そのまま窓を右に振って確かめよう。次に、窓の向きに合わせて印を動かす仕掛けで、ずれをもう一度測ってね。',
  controls:{straight:'窓を正面に戻す',turn:'窓を右へ25°振る',fixed:'印を窓の真ん中に貼る',
    anchor:'桟橋の位置に印を結び付ける',look:'窓から見て桟橋と印を比べる'},
  start:()=>({yaw:0,anchored:false,result:null}),
  send(s,a){
    if(a==='look'){
      const target=project(s.yaw),mark=s.anchored?target:160;
      return {...s,result:{target,mark,gap:Math.round(Math.abs(target-mark))},note:'窓に見える桟橋と、案内の印の位置を測った。'};
    }
    const settings={straight:{yaw:0},turn:{yaw:25},fixed:{anchored:false},anchor:{anchored:true}};
    return {...s,...settings[a],result:null,note:'窓の向きか、印を置く場所を替えた。'};
  },
  read:s=>[['窓の向き',s.yaw===0?'正面':'右へ25°'],['印を置く所',s.anchored?'桟橋に合わせる':'窓の真ん中'],
    ['桟橋とのずれ',s.result?s.result.gap+'目盛り':'未確認']],
  draw:s=>s.result?workshopCanvasPicture('見張り窓の模型。下の橋が桟橋、上の矢印が案内の印です。',ctx=>{
    const {target,mark}=s.result;
    ctx.fillStyle='#cee4e1';ctx.fillRect(22,26,276,120);
    ctx.strokeStyle='#456958';ctx.strokeRect(22,26,276,120);
    ctx.fillStyle='#684f3e';ctx.fillRect(target-19,105,38,12);ctx.fillRect(target-13,117,4,14);ctx.fillRect(target+9,117,4,14);
    ctx.fillStyle='#a04425';
    ctx.beginPath();
    ctx.moveTo(mark-10,70);ctx.lineTo(mark+10,70);ctx.lineTo(mark,90);ctx.closePath();ctx.fill();
  }):undefined,
  checks:{'正面を向くと印と桟橋がそろうと確かめる':s=>s.yaw===0&&!s.anchored&&s.result?.gap===0,
    '同じ印のまま窓を振ると桟橋からずれると確かめる':s=>s.yaw!==0&&!s.anchored&&s.result?.gap>0,
    '窓を振ったまま、桟橋と印をそろえる':s=>s.yaw!==0&&s.anchored&&s.result?.gap===0},
};

const guideText='広場から川沿いを北へ、石の桟橋';
const losing={
  prompt:'窓が使える間は、桟橋を見つけて印を出します。暗くして桟橋が見えなくなったらどうなるかな。窓で景色を写すのをやめて、文字と地図の案内を開いてね。',
  controls:{look:'窓で桟橋が分かるか調べる',dark:'灯りを消して暗くする',lamp:'灯りを戻す',
    deny:'景色を写す道具を使わない',allow:'景色を写す道具を今回だけ使う',guide:'文字と地図の案内を読む'},
  start:()=>({camera:true,light:true,mark:null,alternative:false}),
  send(s,a){
    if(a==='look'){
      const mark=!s.camera?'印は出さない':s.light?'桟橋を指した':'位置が分からず印を止めた';
      return {...s,mark,note:s.camera&&s.light?'桟橋が分かったので、印を出した。':'今の場所は分からないので、前の印を使わなかった。'};
    }
    if(a==='guide')return {...s,alternative:true,note:'窓で景色を写さず、桟橋までの地図と言葉を読んだ。'};
    const settings={dark:{light:false},lamp:{light:true},deny:{camera:false},allow:{camera:true}};
    return {...s,...settings[a],mark:null,alternative:false,note:'窓の条件を替えた。'};
  },
  read:s=>[['景色を写す道具',s.camera?'今回だけ使う':'使わない'],['窓の印',s.mark??(s.camera?'未確認':'印は出さない')],
    ['別の案内',s.alternative?guideText:'まだ開いていない']],
  draw:s=>s.alternative?workshopCanvasPicture('地図の下が広場、上が石の桟橋。川に沿って北へ歩きます。',ctx=>{
    ctx.fillStyle='#b7d8d7';
    ctx.fillRect(165,13,57,145);
    ctx.strokeStyle='#895b35';
    ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(111,131);ctx.lineTo(142,105);ctx.lineTo(142,40);ctx.lineTo(181,40);ctx.stroke();
    ctx.fillStyle='#23463c';ctx.fillRect(100,124,14,14);ctx.fillRect(174,33,14,14);
    ctx.fillText('広場',64,137);ctx.fillText('石の桟橋',81,39);
  }):undefined,
  checks:{'見張り窓で、桟橋の場所が分かると確かめる':s=>s.mark==='桟橋を指した',
    '暗さで見えなくなり、古い印が消えると確かめる':s=>s.mark==='位置が分からず印を止めた',
    '景色を写さずに桟橋までの案内を読む':s=>!s.camera&&s.alternative},
};

export const workshopRouteModelExperiments={
  'workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api':playEvents([locating,timetable]),
  'workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide':playEvents([aiming,losing]),
};
