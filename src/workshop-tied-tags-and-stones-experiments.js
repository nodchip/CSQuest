import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function sheet(innerName){
  const incoming={name:'月',source:'外から届いた札'};
  const inner={name:innerName,source:'中の係が渡す札'};
  return {name:incoming.name,source:[inner,incoming].find(tag=>tag.name===incoming.name).source};
}
const rename=measurement('外から届いた「月」の札を、帳面の空き欄に入れます。この帳面では、同じ名前が中の係の札にも付いていると、中の係の札を指す決まりです。中の係が使う名前を替えて、空き欄がどちらの札を指すか確かめよう。',
  [['name','中の係が使う札の名前',{moon:'月のまま',star:'星に付け替える'}]],
  ({name})=>{
    const {name:placed,source}=sheet(name==='moon'?'月':'星');
    return [['空き欄に書いた名前',placed],['空き欄が指すのは',source]];
  },
  [{name:'moon'},{name:'star'}],
  ({name})=>picture('空き欄の札がどちらを指すか',ctx=>{
    const inner=name==='moon'?'月':'星';
    const {source}=sheet(inner);
    for(const [i,label] of ['外の札：月','中の札：'+inner].entries()){
      const x=27+i*151;
      const chosen=source.startsWith(i?'中':'外');
      ctx.fillStyle=chosen?'#d9ad75':'#a6c3b1';ctx.fillRect(x,58,130,39);
      ctx.fillStyle='#274337';ctx.fillText(label,x+10,81);
    }
    ctx.fillText('空き欄は「月」 → '+source,27,133);
  }));

const layouts={repeat:['outer','outer'],nested:['outer','inner']};
const replace=measurement('表の係と中の係が、どちらも同じ「葉」の名前を使っています。表の係に「花」が届きました。ひもが表の係につながっている欄だけ替える場合と、名前だけを見て替える場合を試そう。',
  [['layout','二つの欄のつながり',{repeat:'どちらも表の係',nested:'一つは表の係、もう一つは中の係'}],
    ['rule','札を替えるとき',{tied:'表につながる欄だけ',label:'「葉」の欄をすべて'}]],
  ({layout,rule})=>{
    const tags=layouts[layout].map(owner=>owner==='outer'||rule==='label'?'花':'葉');
    const overwritten=layouts[layout].some((owner,i)=>owner==='inner'&&tags[i]!=='葉');
    return [['欄に残った札',tags.join('・')],['中の係の札',overwritten?'間違って消した':'勝手に変えていない']];
  },
  [{layout:'repeat',rule:'tied'},{layout:'nested',rule:'tied'},{layout:'nested',rule:'label'}]);

const choose=measurement('二つの札を順に受け取る箱です。先に入れた札を手元に残し、次の札は受け取っても使いません。何枚渡したかと、届く順を替えてみよう。',
  [['order','札が届く順',{sun:'日、次に雲',cloud:'雲、次に日'}],
    ['turns','渡した札の枚数',{1:'一枚まで',2:'二枚とも'}]],
  ({order,turns})=>{
    const cards=(order==='sun'?['日','雲']:['雲','日']).slice(0,Number(turns));
    return [['受け取った順',cards.join(' → ')],['手元にある札',cards[0]],
      ['箱',cards.length===1?'二枚目を待っている':'仕事を終えた']];
  },
  [{order:'sun',turns:1},{order:'sun',turns:2},{order:'cloud',turns:2}]);

const tools={zero:()=>0,first:n=>n[0],second:n=>n[1]};
const sources=['source','最初の道具',{zero:'いつもゼロにする',first:'手前の数を取る',second:'奥の数を取る'}];
const stones=measurement('手前に二個、奥に五個の石を並べました。どちらかの石を取る道具と、何を渡しても石を空にする道具があります。取り出した数に一個足す道具もつないでみよう。',
  [sources,['next','次の道具',{keep:'そのまま受け取る',add:'石を一個増やす'}]],
  ({source,next})=>{
    const start=tools[source]([2,5]);
    return [['最初の道具から出た石',start+'個'],['最後に受け取った石',(start+(next==='add'?1:0))+'個']];
  },
  [{source:'second',next:'add'},{source:'first',next:'add'},{source:'zero',next:'keep'},{source:'zero',next:'add'}],
  ({source,next})=>picture('先に取り出した石と、道具を通った石',ctx=>{
    const start=tools[source]([2,5]);
    for(const [row,count] of [start,start+(next==='add'?1:0)].entries()){
      const y=52+row*56;
      ctx.fillStyle='#274337';ctx.fillText(row?'最後':'初め',27,y+14);
      for(let i=0;i<count;i++){
        ctx.fillStyle=row?'#d7b37e':'#9cbeaa';ctx.fillRect(79+i*39,y,29,26);
      }
    }
  }));

function countFrom(start,left){
  const trail=[start];
  while(left>0){
    start++;
    left--;
    trail.push(start);
  }
  return trail;
}
const accumulate=measurement('二個から数え始めます。木札の数だけ石を一個ずつ足し、木札を一枚ずつ裏返します。木札がないときは、最初の数をそのまま渡します。',
  [['times','最初に残っている木札',{0:'なし',1:'一枚',3:'三枚'}]],
  ({times})=>{
    const trace=countFrom(2,Number(times));
    return [['石の数の移り変わり',trace.join(' → ')],['石を足した回数',(trace.length-1)+'回'],['仕事の終わりに渡す石',trace.at(-1)+'個']];
  },
  [{times:0},{times:1},{times:3}]);

const marks={zero:[2,1,0],none:[1],blocked:[1,null,0]};
function inspect(sequence,limit){
  const checked=[];
  for(let place=0;place<limit;place++){
    const mark=sequence[place%sequence.length];
    checked.push(place);
    if(mark===null)return [checked,'途中の札が返らず、先へ進めない'];
    if(mark===0)return [checked,place+'番を返した'];
  }
  return [checked,'ここまでにゼロは返らなかった'];
}
const findZero=measurement('番号順に札を預け、返ってきた数がゼロになる最初の番号を探します。札が返らないうちは次へ進めません。返事がある列と、すべての返事が一になる列、途中で返事が途切れる列を比べよう。',
  [['row','札に対する返事',{zero:'二、一、ゼロの順',none:'どの番号も一',blocked:'一、返事なし、ゼロ'}],
    ['limit','見守る番号の数',{2:'二つまで',4:'四つまで'}]],
  ({row,limit})=>{
    const [checked,outcome]=inspect(marks[row],Number(limit));
    return [['札を預けた番号',checked.join(' → ')],['観察した結果',outcome]];
  },
  [{row:'zero',limit:2},{row:'zero',limit:4},{row:'none',limit:4},{row:'blocked',limit:4}]);

export const workshopTiedTagsAndStonesExperiments={
  'workshop-rename-the-tied-mark-before-substituting':changingConditions([rename,replace,choose]),
  'workshop-step-through-the-counting-stones-until-a-rule-returns':changingConditions([stones,accumulate,findZero]),
};
