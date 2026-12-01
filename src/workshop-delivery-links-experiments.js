import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const links={
  cord:{reach:20,energy:0},
  hall:{reach:30,energy:3},
  relay:{reach:8,energy:1},
  touch:{reach:.05,energy:0},
};
const linkNames={cord:'常設の線',hall:'館内に届く合図',relay:'近くの中継台へ送る合図',touch:'札をかざして読む印'};
const linkField=['link','つなぎ方',linkNames];
const stations={
  lamp:{distance:2,cord:true,hall:true,relay:false,purpose:'state'},
  meter:{distance:18,cord:false,hall:true,relay:false,purpose:'state'},
  token:{distance:.02,cord:false,hall:false,relay:false,purpose:'identity'},
  box:{distance:5,cord:false,hall:true,relay:true,purpose:'state'},
};
function connect(location,link){
  if(location.purpose==='identity')return link==='touch'?'札の名前が読めた':'札の印を読めない';
  if(link==='touch')return '札の印を読む方法では、離れた道具へ知らせを送れない';
  if(!location[link])return 'この場所では使えない';
  return location.distance<=links[link].reach?'知らせが届いた':'届く距離を超えている';
}
function routePicture(stages){
  const colors={ok:[124,191,138],cut:[226,102,92],wait:[142,147,158]};
  const columns=stages.length*5+1;
  const pixels=Array.from({length:columns*5},(_,i)=>{
    const x=i%columns,y=Math.floor(i/columns),state=stages[Math.min(stages.length-1,Math.floor(x/5))];
    if(y===2||((y===1||y===3)&&x%5===0))return colors[state];
    return [39,50,65];
  });
  return colorGrid(pixels,columns,'緑は知らせが届いた区間。赤はそこで止まった区間。灰色はまだ送っていない区間。',15);
}
function relayStatus({local,outside}){
  const near=local==='on',far=near&&outside==='on';
  return {near,far,route:[near?'ok':'cut',!near?'wait':far?'ok':'cut']};
}
const tools=changingConditions([
  measurement('机の灯り、持ち歩く測り道具、物の名前を示す札を用意しました。それぞれの場所へ合図を送るか、すぐ近くで札を読みます。道具に合わないつなぎ方も試しましょう。',
    [['station','つなぐ物',{lamp:'線が来ている机の灯り',meter:'別の部屋へ持ち歩く測り道具',token:'かざして読む札'}],linkField],
    ({station,link})=>[['試した結果',connect(stations[station],link)]],
    [{station:'lamp',link:'cord'},{station:'meter',link:'cord'},{station:'meter',link:'hall'},
      {station:'meter',link:'touch'},{station:'token',link:'touch'}],
    ({station,link})=>routePicture([['知らせが届いた','札の名前が読めた'].includes(connect(stations[station],link))?'ok':'cut'])),
  measurement('箱から中継台へ知らせを届け、中継台から館の外へ渡します。二つの区間を片方ずつ止めて、どこに控えを置けるか、箱の蓋をその場で動かせるかを確かめましょう。',
    [['local','箱から中継台',{on:'通る',off:'途切れる'}],['outside','中継台から館の外',{on:'通る',off:'途切れる'}]],
    settings=>{
      const {near,far}=relayStatus(settings);
      return [['中継台の控え',near?'受領の記録あり':'未着'],['館の外',far?'届け済み':'未着'],
        ['あとで送る控え',far?'なし':near?'中継台に残る':'箱に残る'],['その場の蓋','開け閉めできる']];
    },[{local:'on',outside:'on'},{local:'on',outside:'off'},{local:'off',outside:'on'}],settings=>routePicture(relayStatus(settings).route)),
]);

function delivery({link,gateway}){
  const location={...stations.box,distance:gateway==='far'&&link==='relay'?15:5};
  const connected=connect(location,link)==='知らせが届いた';
  return {connected,energy:connected?30*links[link].energy:0};
}
function receipt({policy,known}){
  const ledger=new Map(known==='yes'?[[31,1]]:[]);
  if(policy==='repeat')return {count:2,notice:'箱をもう一度動かした'};
  if(!ledger.has(31))return {count:null,notice:'確認できるまで止める'};
  return {count:ledger.get(31),notice:'番号31の控えを送り直した'};
}
const dispenser=changingConditions([
  measurement('線を引けない場所に、木の札を一枚ずつ渡す箱を置きます。今日の知らせは30回です。館全体に届く道と、近くの中継台を使う道で、届けるのに必要な力を比べましょう。中継台を遠くへ離した場合も試します。',
    [linkField,['gateway','中継台との距離',{near:'同じ部屋にある',far:'別の部屋にある'}]],settings=>{
      const {connected,energy}=delivery(settings);
      return [['知らせ',connected?'30回届いた':'届けられない'],['知らせを送る力の目盛り',connected?energy:'送れなかったので比べられない']];
    },[{link:'hall',gateway:'near'},{link:'relay',gateway:'near'},{link:'relay',gateway:'far'}],
    settings=>routePicture([delivery(settings).connected?'ok':'cut'])),
  measurement('箱は31番の頼まれごとで札を一枚出しましたが、受け取りの返事が来ません。箱を動かし直す場合と、控えを送り直す場合で、札が何枚出るか比べましょう。箱の控えが読めない場合も試します。',
    [['policy','返事が来ないとき',{repeat:'箱をもう一度動かす',ledger:'箱の控えをたしかめる'}],
      ['known','札を出した記録',{yes:'一枚出した控えがある',unknown:'控えを読めない'}]],settings=>{
      const {count,notice}=receipt(settings);
      return [['札を出した枚数',count===null?'不明':count+'枚'],['箱が次にしたこと',notice]];
    },[{policy:'repeat',known:'yes'},{policy:'ledger',known:'yes'},{policy:'ledger',known:'unknown'}]),
]);

export const workshopDeliveryLinksExperiments={
  'workshop-connect-workshop-objects-by-the-link-that-fits-their-location':tools,
  'workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation':dispenser,
};
