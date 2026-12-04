import {adiabaticGround} from './adiabatic-lantern.js';
import {applyBellGate} from './bell-gates.js';
import {swapBranch,swapCorrect,swapCorrelations} from './entanglement-swap.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const concise=value=>Number(value.toFixed(6));
const pct=value=>Number((100*value).toFixed(3))+'%';
const sealTools={shared:'二人だけの印をそろえる道具',author:'書いた人を照らす道具',notice:'知らせを包み、変わっていないか読む道具'};
const jobs={agree:'受け取る人と同じ門の印を用意したい',verify:'誰が書いた知らせか確かめたい',hide:'中身を隠し、開く前に元の知らせか確かめたい'};
const uses={agree:'shared',verify:'author',hide:'notice'};
const sealPurpose=measurement('渡す相手と印をそろえる仕事、書いた人を確かめる仕事、知らせを封じる仕事があります。道具を一つずつ合わせ、何ができるかを調べてね。',
  [['job','頼まれた仕事',jobs],['tool','使う道具',sealTools]],({job,tool})=>{
    const ok=uses[job]===tool;
    return [['仕事を引き受けられるか',ok?'用意できる':'この道具では足りない'],['この道具がすること',sealTools[tool]]];
  },[{job:'agree',tool:'shared'},{job:'verify',tool:'author'},{job:'hide',tool:'notice'}]);
const sealRecords={
  shared:{offered:1088,opened:32,message:'同じ相手の鍵で確認した'},
  author:{size:3309,message:'同じ文で印が合った'},
};
const fixtureSeal=measurement('別の工房で試した知らせの帳面です。同じ相手に渡したときと、相手や中身が食い違ったときの記録を一枚ずつ確認しよう。',
  [['check','見る記録',{shared:'二人だけの印をそろえる',author:'書いた人の印を照らす'}],
    ['example','帳面の例',{good:'照合した相手と元の文',bad:'違う相手か、変わった文'}]],({check,example})=>{
    const good=example==='good',record=sealRecords[check];
    if(check==='shared'){
      return [['送った包みの大きさ',record.offered],['受け取り側で開けた印の大きさ',record.opened],
        ['帳面の確認',good?record.message:'二人の印が違い、知らせを使わなかった']];
    }
    return [['書いた人の印の大きさ',record.size],['帳面の確認',good?record.message:'文と印が合わず受け取らなかった']];
  },['shared','author'].flatMap(check=>['good','bad'].map(example=>({check,example}))));
const migrateSeal=measurement('港の案内札は毎日取り替えます。封を長く保つ帳面と、受取りの道具が古い宛先もあります。先に試す便を選び、受取先の用意ができてから新しい封を届けよう。',
  [['parcel','届ける便',{daily:'今日だけの案内',kept:'何年か預ける帳面'}],['there','受取先の道具',{old:'前までの道具だけ',ready:'新しい封も点検済み'}]],({parcel,there})=>{
    return [['封を確かめる順',parcel==='kept'?'先に調べる':'保管の短い便は次'],
      ['試した便',there==='ready'?'同じ封を両側で確認した':'受取先と道具がそろわなかった']];
  },[{parcel:'kept',there:'old'},{parcel:'kept',there:'ready'},{parcel:'daily',there:'ready'}]);

const towerLinks={both:'西も東もつなぐ',west:'西と中央だけつなぐ',east:'東と中央だけつなぐ'};
const prepareTower=measurement('中央の塔は、西へ渡した光と、東へ渡した光の片方ずつを預かります。西か東の片方だけ届いたとき、中央でいくつそろうか数えよう。',
  [['link','光をつないだ場所',towerLinks]],({link})=>{
    const copies=[link!=='east',link!=='west'].filter(Boolean).length;
    return [['中央にそろった光',copies],['中央の見方',copies===2?'二つを一緒に読める':'もう片方を待つ']];
  },Object.keys(towerLinks).map(link=>({link})));
const symbols={s0:'○○',s1:'○●',s2:'●○',s3:'●●'};
const towerCorrection={none:'そのまま',x:'東の印を入れ替える',z:'東の光の向きを逆にする',both:'東の印と向きを両方変える'};
const correctionBits={s0:'00',s1:'01',s2:'10',s3:'11'};
const handTowers=measurement('中央の塔が読んだ二つの印が届きました。東に置く門を替え、まっすぐと斜めのガラスで西と同じ印が出るようにそろえよう。',
  [['symbol','中央の便で届いた印',symbols],['gate','東の光にすること',towerCorrection]],({symbol,gate})=>{
    const branch=swapBranch(correctionBits[symbol]);
    const corrected=swapCorrect(branch.vector,gate==='x'||gate==='both',gate==='z'||gate==='both');
    const {zz,xx}=swapCorrelations(corrected);
    return [['その印が出る割合',pct(branch.probability)],['まっすぐに見ると同じ印',pct((1+zz)/2)],
      ['斜めに見ると同じ印',pct((1+xx)/2)],['二つの塔の光',zz>.999&&xx>.999?'そろった':'まだ違う']];
  },[{symbol:'s0',gate:'none'},{symbol:'s1',gate:'x'},{symbol:'s2',gate:'z'},{symbol:'s3',gate:'both'}]);
const waitTowers=measurement('左右の光が両方届いたら、中央で二つを読みます。うまく届く割合を合わせ、一度試す場合と、失敗したら三度までやり直す場合を比べよう。',
  [['attempt','試せる回数',{'1':'一回','3':'三回'}],['hold','片方の光を預かれる時間',{long:'東の光を待てる',short:'東が来る前に消える'}]],({attempt,hold})=>{
    const chance=hold==='long'?.8*.75*.5:0;
    return [['一回で両端がそろう割合',pct(chance)],['用意した回数のうちに一度はそろう割合',pct(1-(1-chance)**Number(attempt))]];
  },[{attempt:1,hold:'long'},{attempt:3,hold:'long'},{attempt:3,hold:'short'}]);

const valleySections={'0':'はじめ','0.5':'ちょうど半分','1':'おわり'};
const gapValley=measurement('谷の重みを時間をかけて変えます。はじめとおわりは差が大きいけれど、途中では二つの高さがどれほど近づくか調べよう。',
  [['section','重みを変えたところ',valleySections]],({section})=>{
    const data=adiabaticGround('zero',Number(section));
    return [['低い高さ',concise(data.ground)],['次の高さ',concise(data.excited)],['二つの高さの差',concise(data.gap)]];
  },Object.keys(valleySections).map(section=>({section})));
function followValley(time){
  const count=1000,dt=time/count;
  let ar=Math.SQRT1_2,br=Math.SQRT1_2,ai=0,bi=0;
  for(let index=0;index<count;index++){
    const z=(index+.5)/count,x=1-z,r=Math.hypot(x,z);
    const c=Math.cos(r*dt),s=Math.sin(r*dt)/r;
    [ar,ai,br,bi]=[c*ar-s*(z*ai+x*bi),c*ai+s*(z*ar+x*br),
      c*br-s*(x*ai-z*bi),c*bi+s*(x*ar-z*br)];
  }
  return ar*ar+ai*ai;
}
const valleyTimes={'0.1':'一目盛りの十分の一','1':'一目盛り','8':'八目盛り','16':'十六目盛り'};
const timeValley=measurement('重みを変え始めてから終わるまでの長さを替えます。谷の中で同じように重みを移し、どちらの場所に着きやすいか見比べよう。',
  [['time','変えるのにかける長さ',valleyTimes]],({time})=>{
    const p=followValley(Number(time));
    return [['低い場所に光が出る割合',pct(p)],['もう片方へ出る割合',pct(1-p)]];
  },Object.keys(valleyTimes).map(time=>({time})));
const valleyUses=measurement('谷二つの高さを見分ける模型と、二つの印を合わせる門があります。早く動かした谷とゆっくり動かした谷、門で合わせ直した光を比べよう。',
  [['tool','光の変え方',{quick:'谷の重みをすぐ変える',steady:'谷の重みをゆっくり変える',gate:'光を合わせ直す門を一度通る'}]],({tool})=>{
    const output=tool==='gate'?applyBellGate([Math.SQRT1_2,0,Math.SQRT1_2,0],'ha')[0]**2:followValley(tool==='quick'?.1:8);
    return [['求める光が出る割合',pct(output)],['帳面に書く条件',tool==='gate'?'合わせ直す門を一つ使った':'谷の経路と、変える時間を決めた']];
  },[{tool:'quick'},{tool:'steady'},{tool:'gate'}]);

const upkeep={repair:'傷んだ部品を替える',replace:'道具を新しくする'};
const years={'1':'一年','3':'三年','6':'六年'};
const maintenance={repair:[45,100,12],replace:[130,70,40]};
function upkeepCost(plan,year,coefficient,durable='yes'){
  const [cost,power,materials]=maintenance[plan];
  const replacements=plan==='repair'&&durable==='no'?Math.ceil(year/2):1;
  return {cost:cost*replacements+power*year*.3,emissions:materials*replacements+power*year*coefficient,
    use:power*year,prepared:materials*replacements,replacements};
}
const amountUpkeep=measurement('今の道具を直す代金と、新しい道具の代金を比べます。どちらも同じ仕事を続け、使った力の代金を足して、年数で変わる合計を見よう。',
  [['plan','使う道具',upkeep],['year','同じ仕事を続ける年数',years]],({plan,year})=>{
    const result=upkeepCost(plan,Number(year),.4);
    return [['使った力の量',result.use],['道具と使う力の代金',concise(result.cost)+'枚']];
  },[{plan:'repair',year:1},{plan:'repair',year:3},{plan:'replace',year:3},{plan:'replace',year:6}]);
const localPower={'0.4':'力を作るたびに煙が多く出る', '0.1':'力を作るときの煙が少ない'};
const airUpkeep=measurement('新しい部品を作るときと、工房で力を使うときに出る煙を、別々に数えます。力を作る場所を変えたら、煙の少ない方も変わるかな。',
  [['plan','使う道具',upkeep],['power','工房に届く力',localPower]],({plan,power})=>{
    const result=upkeepCost(plan,3,Number(power));
    return [['部品を作る時の煙の目安',result.prepared],['三年の煙の目安',concise(result.emissions)]];
  },['repair','replace'].flatMap(plan=>[.4,.1].map(power=>({plan,power}))));
const finishUpkeep=measurement('三年間で代金は160枚、煙の目安は140までと決めました。取り替えた部品が三年もたず、二年で直し直すときも、約束を守れるか比べよう。',
  [['plan','使う道具',upkeep],['durable','部品がもつ期間',{yes:'三年は動く',no:'直した部品は二年で止まる'}]],({plan,durable})=>{
    const result=upkeepCost(plan,3,.4,durable);
    return [['部品や道具を買う回数',result.replacements],['代金',concise(result.cost)+'枚'],['煙の目安',concise(result.emissions)],
      ['二つの上限',result.cost<=160&&result.emissions<=140?'どちらも守れた':'選び方を見直す']];
  },[{plan:'repair',durable:'yes'},{plan:'replace',durable:'yes'},{plan:'repair',durable:'no'}]);

export const workshopTowersAndRenewal={
  'workshop-choose-the-new-seal-for-each-message':changingConditions([sealPurpose,fixtureSeal,migrateSeal]),
  'workshop-join-the-light-pairs-between-three-towers':changingConditions([prepareTower,handTowers,waitTowers]),
  'workshop-change-the-valley-slowly-to-find-the-lowest-place':changingConditions([gapValley,timeValley,valleyUses]),
  'workshop-mend-or-replace-the-guilds-machine':changingConditions([amountUpkeep,airUpkeep,finishUpkeep]),
};
