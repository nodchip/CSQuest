import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[40,51,64],gold=[226,182,101],blue=[110,169,219],green=[118,180,140],red=[221,108,94];
const positions={
  narrow:{distance:100,width:20},near:{distance:100,width:50},far:{distance:200,width:50},
};
const hands={bare:[0,1,2,3,4],gloves:[0,4,6,8,11]};
function hits(offsets,width,gap){
  return offsets.map(x=>Math.abs(x)<=width/2?'target':x>=width/2+gap&&x<=width*1.5+gap?'neighbor':'space');
}
function count(values,key){
  return values.filter(value=>value===key).length;
}
function targetPicture({placement}){
  const {distance,width}=positions[placement];
  const columns=27;
  const cells=Array.from({length:columns*5},(_,i)=>{
    const x=i%columns*10,y=Math.floor(i/columns);
    if(x===10&&y===2)return gold;
    if(Math.abs(x-10-distance)<=width/2&&y>0&&y<4)return blue;
    return dark;
  });
  return colorGrid(cells,columns,'金色が手の出発点、青が押す札。',9);
}
const reach=changingConditions([
  measurement('案内の札に手を伸ばすとき、札までの距離と、押せる幅の両方が関わります。同じ距離で幅を広げた場合と、広い札を遠くへ置いた場合を比べましょう。',
    [['placement','札の位置と幅',{narrow:'100 mm先、幅20 mm',near:'100 mm先、幅50 mm',far:'200 mm先、幅50 mm'}]],({placement})=>{
      const {distance,width}=positions[placement];
      return [['札までの距離',distance+' mm'],['押せる幅',width+' mm'],
        ['札の押しにくさの目安',Number(Math.log2(1+distance/width).toFixed(2))]];
    },[{placement:'narrow'},{placement:'near'},{placement:'far'}],targetPicture),
  measurement('座ったまま、手袋をした手で札を押します。広い札でも、届かない高さでは押せません。届く位置に下げて、隣の札との間隔を広げたときも比べてください。',
    [['height','札の高さ',{high:'座ると手が届かない高さ',low:'座って手が届く高さ'}],
      ['gap','隣の札との間隔',{tight:'狭く並べる',spaced:'間を空ける'}]],({height,gap})=>{
      const offsets=hands.gloves.map(offset=>offset*5);
      const values=height==='high'?[]:hits(offsets,positions.near.width,gap==='tight'?5:40);
      return [['手が届いたか',height==='high'?'届かない':'届いた'],
        ['押した五回のうち狙った札',values.length?count(values,'target')+'回':'押せなかった'],
        ['隣を押した回数',values.length?count(values,'neighbor')+'回':'押せなかった']];
    },[{height:'high',gap:'tight'},{height:'low',gap:'tight'},{height:'low',gap:'spaced'}]),
]);

const steps=['出発の札','渡し場の札','橋の札'];
function resumeBoard({interruption,cue}){
  const last=interruption==='after'?1:0;
  const next=steps[last+1];
  const visible=cue==='labels'?next:cue==='color'&&interruption==='during'?next:null;
  return {last:steps[last],visible};
}
const initialChoices=[
  ...Array(7).fill('yes'),...Array(8).fill('keep'),...Array(5).fill('no'),
];
function chooseNotices(preset){
  return initialChoices.map(choice=>choice==='keep'?preset==='yes':choice==='yes');
}
const resumption=changingConditions([
  measurement('旅人が渡し場の札を調べている途中で声をかけられました。途中で目を離したり、調べ終えたあとに戻ってきたりしたとき、どの札を次に見ればよいか確かめます。',
    [['interruption','旅人が戻った時',{during:'渡し場の札を見ている途中',after:'渡し場を調べ終え、しばらく後'}],
      ['cue','再開の手がかり',{none:'開いていた札は残らない',color:'次に見る札の色だけが変わる',labels:'終えた札と次の札を名前で示す'}]],settings=>{
      const {last,visible}=resumeBoard(settings);
      return [['実際に終えた札',last],['旅人が戻ったとき見つけた次の札',visible??'分からない']];
    },[{interruption:'after',cue:'none'},{interruption:'after',cue:'color'},{interruption:'after',cue:'labels'},
      {interruption:'during',cue:'labels'}],settings=>{
      const {last,visible}=resumeBoard(settings);
      return colorGrid(steps.map(step=>step===visible?blue:step===last?green:dark),3,'左から出発、渡し場、橋。緑は終えた札、青は見つけられた次の札。',27);
    }),
  measurement('次の案内を受け取るか、旅人が自分で切り替えられる札を出します。同じ説明と切り替え方で、最初の設定だけ変え、最後に受け取ることにした人数を比べましょう。',
    [['preset','最初の設定',{yes:'案内を受け取る状態',no:'案内を受け取らない状態'}]],({preset})=>{
      const decisions=chooseNotices(preset);
      return [['最後に受け取る人数',decisions.filter(Boolean).length+' / '+decisions.length+'人'],
        ['最初から変えなかった人数',decisions.filter(choice=>choice===(preset==='yes')).length+'人'],
        ['この記録では分からないこと','その設定を選んだ理由']];
    },[{preset:'yes'},{preset:'no'}]),
]);

const outlines=['style','地図の道の違い',{color:'線の色だけを変える',marked:'線に点と道の名前を添える'}];
const spacing=['spacing','道を開く札',{tight:'小さい札を寄せる',wide:'押せる幅と間隔を広げる'}];
function mapTest({view,style,spacing,hand}){
  const distinguish=view==='inside'||style==='marked';
  const touches=hits(hands[hand],spacing==='wide'?24:8,spacing==='wide'?6:1);
  return {distinguish,touches};
}
function mapPicture(settings){
  const {distinguish,touches}=mapTest(settings);
  const columns=14;
  const cells=Array.from({length:columns*7},(_,i)=>{
    const x=i%columns,y=Math.floor(i/columns);
    if(y===1&&x>0&&x<13)return distinguish?green:gold;
    if(y===3&&x>0&&x<13&&(settings.style==='color'||x%2===0))return distinguish?red:gold;
    if(y===5&&x>=2&&x<=10&&x%2===0)return {target:green,neighbor:red,space:gold}[touches[(x-2)/2]];
    return dark;
  });
  return colorGrid(cells,columns,'上の二本は地図の道。下の五つの印は試した押し方。緑は狙った札、赤は隣の札。',12);
}
const map=changingConditions([
  measurement('昼の屋外では地図に光が映り、緑と赤の道を見分けにくい人がいます。手袋をした配達人は小さな札を押し違えました。線に印を添えることと、押せる所を広げることを一つずつ試しましょう。',
    [outlines,spacing],settings=>{
      const {distinguish,touches}=mapTest({...settings,view:'glare',hand:'gloves'});
      return [['利用できる道を見分けたか',distinguish?'見分けられた':'道を取り違えた'],
        ['五回のうち隣の札を押した回数',count(touches,'neighbor')+'回']];
    },[{style:'color',spacing:'tight'},{style:'marked',spacing:'tight'},{style:'marked',spacing:'wide'}],
    settings=>mapPicture({...settings,view:'glare',hand:'gloves'})),
  measurement('線と札を直した地図で、同じ道を探します。光が映る屋外と屋内の両方で道を見分け、手袋をはずしても札を押せるか調べましょう。',
    [['view','地図を開く場所',{glare:'光が映る屋外',inside:'屋内'}],
      ['hand','押すときの手',{gloves:'手袋をしている',bare:'手袋をはずす'}]],settings=>{
      const {distinguish,touches}=mapTest({...settings,style:'marked',spacing:'wide'});
      return [['利用できる道を見分けたか',distinguish?'見分けられた':'道を取り違えた'],
        ['五回のうち狙った札を押せた回数',count(touches,'target')+'回'],['隣の札を押した回数',count(touches,'neighbor')+'回']];
    },[{view:'glare',hand:'gloves'},{view:'inside',hand:'gloves'},{view:'inside',hand:'bare'}]),
]);

export const workshopTravelControlsExperiments={
  'workshop-compare-reach-and-target-size-at-a-trail-control':reach,
  'workshop-design-for-resumption-and-review-a-default-choice':resumption,
  'workshop-redesign-a-map-for-two-different-travel-conditions':map,
};
