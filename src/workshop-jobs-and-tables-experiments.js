import {playEvents} from './workshop-measurements.js';

const divided={
  prompt:'荷が来たら鳴るように鈴の係を置こう。工房に荷を届け、札を数える係と秤を点検する係にそれぞれ仕事を渡そう。',
  controls:{bell:'鈴の係に荷が着いたら鳴らすよう頼む',arrive:'荷を工房へ届ける',tags:'札を数える係に荷札を渡す',scale:'道具を直す係に秤を渡す',reset:'荷が来る前に戻る'},
  start:()=>({bell:false,arrive:false,tags:false,scale:false}),
  send(s,action){
    if(action==='reset')return divided.start();
    if(action==='tags'&&!s.arrive)return {...s,note:'荷札は荷と一緒に届く。'};
    return {...s,[action]:true,note:{
      bell:'鈴の係が持ち場についた。',arrive:'荷と札が工房に届いた。',tags:'札の係は荷札を数え終えた。',scale:'道具の係は秤の重りを点検した。',
    }[action]};
  },
  read:s=>[['鈴の様子',!s.bell?'係がいない':s.arrive?'荷が着いたと知らせた':'荷を待つ'],
    ['札と秤',(s.tags?'数え終わり':'まだ数えていない')+'・'+(s.scale?'点検済み':'未点検')],['今の様子',s.note??'工房の入口は空いている。']],
  checks:{'荷が来る前に鈴の係を置き、まだ鳴らない様子を記す':s=>s.bell&&!s.arrive,
    '荷が着いたと知らせ、札と秤を分けて調べる':s=>s.bell&&s.arrive&&s.tags&&s.scale},
};
const facilities={
  local:{name:'工房の二台',rate:2,travel:0,fee:0},
  towers:{name:'二つの塔と工房',rate:6,travel:4,fee:2},
  rental:{name:'借りた十二台',rate:12,travel:3,fee:9},
  out:{name:'工房の外の台',outside:true},
  serial:{name:'工房の一台',rate:2,travel:0,fee:0},
  many:{name:'工房の複数の台',rate:6,travel:0,fee:0},
};
function jobPlacement(prompt,modes,checks){
  return {
    prompt,
    controls:{...Object.fromEntries(modes.map(mode=>[mode,facilities[mode].name+'に頼む'])),measure:'荷札24枚を調べる段取りを試す'},
    start:()=>({mode:null,result:null}),
    send(s,action){
      if(action!=='measure')return {mode:action,result:null,note:'仕事を任せる場所を選んだ。'};
      if(!s.mode)return {...s,note:'どこに頼むか先に決めよう。'};
      const site=facilities[s.mode];
      if(site.outside)return {...s,result:{blocked:true},note:'帳面は工房の外へは出せない。'};
      return {...s,result:{work:Math.ceil(24/site.rate),travel:site.travel,fee:site.fee},note:'運搬と作業にかかった時間を足した。'};
    },
    read(s){
      const rows=[['仕事を頼む場所',facilities[s.mode]?.name??'未選択'],['結果',s.note??'まだ試していない。']];
      if(!s.result||s.result.blocked)return rows;
      const {work,travel,fee}=s.result;
      return [...rows,['台で調べる時間',work+'刻'],['荷を受け渡す時間',travel+'刻'],
        ['調べ終わるまで',work+travel+'刻'],['貸し賃',fee+'枚']];
    },
    checks,
  };
}
const estimates=jobPlacement('荷札が24枚あります。調べ終わるまで8刻以内、使える銀貨は3枚です。工房だけ、塔との協力、台を借りる案で、何が足りないかを比べよう。',
  ['local','towers','rental'],{
    '工房の台だけでは時間が足りないことを確かめる':s=>s.mode==='local'&&s.result?.work>8,
    '塔と分ければ時間と銀貨が足りることを確かめる':s=>s.mode==='towers'&&s.result?.work+s.result?.travel<=8&&s.result.fee<=3,
    '台を借りると銀貨が足りないことを確かめる':s=>s.mode==='rental'&&s.result?.fee>3,
  });
const stay=jobPlacement('今度は工房から持ち出せない帳面の24枚です。まず外へ頼めるか確かめよう。それから、工房の中で一台と複数の台に分ける場合を試そう。',
  ['out','serial','many'],{
    '帳面を工房の外へ出せないことを確かめる':s=>s.result?.blocked===true,
    '工房で一台に任せた時間を記す':s=>s.mode==='serial'&&s.result?.work===12,
    '工房で複数の台に分けた時間を記す':s=>s.mode==='many'&&s.result?.work===4,
  });

const materialRows=[[1,2],[3,4]], supplyColumns=[[5,7],[6,8]], cells=['左上','右上','左下','右下'];
const multiplication={
  prompt:'表の行と列を一つずつ選びます。同じ位置にある数を掛けて足すと一欄が埋まります。左上を作ってから、残る三欄を埋めよう。',
  controls:{row1:'材料の表の上の行',row2:'材料の表の下の行',col1:'札の表の左の列',col2:'札の表の右の列',fill:'選んだ行と列で欄を埋める',reset:'新しい表を空にする'},
  start:()=>({row:0,col:0,values:[null,null,null,null],steps:null}),
  send(s,a){
    if(a==='reset')return multiplication.start();
    if(a.startsWith('row')||a.startsWith('col'))return {...s,[a.slice(0,3)]:Number(a.at(-1))-1,steps:null,note:'参照する行か列を変えた。'};
    const products=materialRows[s.row].map((value,index)=>value*supplyColumns[s.col][index]);
    const target=2*s.row+s.col;
    const values=s.values.map((value,index)=>index===target?products[0]+products[1]:value);
    return {...s,values,steps:products.join(' と '),note:cells[target]+'の欄を書いた。'};
  },
  read:s=>[['選んだ行',materialRows[s.row].join('、')],['選んだ列',supplyColumns[s.col].join('、')],['掛けた結果',s.steps??'未確認'],
    ...cells.map((cell,index)=>[cell,String(s.values[index]??'空')])],
  checks:{'左上の欄を埋める':s=>s.values[0]===19,
    '左右上下の四欄を全て埋める':s=>s.values.join()==='19,22,43,50'},
};
const charges={large:16777216,minus:-16777216,one:1,other:1};
const chargeControls=Object.fromEntries(Object.keys(charges).map((key,i)=>[key,'札'+(i+1)+'（'+charges[key]+'）を右端に並べる']));
const sumWith=(order,round)=>order.reduce((value,key)=>round(value+charges[key]),0);
const rounding={
  prompt:'二枚の大きな数の札と、1の札二枚があります。桁の少ない道具で左から足し、途中で何が落ちるか見よう。答えが1、2、0になる順を試そう。',
  controls:{...chargeControls,sum:'左から一枚ずつ足す',reset:'並べた札を全部戻す'},
  start:()=>({order:[],total:null,steps:[]}),
  send(s,a){
    if(a==='reset')return rounding.start();
    if(a!=='sum')return s.order.includes(a)?{...s,note:'その札はもう並べた。'}:{...s,order:[...s.order,a],total:null,note:'札を並べた。'};
    if(s.order.length!==4)return {...s,note:'先に四枚の札を並べよう。'};
    let total=0;
    const steps=s.order.map(key=>total=Math.fround(total+charges[key]));
    return {...s,total,steps,note:'一枚ずつ足した時の数を控えた。'};
  },
  read:s=>[['並べた札',s.order.map(key=>charges[key]).join('、')||'なし'],['一枚ずつ足した時の数',s.steps.join('、')||'未確認'],
    ['足した結果',String(s.total??'未確認')],['今の様子',s.note??'札を並べる場所は空。']],
  checks:{'足した結果が1になる並びを見つける':s=>s.total===1,'足した結果が2になる並びを見つける':s=>s.total===2,
    '足した結果が0になる並びを見つける':s=>s.total===0},
};
const compareTools={
  prompt:'台と道具を選び、同じ並びの札を足します。遠い台は計算が早くても、札を往復させる間も待ちます。桁を多く残せる道具で、検算の2との差がなくなるか試そう。',
  controls:{near:'近い台を使う',far:'遠い台を使う',small:'桁の少ない道具を使う',big:'桁を多く残せる道具を使う',measure:'札を運んで時間と答えを調べる'},
  start:()=>({place:'near',precision:'small',trial:null}),
  send(s,a){
    if(a==='near'||a==='far')return {...s,place:a,trial:null,note:'台を選んだ。'};
    if(a==='small'||a==='big')return {...s,precision:a,trial:null,note:'道具を選んだ。'};
    const far=s.place==='far';
    const total=sumWith(['large','one','minus','other'],s.precision==='small'?Math.fround:x=>x);
    return {...s,trial:{travel:far?5:0,work:far?1:4,error:Math.abs(total-2)},note:'札を運び、道具で足して検算した。'};
  },
  read:s=>[['選んだ台',s.place==='near'?'近い台':'遠い台'],['道具',s.precision==='small'?'桁の少ない道具':'桁を多く残せる道具'],
    ...(s.trial?[['往復',s.trial.travel+'刻'],['台で計算',s.trial.work+'刻'],
      ['全部で',s.trial.travel+s.trial.work+'刻'],['検算との差',String(s.trial.error)]]:[['試した結果','未確認']])],
  checks:{'遠い台と桁の少ない道具で移動も含めた時間を調べる':s=>s.place==='far'&&s.precision==='small'&&s.trial?.travel===5,
    '近い台と同じ道具で時間を比べる':s=>s.place==='near'&&s.precision==='small'&&s.trial?.travel===0,
    '桁を多く残せる道具で検算と一致する':s=>s.precision==='big'&&s.trial?.error===0},
};
export const workshopJobsAndTablesExperiments={
  'workshop-choose-where-to-run-each-kind-of-guild-work':playEvents([divided,estimates,stay]),
  'workshop-check-the-matrix-totals-on-more-than-one-calculator':playEvents([multiplication,rounding,compareTools]),
};
