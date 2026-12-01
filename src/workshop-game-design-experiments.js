import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark = [39,51,64], gold = [244,194,94], blue = [108,185,220], red = [212,113,96];
const strip = (colors,caption) => colorGrid(colors,colors.length,caption,23);
const match = result => result ? '通った' : '止まった';
const control = ['control','手元の道具',{keys:'鍵盤',touch:'指で触れる板',pad:'押し板',gesture:'身振りを読む板'}];
const gestures = ['tracking','身振りが読めないとき',{pause:'操作を止める',fallback:'選ぶ印を出す'}];
const toolsByInput = {
  keys:{'右の鍵':'right','決める鍵':'confirm','戻る鍵':'back'},
  touch:{'右の印':'right','決める印':'confirm','戻る印':'back'},
  pad:{'右の押し板':'right','決める押し板':'confirm','戻る押し板':'back'},
  gesture:{'右を指す':'right','手を上げる':null,'手を引く':'back'},
};
function route({control,tracking}) {
  const paths=['渡し舟','橋'];
  let selected=0, confirmed=null;
  const result=[];
  for (const [input,command] of Object.entries(toolsByInput[control])) {
    if (!command && tracking==='pause') {
      result.push([input,'読み取れず待つ']);
      break;
    }
    const action=command ?? toolsByInput.touch['決める印'];
    if(action==='right') selected=(selected+1)%paths.length;
    if(action==='confirm') confirmed=paths[selected];
    if(action==='back') confirmed=null;
    const observation=action==='back' ? '道を選ぶところへ戻った' :
      confirmed ? confirmed+'を選んだ' : paths[selected]+'を指す';
    result.push([command ? input : '代わりの「決める」印',observation]);
  }
  return result;
}
function signal({device,feedback}) {
  const touch = device==='pulse';
  const visual = feedback==='both';
  return {touch,visual,known:touch||visual};
}
const input = changingConditions([
  measurement('灯集めの道を選びます。道具を替えても「右へ移る、橋を選ぶ、取り消す」が同じ順で通るか試しましょう。身振りで橋を選ぶところだけ読み取りに失敗するので、止める場合と代わりの印を出す場合も比べます。',
    [control,gestures],settings => route(settings),
    [{control:'keys'},{control:'touch'},{control:'pad'},{control:'gesture',tracking:'pause'},{control:'gesture',tracking:'fallback'}],
    settings => strip(route(settings).map(([,result]) => result==='読み取れず待つ'?red:gold),
      '道を指す、選ぶ、戻るの順。赤い印は操作が止まった場所。')),
  measurement('橋を選べたことを、震えで知らせます。震えない道具で同じ操作を試し、「橋を選んだ」と文字でも出すようにすると何が変わるか確かめましょう。',
    [['device','押し板',{pulse:'震える押し板',still:'震えない押し板'}],
     ['feedback','選んだあとに出すもの',{vibration:'震えだけ',both:'震えと文字'}]],settings => {
      const {touch,visual,known}=signal(settings);
      return [['橋を選ぶ操作','通った'],['震え',touch?'届く':'届かない'],['文字',visual?'「橋を選んだ」':'出ない'],
        ['結果が分かるか',known?'分かる':'分からない']];
    }, [{device:'pulse',feedback:'vibration'},{device:'still',feedback:'vibration'},{device:'still',feedback:'both'}],
    settings => {
      const {touch,visual}=signal(settings);
      return strip([gold,touch?blue:dark,visual?blue:dark],'左から、選んだ橋、震え、文字。');
    }),
]);

const kit = {book:'分かれ道を作る本',flat:'絵札を動かす板',model:'立体を扱う作業台'};
const prototypes = {
  story:{tasks:['文章を読む','道を選ぶ','前の道に戻る'],place:'旅の板'},
  model:{tasks:['奥の形を見る','模型を動かす','ぶつかったところで止まる'],place:'広間の台'},
};
const capabilities = {
  book:['文章を読む','道を選ぶ','前の道に戻る','旅の板'],
  flat:['文章を読む','道を選ぶ','前の道に戻る','旅の板','模型を動かす','広間の台'],
  model:['奥の形を見る','模型を動かす','ぶつかったところで止まる','広間の台'],
};
function prototype({kit,work}) {
  const {tasks,place}=prototypes[work];
  const available=capabilities[kit];
  return [...tasks,place+'に出す'].map((label,i) => [label,available.includes(i===tasks.length?place:label)]);
}
function release({art,trial}) {
  const permission=art==='cleared';
  const tested=trial==='target';
  return [['絵札を配る許し',permission],['旅の板で「選ぶ」と「戻る」を試した',tested],['渡せる見本',permission&&tested]];
}
const engine = changingConditions([
  measurement('リラは旅の板で道を選ぶ物語と、広間で立体を動かす遊びを作っています。それぞれに仕掛けを取り付け、必要な操作が目的の道具で通るか、見本を試しましょう。',
    [['work','作る遊び',{story:'分かれ道の物語',model:'立体の模型'}],['kit','使う仕掛け',kit]],
    settings => prototype(settings).map(([label,result]) => [label,match(result)]),
    [{work:'story',kit:'book'},{work:'story',kit:'model'},{work:'model',kit:'flat'},{work:'model',kit:'model'}],
    settings => strip(prototype(settings).map(([,result]) => result?gold:red),'必要な三つの操作と、届け先へ出せるかの確認。')),
  measurement('物語の見本を旅の板へ渡します。工房でうまく動いた絵札でも、ほかの人へ配れるとは限りません。届け先で選ぶ・戻るも試し、渡せる見本を確かめましょう。',
    [['art','使う絵札',{borrowed:'工房の中だけで使える絵札',cleared:'配る許しを得た絵札'}],
     ['trial','操作を試すところ',{bench:'作った台だけ',target:'届け先の旅の板'}]],settings => release(settings).map(([label,result]) => [label,result?'確かめた':'まだ']),
    [{art:'borrowed',trial:'target'},{art:'cleared',trial:'bench'},{art:'cleared',trial:'target'}],
    settings => strip(release(settings).map(([,result]) => result?gold:red),'左から、絵札の許し、届け先での操作試験、渡せる見本。')),
]);

const visitors = {
  wide:['工房の見習い','色だけでは札を見分けづらい旅人','鍵盤で選ぶ旅人','ゆっくり文字を読む旅人'],
  next:['日差しの下で読む旅人','選んだあとで戻りたい旅人'],
};
const revised = {
  first:{key:false,shape:false,time:2,reverse:false,sun:false},
  labels:{key:false,shape:true,time:2,reverse:false,sun:false},
  full:{key:true,shape:true,time:5,reverse:false,sun:false},
  follow:{key:true,shape:true,time:5,reverse:true,sun:true},
};
function visit(visitor,{key,shape,time,reverse,sun}) {
  if(visitor==='色だけでは札を見分けづらい旅人' && !shape)return '二枚の札の違いが分からない';
  if(visitor==='鍵盤で選ぶ旅人' && !key)return '鍵盤で札を選べない';
  if(visitor==='ゆっくり文字を読む旅人' && time<4)return '読み終える前に時間切れ';
  if(visitor==='日差しの下で読む旅人' && !sun)return '文字が薄くて読めない';
  if(visitor==='選んだあとで戻りたい旅人' && !reverse)return '取り消す方法がない';
  return '選び終えた';
}
function playtest(set,design) {
  return visitors[set].map(name => [name,visit(name,revised[design])]);
}
function visitorPicture(results) {
  return strip(results.map(([,result]) => result==='選び終えた'?gold:red),
    '試してもらった順。赤い印は遊びが止まった人。');
}
const iteration = changingConditions([
  measurement('色札を選ぶ遊びを、工房の見習いと三人の旅人に試してもらいます。色だけで選ぶ見本に印を足し、さらに鍵盤と時間を調整した見本を試し、誰がどこで止まったかたどりましょう。',
    [['design','試す見本',{first:'色だけで選ぶ',labels:'色に印を足す',full:'印と鍵盤を使え、読む時間も延ばす'}]],
    ({design}) => playtest('wide',design),[{design:'first'},{design:'labels'},{design:'full'}],
    ({design}) => visitorPicture(playtest('wide',design))),
  measurement('先ほどの人たちが札を選べました。今度は日なたの人と選び直したい人にも試してもらいましょう。文字を濃くして戻る印を足したら、先ほどの人でもう一度確かめてください。',
    [['visitors','試してもらう人',{wide:'先ほどの四人',next:'昼の広場に来た二人'}],
     ['design','試す見本',{full:'先ほど直した見本',follow:'濃い文字と戻る印を足した見本'}]],
    ({visitors,design}) => playtest(visitors,design),
    [{visitors:'wide',design:'full'},{visitors:'next',design:'full'},{visitors:'next',design:'follow'},{visitors:'wide',design:'follow'}],
    ({visitors,design}) => visitorPicture(playtest(visitors,design))),
]);

export const workshopGameDesignExperiments = {
  'workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking':input,
  'workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game':engine,
  'workshop-iterate-a-game-interface-with-different-players-and-accessible-controls':iteration,
};
