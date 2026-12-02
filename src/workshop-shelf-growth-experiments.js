import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const room=['n','棚の枠',{16:'16枠',32:'32枠',64:'64枠',128:'128枠'}];
function reductions(n){
  let steps=0;
  for(let remaining=n;remaining>1;remaining=Math.ceil(remaining/2))steps++;
  return steps;
}
function shelfRead(n){
  return [['場所の分かる枠だけを読む','1回'],['候補が1枠になるまで半分にする',reductions(n)+'回'],['全枠を一つずつ読む',n+'回']];
}
function shelfPicture(n){
  return picture('棚の大きさごとの三つの作業回数',ctx=>{
    for(const [i,[label,value]] of shelfRead(n).entries()){
      const y=23+i*43;
      ctx.fillStyle='#2a4c40';ctx.fillText(label+' '+value,28,y);
      ctx.fillStyle='#bcd7c7';ctx.fillRect(28,y+10,240*Math.log2(parseInt(value)+1)/8,12);
    }
    ctx.fillStyle='#2a4c40';ctx.fillText('棒の幅は回数の増え方を縮めて表示',28,151);
  });
}
const counts=measurement('棚の枠の数を変えます。場所の分かる一枠だけを読む場合、残り一枠になるまで候補を半分にする場合、全枠を読む場合を比べよう。',
  [['n','棚の枠',{16:'16枠',32:'32枠',64:'64枠'}]],row=>shelfRead(Number(row.n)),
  [{n:16},{n:32},{n:64}],row=>shelfPicture(Number(row.n)));
const bigger=measurement('棚をもう一段広げます。64枠から128枠にすると、三つの作業の回数はそれぞれどのくらい変わるかな。',
  [room],row=>shelfRead(Number(row.n)),[{n:64},{n:128}]);
const evidence=measurement('同じ札を探しても、棚の手掛かりは違います。場所が分かる場合、番号順の場合、札がばらばらの場合に、使える調べ方を試そう。',
  [['shelf','手掛かり',{located:'置いた枠が分かる',ordered:'番号順だが枠は分からない',mixed:'番号順に並んでいない'}],
    ['method','探し方',{direct:'場所を指定して読む',half:'番号を比べて半分に絞る',walk:'左から一つずつ読む'}]],
  row=>{
    const ordered=Array.from({length:16},(_,i)=>i+1);
    const cards=row.shelf==='mixed'?ordered.slice(1).reverse().concat(1):ordered;
    const target=1;
    if(row.method==='direct'){
      if(row.shelf!=='located')return [['探した札','置いた枠が分からない']];
      return [['探した札','1回読んで見つけた']];
    }
    if(row.method==='half'&&row.shelf==='mixed')return [['探した札','どちらの半分にあるか判断できない']];
    let n=0;
    if(row.method==='half'){
      let lo=0,hi=cards.length;
      while(hi-lo>1){
        const mid=Math.floor((lo+hi)/2);
        n++;
        if(cards[mid]>target)hi=mid;
        else lo=mid;
      }
    }else{
      for(const card of cards){n++;if(card===target)break;}
    }
    return [['探した札',row.method==='half'?'半分にした回数 '+n+'回。最後の枠にあった':n+'回読んで見つけた']];
  },
  [{shelf:'located',method:'direct'},{shelf:'ordered',method:'direct'},{shelf:'ordered',method:'half'},
    {shelf:'mixed',method:'half'},{shelf:'mixed',method:'walk'}]);
const shelves=changingConditions([counts,bigger,evidence]);

const pairCounts=['n','表の一辺・道・人数それぞれの数',{4:'4',8:'8'}];
function paradeCounts(n){
  let routes=1,queue=1;
  for(let i=1;i<=n;i++){routes*=2;queue*=i;}
  return [n*n*n,routes,queue];
}
const paradeLabels=['二枚の表を合わせる掛け算','道の使い方','行列の並び'];
const paradeCountLabel=(count,i)=>count+(i===0?'回':'通り');
const parade=measurement('祭りの下調べをします。縦横が同じ長さの表を二枚合わせ、道は一本ごとに使うか選び、行列の順番は全部数えます。それぞれの規模を4から8へ増やしてね。',
  [pairCounts],row=>paradeCounts(Number(row.n)).map((count,i)=>[paradeLabels[i],paradeCountLabel(count,i)]),[{n:4},{n:8}],
  row=>picture('規模を変えたときの三つの結果',ctx=>{
    for(const [i,count] of paradeCounts(Number(row.n)).entries()){
      const y=23+i*43;
      ctx.fillStyle='#2a4c40';ctx.fillText(paradeLabels[i]+' '+paradeCountLabel(count,i),28,y);
      ctx.fillStyle='#e2b995';ctx.fillRect(28,y+10,235*Math.log2(count+1)/16,12);
    }
    ctx.fillStyle='#2a4c40';ctx.fillText('棒の幅は数の増え方を縮めて表示',28,151);
  }));
function sortCounts(n){
  let moved=0,compared=0;
  for(let width=1;width<n;width*=2)moved+=n;
  for(let remaining=n;remaining>1;remaining--)compared+=remaining-1;
  return [['二列ずつ合わせるときに移す札',moved+'枚'],['残りの最小を探すときの比較',compared+'回']];
}
const sorts=measurement('札を並べる二つのやり方を比べます。並んだ二列を合わせていくときは移した札を、一番小さい札を順に探すときは比べた回数を数えます。札を増やすと、どちらの数がどう変わるかな。',
  [['n','札の枚数',{16:'16枚',32:'32枚',64:'64枚'}]],
  row=>sortCounts(Number(row.n)),[{n:16},{n:32},{n:64}]);
const more=measurement('使える道を一本増やし、行列に並ぶ人も一人増やします。道の使い方と行列の並びは、それぞれ何倍になるかな。',
  [pairCounts],
  row=>{
    const n=Number(row.n);
    const before=paradeCounts(n),after=paradeCounts(n+1);
    return paradeLabels.slice(1).map((name,i)=>{
      const a=before[i+1],b=after[i+1];
      return [name,a+'通りから'+b+'通り、'+b/a+'倍'];
    });
  },
  [{n:4},{n:8}]);
const growth=changingConditions([parade,sorts,more]);

export const workshopShelfGrowthExperiments={
  'workshop-read-one-shelf-half-the-shelves-or-all-of-them':shelves,
  'workshop-count-powers-subsets-and-parade-orders':growth,
};
