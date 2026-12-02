import {playEvents} from './workshop-measurements.js';

const initial=[0,0,8,0,0,0];
const nextTemperature=(left,middle,right)=>Math.floor((left+2*middle+right)/4);
const numbers=values=>values.join('、');
function oneBox(values){
  return values.map((value,i)=>i===0||i===values.length-1?0:nextTemperature(values[i-1],value,values[i+1]));
}
function half(side,values,boundary){
  if(side==='left')return [0,nextTemperature(values[0],values[1],values[2]),nextTemperature(values[1],values[2],boundary[1])];
  return [nextTemperature(boundary[0],values[3],values[4]),nextTemperature(values[3],values[4],values[5]),0];
}
const boxLabels={left:'左',right:'右'};
const boxStart=()=>({values:initial,history:[],boundary:null,left:null,right:null,exchanged:0,compared:null,note:''});
function boxes(prompt,checks,{compare=false,singleHalf=false}={}){
  const controls={share:'左右の境目の温度札を交換する',right:'右の箱の次の温度を出す',
    ...(singleHalf?{}:{left:'左の箱の次の温度を出す',advance:'左右の温度をそろえて次の刻へ進む'}),
    ...(compare?{compare:'一人で計算した温度と照合する'}:{}),reset:'温かい石を置いた時に戻る'};
  return {
    prompt,controls,start:boxStart,
    send(s,a){
      if(a==='reset')return boxStart();
      if(a==='share'){
        if(s.boundary)return {...s,note:'この刻の境目の札は受け取っている。'};
        return {...s,boundary:s.values.slice(2,4),exchanged:s.exchanged+2,left:null,right:null,note:'同じ刻の境目の温度札を交換した。'};
      }
      if(a==='advance'){
        if(!s.left||!s.right)return {...s,note:'左右の札がそろうまで待つ。'};
        const values=[...s.left,...s.right];
        return {...s,values,history:[...s.history,values],left:null,right:null,boundary:null,compared:null,note:'二つの箱の温度を記した。'};
      }
      if(a==='compare'){
        if(s.history.length===0)return {...s,note:'最初の刻の温度を先に記そう。'};
        let expected=initial;
        const matches=s.history.map(values=>{
          expected=oneBox(expected);
          return numbers(values)===numbers(expected);
        });
        return {...s,compared:{matches,expected},note:'同じ条件で一人で続けた計算と一刻ずつ照合した。'};
      }
      const values=half(a,s.values,s.boundary??[0,0]);
      return {...s,[a]:values,note:boxLabels[a]+'の箱で、'+(s.boundary?'隣の札を使った。':'隣の札がないため0として試算した。')};
    },
    read(s){
      const rows=[['何刻進んだか',s.history.length+'刻'],['今の温度',numbers(s.values)],
        ['境目で受け取った札',s.boundary?'左から '+s.boundary[0]+'、右から '+s.boundary[1]:'まだ受け取っていない'],
        ['右の箱の次の温度',s.right?numbers(s.right):'未計算']];
      if(!singleHalf)rows.push(['左の箱の次の温度',s.left?numbers(s.left):'未計算']);
      if(compare)rows.push(['交換した温度札',s.exchanged+'枚'],['検算',s.compared?
        s.compared.matches.every(Boolean)?s.history.length+'刻目まで一致':'違う温度がある':'未確認']);
      if(s.compared)rows.push(['一人で続けた時の温度',numbers(s.compared.expected)]);
      return [...rows,['今の様子',s.note]];
    },
    checks,
  };
}
const exchange=boxes('左の箱の右端の石が8、ほかの石は0。右の箱で境目の札を受け取る前に温度を出し、左から8の札を受け取った後と比べよう。',{
  '札を受け取らないと、右の箱の温度は0のままになる':s=>!s.boundary&&s.right?.[0]===0,
  '左の箱から温度札を受け取り、右の箱にも温かさが伝わることを記す':s=>s.boundary!==null&&s.right?.[0]===2,
},{singleHalf:true});
const sync=boxes('次の温度は「左の温度＋自分の温度の二倍＋右の温度」を足し、4で割って端数を切り捨てます。両端の石は0のままです。左右の札を交換し、左だけできた時と両方できた時に次へ進めるか確かめよう。',{
  '左だけでは次の刻へ進めないことを記す':s=>s.left!==null&&!s.right&&s.note==='左右の札がそろうまで待つ。',
  '左右の札をそろえ、一刻目の温度を記す':s=>s.history.length===1&&numbers(s.values)==='0、2、4、2、0、0',
});
const verify=boxes('境目の温度は二刻目には変わります。刻ごとに交換して左右を計算し、結果をそろえた後、一人で続けた値と比べよう。',{
  '一刻目の温度を照合する':s=>s.history.length===1&&s.compared?.matches.every(Boolean),
  '二刻目も照合して、交換した札が四枚であることを確かめる':s=>s.history.length===2&&s.exchanged===4&&s.compared?.matches.every(Boolean),
},{compare:true});

const flags=[false,true];
const ways=flags.flatMap(red=>flags.flatMap(blue=>flags.map(white=>({red,blue,white}))));
const describe=cards=>[cards.red?'赤':'',cards.blue?'青':'',cards.white?'白':''].filter(Boolean).join('と')||'札なし';
const forRed=(red)=>ways.filter(way=>way.red===red);
const branches={
  prompt:'赤を使う係と使わない係に、それぞれ候補を渡そう。青と白の使い方をすべて含んでいるか確かめよう。',
  controls:{red:'赤を使う候補を係に渡す',noRed:'赤を使わない候補を別の係に渡す',reset:'候補を渡す前に戻る'},
  start:()=>({red:null,noRed:null}),
  send(s,a){
    if(a==='reset')return branches.start();
    return {...s,[a]:forRed(a==='red'),note:'赤の札を使うかどうかで候補を分けた。'};
  },
  read:s=>[['赤あり',s.red?s.red.length+'通り':'未配分'],['その候補',s.red?s.red.map(describe).join('、'):'なし'],
    ['赤なし',s.noRed?s.noRed.length+'通り':'未配分'],['その候補',s.noRed?s.noRed.map(describe).join('、'):'なし']],
  checks:{'赤を使う四つの候補を分ける':s=>s.red?.length===4,'赤を使わない残り四つも分ける':s=>s.noRed?.length===4},
};
function satisfies({red,blue,white},noBlue){
  return (red||blue)&&(!red||white)&&!white&&(!noBlue||!blue);
}
const results={
  prompt:'赤か青を少なくとも一つ選びます。赤を選ぶと白も必要ですが、白は禁止です。赤を使う係から先に調べ、次に使わない係も調べよう。青もなくなった時はどうなるかな。',
  controls:{red:'赤を使う四通りを調べる',noRed:'赤を使わない四通りを調べる',noBlue:'青の札がなくなった場合に切り替える',
    reset:'青の札がある場合に戻る'},
  start:()=>({noBlue:false,red:null,noRed:null}),
  send(s,a){
    if(a==='reset')return results.start();
    if(a==='noBlue')return {...results.start(),noBlue:true,note:'青の札を使わない場合に切り替えた。'};
    return {...s,[a]:forRed(a==='red').filter(way=>satisfies(way,s.noBlue)),note:'四つの候補を三つの決まりと照らし合わせた。'};
  },
  read:s=>{
    const matches=[...(s.red??[]),...(s.noRed??[])];
    const branch=options=>options===null?'報告待ち':options.length+'通りが決まりを守る';
    const decision=matches.length?'決まりに合う札あり':s.red&&s.noRed?'両方調べたが見つからない':s.red||s.noRed?'もう一人の報告待ち':'二人の報告待ち';
    return [['青の札',s.noBlue?'使えない':'使える'],['赤を使う係',branch(s.red)],['赤を使わない係',branch(s.noRed)],
      ['札の判定',decision],['合う組み合わせ',matches.length?matches.map(describe).join('、'):'なし']];
  },
  checks:{'赤を使う係だけの報告では、全体の答えを決められない':s=>!s.noBlue&&s.red?.length===0&&s.noRed===null,
    '赤を使わない係が、青だけなら決まりに合うと確かめる':s=>!s.noBlue&&s.noRed?.some(way=>way.blue),
    '青が使えない時は両方の報告を確認し、該当する札がないと分かる':s=>s.noBlue&&s.red?.length===0&&s.noRed?.length===0},
};
const sameCard={
  prompt:'荷を出す係は白の印を求め、受け取る係は白の付いた荷を受け取れません。一つの荷に共通の札を使います。白を付けた場合と付けない場合を両方の係に確かめよう。',
  controls:{white:'荷に白の札を付ける',plain:'荷に白の札を付けない',test:'二人の係に荷の印を確認してもらう'},
  start:()=>({white:false,tested:false}),
  send(s,a){
    if(a==='test')return {...s,tested:true,note:'同じ札を二人の係に見てもらった。'};
    return {white:a==='white',tested:false,note:'荷に付ける札を変えた。'};
  },
  read:s=>[['白の札',s.white?'あり':'なし'],['荷を出す係',!s.tested?'未確認':s.white?'合う':'合わない'],
    ['荷を受け取る係',!s.tested?'未確認':s.white?'合わない':'合う'],
    ['今の様子',s.note??'二人に確認を頼んでいない。']],
  checks:{'白を付けると出す係にだけ合う':s=>s.tested&&s.white,
    '白を外すと受け取る係にだけ合う':s=>s.tested&&!s.white},
};
export const workshopHeatAndCardsExperiments={
  'workshop-share-the-edge-temperatures-before-the-next-tick':playEvents([exchange,sync,verify]),
  'workshop-split-the-guilds-logic-puzzle-into-two-cases':playEvents([branches,results,sameCard]),
};
