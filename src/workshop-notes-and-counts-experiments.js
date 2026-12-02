import {playEvents} from './workshop-measurements.js';

const signals = {
  blue:{mark:'青',numbers:[3,5],duration:3},
  red:{mark:'赤',numbers:[7,5],duration:1},
};
const notesStart=()=>({time:0,queued:{},sent:[],note:''});
function arrive(s,id){
  if(Object.hasOwn(s.queued,id))return {...s,note:'その印の伝言は届いている。'};
  return {...s,queued:{...s.queued,[id]:s.time+signals[id].duration},note:signals[id].mark+'の伝言が届き、計算を始めた。'};
}
const sum=values=>values.reduce((a,b)=>a+b,0);
const answer=id=>sum(signals[id].numbers);
const waiting={
  prompt:'まだ伝言は届いていません。1刻進め、受付が進む間に作業台は空いていることを確かめよう。青の伝言を届けたら、3刻進めて答えを待とう。',
  controls:{blue:'青の伝言を届ける',wait:'受付をしながら1刻進める',reset:'伝言を待つところに戻る'},
  start:notesStart,
  send(s,action){
    if(action==='reset')return notesStart();
    if(action==='blue')return arrive(s,'blue');
    const time=s.time+1;
    return {...s,time,note:s.queued.blue===time?'青の伝言の計算が終わった。':'受付を一件進めた。'};
  },
  read:s=>{
    const done=s.queued.blue<=s.time;
    return [['受付が済んだ件数',s.time+'件'],['計算台',s.queued.blue===undefined?'手待ち':done?'計算済み':'計算中'],
      ['青の答え',done?String(answer('blue')):'まだない'],['今の様子',s.note]];
  },
  checks:{'受付は進んでも、伝言が来るまでは計算台が空いている':s=>s.time>0&&s.queued.blue===undefined,
    '青の伝言が届いてから3刻待ち、答えを記す':s=>s.queued.blue<=s.time},
};
const returns={
  prompt:'青が少し先に届きましたが、赤の方が早く終わります。先に来た使いに答えを渡すとどうなるかな。やり直して、今度は答えの印を見て渡そう。',
  controls:{advance:'1刻進める',oldest:'まだ返事を渡していない先着の使いに渡す',
    stamp:'答えと同じ印の使いに渡す',reset:'二通を受け取ったところに戻る'},
  start:()=>({...notesStart(),queued:{blue:3,red:1}}),
  send(s,action){
    if(action==='reset')return returns.start();
    if(action==='advance')return {...s,time:s.time+1,note:'1刻進めた。'};
    const ready=Object.keys(s.queued).filter(id=>s.queued[id]<=s.time&&!s.sent.some(reply=>reply.id===id))
      .sort((a,b)=>s.queued[a]-s.queued[b]);
    const id=ready[0];
    if(!id)return {...s,note:'渡せる答えはまだない。'};
    const recipient=action==='stamp'?id:Object.keys(s.queued).find(candidate=>!s.sent.some(reply=>reply.recipient===candidate));
    if(s.sent.some(reply=>reply.recipient===recipient))return {...s,note:signals[recipient].mark+'の使いにはすでに答えを渡した。'};
    return {...s,sent:[...s.sent,{id,recipient}],note:signals[recipient].mark+'の頼み手に'+signals[id].mark+'の答えを渡した。'};
  },
  read:s=>[['経過',s.time+'刻'],['答えができた伝言',Object.keys(s.queued).filter(id=>s.queued[id]<=s.time).map(id=>signals[id].mark).join('、')||'なし'],
    ['届けた返事',s.sent.map(({id,recipient})=>signals[recipient].mark+answer(id)).join('、')||'なし'],['今の様子',s.note]],
  checks:{'先に来た青の使いに赤の答えが渡る例を確かめる':s=>s.sent.some(reply=>reply.id==='red'&&reply.recipient==='blue'),
    '先にできた赤の答えと、続く青の答えを正しい相手に渡す':s=>s.sent.length===2&&s.sent.every(reply=>reply.id===reply.recipient)},
};
const pieces=['青 3',' 5｜赤 7 5｜'];
const ribbon={
  prompt:'伝言の終わりには「｜」の印があります。二切れの紙が順に届くので、印まで読めるか一切れずつ確かめよう。一つの切れ目と、一通の伝言の終わりは同じ場所かな。',
  controls:{piece:'次の紙片を受け取る',reset:'紙片が届く前に戻る'},
  start:()=>({received:0,buffer:'',messages:[]}),
  send(s,action){
    if(action==='reset')return ribbon.start();
    if(s.received===pieces.length)return {...s,note:'すべての紙片を受け取った。'};
    const complete=(s.buffer+pieces[s.received]).split('｜');
    const buffer=complete.pop();
    const messages=complete.map(text=>{
      const [mark,...numbers]=text.split(' ');
      return mark+sum(numbers.map(Number));
    });
    return {received:s.received+1,buffer,messages:[...s.messages,...messages],
      note:messages.length?'終わりの印までつながり、伝言を読めた。':'終わりの印はまだ届いていない。'};
  },
  read:s=>[['届いた紙片',s.received+'切れ'],['読めた伝言',s.messages.length+'通'],
    ['印と答え',s.messages.join('、')||'まだない'],['途中までの文字',s.buffer||'なし'],['今の様子',s.note??'紙片を待っている。']],
  checks:{'最初の紙片だけでは一通も読めないことを記す':s=>s.received===1&&s.buffer.length>0&&s.messages.length===0,
    '紙片をつないで、青と赤の二通を読む':s=>s.messages.join()==='青8,赤12'},
};

const four=[3,1,4,2];
const eight=[2,5,1,3,4,2,6,1];
const format=values=>values.map(value=>value??'―').join('、');
function fill(position,source,output,gap){
  const value=source[position]+(position>=gap?source[position-gap]:0);
  return output.map((old,i)=>i===position?value:old);
}
function fillAll(input,gap,useCopy,reverse=false){
  const positions=[...input.keys()];
  if(reverse)positions.reverse();
  let output=[...input];
  for(const i of positions)output=fill(i,useCopy?input:output,output,gap);
  return output;
}
const preserve={
  prompt:'左から順に、一つ左の札にある数を足します。読んだ札にそのまま書く場合と、新しい札を使う場合で、一段目に書かれる数を比べよう。',
  controls:{forward:'左から順番に一つ左を足す',separate:'前の札は残して、新しい札に書く',reset:'元の札でやり直す'},
  start:()=>({useCopy:false,output:null}),
  send(s,action){
    if(action==='reset')return preserve.start();
    if(action==='separate')return {useCopy:true,output:null,note:'前の札と別の場所に書く。'};
    return {...s,output:fillAll(four,1,s.useCopy),note:'一つ左の札を見て足した。'};
  },
  read:s=>[['元の札',format(four)],['書く場所',s.useCopy?'新しい札':'同じ札'],['書いた数',s.output?format(s.output):'まだない'],['この札で二段目へ進んだ時',s.output?format(fillAll(s.output,2,true)):'まだない']],
  checks:{'同じ札に上書きした時の一段目を記す':s=>!s.useCopy&&format(s.output??[])==='3、4、8、10',
    '前の札を残した時の一段目を記す':s=>s.useCopy&&format(s.output??[])==='3、4、5、6'},
};
function rounds(prompt,numbers,checks){
  const start=()=>({input:numbers,output:numbers.map(()=>null),gap:1,note:''});
  return {
    prompt,
    controls:{...Object.fromEntries(numbers.map((_,i)=>['position'+i,'左から'+(i+1)+'番目を数える'])),
      forward:'左の係から順に数える',reverse:'右の係から順に数える',advance:'札をそろえて次の段へ進む',reset:'最初の札に戻す'},
    start,
    send(s,action){
      if(action==='reset')return start();
      if(s.gap>=numbers.length)return {...s,note:'最後の段まで計算した。'};
      if(action==='advance'){
        if(s.output.includes(null))return {...s,note:numbers.length===4?'四枚そろうまで次へ進めない。':'八枚そろうまで次へ進めない。'};
        return {input:s.output,output:numbers.map(()=>null),gap:s.gap*2,note:'全員の札がそろい、次の段へ進んだ。'};
      }
      if(action.startsWith('position')){
        const position=Number(action.slice('position'.length));
        return {...s,output:fill(position,s.input,s.output,s.gap),note:'前の段の札を使って一人分を数えた。'};
      }
      return {...s,output:fillAll(s.input,s.gap,true,action==='reverse'),note:'全員が前の段の札を使って数えた。'};
    },
    read:s=>[['前の段の札',format(s.input)],['次に見に行く札',s.gap>=numbers.length?'数え終わった':s.gap+'つ左'],
      ['新しい札',format(s.output)],['今の様子',s.note]],
    checks,
  };
}
const twoRounds=rounds('最初の段は一つ左、次の段は二つ左の札を足します。新しい札がそろう前に先へ進めるか確かめ、全員分そろえて二段とも進めよう。',four,{
  '札が足りずに止まったところを記す':s=>s.gap===1&&s.note==='四枚そろうまで次へ進めない。',
  '間隔を一つ、二つと変え、四か所までの合計を求める':s=>s.gap===4&&format(s.input)==='3、4、8、10',
});
const threeRounds=rounds('今度は札が八枚あります。一段目は右から数えよう。次は左から、最後は右から数えて札をそろえよう。',eight,{
  '右の係から数えた一段目の札を記す':s=>s.gap===2&&format(s.input)==='2、7、6、4、7、6、8、7',
  '三段の札をそろえて八か所までの合計を求める':s=>s.gap===8&&format(s.input)==='2、7、8、11、15、17、23、24',
});

export const workshopNotesAndCountsExperiments={
  'workshop-start-a-calculation-when-a-message-reaches-the-workshop':playEvents([waiting,returns,ribbon]),
  'workshop-finish-the-running-total-one-round-at-a-time':playEvents([preserve,twoRounds,threeRounds]),
};
