import {playEvents} from './workshop-measurements.js';

const flowers=['ばら','ひなぎく','すみれ','すずらん','ききょう'];
const east=[0,2,4],west=[1,2,4];
const flowerList=ids=>ids.map(id=>flowers[id]).join('、')||'なし';
const sightings={
  prompt:'東の庭ですみれを見つけたことを記そう。もう一本のすみれと、ばらを見つけた後も、本数と種類の数を比べよう。',
  controls:{violet:'すみれを一本見つける',rose:'ばらを一本見つける',reset:'記録が空の時に戻る'},
  start:()=>({found:[]}),
  send(s,a){
    if(a==='reset')return sightings.start();
    const found=[...s.found,a==='rose'?0:2];
    return {found,note:'見つけた花を記録した。'};
  },
  read:s=>[['見つけた花',s.found.length+'本'],['異なる種類',new Set(s.found).size+'種類'],['種類の札',flowerList([...new Set(s.found)])]],
  checks:{'最初にすみれの種類を記す':s=>s.found.length===1&&s.found[0]===2,
    'すみれ二本とばら一本を二種類と数える':s=>s.found.length===3&&s.found.filter(flower=>flower===2).length===2},
};
const combine={
  prompt:'東と西の記録から、両方で見つかった花、東だけで見つかった花、どちらかで見つかった花をそれぞれ調べよう。',
  controls:{common:'両方にある花を集める',only:'東だけにある花を集める',all:'どちらかにある花を集める'},
  start:()=>({kind:null,result:[]}),
  send(_,kind){
    return {kind,result:flowers.flatMap((_,i)=>{
      const e=east.includes(i),w=west.includes(i);
      const take=kind==='common'?e&&w:kind==='only'?e&&!w:e||w;
      return take?[i]:[];
    }),note:'東と西の種類の札を比べた。'};
  },
  read:s=>[['東の庭',flowerList(east)],['西の庭',flowerList(west)],
    ['調べた花',s.kind?flowerList(s.result):'未確認']],
  checks:{'東と西に共通する花を記す':s=>s.kind==='common'&&s.result.join()==='2,4',
    '東だけにある花を記す':s=>s.kind==='only'&&s.result.join()==='0',
    'どちらかにある花を一種類ずつ記す':s=>s.kind==='all'&&s.result.length===4},
};
const layouts={
  prompt:'見つけた花は三種類です。候補が五種類の庭と百種類の庭で、一種類ごとに印を置く方法を試そう。百種類の庭では、見つけた名前だけを書いても記録できるかな。',
  controls:{small:'五種類が育つ庭を選ぶ',wide:'百種類が育つ庭を選ぶ',marks:'候補ごとに場所を取り、見つけた印を置く',
    names:'見つけた花の名前だけを書く'},
  start:()=>({size:5,kind:null,record:null}),
  send(s,a){
    if(a==='small'||a==='wide')return {size:a==='small'?5:100,kind:null,record:null,note:'庭を選んだ。'};
    const record=a==='marks'?Array.from({length:s.size},(_,i)=>east.includes(i)):[...east];
    return {...s,kind:a,record,note:'見つけた花の記録を置いた。'};
  },
  read(s){
    if(!s.record)return [['候補の種類',s.size+'種類'],['記録','未確認']];
    const found=s.kind==='marks'?s.record.flatMap((marked,i)=>marked?[i]:[]):s.record;
    return [['候補の種類',s.size+'種類'],[s.kind==='marks'?'印を置く場所':'書いた札',s.record.length+(s.kind==='marks'?'か所':'枚')],
      ['見つけた花',flowerList(found)]];
  },
  checks:{'五種類分の印で三種類を記録する':s=>s.kind==='marks'&&s.record.length===5,
    '同じ三種類でも百種類分の印の場所を取る':s=>s.kind==='marks'&&s.record.length===100,
    '候補が百種類でも見つけた名前は三枚で書ける':s=>s.kind==='names'&&s.size===100&&s.record.length===3},
};

const sites=['','入口','橋','林','井戸','坂','池','塔','花壇','門','小屋','祠','泉','丘','風車','見張り台'];
const placeList=list=>list.map(i=>sites[i]).join('、')||'なし';
const clues={1:3,3:7};
function trailSearch(prompt,goal,total,checks,{guided=false}={}){
  const initial=(mode='deep')=>({mode,pending:[1],visits:[],peak:1,found:false});
  const step=s=>{
    if(s.found||!s.pending.length)return s;
    const [at,...pending]=s.pending,found=at===goal;
    if(!found){
      const choices=s.mode==='guided'?[clues[at]].filter(Boolean):
        [2*at,2*at+1].filter(next=>next<=total);
      if(s.mode==='near')pending.push(...choices);
      else pending.unshift(...choices);
    }
    return {...s,pending,visits:[...s.visits,at],peak:Math.max(s.peak,pending.length),found,
      note:found?sites[at]+'に印があった。':sites[at]+'を調べた。'};
  };
  return {
    prompt,
    controls:{deep:'枝を奥へたどる',near:'入口に近い所から回る',...(guided?{guided:'塔へ続く道を教えてもらう'}:{}),
      step:'控えの先頭の場所を一つ調べる',finish:'見つけるまで見回る'},
    start:initial,
    send(s,a){
      if(a==='step')return step(s);
      if(a==='finish'){
        let next=s;
        while(next.pending.length&&!next.found)next=step(next);
        return next;
      }
      return initial(a);
    },
    read:s=>[['探す順',s.mode==='deep'?'枝を奥へ':s.mode==='near'?'近い所から':'教わった道を進む'],
      ['訪ねた場所',s.visits.length+'か所'],['調べた順',placeList(s.visits)],
      ['次に調べる控え',placeList(s.pending)],['控えの最大',s.peak+'か所'],['印',s.found?sites[goal]+'で見つけた':'まだ見つからない']],
    checks,
  };
}
const nearWell=trailSearch('井戸にある印を探そう。枝を奥へ進む方法と、入口に近い所から回る方法で、どこを訪ねたか一歩ずつ比べよう。',4,7,{
  '枝を奥へ進み、三か所目で井戸を見つける':s=>s.mode==='deep'&&s.found&&s.visits.length===3,
  '近い所から回り、四か所目で井戸を見つける':s=>s.mode==='near'&&s.found&&s.visits.length===4,
});
const farTower=trailSearch('今度は塔に印があります。場所を知らずに二つの順で探し、道を教えてもらった場合とも比べよう。',7,7,{
  '奥へ進む方法で、塔まで七か所回る':s=>s.mode==='deep'&&s.found&&s.visits.length===7,
  '近い所から回る方法でも、塔まで七か所回る':s=>s.mode==='near'&&s.found&&s.visits.length===7,
  '教わった道を通り、三か所で塔に着く':s=>s.mode==='guided'&&s.found&&s.visits.length===3,
},{guided:true});
const wideValley=trailSearch('もっと枝の多い谷で、最後の見張り台にある印を探します。二つの順で回り、次に調べる場所を一度に何か所控えたか比べよう。',15,15,{
  '枝を奥へ進むときの控えの最大を記す':s=>s.mode==='deep'&&s.found&&s.peak===4,
  '入口に近い所から回るときの控えの最大を記す':s=>s.mode==='near'&&s.found&&s.peak===8,
});

export const workshopFlowersAndTracksExperiments={
  'workshop-keep-one-entry-for-each-kind-of-flower':playEvents([sightings,combine,layouts]),
  'workshop-follow-a-tree-path-or-check-every-branch':playEvents([nearWell,farTower,wideValley]),
};
