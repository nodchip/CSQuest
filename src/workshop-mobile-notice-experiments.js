import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const names=['朝の渡し船','昼の渡し船','夕方の渡し船'];
const smallest=44;
function preview(width,stack,large){
  const glyph=large?17:10;
  const cardWidth=stack?width-20:Math.floor((width-20-14)/3);
  const capacity=Math.max(1,Math.floor((cardWidth-12)/glyph));
  const lines=names.map(name=>{
    const chars=[...name];
    if(!stack)return [chars.slice(0,capacity).join('')];
    return Array.from({length:Math.ceil(chars.length/capacity)},(_,i)=>chars.slice(i*capacity,(i+1)*capacity).join(''));
  });
  const fits=lines.every((line,i)=>line.join('')===names[i]);
  return {width,stack,large,lines,fits,cardWidth,cardHeight:stack?smallest:28};
}
function noticePicture(result){
  return workshopCanvasPicture('三枚の札の配置の模型。左から、または上から、朝・昼・夕方の順で並びます。',ctx=>{
    const {width,stack,large,lines,cardWidth,cardHeight}=result;
    const left=(ctx.canvas.width-width)/2;
    ctx.fillStyle='#e9dcc1';
    ctx.fillRect(left,8,width,160);
    ctx.font=(large?17:10)+'px sans-serif';
    for(const [i,text] of lines.entries()){
      const x=left+10+(stack?0:i*(cardWidth+7)),y=14+(stack?i*(cardHeight+6):0);
      ctx.fillStyle='#d5e3cd';
      ctx.strokeStyle='#35584f';
      ctx.fillRect(x,y,cardWidth,cardHeight);
      ctx.strokeRect(x,y,cardWidth,cardHeight);
      ctx.fillStyle='#253c34';
      for(const [line,part] of text.entries())ctx.fillText(part,x+6,y+19+line*17);
    }
  });
}
const layout={
  prompt:'小さな札に大きな字で三つの便を並べます。横一列で文字が収まるか確かめ、縦に並べ直そう。昼の便を選び、札をしまってから開き直してね。',
  controls:{inspect:'札の文字と押せる範囲を調べる',stack:'札を読む順に縦へ並べる',row:'札を横一列に戻す',
    large:'大きな字にする',small:'元の大きさの字にする',select:'昼の便を選ぶ',close:'案内札をしまう',reopen:'案内札をもう一度開く'},
  start:()=>({stack:false,large:true,selected:false,open:true,inspected:null,reopened:false}),
  send(s,a){
    if(a==='close')return {...s,open:false,reopened:false,note:'選んだ便を手帳に控えて、札をしまった。'};
    if(a==='reopen')return {...s,open:true,reopened:!s.open,note:'案内札を開いて、途中の選択を戻した。'};
    if(!s.open)return {...s,note:'案内札を開き直してから操作しよう。'};
    if(a==='inspect')return {...s,inspected:preview(160,s.stack,s.large),note:'並べた便の文字と札の大きさを測った。'};
    if(a==='select')return {...s,selected:true,reopened:false,note:'昼の便を選んだ。まだ申し込んでいない。'};
    const settings={stack:{stack:true},row:{stack:false},large:{large:true},small:{large:false}};
    return {...s,...settings[a],inspected:null,note:'札の並べ方か字の大きさを調整した。'};
  },
  read:s=>[['並べ方',s.stack?'縦':'横'],['字の大きさ',s.large?'大きい':'ふつう'],
    ['便の名前',s.inspected?(s.inspected.fits?'最後まで読める':'途中で切れる'):'未確認'],
    ['札の高さ',s.inspected?String(s.inspected.cardHeight):'未確認'],
    ['手元に残った選択',s.selected?'昼の便、まだ申し込んでいない':'まだ選んでいない'],['案内札',s.open?'開いている':'しまった']],
  draw:s=>s.inspected&&s.open?noticePicture(s.inspected):undefined,
  checks:{'大きな字と横並びで、名前が切れると確かめる':s=>!s.stack&&s.large&&s.inspected?.fits===false,
    '大きな字のまま縦に並べ、押す札も広げる':s=>s.stack&&s.large&&s.inspected?.fits&&s.inspected.cardHeight>=smallest,
    '昼の便を選び、札をしまってから開き直す':s=>s.stack&&s.selected&&s.reopened},
};

const permission={
  prompt:'東の港の時刻は名前を選ぶだけで読めます。近くの港を探すときだけ、旅人におおまかな場所を聞いてね。断られた場合と、場所を使ったあとに許可を取り消した場合も試そう。',
  controls:{manual:'自分で東の港を選ぶ',near:'近くの港を調べるため、おおまかな場所を尋ねる',
    deny:'場所を使わないと答える',allow:'今回だけおおまかな場所を使ってよいと答える',revoke:'場所を使う許可を取り消す'},
  start:()=>({consent:'none',prompting:false,place:null,position:null,decision:null}),
  send(s,a){
    if(a==='manual')return {...s,place:'east',note:'場所の許可を求めず、東の港の時刻を読んだ。'};
    if(a==='near')return {...s,prompting:true,decision:null,note:'何のために、おおまかな場所を使うか伝えた。'};
    if(a==='revoke')return {...s,consent:'revoked',prompting:false,place:null,position:null,decision:'revoked',note:'場所の控えを消した。港は引き続き手で選べる。'};
    if(!s.prompting)return {...s,note:'近くの港を探すときにだけ、場所を使うか尋ねる。'};
    if(a==='deny')return {...s,prompting:false,consent:'denied',position:null,place:s.place==='north'?null:s.place,decision:'denied',note:'場所を使わず、港を手で選べるようにした。'};
    return {...s,prompting:false,consent:'temporary',position:'北側',place:'north',decision:'allowed',note:'おおまかな場所だけを使い、近くの港を調べた。'};
  },
  read:s=>[['場所の許可',s.prompting?'目的を伝えて返事を待つ':({none:'まだ尋ねていない',temporary:'今回だけ',denied:'断られた',revoked:'取り消した'})[s.consent]],
    ['近くの港',s.decision==='allowed'?'北の港':s.decision==='denied'?'場所を使わず手で選べる':'未確認'],
    ['位置の控え',s.position??'残っていない'],['時刻',s.place==='east'?'東の港 09:10':s.place==='north'?'北の港 10:00':'未確認']],
  checks:{'場所を尋ねず、東の港を手で選ぶ':s=>s.consent==='none'&&!s.prompting&&s.place==='east',
    '場所の利用を断っても、手で選べるようにする':s=>s.decision==='denied'&&!s.prompting&&s.position===null,
    '今回だけ場所を使えるとき、近くの港を探す':s=>s.decision==='allowed'&&s.place==='north',
    '許可を取り消し、位置の控えを消してから東の港を選ぶ':s=>s.decision==='revoked'&&s.position===null&&s.place==='east'},
};

const departures=[550,680,885];
const showMinute=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const clock={
  prompt:'計算だけの机で、朝と最後の船が出たあとを試そう。次に古い時刻札につなぎ、計算は合っても札に出ないときは古い表示方法に切り替えてね。',
  controls:{early:'旅人が朝に来る',late:'旅人が最終便の後に来る',desk:'計算だけを机で試す',old:'古い時刻札で試す',
    new:'新しい時刻札で試す',fallback:'古い札にもある表示の仕掛けを使う',modern:'新しい表示の仕掛けを使う',try:'次に出る船を計算して試す'},
  start:()=>({minute:530,env:'desk',fallback:false,result:null}),
  send(s,a){
    if(a==='try'){
      const departure=departures.find(minute=>minute>=s.minute);
      const time=departure===undefined?'もう便がない':showMinute(departure);
      const display=s.env==='desk'?'計算だけを調べた':s.env==='old'&&!s.fallback?'古い札には新しい仕掛けの受け口がない':s.env==='old'?'古い札でも時刻を読めた':'新しい札で案内を読めた';
      return {...s,result:{time,display},note:'次の船を計算し、選んだ道具でどこまで確かめられるか控えた。'};
    }
    const settings={early:{minute:530},late:{minute:900},desk:{env:'desk'},old:{env:'old'},new:{env:'new'},fallback:{fallback:true},modern:{fallback:false}};
    return {...s,...settings[a],result:null,note:'旅人の時刻か、調べる道具を選び直した。'};
  },
  read:s=>[['試す道具',({desk:'計算机',old:'古い時刻札',new:'新しい時刻札'})[s.env]],['旅人が来た時刻',showMinute(s.minute)],
    ['次の便',s.result?.time??'未確認'],['札の表示',s.result?.display??'未確認']],
  checks:{'計算机で、朝に来た旅人の次の便を出す':s=>s.env==='desk'&&s.result?.time==='09:10',
    '計算机で、もう便がない場合を確かめる':s=>s.env==='desk'&&s.result?.time==='もう便がない',
    '古い札で新しい表示の仕掛けが使えないと確かめる':s=>s.env==='old'&&!s.fallback&&s.result?.time==='09:10',
    '古い札にもある仕掛けで、同じ時刻を出す':s=>s.env==='old'&&s.fallback&&s.result?.time==='09:10'},
};
const drill={
  prompt:'札をまねる台では、小さい画面を同じ条件で何度も試せます。字を折り返して最後まで読めるか調べよう。持ち歩く札では、歩いたときの揺れや電池をいつ調べるかも控えてね。',
  controls:{mock:'小さい札をまねる台を使う',actual:'持ち歩く札を選ぶ',wrap:'札を縦に並べ、字を折り返せるようにする',row:'字を横一列に戻す',try:'選んだ道具で試して控えを取る'},
  start:()=>({actual:false,wrap:false,result:null}),
  send(s,a){
    if(a==='try')return {...s,result:preview(160,s.wrap,true),note:s.actual?'持ち歩く札で別に測る項目を控えに書いた。':'同じ画面の条件で表示を試した。'};
    return {...s,...{mock:{actual:false},actual:{actual:true},wrap:{wrap:true},row:{wrap:false}}[a],result:null,note:'試す道具か、字の並べ方を変えた。'};
  },
  read:s=>[['確かめた条件',!s.result?'未確認':s.actual?'持ち歩く札、揺れと電池を調べる':'小さい札をまねる台、大きな字'],
    ['読める文字',!s.result?'未確認':s.result.fits?'最後まで読める':'案内の端が切れる'],
    ['揺れと電池',s.result&&s.actual?'持ち歩いて別に測る項目にした':'まだ測っていない']],
  draw:s=>s.result?noticePicture(s.result):undefined,
  checks:{'台で小さい画面に表示し、字が切れる条件を控える':s=>!s.actual&&s.result?.fits===false,
    '同じ画面で折り返し、字が読めると確かめる':s=>!s.actual&&s.result?.fits===true,
    '持ち歩く札では、画面のほかに測る項目があると控える':s=>s.actual&&s.result?.fits===true},
};

export const workshopMobileNoticeExperiments={
  'workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions':playEvents([layout,permission]),
  'workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app':playEvents([clock,drill]),
};
