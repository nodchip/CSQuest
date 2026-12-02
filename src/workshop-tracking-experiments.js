import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const recording={
  prompt:'三人が順に谷を渡る場面を演じます。ミナは歩いて止まり、トワは車いすで向きを変え、スイは杖を使います。道を広げ、足だけを見ている道具に別の道具も足そう。',
  controls:{wide:'通路をふさいでいる台を寄せる',narrow:'台を通路の脇に戻す',
    wheel:'車輪を横から写す道具を足す',staff:'杖先を床の近くから写す道具を足す',reset:'道具を最初の配置に戻す',try:'三人に試しに演じてもらう'},
  start:()=>({wide:false,wheel:false,staff:false,result:null}),
  send(s,a){
    if(a==='reset')return recording.start();
    if(a==='try'){
      const results=['足取りが残った',
        !s.wide?'通路で車いすを回せない':s.wheel?'車輪と腕の動きが残った':'車輪の動きが控えに残らない',
        s.staff?'小さな歩幅と杖の動きが残った':'足取りだけで、杖の動きが残らない'];
      return {...s,result:results,note:'三人が選んだ動きと、控えに残った動きを照らし合わせた。'};
    }
    const updates={wide:{wide:true},narrow:{wide:false},wheel:{wheel:true},staff:{staff:true}};
    return {...s,...updates[a],result:null,note:'舞台と写す道具の位置を変えた。'};
  },
  read:s=>[['通路',s.wide?'段差なく広く取った':'道具の台が通路に出ている'],
    ['写すもの',['足',...(s.wheel?['車輪']:[]),...(s.staff?['杖']:[])].join('、')],
    ['ミナ',s.result?.[0]??'未確認'],['トワ',s.result?.[1]??'未確認'],['スイ',s.result?.[2]??'未確認'],
    ['残せた演技',s.result?(1+Number(s.wide&&s.wheel)+Number(s.staff))+'人':'未確認']],
  checks:{'最初の通路ではトワが車いすを回せないと確かめる':s=>s.result!==null&&!s.wide,
    '通路を広げたあとも、足だけを見る道具では車輪を写せないと確かめる':s=>s.result!==null&&s.wide&&!s.wheel,
    '車輪と杖も見える場所に道具を置いて三人の動きを残す':s=>s.result!==null&&s.wide&&s.wheel&&s.staff},
};

const agreement={
  prompt:'三人とも今度の芝居の稽古には参加したいそうです。スイは衣装に印を付けず、途中で休みたいと話しています。別の芝居で動きの写しを使いたいという頼みも来ました。',
  controls:{rest:'休む時間を入れ、衣装に道具を付けず外から写す',tight:'三人を続けて撮り、衣装に印を付ける',
    separate:'別の芝居で使ってよいか、一人ずつ尋ねる',session:'今度の芝居で使う相談だけする',try:'一日の稽古の進み方を確かめる'},
  start:()=>({rest:false,separate:false,result:null}),
  send(s,a){
    if(a==='try'){
      const available=s.rest?3:2;
      // Meena approves both uses, Towa approves the current play only, Sui wants more details.
      const sharing=s.separate?'ミナ':'まだ尋ねていない';
      return {...s,result:{available,sharing},note:'誰が稽古に参加でき、どの写しを渡せるか控えた。'};
    }
    const updates={rest:{rest:true},tight:{rest:false},separate:{separate:true},session:{separate:false}};
    return {...s,...updates[a],result:null,note:'次の稽古の予定を組み直した。'};
  },
  read:s=>[['稽古の準備',s.rest?'休憩を入れ、外から写す':'続けて撮り、衣装に印を付ける'],
    ['別の芝居の相談',s.separate?'一人ずつ尋ねる':'今度の芝居の相談だけ'],['スイ',!s.result?'未確認':s.rest?'外から写し、途中で休める':'今の予定では参加できない'],
    ['稽古できる人',s.result?s.result.available+'人':'未確認'],
    ['別の芝居に渡せる写し',s.result?.sharing??'未確認'],
    ['返事',s.result&&s.separate?'ミナはよい。トワは今度の芝居だけ。スイは詳しいことを聞いてから。':'別の芝居については保留']],
  checks:{'休みや装着具の代案がない予定を試す':s=>s.result?.available===2,
    '稽古を組み直し、三人が出られるようにする':s=>s.result?.available===3&&!s.separate,
    '別の芝居で使える写しを、本人に尋ねて確かめる':s=>s.result?.available===3&&s.separate},
};
const viewing={
  prompt:'人形に前へ進んで振り向き、ひざを曲げて手を握ってもらいます。頭の向きだけを見る仕掛けから始めて、何を記録できるか調べよう。',
  controls:{head:'頭の位置を測る道具を足す',body:'胴とひざを見る道具を足す',hand:'手と指を見る道具を足す',walk:'人形を動かして写しを取る',reset:'頭の向きだけを見る仕掛けに戻す'},
  start:()=>({head:false,body:false,hand:false,recorded:null}),
  send(s,a){
    if(a==='reset')return viewing.start();
    if(a==='walk'){
      const recorded=['横を向いた',s.head?'前へ進んだ':'見えない',s.body?'ひざを曲げた':'見えない',s.hand?'握った':'見えない'];
      return {...s,recorded,note:'人形が動いた。道具で見えた動きだけを控えた。'};
    }
    return {...s,[a]:true,recorded:null,note:'見る道具を一つ足した。'};
  },
  read:s=>[['見るもの',['頭の向き',...(s.head?['頭の位置']:[]),...(s.body?['胴とひざ']:[]),...(s.hand?['指']:[])].join('、')],
    ...['頭の向き','頭の位置','胴とひざ','指'].map((name,i)=>[name,s.recorded?.[i]??'未確認'])],
  checks:{'頭の向きだけでは、前に進んだか分からないと確かめる':s=>s.recorded!==null&&!s.head&&!s.body&&!s.hand,
    '頭の前進を控え、胴と指の動きはまだ分からないと確かめる':s=>s.recorded!==null&&s.head&&!s.body&&!s.hand,
    'それぞれの道具で頭、ひざ、指を独立に見る':s=>s.recorded!==null&&s.head&&s.body&&s.hand},
};
const room={
  prompt:'人形に付けた小さな鏡は周りの目印を見ます。部屋に置く見張り台は、自分の灯りで人形の目印を照らして見ます。薄暗いときと幕が閉じたときを試し、目印を見失ったら揺れを感じる道具で何が補えるか確かめよう。',
  controls:{inside:'人形の鏡で部屋の目印を見る',outer:'部屋の見張り台から人形を見る',
    dim:'部屋の目印の灯りを消す',light:'部屋の目印を照らす',screen:'人形の前に幕を引く',clear:'幕を開ける',
    backup:'頭の揺れを感じる道具を足す',plain:'揺れを感じる道具を外す',watch:'人形が一歩動く間に測る'},
  start:()=>({inside:true,dim:false,screen:false,backup:false,result:null}),
  send(s,a){
    if(a==='watch'){
      const visible=s.inside?!s.dim:!s.screen;
      const position=visible?(s.inside?'部屋の目印から測れた':'見張り台から見える'):
        s.inside?'部屋の目印が見えない':'幕に隠れて見えない';
      const orientation=visible?'測れた':s.backup?'短い間だけ補った':'見えない';
      return {...s,result:{visible,position,orientation},note:visible?'向きと位置を両方測れた。':'見えなかった結果に印を付けた。'};
    }
    const updates={inside:{inside:true},outer:{inside:false},dim:{dim:true},light:{dim:false},screen:{screen:true},clear:{screen:false},backup:{backup:true},plain:{backup:false}};
    return {...s,...updates[a],result:null,note:'舞台か見る道具の条件を変えた。'};
  },
  read:s=>[['見る道具',s.inside?'人形の小さな鏡':'部屋の見張り台'],
    ['部屋の目印',s.dim?'暗い':'灯りがついている'],['幕',s.screen?'閉じている':'開いている'],
    ['揺れを感じる道具',s.backup?'つけた':'外した'],['位置',s.result?.position??'未確認'],['頭の向き',s.result?.orientation??'未確認']],
  draw:s=>s.result?workshopCanvasPicture('頭の鏡から壁の目印を見る場合と、見張り台から人形を見る場合を、横から描いた図。破線は遮られた視線です。',ctx=>{
    const sight=s.inside?[[168,74],[54,84]]:[[270,76],[168,74]];
    const line=(points,color,width,broken=false)=>{
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.setLineDash(broken?[7,6]:[]);
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for(const point of points.slice(1))ctx.lineTo(...point);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    line([[32,130],[291,130]],'#b4a589',3);
    ctx.fillStyle=s.dim?'#7b6e5e':'#d19736';
    ctx.fillRect(49,79,10,10);
    ctx.fillStyle='#28535a';
    ctx.fillRect(264,67,12,18);
    line([[270,85],[270,129]],'#28535a',4);
    if(s.screen)line([[221,42],[221,129]],'#9e6347',12);
    ctx.fillStyle='#28535a';
    ctx.beginPath();
    ctx.arc(168,74,10,0,2*Math.PI);
    ctx.fill();
    line([[168,86],[168,107],[177,129]],'#28535a',5);
    const blocked=s.result?.visible===false;
    line(sight,blocked?'#963e2a':'#346541',3,blocked);
  }):undefined,
  checks:{'部屋の目印の灯りを消し、人形の鏡が見失うと確かめる':s=>s.inside&&s.dim&&s.result?.visible===false,
    '同じ部屋で見張り台を使い、人形の位置を測る':s=>!s.inside&&s.dim&&s.result?.visible===true,
    '幕を閉め、見張り台でも人形を見失うと確かめる':s=>!s.inside&&s.screen&&!s.backup&&s.result?.visible===false,
    '目印を見失ったまま頭の向きだけ補う':s=>!s.inside&&s.screen&&s.backup&&s.result?.visible===false},
};
export const workshopTrackingExperiments={
  'workshop-plan-a-motion-recording-that-can-include-each-performer':playEvents([recording,agreement]),
  'workshop-choose-which-sensors-track-a-head-body-and-hand':playEvents([viewing,room]),
};
