import {changingConditions,measurement} from './workshop-measurements.js';
import {relativeLuminance} from './endgame-text-contrast.js';

const colors={dark:[51,92,73],light:[136,151,122]};
const background=[246,237,211];
function noticeContrast(ink){
 return (relativeLuminance(background)+0.05)/(relativeLuminance(colors[ink])+0.05);
}
function paintedSign({ink,labels}) {
 return {
  caption:'墨の色と門の名、状態を替えた案内の見本',
  render(document){
   const block=document.createElement('div');
   block.dataset.contrastExample=ink;
   block.className='garden-output-example';
   block.style.backgroundColor='rgb('+background.join(',')+')';
   block.style.color='rgb('+colors[ink].join(',')+')';
   for(const [gate,state] of [['西門','閉鎖中'],['東門','通れます']]){
    const label=document.createElement('p');
    label.textContent=gate+(labels==='written'?'：'+state:'');
    label.style.borderInlineStart='0.4rem solid '+(state==='閉鎖中'?'#a8533b':'#317b62');
    label.style.paddingInlineStart='0.4rem';
    block.append(label);
   }
   return block;
  }
 };
}
const inkTest=measurement('薄い紙に二つの門の案内を書きます。墨が紙から読み分けられるかと、色が分からなくても門の状態が分かるかを、別々に試そう。',
 [['ink','字に使う色',{dark:'濃い緑の墨',light:'明るい緑の墨'}],
  ['labels','閉鎖の知らせ',{color:'札の脇の色で伝える',written:'「閉鎖中」「通れます」と書く'}]],({ink,labels})=>{
  const ratio=noticeContrast(ink);
  return [['紙と字の明るさの比',ratio.toFixed(2)],['普通の字の目安4.5に届くか',ratio>=4.5?'目安を満たした':'目安に届かなかった'],
   ['色を区別せず読める状態',labels==='written'?'西門は閉鎖中、東門は通れる':'門の名前しか分からない']];
 },[{ink:'dark',labels:'color'},{ink:'light',labels:'color'},{ink:'light',labels:'written'},{ink:'dark',labels:'written'}],paintedSign);
const readGate=measurement('西門と東門の札を並べ直すと、見出しと状態が離れてしまうことがあります。見出しと状態を読み進める順で確かめよう。',
 [['layout','門の札の束ね方',{together:'一つの門の名と状態を一緒にする',apart:'門の名前を先に並べ、下の行に状態だけ並べる'}],
  ['order','門を出す順',{west:'西門から',east:'東門から'}]],({layout,order})=>{
  const east='東門・通れます',west='西門・閉鎖中';
  return [['読む順に案内を追う',layout==='apart'?(order==='west'?'西門、東門、閉鎖中、通れます':'東門、西門、閉鎖中、通れます'):(order==='west'?[west,east]:[east,west]).join('、')],
   ['状態がどの門か分かるか',layout==='together'?'門を入れ替えても名前と状態が一緒に読める':'どの状態がどの門か、読んだ順ではつながらない']];
 },[{layout:'together',order:'west'},{layout:'apart',order:'west'},{layout:'apart',order:'east'},{layout:'together',order:'east'}]);

const experiences={
 model:{view:'巻物の中に描いた橋だけを見る',movement:['頭と手の動き']},
 lens:{view:'ここにある机に橋の絵を重ねる',movement:['机の見え方','近くに置いた物の映り方']},
 hands:{view:'机の上に橋を置き、手を伸ばして動かす',movement:['部屋の形','手の動き']},
};
const inRoom=measurement('橋の展示には三つの見方があります。見える景色と別に、見る人の動きや部屋から何が仕掛けに入るかを確かめよう。',
 [['view','使う橋の見本',{model:'巻物の中の橋',lens:'机の上の絵と橋',hands:'手を伸ばして動かせる橋'}]],({view})=>[
  ['その人に見えるもの',experiences[view].view],['仕掛けに渡るもの',experiences[view].movement.join('、')],
  ['隣にいる人について',view==='model'?'この見本は部屋の映り方を使わない':view==='lens'?'近くを通った人も映り得る':'近くの人の形も含まれ得る']
 ],[{view:'model'},{view:'lens'},{view:'hands'}]);
const drawBridge=measurement('橋を机に置くには机の位置が必要です。台の上だけで済む場合と、別の場所へ記録を送る場合で、あとから他の人が何を知れるか試そう。',
 [['way','見本の動きと記録',{save:'部屋の記録も外の係へ送り、預ける',local:'台の上で机の位置だけ使い、記録は取っておかない',paper:'紙の図で同じ橋の道を見る'}],
  ['company','すぐ横にいる人',{alone:'本人だけ',near:'別の人が近くにいる'}]],({way,company})=>[
  ['別の場所で見られるもの',way==='save'?(company==='near'?'部屋と近くにいる人の記録':'部屋の見え方の記録'):'この見本は別の場所へ記録を送らない'],
  ['本人が体験を断った時',way==='paper'?'仕掛けで見られる道を紙で読める':'別の見方として紙を選べる']
 ],[{way:'save',company:'alone'},{way:'save',company:'near'},{way:'local',company:'near'},{way:'paper',company:'near'}]);

const methodLabels={stack:'薄い層を重ねる',cut:'板を削ってくぼみを作る',join:'底と縁を別々に作って合わせる'};
const madeTray=measurement('幅40、奥行25、高さ8の札皿を作ります。一枚0.2ずつ重ねる場合、向きを替えると何枚になるか。削る刃が届かない場合や、継ぎ目が残る作り方も比べよう。',
 [['method','作り方',methodLabels],['shape','台に置く向きと角の形',{flat:'平らに置く。隅は広い',upright:'横に立てる。縁が張り出す',tight:'隅が狭く、刃が届かない'}]],({method,shape})=>{
  const height=shape==='upright'?25:8;
  return [['同じ厚さの層を重ねる枚数',method==='stack'?Math.ceil(height/0.2):'重ねる方法は使わない'],
   ['作り始める前に見ること',method==='stack'?(shape==='upright'?'張り出した縁を支える必要がある':'皿の幅と材料の縮みを調べる'):
    method==='cut'?(shape==='tight'?'隅に刃が届かない':'使う刃で隅まで届く'):'底と縁の継ぎ目を確かめる']];
 },[{method:'stack',shape:'flat'},{method:'stack',shape:'upright'},{method:'cut',shape:'tight'},{method:'join',shape:'flat'}]);
const fitsTray=measurement('設計図の幅は40でも、材料が縮んだ皿は39になるかもしれません。幅39.5の木札を実際の見本に置く場合と、図を見るだけの場合を比べよう。',
 [['check','幅を確かめる物',{plan:'描いた型紙だけ',made:'出来た皿に木札を置く'}],
  ['material','出来た皿',{shrunk:'幅が39まで縮んだ皿',steady:'幅40に仕上がった皿'}]],({check,material})=>{
  const inside=material==='shrunk'?39:40;
  return [['確かめた幅',check==='plan'?40:inside],['幅39.5の木札を入れられるか',check==='plan'?'まだ木札を置いていない':inside>=39.5?'入った':'皿の幅が足りず入らない']];
 },[{check:'plan',material:'shrunk'},{check:'made',material:'shrunk'},{check:'made',material:'steady'}]);

const spoken=measurement('賑やかな道で旅人が行き先を尋ねました。「東門」と「東森」は声だけだと似ています。聞こえた内容を示す場合と、文字で選び直す場合を試そう。',
 [['hear','声や札の届き方',{similar:'東門と東森が似て聞こえた',noise:'声が途切れて、場所が決まらない',quiet:'旅人は声を使わずに頼みたい'}],
  ['next','次の聞き返し方',{accept:'最初に聞こえた候補で案内する',ask:'二つの候補を示し、本人に尋ねる',written:'東門と東森を文字の札で選ぶ'}]],({hear,next})=>{
  const found=next==='written'||next==='ask'&&hear==='similar';
  return [['先に分かっていたこと',{similar:'東門と東森の候補が出た',noise:'場所の音が途中まで聞こえた',quiet:'声の頼みは届いていない'}[hear]],
   ['そのまま歩き始めるか',found?'東門と本人に確かめてから案内した':next==='accept'&&hear==='similar'?'確かめず違う東森へ案内した':'行き先は確認できていない']];
 },[{hear:'similar',next:'accept'},{hear:'similar',next:'ask'},{hear:'noise',next:'ask'},
    {hear:'noise',next:'written'},{hear:'quiet',next:'written'}]);
const discontinue=measurement('最初に聞こえた案内が違うと、旅人が教えてくれました。聞き取りをやめる時と、札で行き先を選び直す時に、どの状態へ戻るか見てみよう。',
 [['next','旅人が選んだ札',{no:'「その行き先ではない」',stop:'「ここでやめる」',written:'「文字で選び直す」'}]],({next})=>[
  ['行き先の状態',next==='no'?'場所はまだ決まっていない':next==='stop'?'案内を始める前に戻った':'同じ候補を札から選べる'],
  ['そのまま聞き続けるか',next==='stop'?'聞くのをやめた':'本人がまた使う方法を選べる']
 ],[{next:'no'},{next:'stop'},{next:'written'}]);

export const workshopCraftAndConversation={
 'workshop-check-text-contrast-and-group-related-parts-of-a-route-notice':changingConditions([inkTest,readGate]),
 'workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality':changingConditions([inRoom,drawBridge]),
 'workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part':changingConditions([madeTray,fitsTray]),
 'workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback':changingConditions([spoken,discontinue]),
};
