import {chooseLeft,byWidth,pair,convert} from './workshop-same-choice-after-mapping.js';
import {successor,explore,stateName} from './workshop-one-worker-at-a-time.js';
import {allocate,meets} from './workshop-allocation-with-proof.js';
import {earlier,fixed} from './workshop-witness-in-tests.js';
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
const selectors={left:chooseLeft,size:byWidth};
const selector=['tool','札を選ぶ道具',{left:'いつも左を取る',size:'札の大きさで選ぶ'}];
const choices=changingConditions([
  measurement('二枚から一枚を返す道具を動かします。最初は左を取る道具で札の大きさを替えます。次に、大きさで選ぶ道具へ取り替えよう。',
    [selector,['size','札の大きさ',{small:'小さい札',large:'大きい札'}]],({tool,size})=>{
      const out=selectors[tool](pair,size==='small'?1:8);
      return [['返った側',out===pair[0]?'左':'右'],['返った数',out]];
    },[{tool:'left',size:'small'},{tool:'left',size:'large'},{tool:'size',size:'large'}]),
  measurement('小さい札の1と2を、大きい札の100と200へ写します。小さい札から一枚を選んで写す場合と、二枚とも写してから選ぶ場合を比べてね。',
    [selector],({tool})=>{
      const pick=selectors[tool];
      const before=convert(pick(pair,1)),after=pick(pair.map(convert),8);
      return [['先に選ぶと',before],['先に写すと',after],['答えがそろう',yes(before===after)]];
    },[{tool:'left'},{tool:'size'}]),
  measurement('手本の左の札を灯り、右の札を地図に写し替えます。いつも左を選ぶ道具と、いつも右を選ぶ道具で、手本と同じ側の札が戻るか試そう。',
    [['side','道具が取る側',{left:'左を取る',right:'右を取る'}]],({side})=>{
      const index=side==='left'?0:1,map=new Map([[pair[0],'灯り'],[pair[1],'地図']]);
      const leftPath=map.get(pair[index]),rightPath=pair.map(n=>map.get(n))[index];
      return [['返った札',rightPath],['手本と同じ側の札か',yes(leftPath===rightPath)]];
    },[{side:'left'},{side:'right'}]),
  measurement('小さい札では、どちらの道具も左を取ります。大きい札でも同じ側を返すか確かめ、最初の一例だけでは分からなかった動きを調べよう。',
    [selector],({tool})=>{
      const pick=selectors[tool];
      return [['小さい札で返った数',pick(pair,1)],['大きい札でも同じ側',yes(pick(pair,1)===pick(pair,8))]];
    },[{tool:'left'},{tool:'size'}]),
]);

const request={north:'北が入る',south:'南が入る',leave:'北が出る'};
const applyRequest=(active,allow,event)=>successor(active,allow).find(next=>next.event===event)?.state??active;
const benches=stages([
  condition(measurement('この台は作業する人が一人までです。空きから始める場合と、初めから二人いる場合に、最初から決まりに合うか見てね。',
    [['start','台を開く前',{empty:'まだ誰もいない',both:'北と南がもう入っている'}]],({start})=>{
      const active=start==='empty'?[]:['北','南'];
      return [['台にいる人',stateName(active)],['一人までの決まり',active.length<=1?'合う':'合わない']];
    },[{start:'empty'},{start:'both'}])),
  condition(measurement('空いているときだけ許可する場合と、誰かがいても許可する場合で、空きから行ける状態を全部調べます。',
    [['rule','入れる条件',{safe:'台が空いてから入る',loose:'人がいても入れる'}]],({rule})=>{
      const {size,trace}=explore(rule==='loose');
      return [['見つけた状態',size+'通り'],['二人になった手順',trace?.map(([step])=>step).join(' → ')??'見つからなかった']];
    },[{rule:'safe'},{rule:'loose'}])),
  event({
    prompt:'人がいても入れる台を、北の係と南の係に使ってもらいます。入る順を選び、最初に決まりに合わなくなるところを確かめよう。',
    controls:{north:request.north,south:request.south,reset:'台を空に戻す'},
    start:()=>({active:[]}),
    send(s,a){
      if(a==='reset')return {active:[],note:'台を空に戻した。'};
      return {active:applyRequest(s.active,true,request[a]),note:request[a]+'手順を試した。'};
    },
    read:s=>[['台にいる人',stateName(s.active)],['一人までの決まり',s.active.length<=1?'合う':'合わない']],
    checks:{'一人目が台に入る':s=>s.active.length===1,'一人目がいる間に二人目を入れる':s=>s.active.length===2},
  }),
  event({
    prompt:'今度は空きを確かめてから入る台です。北が入り、南の申し込みを待たせます。北が出たあとに南を入れ、担当札と台の状態を照らし合わせてね。',
    controls:{north:request.north,south:request.south,leave:request.leave,reset:'台と札を初めに戻す'},
    start:()=>({active:[],owner:null,last:null,waiting:false,freed:false}),
    send(s,a){
      if(a==='reset')return {active:[],owner:null,last:null,waiting:false,freed:false,note:'台と担当札を空にした。'};
      const active=applyRequest(s.active,false,request[a]);
      const who=a==='south'?'南':'北';
      const owner=a==='leave'?(s.owner===who?null:s.owner):(s.owner??who);
      const waiting=a==='south'&&s.owner==='北';
      const freed=s.freed||(a==='leave'&&s.owner==='北'&&owner===null);
      return {active,owner,last:a,waiting,freed,note:waiting?'南は空くまで待つ。':'担当札と台を確かめた。'};
    },
    read:s=>[['担当札',s.owner??'なし'],['台にいる人',stateName(s.active)],['申し込み',s.waiting?'南は空くまで待つ':'待つ人はいない']],
    checks:{
      '北の担当札と台がそろう':s=>s.last==='north'&&s.owner==='北'&&stateName(s.active)==='北',
      '南は台が空くまで待つ':s=>s.waiting&&stateName(s.active)==='北',
      '北が出て、担当札が空になる':s=>s.last==='leave'&&s.freed&&s.owner===null&&s.active.length===0,
      '南が入り、担当札と台がそろう':s=>s.freed&&s.owner==='南'&&stateName(s.active)==='南',
    },
  }),
]);

const shipments={short:[4,7],surplus:[7,4],empty:[0,2],equal:[4,4]};
const orderLabels={short:'棚に4、希望7',surplus:'棚に7、希望4',empty:'棚に0、希望2',equal:'棚に4、希望4'};
function fill(order,useAll=false){
  const [have,want]=shipments[order],pair=useAll?[have,0]:allocate(have,want);
  return {have,want,pair,ok:meets(have,want,pair)};
}
const counts=([sent,remaining])=>[['渡した数',sent],['残した数',remaining]];
const orderOptions=keys=>['order','注文',Object.fromEntries(keys.map(key=>[key,orderLabels[key]]))];
const allocation=changingConditions([
  measurement('棚には七つあり、四つ頼まれました。全部渡す方法と、希望に合わせる方法を動かし、数と希望が合うか確かめよう。',
    [['rule','渡し方',{all:'棚にある分を全部渡す',fit:'希望に合わせて渡す'}]],({rule})=>{
      const {have,want,pair}=fill('surplus',rule==='all');
      const [sent,left]=pair;
      return [...counts(pair),['最初の数と合う',yes(sent+left===have)],['希望どおりか品を使い切った',yes(sent===want||left===0)],
        ['希望より多く渡さない',yes(sent<=want)]];
    },[{rule:'all'},{rule:'fit'}]),
  measurement('希望より棚の数が少ないときと、棚に余るときの二通りで渡してみよう。',
    [orderOptions(['short','surplus'])],({order})=>counts(fill(order).pair),[{order:'short'},{order:'surplus'}]),
  measurement('棚に品が四つで希望は七つ。次に棚が空の場合と、棚の数と希望が同じ場合を試して、渡した数を確かめてね。',
    [orderOptions(['short','empty','equal'])],({order})=>counts(fill(order).pair),[{order:'short'},{order:'empty'},{order:'equal'}]),
  measurement('渡した数と残った数を控えに書きます。棚が少ないときと多いときで、希望を満たしたか、棚を使い切ったかを一緒に記します。',
    [orderOptions(['short','surplus'])],({order})=>{
      const {want,pair,ok}=fill(order);
      return [...counts(pair),['根拠',ok?(pair[0]===want?'希望の数を渡した':'棚にある品を使い切った'):'控えを渡せない']];
    },[{order:'short'},{order:'surplus'}]),
  measurement('棚の品を全部渡す道具も、足りない日は正しく見えます。余る日にそのまま使うとどうなるか確かめよう。',
    [orderOptions(['short','surplus'])],({order})=>{
      const {pair,ok}=fill(order,true);
      return [...counts(pair),['約束に合う',yes(ok)]];
    },[{order:'short'},{order:'surplus'}]),
]);

const versions=['version','仕掛け',{old:'荷が2つ以上なら3つ預ける',new:'荷が3つ以上なら3つ預ける'}];
const walk=version=>version==='old'?earlier:fixed;
const numbers=[0,1,2,3,4,5,6,7,8];
const badNumbers=version=>{
  const subtractFrom=version==='old'?2:3;
  return numbers.filter(n=>n>=subtractFrom&&n-3<0);
};
const tests=stages([
  condition(measurement('境目の2と、その次の3を、元の仕掛けと直した仕掛けに渡します。帰りの荷が何個になったか確かめよう。',
    [versions,['input','最初の数',{two:'2',three:'3'}]],({version,input})=>[['帰りの荷',walk(version)(input==='two'?2:3)]],
    [{version:'old',input:'two'},{version:'new',input:'two'},{version:'new',input:'three'}])),
  condition(measurement('0から8の札を調べます。三つ預ける道へ進む条件と、帰りの数が負になる条件を重ね、当てはまる札を探してね。',
    [versions],({version})=>[['失敗する数',badNumbers(version).join('、')||'なし']],[{version:'old'},{version:'new'}])),
  event({
    prompt:'決まった順で0から8の札を繰り出し、負の数が出る札を見つけます。札を点検帳に残し、仕掛けを直してから同じ札をもう一度試そう。',
    controls:{search:'札を順に試す',save:'失敗した札を点検帳に写す',repair:'仕掛けの境目を直す',retry:'点検帳の札をもう一度通す',reset:'点検を初めに戻す'},
    start:()=>({version:'old',failure:null,saved:null,answer:null}),
    send(s,a){
      if(a==='reset')return {version:'old',failure:null,saved:null,answer:null,note:'初めの仕掛けへ戻した。'};
      if(a==='search'){
        const drawn=numbers.map((_,i)=>numbers[(i+7)%numbers.length]);
        const failure=drawn.find(n=>walk(s.version)(n)<0)??null;
        return {...s,failure,note:failure===null?'この順で失敗は見つからなかった。':'負の数が出る札を見つけた。'};
      }
      if(a==='save'&&s.failure!==null)return {...s,saved:s.failure,note:'札の数を点検帳に写した。'};
      if(a==='repair'&&s.saved!==null)return {...s,version:'new',note:'点検帳を残したまま境目を直した。'};
      if(a==='retry'&&s.saved!==null)return {...s,answer:walk(s.version)(s.saved),note:'点検帳に書いた札をもう一度通した。'};
      return {...s,note:'失敗する札を見つけ、点検帳に写してから進めよう。'};
    },
    read:s=>[['失敗した札',s.failure??'まだ見つけていない'],['点検帳に残した札',s.saved??'まだ写していない'],
      ['残した札で帰った荷',s.answer??'まだ試していない']],
    checks:{
      '負になる札2を見つける':s=>s.version==='old'&&s.failure===2,
      '札2を点検帳に残す':s=>s.saved===2,
      '直した仕掛けで同じ札を通し、4になる':s=>s.version==='new'&&s.saved===2&&s.answer===4,
    },
  }),
  condition(measurement('仕掛けを替えた日も、帳面に残した札2を通し、他の札も調べます。同じ点検を両方の仕掛けで行おう。',
    [versions],({version})=>{
      const run=walk(version);
      return [['点検帳の札を試した結果',run(2)],['全部試して見つけた違い',numbers.filter(n=>run(n)<0).join('、')||'なし'],
        ['道と数の条件から見つけた違い',badNumbers(version).join('、')||'なし']];
    },[{version:'old'},{version:'new'}])),
]);

export const workshopBenchesAndChecks={
  'workshop-same-choice-after-mapping':choices,
  'workshop-one-worker-at-a-time':benches,
  'workshop-allocation-with-proof':allocation,
  'workshop-witness-in-tests':tests,
};
