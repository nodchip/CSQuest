import {changingConditions,measurement} from './workshop-measurements.js';

const fixed=value=>Number(value.toFixed(4));
const paths={whole:'本体を直して使い続ける',return:'外した部品を回収に出す',material:'回収した部品を原料に戻す'};
const mass=measurement('修理した本体は20の重さ、外した部品は4の重さです。直した本体、回収へ渡した部品、工房へ戻った原料を、ひとまとめにせず帳面につけよう。',
  [['path','追うもの',paths],['sort','回収した部品の扱い',{usual:'いつもの選別',better:'よく選り分ける'}]],({path,sort})=>{
    const total=4,returned=2.8,usable=returned*(sort==='usual'?.5:.75);
    if(path==='whole')return [['使い続ける本体の重さ',20],['捨てた量に入れなかった重さ',20]];
    if(path==='return')return [['外した部品の重さ',total],['回収に運んだ分',returned],['今回の回収に乗らなかった分',fixed(total-returned)]];
    return [['売り場に戻る原料',fixed(usable)],['扱った部品と原料の差',fixed(returned-usable)]];
  },[{path:'whole',sort:'usual'},{path:'return',sort:'usual'},{path:'material',sort:'usual'},{path:'material',sort:'better'}]);
const accounts={all:'各地で出た道具の山',certified:'回収と処理が帳面に載った分',rest:'帳面で行き先を追えない分'};
const weighBooks=measurement('遠い土地から集まった帳面には、出た量と、回収の記録に載る割合が載っています。出た量から、追うことのできた分を計算し、残った分の行き先まで言えるか考えよう。',
  [['view','見たい量',accounts]],({view})=>{
    const millions=62,recorded=millions*.223;
    if(view==='all')return [['帳面で見た年','記録を集めた年と報告を配った年は別'],['出た量',millions]];
    if(view==='certified')return [['記録に載る割合','22.3%'],['記録を追えた量',fixed(recorded)]];
    return [['記録に載らない量',fixed(millions-recorded)],['全部の行き先','この帳面では追えない']];
  },Object.keys(accounts).map(view=>({view})));
const scopes={waste:'捨てた部品の重さ',air:'材料を作るときと運ぶときの煙'};
const reuseParts=measurement('同じ仕事に使える部品が戻りました。本当に新品を作らずに済んだ場合と、戻ったあとも新品を作った場合で、部品の量と煙の目安を別に記録しよう。',
  [['record','帳面に書くこと',scopes],['reused','戻った部品の行き先',{instead:'次の注文で新品の代わりに使った',spare:'在庫に置き、新品も作った'}]],({record,reused})=>{
    const recycled=2.8;
    if(record==='waste')return [['捨てた部品の重さ',fixed(4-recycled)]];
    const made=reused==='instead'?0:3*2.8;
    return [['新しい部品を作る煙',fixed(made)],['運ぶときの煙',.6],['今回の範囲の煙の目安',fixed(.6+made)]];
  },[{record:'waste',reused:'instead'},{record:'air',reused:'instead'},{record:'air',reused:'spare'}]);

const hallPlans={near:'ふだんの台',rest:'早い台を仕事のあと休ませる',idle:'早い台をそのまま待たせる'};
function hallEnergy(plan){
  const [work,active,idle,ratio]={near:[8,.35,.1,1.3],rest:[3,.6,.05,1.6],idle:[3,.6,.15,1.6]}[plan];
  const working=work*active,waiting=(24-work)*idle;
  const it=working+waiting+.8;
  return {working,waiting,it,facility:it*ratio,ratio};
}
const measureHall=measurement('三つの作業台に同じ一日ぶんの仕事を頼みます。終わったあとも台がどれだけ力を使うか数えて、棚と知らせの道具の分を足そう。',
  [['plan','使い方',hallPlans]],({plan})=>{
    const {working,waiting,it}=hallEnergy(plan);
    return [['作業に使った力',fixed(working)],['待つ間に使った力',fixed(waiting)],['台、棚、知らせの道具が使った力',fixed(it)]];
  },Object.keys(hallPlans).map(plan=>({plan})));
const measureBuilding=measurement('工房全体では、台や棚のほか、風を送り熱を逃がします。台と棚を数えた数から、建物の分まで足して三つの使い方で比べよう。',
  [['plan','使い方',hallPlans]],({plan})=>{
    const {it,facility,ratio}=hallEnergy(plan);
    return [['工房全体を見積もる倍率',ratio],['台と棚の力',fixed(it)],['工房全体の力',fixed(facility)]];
  },Object.keys(hallPlans).map(plan=>({plan})));
const sources={own:'いつもの水車から届ける',smoke:'煙の目安が大きい場所から届ける',wind:'煙の目安が小さい場所から届ける'};
const measureAir=measurement('同じ仕事をする台でも、使う力を作る場所は選べます。工房全体で使う量と、力の出所ごとの煙の目安を別々に見よう。',
  [['plan','使い方',{near:hallPlans.near,rest:hallPlans.rest}],['source','工房の力の出所',sources]],({plan,source})=>{
    const {facility}=hallEnergy(plan);
    const factor={own:.3,smoke:.5,wind:.25}[source];
    return [['工房全体の力',fixed(facility)],['一日に出る煙の目安',fixed(facility*factor)]];
  },[{plan:'near',source:'own'},{plan:'rest',source:'smoke'},{plan:'rest',source:'wind'}]);

const lamps={a:'赤い札の設定',b:'青い札の設定',c:'緑の札の設定'};
const naps={a:[12,28],b:[20,25],c:[10,35]};
const goDark=measurement('作業が止まると、表示の灯りと大きな台は別々の時刻に休みます。灯りは十五分、台は三十分までに休むよう、三つの設定を比べよう。',
  [['option','試す設定',lamps]],({option})=>{
    const [light,table]=naps[option];
    return [['表示の灯りが休むまで',light+'分'],['大きな台が休むまで',table+'分'],
      ['灯りの約束',light<=15?'守った':'過ぎた'],['台の約束',table<=30?'守った':'過ぎた']];
  },Object.keys(lamps).map(option=>({option})));
const levels={a:[45,12,1,.3],b:[55,8,2.5,.3]};
const shifts={usual:[2,2,18,2],busy:[2,10,10,2]};
const dayEnergy=measurement('一日のうち、仕事中、荷を待つ間、休ませる間、すっかり消している間で使う力が違います。待つ時間が長い日も、二つの台を同じ使い方で比べよう。',
  [['option','計る台',{a:'手前の台',b:'奥の台'}],['work','今日の時間の使い方',{usual:'休む時間が長い日',busy:'荷を待つ時間が長い日'}]],({option,work})=>{
    const amount=shifts[work].map((hours,i)=>hours*levels[option][i]);
    return [['昼の仕事で使う力',amount[0]],['荷を待つ間に使う力',amount[1]],['休む間に使う力',amount[2]],['一日で使う力',fixed(amount.reduce((a,b)=>a+b,0))]];
  },['a','b'].flatMap(option=>['usual','busy'].map(work=>({option,work}))));
const powerEvidence=measurement('置き場の札には、どこまで調べたことを書けるかな。休む時刻の点検、一日の使用量、ものを作って使い終わるまでの記録を切り替えてみよう。',
  [['evidence','手元の帳面',{timers:'休む時刻だけ点検した',consumption:'同じ一日を二つの台で計った',whole:'作ったときから処分まで記録がそろう'}]],({evidence})=>{
    const known={timers:'休む時刻の二つの条件',consumption:'この使い方での一日分',whole:'記録に入れた期間での環境への影響'}[evidence];
    return [['帳面から言えること',known],['全部の条件を満たす工房の印','同じ種類の道具に必要な点検と担当に確認する']];
  },['timers','consumption','whole'].map(evidence=>({evidence})));

const endian={big:'大きい位を先に書く',little:'小さい位を先に書く'};
function markLength(n,order){
  const bytes=new Uint8Array(2);
  new DataView(bytes.buffer).setUint16(0,n,order==='little');
  return bytes;
}
const toHex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const codeHeader=measurement('先頭の二つの枠に、あとに続く札の枚数を書きます。大きい位と小さい位のどちらを先に書くかを替え、相手の決まりで読むとどうなるか見よう。',
  [['n','送る札の枚数',{'1':'一枚','256':'二百五十六枚','257':'二百五十七枚'}],['order','二つの枠の並べ方',endian]],({n,order})=>{
    const data=markLength(Number(n),order);
    return [['二つの枠の印',Array.from(data,toHex).join(' ')],
      ['相手が大きい位から読んだ枚数',new DataView(data.buffer).getUint16(0,false)]];
  },[{n:1,order:'big'},{n:256,order:'big'},{n:256,order:'little'},{n:257,order:'big'}]);
function foldLetters(data){
  const runs=[];
  for(const char of data){
    if(runs.at(-1)?.[0]===char)runs.at(-1)[1]++;
    else runs.push([char,1]);
  }
  return runs;
}
const stringRecords={uniform:'A'.repeat(256),varied:'AB'.repeat(128)};
const compressNotes=measurement('同じ印が続く札は、印と「何枚続くか」だけを書いて運べます。同じ印ばかりの束と、交互の束をたたんでから、元どおりに開くか試そう。',
  [['bundle','運ぶ札',{uniform:'同じ印が並ぶ束',varied:'違う印が交互に並ぶ束'}],['option','たたみ方',{raw:'たたまずに届ける',fold:'同じ印をまとめて届ける'}]],({bundle,option})=>{
    const text=stringRecords[bundle],fold=foldLetters(text);
    const size=option==='raw'?text.length:fold.length*2;
    const restored=option==='raw'?text:fold.map(([value,count])=>value.repeat(count)).join('');
    return [['元の枚数',text.length],['運ぶ印と回数の枠',size],['開いた束と元の束',restored===text?'同じ':'違った']];
  },['uniform','varied'].flatMap(bundle=>['raw','fold'].map(option=>({bundle,option}))));
const arrivalBoxes={good:['fold',2,[['A',256]],true],short:['fold',3,[['A',256]],true],
  unknown:['other',2,[['A',256]],true],large:['fold',2,[['A',400]],true],unproved:['fold',2,[['A',256]],false]};
const acceptLabels={good:'約束の形で印も照合できた包み',short:'先頭に書いた枚数と合わない包み',unknown:'開き方を知らない包み',large:'開くと規定の枚数を超える包み',unproved:'送り主の印を確かめられない包み'};
const inspectBox=measurement('受け取りでは、包みの形、外から見える枚数、開けたあとの枚数、番人が確認した印をそれぞれ調べます。条件が違う包みを載せ、どこで止めるか見よう。',
  [['box','届いた包み',acceptLabels]],({box})=>{
    const [form,length,runs,verified]=arrivalBoxes[box];
    if(form!=='fold')return [['受け取りの結果','開き方が分からない']];
    if(length!==2*runs.length)return [['受け取りの結果','書かれた枠の数と違う']];
    if(runs.reduce((total,[,n])=>total+n,0)>300)return [['受け取りの結果','開くと決めた枚数を超える']];
    if(!verified)return [['受け取りの結果','番人の印を確かめる']];
    return [['受け取りの結果',runs.map(([letter,count])=>letter.repeat(count)).join('').length+'枚を開いた']];
  },Object.keys(arrivalBoxes).map(box=>({box})));

export const workshopLedgerEnergyAndParcels={
  'workshop-weigh-the-parts-the-guild-takes-back':changingConditions([mass,weighBooks,reuseParts]),
  'workshop-count-all-the-power-used-by-the-computing-hall':changingConditions([measureHall,measureBuilding,measureAir]),
  'workshop-verify-the-machine-in-each-power-mode':changingConditions([goDark,dayEnergy,powerEvidence]),
  'workshop-pack-the-record-so-the-receiver-can-check-it':changingConditions([codeHeader,compressNotes,inspectBox]),
};
