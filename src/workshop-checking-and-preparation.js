import {explore} from './workshop-one-worker-at-a-time.js';
import {allocate,meets} from './workshop-allocation-with-proof.js';
import {batch} from './workshop-four-design-questions.js';
import {storage} from './workshop-checks-at-the-boundary.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const condition=s=>changingConditions([s]);
const event=s=>playEvents([s]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const foundPeople=allow=>explore(allow).trace!==null;
const names={river:'川辺の札読み',hill:'丘の札読み'};
const verification=stages([
  condition(measurement('作業台に二人が入るか調べ、棚の荷を希望どおりに渡せるかも調べます。つないだ道具を動かすだけの場合と、台の状態や荷の条件を調べる場合を比べよう。',
    [['job','調べる仕事',{bench:'二人が作業台を使う',loads:'棚から荷を配る'}],
      ['method','点検の仕方',{connect:'札読みへの接続を試す',model:'作業台の状態をたどる',rule:'棚の数と希望を比べる'}]],({job,method})=>{
      if(job==='bench'&&method==='model')return [['点検の結果',foundPeople(true)?'二人が入る手順が見つかった':'二人が入る手順はなかった']];
      if(job==='loads'&&method==='rule'){
        const passes=[[4,7],[7,4]].every(([have,want])=>meets(have,want,allocate(have,want)));
        return [['点検の結果',passes?'棚が足りる日も不足する日も約束に合う':'荷の約束を見直す']];
      }
      const message=method==='connect'?(job==='bench'?'台の中に誰がいるかまでは分からない':'棚から渡した数は分からない'):'この仕事に使う記録が違う';
      return [['点検の結果',message]];
    },[{job:'bench',method:'connect'},{job:'bench',method:'model'},{job:'loads',method:'rule'}])),
  condition(measurement('川辺の工房で札を読めるか確かめます。同じ名前を丘の工房に伝えたときと、丘で使っている名前を伝えたときも試そう。',
    [['place','借りる工房',{river:'川辺',hill:'丘'}],['label','伝える名前',names]],({place,label})=>{
      const reader=names[place]===names[label]?(slip=>[...slip].length):null;
      return [['つないだ結果',reader?'札を読めた':'道具が見つからない'],['伝えた札の長さ',reader?.('灯り')??'まだ読めない']];
    },[{place:'river',label:'river'},{place:'hill',label:'river'},{place:'hill',label:'hill'}])),
  event({
    prompt:'作業台を一人までにする約束があります。今の台を点検し、二人が入る手順が残っていたら、空きの決まりを付けて点検をやり直そう。',
    controls:{test:'同じ点検を実行する',fix:'空いているときだけ入れるようにする',reset:'初めの台に戻す'},
    start:()=>({allow:true,found:null}),
    send(s,a){
      if(a==='reset')return {allow:true,found:null,note:'最初の作業台へ戻した。'};
      if(a==='fix')return {allow:false,found:null,note:'空きの決まりを付けた。もう一度点検しよう。'};
      const found=foundPeople(s.allow);
      return {...s,found,note:'空きから行ける状態を調べた。'};
    },
    read:s=>[['点検した状態',s.found===null?'まだ調べていない':s.found?'二人になった':'二人にはならなかった']],
    checks:{'初めの台で二人が入る':s=>s.allow&&s.found===true,'決まりを変えて同じ点検をする':s=>!s.allow&&s.found===false},
  }),
  condition(measurement('今日中に、札を並べ直す仕事か、二人が同時に台へ入る決まりを直す仕事の一方を選びます。どちらを先にすると、何が残るか見てね。',
    [['choose','今日の仕事',{layout:'札を並べ直す',safety:'台を一人ずつ使えるようにする'}]],({choose})=>{
      const stillUnsafe=foundPeople(choose==='layout');
      return [['残った仕事',stillUnsafe?'二人が入る問題が残った':'札の並びを見直す仕事が残った']];
    },[{choose:'layout'},{choose:'safety'}])),
]);

const goods={lamp:'灯り',sign:'標識'},finish={polish:'磨いた',tie:'束ねた'};
const craft=changingConditions([
  measurement('二つの品と二つの仕上げを組み合わせます。組ごとに別の札を作った場合と、品と仕上げを別々の札にした場合で、用意する決まりの数を比べてね。',
    [['plan','札の用意',{separate:'組ごとに札を作る',independent:'品と仕上げを別々に決める'}]],({plan})=>{
      const types=Object.values(goods),actions=Object.values(finish);
      const jobs=types.flatMap(item=>actions.map(work=>item+'を'+work));
      return [['表せる仕事',jobs.length+'通り'],['必要な決まり',(plan==='separate'?jobs.length:2)+'個']];
    },[{plan:'separate'},{plan:'independent'}]),
  measurement('品と仕上げは別々に選べます。灯りと標識を、それぞれ磨く場合と束ねる場合で動かしてね。',
    [['item','品',goods],['work','仕上げ',{polish:'磨く',tie:'束ねる'}]],({item,work})=>[['仕上げた品',goods[item]+'を'+finish[work]]],
    Object.keys(goods).flatMap(item=>Object.keys(finish).map(work=>({item,work})))),
  measurement('「5待つ」と書いた札で仕掛けを動かします。何を数えるか書いていない札と、秒や分が書いてある札で、止まる長さを比べよう。',
    [['unit','書き足すこと',{none:'数字だけ書く',seconds:'秒と書く',minutes:'分と書く'}]],({unit})=>{
      const factor={seconds:1,minutes:60}[unit];
      return [['待った時間',factor===undefined?'単位がなく決められない':5*factor+'秒']];
    },[{unit:'none'},{unit:'seconds'},{unit:'minutes'}]),
  measurement('品の数は頼まれたときに決まります。二番の品に傷があるので飛ばします。一枚ずつの札と、残りの品を順に扱う札で、四つの日と三つの日を試そう。',
    [['plan','指示の札',{single:'一番の品だけ扱う',batch:'傷のある品を飛ばし、残りを仕上げる'}],
      ['count','届いた品',{four:'四つ',three:'三つ'}]],({plan,count})=>{
      const result=plan==='single'?batch(1,[]):batch(count==='four'?4:3,[2]);
      return [['仕上げた品',result.join('、')]];
    },[{plan:'single',count:'four'},{plan:'batch',count:'four'},{plan:'batch',count:'three'}]),
]);

const slots=['slot','調べる棚',{first:'最初の位置',second:'二つ目の位置',empty:'三つ目の位置'}];
const index={first:0,second:1,empty:2};
const at=slot=>storage[index[slot]];
const ownership=stages([
  condition(measurement('棚に数字がある位置は二つです。最初、二つ目、三つ目を順に調べ、数字がないときはその場所から数を読まないようにしよう。',
    [slots],({slot})=>[['返った数',at(slot)??'そこに数はない']],Object.keys(index).map(slot=>({slot})))),
  event({
    prompt:'箱を別の係へ渡してから、前の係と今の係の札で箱を借りられるか調べよう。',
    controls:{move:'箱を別の係へ渡す',old:'前の係の札で調べる',new:'今の係の札で調べる',reset:'箱を前の係に戻す'},
    start:()=>({owner:'old',checked:null,allowed:false}),
    send(s,a){
      if(a==='reset'||a==='move')return {owner:a==='move'?'new':'old',checked:null,allowed:false,note:'箱の持ち主を決めた。'};
      return {...s,checked:a,allowed:s.owner===a,note:'札と今の持ち主を照らした。'};
    },
    read:s=>[['札の点検',!s.checked?'まだ調べていない':s.allowed?'今の持ち主の札を使えた':'前の持ち主の札では使えない']],
    checks:{
      '箱を渡したあと、前の札を拒む':s=>s.owner==='new'&&s.checked==='old'&&!s.allowed,
      '今の持ち主の札を受け取る':s=>s.owner==='new'&&s.checked==='new'&&s.allowed,
    },
  }),
  condition(measurement('箱を開く係は、今の持ち主の札、数字がある位置、開ける許可の三つを順に確かめます。どこで止まるか、一つずつ札を替えて試そう。',
    [['owner','持ち主の札',{old:'前の係',new:'今の係'}],slots,['permit','開ける許可',{no:'なし',yes:'あり'}]],({owner,slot,permit})=>{
      const result=owner==='old'?'持ち主の札を点検して止めた':at(slot)===undefined?'位置を調べて止めた':
        permit==='no'?'許可を確かめて止めた':'箱を開けた';
      return [['止まったところ',result]];
    },[{owner:'old',slot:'first',permit:'no'},{owner:'new',slot:'empty',permit:'no'},
      {owner:'new',slot:'first',permit:'no'},{owner:'new',slot:'first',permit:'yes'}])),
  condition(measurement('今の持ち主が、開けてよい許可を受け取りました。指定の場所に数がなければ知らせ、数があれば帳面に記そう。',
    [['slot','調べる棚',{empty:'三つ目の位置',second:'二つ目の位置'}]],({slot})=>{
      const found=at(slot);
      return [['係の仕事',found===undefined?'数がないことを知らせた':'受け取った数'+found+'を記した']];
    },[{slot:'empty'},{slot:'second'}])),
]);

const plans=['plan','仕掛けの作り方',{direct:'札をそのまま使う',prepare:'先に組んだ仕掛けを使う'}];
function sum(plan){
  const parts=plan==='direct'?[1,2,3,4]:[1+4,2+3];
  return [parts.reduce((a,b)=>a+b,0),parts.length];
}
const preparation=changingConditions([
  measurement('1から4を足します。一枚ずつ読んで足す仕掛けと、先に二枚ずつ組にする仕掛けで、答えと仕事中の手数を比べよう。',
    [plans],({plan})=>{
      const [answer,steps]=sum(plan);
      return [['答え',answer],['仕事の手数',steps]];
    },[{plan:'direct'},{plan:'prepare'}]),
  measurement('次は最後の印を先頭へ動かし、最後に残った印を確かめます。先に組んだ仕掛けでは、初めに印の並びを控える手が一つ増えます。答えと使った手を見てね。',
    [plans],({plan})=>{
      const original=[1,2,3,4],input=plan==='prepare'?[...original]:original;
      const shifted=[input.at(-1),...input.slice(0,-1)];
      return [['答え',shifted.at(-1)],['仕事の手数',shifted.length+(input===original?0:1)]];
    },[{plan:'direct'},{plan:'prepare'}]),
  measurement('準備に100刻、仕事一回に20刻の方法と、準備に120刻、仕事一回に5刻の方法を模型で比べます。一回の日と十回の日に必要な刻を見よう。',
    [plans,['count','使う回数',{once:'一回だけ',many:'十回'}]],({plan,count})=>{
      const [setup,each]=plan==='direct'?[100,20]:[120,5];
      const times=count==='once'?1:10,work=each*times;
      return [['準備の刻',setup],['仕事の刻',work],['合わせた刻',setup+work]];
    },Object.keys(plans[2]).flatMap(plan=>['once','many'].map(count=>({plan,count})))),
  measurement('同じ足し算を二度頼みます。最初から仕掛けを準備する場合と、最初は札を直接読んで、同じ仕事が二度目に来てから仕掛けを組む場合を動かしてね。',
    [['plan','組み立てる時点',{before:'最初から準備する',during:'仕事が繰り返されてから準備する'}]],({plan})=>{
      let ready=plan==='before';
      const built=ready?'先に用意した':'二度目の仕事を始める前に用意した';
      const results=[1,2].map(i=>{
        if(i===2)ready=true;
        return sum(ready?'prepare':'direct');
      });
      return [['答え',results.map(([value])=>value).join('、')],['仕事の手数',results.map(([,steps])=>steps).join('、')],['作った時点',built]];
    },[{plan:'before'},{plan:'during'}]),
]);

export const workshopVerificationAndPreparation={
  'workshop-choose-a-verification-method':verification,
  'workshop-four-design-questions':craft,
  'workshop-checks-at-the-boundary':ownership,
  'workshop-language-translation-costs':preparation,
};
