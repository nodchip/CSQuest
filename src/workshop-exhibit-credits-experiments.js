import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[37,49,63],gold=[225,177,96],blue=[108,169,221],green=[118,183,138],red=[219,113,98];
const permissions={
  a:{mark:true,owner:'作者の文書がある',practice:true},
  b:{mark:false,owner:'出所を調べている',practice:false},
  c:{mark:true,owner:'作者の文書は見ることだけ認める',practice:false},
};
const shipment={
  close:{matches:[true,true,true,true],venues:['room']},
  changed:{matches:[true,false,false,false],venues:['room','hall']},
};
function useArtwork({painting,purpose}){
  const source=permissions[painting];
  const canUse=purpose==='practice'?source.practice:painting!=='b';
  return {source,canUse};
}
function reviewExhibit({result,venue}){
  const {matches,venues}=shipment[result];
  const matchedParts=matches.filter(Boolean).length;
  return {matchedParts,allowed:venues.includes(venue)&&matchedParts<4};
}
const permission=changingConditions([
  measurement('工房では、模様を覚える道具に絵を見せて練習させます。作者の印がある絵もない絵もあります。甲、乙、丙の文書を見て、工房で見る場合と練習に使う場合を比べましょう。',
    [['painting','調べる絵',{a:'甲の絵',b:'乙の絵',c:'丙の絵'}],
      ['purpose','工房での使い方',{read:'工房の中で見る',practice:'模様を覚える練習に使う'}]],settings=>{
      const {source,canUse}=useArtwork(settings);
      const message=canUse?'この使い方が文書で認められている':settings.painting==='b'?'出所と許可が分かるまで待つ':'この使い方の許可がない';
      return [['絵にある作者の印',source.mark?'あり':'なし'],['文書の確認',source.owner],['決めた扱い',message]];
    },[{painting:'a',purpose:'practice'},{painting:'b',purpose:'practice'},
      {painting:'c',purpose:'practice'},{painting:'c',purpose:'read'}],settings=>{
      const {source,canUse}=useArtwork(settings);
      return colorGrid([blue,source.mark?gold:dark,canUse?green:red],3,'左は絵。中央の金色は作者の印。右は使い方を確かめた結果。',32);
    }),
  measurement('練習のあと、道具が描いた絵を展示します。構図、模様、色、飾りがすべて元の絵と重なったら、展示を待つとリラと決めました。重なる所と、作者が認めた展示先を調べます。練習に使う許可はどの案でも得ています。',
    [['result','道具が描いた絵',{close:'四か所とも元と重なる下絵',changed:'一か所だけ元と重なる下絵'}],
      ['venue','展示する場所',{room:'工房の内覧室',hall:'町の広場',other:'遠くの町の会場'}]],settings=>{
      const {matchedParts,allowed}=reviewExhibit(settings);
      return [['重なった所',matchedParts+' / 4か所'],['今回の展示に必要なこと',
        allowed?'許可の文書がある会場で、作者名と絵の出所を添える':matchedParts===4?'元と重なるため展示を保留して確かめる':'この会場について作者の許可を確かめる']];
    },[{result:'close',venue:'room'},{result:'changed',venue:'other'},{result:'changed',venue:'hall'}]),
]);

function drawing({edit,rule}){
  const right=edit==='stretch'?10:7;
  return [[2,2],[right,2],[right,rule==='equal'?right:7],[2,rule==='equal'?right:7]];
}
function drawingPicture(settings){
  const points=drawing(settings),right=points[1][0],top=points[2][1];
  const cells=Array.from({length:13*13},(_,i)=>{
    const x=i%13,y=12-Math.floor(i/13);
    if(points.some(([a,b])=>x===a&&y===b))return gold;
    return ((x>=2&&x<=right&&(y===2||y===top))||(y>=2&&y<=top&&(x===2||x===right)))?blue:dark;
  });
  return colorGrid(cells,13,'伸ばした後の四角。角は金色、辺は青。',13);
}
function rays({surface}){
  const direct=[[1,7],[7,1]];
  const incidence=Math.SQRT1_2;
  const bend=incidence/1.5;
  const glassX=7+8*bend/Math.sqrt(1-bend**2);
  const onward=surface==='mirror'?[[7,1],[12,6]]:surface==='glass'?[[7,1],[glassX,-7]]:[];
  return {direct,onward};
}
function pathPicture(settings){
  const {direct,onward}=rays(settings);
  const cells=Array.from({length:14*16},(_,i)=>{
    const x=i%14,y=8-Math.floor(i/14);
    if(x>=direct[0][0]&&x<=direct[1][0]&&x+y===direct[0][0]+direct[0][1])return gold;
    if(onward.length&&x>=7&&x<=onward[1][0]){
      const expected=1+(x-7)*(onward[1][1]-1)/(onward[1][0]-7);
      if(Math.abs(expected-y)<.5)return blue;
    }
    return y===1?green:dark;
  });
  return colorGrid(cells,14,'金色の線は面に届く光。青い線がある場合は、その先へ進む光。',11);
}
const notes={
  sketch:{primary:['形を直接動かす工夫','辺や点の関係を保つ工夫'],later:'街の土台を描く道具'},
  light:{primary:['鏡をはね返る光をたどる','透ける面を抜ける光をたどる'],later:'水辺の景色を描く道具'},
  motion:{primary:['踊り手と一緒に記録の仕方を考える','一人ずつ体や補助具に合わせて調整する'],later:'工房での今後の試み'},
};
const booklet=changingConditions([
  measurement('三つの工夫を紹介する展示のうち、形を直接動かす道具から試します。角をつかんで横へ伸ばすとき、縦横を同じ長さに保つ決まりがある場合とない場合を比べましょう。',
    [['edit','四角の角',{start:'最初の位置',stretch:'右へ三目盛り動かす'}],
      ['rule','縦と横の長さ',{free:'動かした辺だけ変える',equal:'同じ長さを保つ'}]],settings=>{
      const points=drawing(settings);
      return [['横の長さ',points[1][0]-points[0][0]],['縦の長さ',points[2][1]-points[1][1]]];
    },[{edit:'start',rule:'free'},{edit:'stretch',rule:'free'},{edit:'stretch',rule:'equal'}],drawingPicture),
  measurement('三つの工夫を紹介する札を用意します。光の台では板を替え、光が当たった後に進む先を試します。形と踊りの台では、工夫ができたときの記録と、後から使った例を読み分けましょう。',
    [['topic','工夫',{sketch:'描いた形を直接動かす',light:'光をたどる',motion:'踊り手と動きを記録する'}],
      ['source','開く記録',{original:'最初の工夫を伝える記録',later:'後から使った例'}],
      ['surface','光の台で取り替える板',{wall:'光を通さない板',mirror:'鏡',glass:'透ける板'}]],({topic,source,surface})=>{
      const entry=notes[topic];
      const {onward}=rays({surface});
      return [['記録に書かれている内容',source==='original'?entry.primary.join('、'):entry.later],
        ['最初の工夫や共同作業の紹介',source==='original'?'この記録を出所にできる':'最初の記録も開いて確かめる'],
        ...(topic==='light'?[['板に当たった後の光',!onward.length?'この面で追うのをやめる':onward[1][1]>1?'はね返る':'面の向こうへ進む']]:[]),
        ...(topic==='motion'?[['まだ分からないこと','すべての踊り手に同じように使えるか']]:[])];
    },[{topic:'sketch',source:'original'},{topic:'light',source:'original',surface:'wall'},
      {topic:'light',source:'original',surface:'mirror'},{topic:'light',source:'original',surface:'glass'},
      {topic:'motion',source:'later'},{topic:'motion',source:'original'}],
    settings=>settings.topic==='light'?pathPicture(settings):undefined),
]);

export const workshopExhibitCreditsExperiments={
  'workshop-separate-permissions-for-training-images-from-publication-of-generated-images':permission,
  'workshop-match-three-graphics-contributions-to-the-original-work-that-records-them':booklet,
};
