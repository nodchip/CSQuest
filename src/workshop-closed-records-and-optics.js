import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {waveWidths,waveDensity} from './wave-packet.js';

const aCards=[4,6,1,0],bCards=[9,2,7,9];
const mod=value=>(value%101+101)%101;
const exampleKey=7;
// Each list of coefficients is a teaching model evaluated at a fixed value when opened.
function closedRecord(numbers,offset){
  return numbers.map((number,i)=>[mod(number-(i+offset)*exampleKey),i+offset]);
}
function joinClosed(a,b,op){
  return a.map((item,i)=>{
    const [c,d]=b[i], [x,y]=item;
    return op==='add'?[mod(x+c),mod(y+d)]:[mod(x*c),mod(x*d+y*c),mod(y*d)];
  });
}
const openOne=coefficients=>coefficients.reduce((total,value,i)=>mod(total+value*exampleKey**i),0);
const actorLabels={input:'札を出す二人',clerk:'合計する係',reader:'結果を開く係'};
const assignClosed=measurement('二人の札を、封を開けずに重ねる台があります。合計する係と、できた答えを開く係にどの道具を渡すか、工房の決まりを確かめよう。',
  [['actor','仕事をする人',actorLabels],['job','頼むこと',{wrap:'札に封をする',combine:'閉じた札を重ねる',open:'結果が届いた札を開く'}]],({actor,job})=>{
    const assigned={input:'wrap',clerk:'combine',reader:'open'};
    return [['頼んだ仕事',assigned[actor]===job?'引き受けられる':'別の係に頼む']];
  },[{actor:'input',job:'wrap'},{actor:'clerk',job:'combine'},{actor:'clerk',job:'open'},{actor:'reader',job:'open'}]);
const tryClosed=measurement('同じ位置の数を足す注文と、掛ける注文が来ました。札は閉じたまま台へ入れ、答えを受け取る係で開いて、普通の計算と照合しよう。',
  [['op','閉じたまま行う仕事',{add:'同じ場所を足す',mul:'同じ場所を掛ける'}],['wrapping','封をする手順',{first:'最初に包んだ札',again:'包み直した札'}]],({op,wrapping})=>{
    const a=closedRecord(aCards,wrapping==='first'?2:20),b=closedRecord(bCards,5);
    const result=joinClosed(a,b,op).map(openOne);
    const direct=aCards.map((n,i)=>op==='add'?n+bCards[i]:n*bCards[i]);
    return [['左の束の封の印',a.map(row=>row.join('／')).join('、')],['開いた答え',result.join('、')],
      ['開く前から数を見て計算した答えとの違い',result.filter((n,i)=>n!==direct[i]).length]];
  },[{op:'add',wrapping:'first'},{op:'mul',wrapping:'first'},{op:'add',wrapping:'again'}]);
const pastClosed={raw:[131185,45],add:[131185,44],mul:[196721,14]};
const closedCost=measurement('別の工房で使った本式の道具の帳面です。そのままの封、足し算の封、掛け算の封で、持ち運ぶ量と開けられる余裕を見比べてね。',
  [['operation','帳面で見る仕事',{raw:'封をしたところ',add:'足したところ',mul:'掛けたところ'}]],({operation})=>{
    const [size,space]=pastClosed[operation];
    return [['運ぶ封の大きさ',size],['開けられる余裕の目盛り',space]];
  },Object.keys(pastClosed).map(operation=>({operation})));
const giveClosed=measurement('外へ出す約束は、頼まれた合計を係に届けるところまでです。元の札を開いて渡すように頼まれたときと、答えを確かめられていないときも試そう。',
  [['request','外からの頼み',{proved:'照合が済んだ合計',detail:'札を開いた中身',missing:'まだ照合していない合計'}]],({request})=>{
    const result=joinClosed(closedRecord(aCards,2),closedRecord(bCards,5),'add').map(openOne);
    return [['外へ届けるもの',request==='proved'?result.join('、'):'届ける前に係へ確認する']];
  },[{request:'proved'},{request:'detail'},{request:'missing'}]);

const phases={0:'ずらさない',45:'45度',90:'90度',180:'180度'};
const routeMarks={none:'道しるべを付けない',marked:'道ごとに別の印を付ける'};
const percent=p=>Number((100*p).toFixed(2))+'%';
const asFixed=value=>Number(value.toFixed(6));
function twoPath(phase,mark){
  const contrast=mark==='marked'?0:Math.cos(Number(phase)*Math.PI/180);
  return [(1+contrast)/2,(1-contrast)/2];
}
function drawTrial(probabilities,count,seed=1371){
  let state=seed;
  const tally=probabilities.map(()=>0);
  const hits=[];
  for(let trial=0;trial<count;trial++){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    let point=state/2**32;
    const i=probabilities.findIndex((probability)=>{point-=probability;return point<0;});
    const bin=i<0?probabilities.length-1:i;
    tally[bin]++;
    if(trial<12)hits.push(bin);
  }
  return {tally,hits};
}
const phaseResult=(phase,mark)=>twoPath(phase,mark).map((p,i)=>['出口'+(i+1)+'の出やすさ',percent(p)]);
const singleLight=measurement('光の印を一つずつ模型へ送ります。入口は同じまま、出口が一つずつ光ることと、何回か送ったときの集まり方を見よう。',
  [['trial','送る回数',{'1':'一回','10':'十回'}]],({trial})=>{
    const out=drawTrial(twoPath(90,'none'),Number(trial));
    return [['光った出口の順',out.hits.map(i=>i+1).join('、')],['出口1と出口2の回数',out.tally.join('と')],['記録した回数',Number(trial)]];
  },[{trial:1},{trial:10}]);
const angles=measurement('左と右の道を合わせる前に、片側の光をずらします。四つのずらし方で、二つの出口に印が出やすい割合を比べよう。',
  [['phase','片側の光をずらす角度',phases]],({phase})=>phaseResult(phase,'none'),Object.keys(phases).map(phase=>({phase})));
const compareSamples=measurement('同じ模型に十回送ったあと、千回送ろう。毎回同じ回数ずつ出口が光る必要はありません。集めた割合と模型が示す出やすさを比べてね。',
  [['phase','片側の光をずらす角度',{'90':phases[90],'45':phases[45]}],['count','送る回数',{'10':'十回','1000':'千回'}]],({phase,count})=>{
    const probabilities=twoPath(phase,'none');
    const {tally}=drawTrial(probabilities,Number(count));
    return [['出口ごとの回数',tally.join('と')],['出口1が光った割合',percent(tally[0]/Number(count))],
      ['出口1の出やすさ',percent(probabilities[0])]];
  },[{phase:90,count:10},{phase:90,count:1000},{phase:45,count:1000}]);
const distinguishLight=measurement('同じずらし方のまま、どちらの道を通れば付くか分かる印を残します。道が分かる印を置いた場合と、置かなかった場合の出口を比べよう。',
  [['mark','途中に置くもの',routeMarks]],({mark})=>phaseResult(0,mark),Object.keys(routeMarks).map(mark=>({mark})));

const slitAngles=[Math.PI,-Math.PI/2,0,Math.PI/2];
const slitSections=['A','B','C','D'];
function slitOutput(mark){
  return slitAngles.map(angle=>(1+(mark==='marked'?0:.8)*Math.cos(angle))/4);
}
const slitCanvas=({mark,count})=>{
  const {tally}=drawTrial(slitOutput(mark),Number(count));
  return workshopCanvasPicture('光が着いた四つの区画',ctx=>{
    const max=Math.max(...tally);
    tally.forEach((amount,i)=>{
      const height=78*amount/max;
      ctx.fillStyle=['#69769b','#5f7b72','#8b6348','#526d68'][i];ctx.fillRect(55+i*62,100-height,34,height);
      ctx.fillStyle='#253e34';ctx.font='11px sans-serif';ctx.fillText(slitSections[i]+' '+amount,55+i*62,117);
    });
  });
};
const slitMark=measurement('二つの細いすき間を通った光を、壁の四つの区画に集めます。道の印を残したとき、どの区画に集まりやすいか比べよう。',
  [['mark','途中に置くもの',routeMarks],['count','光を送った回数',{'20':'二十回','1000':'千回'}]],({mark,count})=>{
    const p=slitOutput(mark),actual=drawTrial(p,Number(count));
    return [['模型が示す区画ごとの割合',p.map(percent).join('、')],['実際に記した回数',actual.tally.join('、')]];
  },[{mark:'none',count:20},{mark:'none',count:1000},{mark:'marked',count:1000}],slitCanvas);
const viewWave={x:'位置を読む',p:'動く勢いを読む'};
const shapes={baseline:'中くらいに集めた光',narrow:'狭く集めた光',wide:'広くした光'};
const waveSpread=measurement('別々に用意した同じ光から、位置の広がりと動く勢いの広がりを読みます。狭く集めた光と広くした光では、二つの幅がどう変わるかな。',
  [['shape','光の準備',shapes]],({shape})=>{
    const {x,p}=waveWidths(shape);
    return [['位置の広がり',x],['動く勢いの広がり',p],['二つの幅を掛けた数',x*p]];
  },Object.keys(shapes).map(shape=>({shape})));
const waveEvidence=measurement('同じように狭く集めた光を二度用意し、位置を読むときと動く勢いを読むときで調べる道具を替えよう。',
  [['view','調べること',viewWave],['shape','光の準備',shapes]],({view,shape})=>{
    const width=waveWidths(shape)[view];
    return [['調べた広がり',viewWave[view]],['幅',width],['真ん中の集まり方',asFixed(waveDensity(0,width))],
      ['離れた場所の集まり方',asFixed(waveDensity(1,width))]];
  },[{view:'x',shape:'narrow'},{view:'p',shape:'narrow'},{view:'p',shape:'wide'}]);

const polarization={
  h:[[1,0],[0,0]],a:[[Math.sqrt(.75),0],[0,.5]],b:[[Math.sqrt(.75),0],[.5,0]],
  r:[[Math.SQRT1_2,0],[0,Math.SQRT1_2]],
};
const bases={
  straight:[[[1,0],[0,0]],[[0,0],[1,0]]],
  diagonal:[[[Math.SQRT1_2,0],[Math.SQRT1_2,0]],[[Math.SQRT1_2,0],[-Math.SQRT1_2,0]]],
  circle:[[[Math.SQRT1_2,0],[0,Math.SQRT1_2]],[[Math.SQRT1_2,0],[0,-Math.SQRT1_2]]],
};
const basisWords={straight:'横と縦を見る',diagonal:'二つの斜めを見る',circle:'右回りと左回りを見る'};
const orientation={h:'横だけを通る光',a:'片側が90度ずれた光',b:'横と縦をずらさずに合わせた光',r:'右へ回る光'};
function paneDistribution(state,basis){
  return bases[basis].map(side=>{
    const re=state.reduce((acc,[x,y],i)=>acc+x*side[i][0]+y*side[i][1],0);
    const im=state.reduce((acc,[x,y],i)=>acc+y*side[i][0]-x*side[i][1],0);
    return re*re+im*im;
  });
}
const paneStraight=measurement('まずは横と縦を分けるガラスをのぞきます。光を三種類用意して、横と縦のどちらに多く届くか比べよう。',
  [['light','用意する光',{h:orientation.h,a:orientation.a,b:orientation.b}]],({light})=>{
    const [x,y]=paneDistribution(polarization[light],'straight');
    return [['横に出る割合',percent(x)],['縦に出る割合',percent(y)]];
  },[{light:'h'},{light:'a'},{light:'b'}]);
const paneTurn=measurement('横と縦を分けて見たときには同じ結果の光が二種類ありました。斜めも見られるガラスに替えて、同じ光をもう一度用意して見比べてね。',
  [['light','用意する光',{a:orientation.a,b:orientation.b}],['basis','使うガラス',{straight:basisWords.straight,diagonal:basisWords.diagonal}]],({light,basis})=>{
    const [left,right]=paneDistribution(polarization[light],basis);
    return [['一つ目に出る割合',percent(left)],['二つ目に出る割合',percent(right)]];
  },['a','b'].flatMap(light=>['straight','diagonal'].map(basis=>({light,basis}))));
const paneRepeat=measurement('横に出た光をもう一度ガラスへ通します。同じガラスならどう見えるかな。右へ回る光を作った場合にも、ガラスを取り替えて比べよう。',
  [['light','ガラスへ通す光',{h:'前に横で見つかった光',r:orientation.r}],['basis','使うガラス',basisWords]],({light,basis})=>{
    const [left,right]=paneDistribution(polarization[light],basis);
    return [['一つ目に出る割合',percent(left)],['二つ目に出る割合',percent(right)]];
  },[{light:'h',basis:'straight'},{light:'h',basis:'diagonal'},{light:'r',basis:'straight'},{light:'r',basis:'circle'}]);

export const workshopClosedRecordsAndOptics={
  'workshop-add-the-records-without-opening-their-seals':changingConditions([assignClosed,tryClosed,closedCost,giveClosed]),
  'workshop-send-one-light-mark-through-two-paths':changingConditions([singleLight,angles,compareSamples,distinguishLight]),
  'workshop-read-the-pattern-behind-two-narrow-slits':changingConditions([slitMark,waveSpread,waveEvidence]),
  'workshop-turn-the-glass-to-measure-a-qubit':changingConditions([paneStraight,paneTurn,paneRepeat]),
};
