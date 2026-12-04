import {withException,afterUse} from './workshop-restarted-routes.js';
import {equipment} from './workshop-two-character-tools.js';
import {gate,bridge,assemble} from './workshop-modelled-machines.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const yes=ok=>ok?'はい':'いいえ';
const cards={lamp:{item:'灯り',amount:4},map:{item:'地図',amount:2},torn:{item:'灯り'}};
function readCard({item,amount}){
  return amount===undefined?[['札の形','荷の数が見つからない']]:[['読んだ品名',item],['読んだ数',amount]];
}
const ruleWork=changingConditions([
  measurement('帳面に必要なのは品名と数です。灯りの荷札と地図の荷札から数字を写し、数の欄が破れた札も試そう。',
    [['card','荷札',{lamp:'灯りの荷札',map:'地図の荷札',torn:'数の欄が破れた札'}]],({card})=>readCard(cards[card]),
    [{card:'lamp'},{card:'map'},{card:'torn'}]),
  measurement('「4に2を足す」と書いた札と、「6」と書いた札を見比べます。形を合わせる、数字を計算する、答えが6か調べる、の三つを動かそう。',
    [['operation','する仕事',{match:'書いてある形を合わせる',calculate:'札に書かれた足し算をする',confirm:'計算して答えが6か調べる'}]],({operation})=>{
      const expression={op:'add',left:4,right:2};
      const answer=6;
      if(operation==='match')return [['形の照合',typeof expression===typeof answer?'一致した':'一致しない']];
      const total=expression.left+expression.right;
      return operation==='calculate'?[['計算した答え',total]]:[['答えは6',yes(total===answer)]];
    },[{operation:'match'},{operation:'calculate'},{operation:'confirm'}]),
  measurement('灯りが四つ来る約束です。数の合う荷と五つ届いた荷を通して、帳面へ進めるか、札の数が書き換わるか調べてね。',
    [['amount','札に書かれた数',{four:'4',five:'5'}]],({amount})=>{
      const card={item:'灯り',amount:amount==='four'?4:5};
      const log=[];
      try{
        if(card.amount!==4)throw new RangeError('数が合わないと知らせた');
        log.push('帳面に載せた');
      }catch(error){log.push(error.message);}
      return [['した仕事',log[0]],['帳面へ進む',yes(card.amount===4)],['書かれた数',card.amount]];
    },[{amount:'four'},{amount:'five'}]),
]);

const continuation=number=>number+10;
const resumeWork=stages([
  condition(measurement('受付へ普通の札と破れた札を渡します。記録ができなかったときも、机の片づけをしたか見てね。',
    [['card','渡す札',{normal:'普通の札',torn:'破れた札'}]],({card})=>[['仕事の順',withException(card==='torn')]],
    [{card:'normal'},{card:'torn'}])),
  event({
    prompt:'数を受け取って10を足し、結果を帳面へ書く仕事があります。最初は1を渡し、同じ残りの仕事を、4と7で頼み直してね。',
    controls:{first:'1を渡して仕事を始める',again:'同じところから4を渡す',more:'同じところから7を渡す',reset:'最初からやり直す'},
    start:()=>({log:[]}),
    send(s,a){
      if(a==='reset')return {log:[],note:'新しい帳面を開いた。'};
      if(a!==['first','again','more'][s.log.length])return {...s,note:'1、4、7の順に数を渡そう。'};
      const value={first:1,again:4,more:7}[a];
      return {log:[...s.log,continuation(value)],note:'同じ手順で10を足し、帳面に追記した。'};
    },
    read:s=>[['これまでの記録',s.log.join('、')||'なし']],
    checks:{
      '1を渡した仕事を記録する':s=>s.log.length===1,
      '同じ仕事に4を渡して追記する':s=>s.log.length===2,
      '続けて7を渡して三つの記録を残す':s=>s.log.length===3,
    },
  }),
  condition(measurement('棚から品を一つ取り出せたら、残った数に10を足して帳面に記します。一つある棚と空の棚で、次の係に何が渡るかを比べよう。',
    [['stock','棚にある品',{one:'一つある棚',empty:'空の棚'}]],({stock})=>{
      const [,remaining,value,calls]=afterUse(stock==='one'?1:0);
      return [['一つ使った結果',remaining],['次の計算の値',value],['次の仕事を頼んだ回数',calls]];
    },[{stock:'one'},{stock:'empty'}])),
  condition(measurement('受付と棚で起きたことを比べます。破れた札への対応、数字を渡し直した場合、棚が空の場合を動かして、どの記録が残るか見てね。',
    [['job','様子を見る仕事',{torn:'破れた札が届く',resume:'前に頼んだ仕事に4を渡す',empty:'品のない棚から取り出す'}]],({job})=>{
      if(job==='torn')return [['仕事の順',withException(true)]];
      if(job==='resume')return [['受付の控え',[1,4].map(continuation).join('、')]];
      return [['次の仕事を頼んだ回数',afterUse(0)[3]]];
    },[{job:'torn'},{job:'resume'},{job:'empty'}])),
]);

const items={lamp:'灯り',map:'地図'},stands={wood:'木の台',ice:'氷の台'};
const setTool=(item,stand)=>equipment[items[item]+'・'+stands[stand]];
const equipmentWork=changingConditions([
  measurement('点検表は木工と灯りの二つ。どちらから順に見るか替えます。鈴を付けたうえで灯りの道具と塔の道具を点検し、どちらで鳴るか確かめよう。',
    [['order','点検表の順',{wood:'木工から灯りへ',light:'灯りから木工へ'}],
      ['tool','調べる道具',{lamp:'灯りの道具',tower:'塔の道具'}],['bell','灯りの道具に付けるもの',{off:'鈴を付けない',on:'鈴を付ける'}]],({order,tool,bell})=>{
      const inspections=order==='wood'?['木工','灯り']:['灯り','木工'];
      return [['点検した順',inspections.join(' → ')],['鈴',tool==='lamp'&&bell==='on'?'鳴った':'鳴らない']];
    },[{order:'wood',tool:'lamp',bell:'off'},{order:'light',tool:'lamp',bell:'on'},{order:'light',tool:'tower',bell:'on'}]),
  measurement('同じ「状態」と書いた控えが二つ届きました。どちらか決めずに読む場合、灯りの控えを指定する場合、帳面の控えを指定する場合を試そう。',
    [['kind','指定する控え',{any:'どちらか決めない',lamp:'灯りの控え',book:'帳面の控え'}]],({kind})=>{
      const notes={lamp:4,book:9};
      return [['調べた結果',notes[kind]??'どちらの控えか決まらない']];
    },[{kind:'any'},{kind:'lamp'},{kind:'book'}]),
  measurement('灯りを木の台と氷の台に載せるとき、道具が変わるか確かめよう。木の台に載せる品を地図に替えた場合も試してね。',
    [['item','載せる品',items],['stand','台',stands]],({item,stand})=>
      [['選んだ道具',setTool(item,stand)??'合う道具がない']],
    [{item:'lamp',stand:'wood'},{item:'lamp',stand:'ice'},{item:'map',stand:'wood'}]),
  measurement('地図と氷の台に合う道具を探します。道具が見つからなければ置く前に止めます。台を木に替えると地図を置けるか試そう。',
    [['stand','地図を載せる台',{ice:stands.ice,wood:stands.wood}]],({stand})=>{
      const tool=setTool('map',stand);
      return [['選んだ道具',tool??'合う道具がない'],['荷を置く前に止めた',yes(!tool)]];
    },[{stand:'ice'},{stand:'wood'}]),
]);

const models={gate,bridge};
const devices=['machine','組むもの',{gate:'扉',bridge:'橋'}];
const movers={gate:assemble(gate),bridge:assemble(bridge)};
const initial=()=>({gate:'閉じた',bridge:'上がった',last:null});
const machineWork=stages([
  condition(measurement('「使えるときだけ、開けて点灯する」と書いた短い指示を展開します。使えるかどうかを替え、展開した札を順に動かそう。',
    [['ready','仕掛けの準備',{no:'まだ使えない',yes:'今は使える'}]],({ready})=>{
      const steps=['開ける','点灯する'];
      const plan={allowed:ready==='yes',steps};
      const log=[];
      if(plan.allowed)for(const step of plan.steps)log.push(step);
      return [['展開した指示','使えるとき → '+steps.join(' → ')],['動いた順',log.join(' → ')||'何も動かなかった']];
    },[{ready:'no'},{ready:'yes'}])),
  condition(measurement('同じ台で、扉の決まりと橋の決まりを読み込みます。準備を終えたあとにどの操作を受け付ける仕掛けができたか見てね。',
    [devices],({machine})=>{
      const model=models[machine],run=assemble(model);
      const [,action,end]=model.find(([state])=>state==='準備済み');
      return [['次に動かす操作',action],['動かした後',run('準備済み',[action])===end?end:'準備済み']];
    },[{machine:'gate'},{machine:'bridge'}])),
  event({
    prompt:'扉と橋を動かします。点検前の扉で鍵を回し、どうなるか確かめよう。橋は安全を確かめてから、鍵を回す操作と橋を下ろす操作を試してね。',
    controls:{turn:'扉の鍵を回す',inspect:'扉を点検する',safe:'橋の安全を確かめる',wrong:'橋で鍵を回す操作を試す',lower:'橋を下ろす',reset:'最初の状態に戻す'},
    start:initial,
    send(s,a){
      if(a==='reset')return {...initial(),note:'扉と橋を初めの位置に戻した。'};
      const [machine,operation]={turn:['gate','回す'],inspect:['gate','点検'],safe:['bridge','安全確認'],wrong:['bridge','回す'],lower:['bridge','下ろす']}[a];
      const after=movers[machine](s[machine],[operation]);
      return {...s,[machine]:after,last:a,note:after===s[machine]?'今の状態ではその操作で動かなかった。':'操作を受け付けた。'};
    },
    read:s=>[['扉',s.gate],['橋',s.bridge]],
    checks:{
      '点検前に鍵を回しても扉は閉じたまま':s=>s.last==='turn'&&s.gate==='閉じた',
      '点検して鍵を回すと扉が開く':s=>s.gate==='開いた',
      '安全を確かめても、橋は鍵を回す操作では下りない':s=>s.last==='wrong'&&s.bridge==='準備済み',
      '橋を下ろす操作で下りる':s=>s.bridge==='下りた',
    },
  }),
  condition(measurement('橋の決まりのうち「準備を終えたら橋を下ろせる」が抜けています。組み立てた橋を動かし、決まりを足した後の橋と比べよう。',
    [['rule','橋の決まり',{short:'橋を下ろす行がない',full:'橋を下ろす行も入れる'}]],({rule})=>{
      const model=rule==='full'?bridge:bridge.filter(([,action])=>action!=='下ろす');
      const run=assemble(model);
      return [['足した決まり',model.some(([,action])=>action==='下ろす')?'下ろせる':'なし'],
        ['橋の状態',run('上がった',['安全確認','下ろす'])]];
    },[{rule:'short'},{rule:'full'}])),
]);

export const workshopSignsAndMechanisms={
  'workshop-three-rule-actions':ruleWork,
  'workshop-restarted-routes':resumeWork,
  'workshop-two-character-tools':equipmentWork,
  'workshop-modelled-machines':machineWork,
};
