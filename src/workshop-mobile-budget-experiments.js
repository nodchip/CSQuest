import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const readNumber=n=>String(Number(n.toFixed(2)));
const bundles={single:1,half:5,together:10};
const sending={
  prompt:'波の記録は十件。仕掛けを一回起こすのに力が3目盛り、記録一件を運ぶのに0.1目盛りかかります。一件ずつ、十件まとめて、五件ずつで送って比べよう。',
  controls:{single:'一件ずつ送る',half:'五件ずつ二束にする',together:'十件で一束にする',try:'十件を送り、起こした回数を数える'},
  start:()=>({bundle:1,result:null}),
  send(s,a){
    if(a!=='try')return {bundle:bundles[a],result:null,note:'一度に運ぶ控えの数を替えた。'};
    const sizes=[];
    for(let remaining=10;remaining>0;remaining-=s.bundle)sizes.push(Math.min(remaining,s.bundle));
    const effort=sizes.reduce((sum,size)=>sum+30+size,0)/10;
    return {...s,result:{sizes,effort},note:'束の数と控えの数から、使った力を数えた。'};
  },
  read:s=>[['一度に送る控え',s.bundle+'件'],['仕掛けを起こした回数',s.result?s.result.sizes.length+'回':'未確認'],
    ['使った力',s.result?readNumber(s.result.effort)+'目盛り':'未確認']],
  draw:s=>s.result?workshopCanvasPicture('左から順に送った束。縦に積んだ印が束に入っている記録です。',ctx=>{
    ctx.fillStyle='#a16a2f';
    for(const [i,size] of s.result.sizes.entries()){
      const x=24+i*28;
      ctx.strokeStyle='#4d736a';
      ctx.strokeRect(x-4,142-size*11,24,size*11+5);
      for(let row=0;row<size;row++)ctx.fillRect(x,142-row*11,16,6);
    }
  }):undefined,
  checks:{'一件ずつ送り、起こす回数を数える':s=>s.bundle===1&&s.result?.sizes.length===10,
    '十件を一束にして力を測る':s=>s.bundle===10&&s.result?.sizes.length===1,
    '五件ずつの二束も試す':s=>s.bundle===5&&s.result?.sizes.length===2},
};

const alert={
  prompt:'束はちょうど一秒ごとに出ます。すぐ届けたい知らせは、発生から四分の一秒が締め切りです。束に入れて出す場合と、急ぐ知らせだけを別に出す場合で時間を測ろう。知らせが来る時刻も替えてね。',
  controls:{split:'急ぐ知らせだけを別に出す',bundle:'急ぐ知らせも次の束に入れる',
    early:'鐘が鳴ってすぐに知らせが来る',late:'次の鐘の直前に知らせが来る',send:'知らせが出るまでの時間を測る'},
  start:()=>({separate:false,arrival:50,delay:null}),
  send(s,a){
    if(a==='send'){
      const delay=s.separate?120:1000-s.arrival+20;
      return {...s,delay,note:'知らせが来た時刻から、港の札に出るまでを測った。'};
    }
    const updates={split:{separate:true},bundle:{separate:false},early:{arrival:50},late:{arrival:950}};
    return {...s,...updates[a],delay:null,note:'知らせが来る時刻か、出す道を替えた。'};
  },
  read:s=>[['知らせの送り方',s.separate?'急ぐ分は別の道':'次の束に入れる'],['知らせが来た時刻',readNumber(s.arrival/1000)+'秒'],
    ['知らせが出るまで',s.delay===null?'未確認':readNumber(s.delay/1000)+'秒'],
    ['四分の一秒の約束',s.delay===null?'未確認':s.delay<=250?'間に合った':'間に合わなかった']],
  checks:{'鐘のすぐ後に来た知らせが、次の束では遅れると確かめる':s=>!s.separate&&s.arrival===50&&s.delay>250,
    '急ぐ知らせだけ別に出し、最初の条件で時間を測る':s=>s.separate&&s.arrival===50&&s.delay!==null&&s.delay<=250,
    '知らせが来る時刻も替え、別の道で間に合うか調べる':s=>s.separate&&s.arrival===950&&s.delay!==null&&s.delay<=250},
};

const life={
  prompt:'時刻を問い合わせ、返事が来たら写しに取ります。昼の便を選んで申し込み、一度札をしまおう。開き直したときに時刻は戻り、申し込みは送り直されないことを調べてね。',
  controls:{ask:'港に時刻を尋ねる',fetch:'港から届いた時刻を写す',choose:'昼の便を選ぶ',send:'昼の便の申し込みを送る',
    close:'案内札をしまう',reopen:'案内札を開き直す',confirm:'港からの受付の返事を受け取る',reset:'最初の札に戻す'},
  start:()=>({display:'empty',copy:null,selection:null,submitted:0,booking:'empty',open:true,reopened:false}),
  send(s,a){
    if(a==='reset')return life.start();
    if(a==='close')return {...s,open:false,display:'empty',reopened:false,note:'控えは手帳に残して、案内札をしまった。'};
    if(a==='reopen')return {...s,open:true,display:s.copy?'read':'empty',reopened:!s.open,note:'手帳の控えを出した。申し込みは送り直していない。'};
    if(a==='confirm'){
      if(s.booking!=='pending')return {...s,note:'返事を待っている申し込みがない。'};
      return {...s,booking:'done',note:'港で受け付けたという返事が来た。'};
    }
    if(!s.open)return {...s,note:'先に案内札を開こう。'};
    if(a==='ask')return {...s,display:'loading',note:'港へ問い合わせた。時刻が届くのを待つ。'};
    if(a==='fetch'){
      if(s.display!=='loading')return {...s,note:'先に港に問い合わせよう。'};
      return {...s,copy:'今朝の時刻 09:10',display:'read',note:'時刻を読み、手帳に写した。'};
    }
    if(a==='choose')return {...s,selection:'昼の便',note:'昼の便を選んだ。まだ申し込んでいない。'};
    if(!s.selection||s.booking!=='empty')return {...s,note:'便を選ぶか、前の申し込みの返事を待とう。'};
    return {...s,submitted:s.submitted+1,booking:'pending',note:'昼の便に申し込んだ。受付の返事はまだ来ていない。'};
  },
  read:s=>[['案内札',s.open?'開いている':'しまった'],['時刻',s.display==='loading'?'問い合わせ中':s.display==='read'?s.copy:'まだ表示していない'],
    ['選んだ便',s.selection??'まだない'],['申し込み',({empty:'まだ送っていない',pending:'返事を待っている',done:'受け付けられた'})[s.booking]],
    ['送った申し込み',s.submitted+'件']],
  checks:{'問い合わせている間を確かめる':s=>s.display==='loading',
    '時刻を受け取って写す':s=>s.display==='read'&&s.copy!==null&&!s.reopened,
    '案内札をしまっても、申し込みの返事はまだ来ていないと確かめる':s=>!s.open&&s.booking==='pending',
    '開き直し、時刻が戻っても申し込みを送り直さないと確かめる':s=>s.reopened&&s.display==='read'&&s.submitted===1,
    '港の返事が届いたあとにだけ受付済みと確かめる':s=>s.booking==='done'},
};

const modes={first:'控えを持たない案内札',second:'控えを持って歩く案内札'};
const two={
  prompt:'同じ形の案内札が二つあります。片方には昨日の写しを残しました。港への連絡を切って読み比べよう。写しのない札にも昨日の記録を用意し、連絡をつなぎ直した場合も試してね。',
  controls:{first:'広場で使う案内札を読む',second:'持ち歩く案内札を読む',cache:'広場の札にも昨日の写しを用意する',
    cut:'港との連絡を止める',connect:'港との連絡をつなぎ直す',read:'この札で時刻を確かめる',reset:'最初の二枚に戻す'},
  start:()=>({mode:'first',connected:true,cached:false,result:null}),
  send(s,a){
    if(a==='reset')return two.start();
    if(a==='read'){
      const result=s.connected?'今朝の時刻 09:10':s.mode==='second'||s.cached?'昨日の写し 08:50':'連絡がなく、写しもない';
      return {...s,result,note:'道具と連絡の条件に合わせて時刻を読んだ。'};
    }
    const settings={first:{mode:'first'},second:{mode:'second'},cache:{cached:true},cut:{connected:false},connect:{connected:true}};
    return {...s,...settings[a],result:null,note:'案内札か連絡の状態を替えた。'};
  },
  read:s=>[['案内札',s.mode==='first'&&s.cached?'写しを用意した広場の札':modes[s.mode]],
    ['港との連絡',s.connected?'つながっている':'途絶えている'],['時刻',s.result??'未確認']],
  checks:{'連絡が途絶え、写しのない広場の札は時刻を読めないと確かめる':s=>s.mode==='first'&&s.result==='連絡がなく、写しもない',
    '手元に写しがある持ち歩く札は読めると確かめる':s=>s.mode==='second'&&s.result==='昨日の写し 08:50',
    '広場の札にも写しを用意し、連絡のない間に読めるか試す':s=>s.mode==='first'&&s.result==='昨日の写し 08:50',
    '連絡が戻ったら今朝の時刻を読み直す':s=>s.connected&&s.result==='今朝の時刻 09:10'},
};

export const workshopMobileBudgetExperiments={
  'workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline':playEvents([sending,alert]),
  'workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice':playEvents([life,two]),
};
