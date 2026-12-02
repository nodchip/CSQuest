import {changingConditions,measurement} from './workshop-measurements.js';

const platforms={
  arm:{reach:2,lift:3,carry:0,read:false},
  cart:{reach:0,lift:0,carry:5,read:false},
  reader:{reach:0,lift:0,carry:0,read:true},
};
const jobs={
  lift:{distance:2,weight:2,verb:'箱を持ち上げた'},
  carry:{distance:4,weight:0,verb:'棚に札を届けた'},
  read:{distance:0,weight:0,verb:'台の印を読み取った'},
};
const platform=measurement('台には持ち上げる箱と読む印があります。棚まで札も届けたいそうです。それぞれの仕事に道具を置き、動かしてみよう。',
  [['job','仕事',{lift:'台の箱を上げる',carry:'棚へ札を運ぶ',read:'台の印を読む'}],
   ['tool','道具',{arm:'台に据えた腕',cart:'荷車',reader:'台の読み取り器'}]],
  ({job,tool})=>{
    const {reach,lift,carry,read}=platforms[tool],{distance,weight,verb}=jobs[job];
    const moved=job==='lift'?Math.min(reach,distance):job==='carry'?Math.min(carry,distance):0;
    const finished=job==='lift'?moved===distance&&lift>=weight:job==='carry'?moved===distance:read;
    const why={lift:'箱をつかんで上げられない',carry:'棚まで札が届かない',read:'印を読み取れない'};
    return [['届いた距離',moved+'目盛り'],['仕事の結果',finished?verb:why[job]]];
  },
  [{job:'lift',tool:'arm'},{job:'carry',tool:'arm'},{job:'carry',tool:'cart'},{job:'read',tool:'reader'}]);

const floor=measurement('荷車を別の部屋へ移すことになりました。部屋の先には荷台があり、止める合図から荷台までは五目盛りです。床と速さを替えて、減速して止まるまでの距離を比べよう。',
  [['floor','床',{dry:'乾いた板',slick:'つるつるの板'}],
   ['pace','一刻に進む距離',{4:'四目盛り',2:'二目盛り'}]],
  ({floor,pace})=>{
    const brake=floor==='dry'?2:1;
    let speed=Number(pace),distance=0;
    while(speed>0){distance+=speed;speed=Math.max(0,speed-brake);}
    // Reserve the last two marks as space between the cart and the loading bench.
    return [['止まるまで',distance+'目盛り'],['荷台とのすき間',distance>=5?'荷台に当たる':5-distance+'目盛り'],
      ['止めるための余裕',distance<=3?'二目盛り分を確保できた':'二目盛り分を確保できない']];
  },
  [{floor:'dry',pace:2},{floor:'slick',pace:4},{floor:'slick',pace:2}]);

const ways={
  device:{time:3,space:12,connects:true},
  desk:{time:5,space:27,connects:false},
};
const deadline=measurement('荷車は、床を測り始めてから八つ数えるうちに車輪へ知らせを送ります。からくり箱には二十四枚の札しか入りません。書き方と、別の仕事が箱を使っている時間を替えて、間に合うか試そう。',
  [['tool','組み方',{device:'荷車に載せる小さな仕掛け',desk:'机の図を何度も試す仕掛け'}],
   ['load','先に入った仕事',{idle:'なし',busy:'四つ数える間、待つ'}]],
  ({tool,load})=>{
    const {time,space,connects}=ways[tool],dispatch=2+time+(load==='busy'?4:0)+1;
    const reason=space>24?'札が箱に収まらない':dispatch>8?'知らせが間に合わない':'車輪に知らせが届いた';
    return [['知らせを出すまでの見積もり',dispatch+'刻み'],['必要な札',space+'枚'],
      ['車輪へ知らせを渡す仕掛け',connects?'あり':'なし'],['荷車で使ったとき',reason]];
  },
  [{tool:'device',load:'idle'},{tool:'device',load:'busy'},{tool:'desk',load:'idle'}]);

const reports={ready:{distance:80,age:1},late:{distance:80,age:4},missing:null};
const trial=measurement('机の図には棚まで四目盛りと書いてあります。一方で、床係は細かい目盛りで知らせます。細かい二十目盛りが机の一目盛りです。新しい知らせだけを受け取り、目盛りをそろえる場合と、そのまま読む場合を比べよう。',
  [['source','知らせの出どころ',{desk:'机の図',ready:'床係の新しい知らせ',late:'床係の古い知らせ',missing:'床係から知らせが来ない'}],
   ['bridge','目盛りの扱い',{convert:'机の目盛りにそろえる',raw:'書かれた数のまま読む'}]],
  ({source,bridge})=>{
    const report=reports[source];
    const distance=source==='desk'?4:report&&report.distance/(bridge==='convert'?20:1);
    const fresh=source==='desk'||(report&&report.age<=2);
    const move=fresh?distance:0,overshoot=Math.max(0,move-4);
    const result=!fresh?'その場で止まって知らせを待つ':overshoot?'棚を越す指示が出た':'棚までの指示が出た';
    return [['受け取った距離',distance===null?'知らせなし':distance+'目盛り'],['進めると判断した距離',move+'目盛り'],['試した結果',result]];
  },
  [{source:'desk'},{source:'ready',bridge:'raw'},{source:'ready',bridge:'convert'},{source:'late',bridge:'convert'},{source:'missing',bridge:'convert'}]);

export const workshopRobotPlatformAndToolsExperiments={
  'workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move':changingConditions([platform,floor]),
  'workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation':changingConditions([deadline,trial]),
};
