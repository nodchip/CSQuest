import {parse,run} from './workshop-design-a-delivery-language.js';
import {deliveryLanguageReplay,deliveryLanguageHerbs,deliveryLanguagePlaces} from './delivery-language.js';
import {adjust,createAdjust} from './workshop-one-binary-two-hosts.js';
import {basic,tuned,cost,emitted} from './workshop-energy-across-a-language-tool.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const deliveryNames={take:'取る',pack:'包む',inspect:'包みを見る',travel:'移動する',give:'渡す'};
const trail=actions=>actions.map(action=>deliveryNames[action]).join(' → ');
const delivery=changingConditions([
  measurement('薬草を届ける指示を一枚で渡す場合と、細かい札で包みを点検する場合を動かします。どの仕事をしたか見てね。',
    [['method','指示の出し方',{short:'配達の札を一枚使う',steps:'包みを見る札を入れる'}]],({method})=>{
      const actions=method==='short'?deliveryLanguageReplay('domain',['deliver']):
        deliveryLanguageReplay('steps',['take','pack','inspect','travel','give']);
      return [['した仕事',trail(actions)],['包みの点検',actions.includes('inspect')?'あり':'なし']];
    },[{method:'short'},{method:'steps'}]),
  measurement('「届ける」のあとに品、次に村を書きます。欄の順を替え、村を書く前の札も試してから、二つの欄をそろえよう。',
    [['layout','札の並び',{wrong:'村、品の順',missing:'品だけ',normal:'品、村の順'}]],({layout})=>{
      const source='届ける '+{wrong:'川の村 月草',missing:'月草',normal:'月草 川の村'}[layout];
      const result=parse(source)?'受け付けた':layout==='missing'?'村が書いていない':'品と村の位置が違う';
      return [['組んだ札',source],['札の点検',result]];
    },[{layout:'wrong'},{layout:'missing'},{layout:'normal'}]),
  measurement('受け付けた一枚の札で、品を取って包み、村で渡すまで動かします。品を取る前に包もうとすると、どこで止まるかも試そう。',
    [['method','仕事の順',{normal:'取ってから包む',reverse:'包んでから取る'}]],({method})=>{
      const history=method==='normal'?['take','pack','travel','give']:['pack','take','travel','give'];
      try{return [['道具がした仕事',trail(deliveryLanguageReplay('steps',history))]];}
      catch{return [['道具がした仕事','この順では動けない']];}
    },[{method:'normal'},{method:'reverse'}]),
  measurement('川の村から月草を頼まれています。先に星草を、次に別の村を選んで、書き方が合っていても依頼と違う例を見ます。最後に、頼まれた品を頼まれた村へ届けてね。',
    [['herb','届ける品',{star:deliveryLanguageHerbs.star,moon:deliveryLanguageHerbs.moon}],
      ['place','行き先',deliveryLanguagePlaces]],({herb,place})=>{
      const [,outcome]=run('届ける '+deliveryLanguageHerbs[herb]+' '+deliveryLanguagePlaces[place]);
      const messages={'川の村の依頼と一致':'川の村に月草が届いた','川の村の依頼と品が違う':'品が違う','川の村の依頼と行き先が違う':'行き先が違う'};
      return [['札の点検','受け付けた'],['依頼と照らす',messages[outcome]]];
    },[{herb:'star',place:'river'},{herb:'moon',place:'mountain'},{herb:'moon',place:'river'}]),
]);

const inputs={minus:-2,zero:0,four:4,text:'4',fraction:2.5};
const sites={river:createAdjust(),hill:createAdjust()};
const machine=changingConditions([
  measurement('数字の札を三枚渡します。「4」と文字で書いた札と、端数がある札も渡し、受け入れる札を確かめてね。',
    [['card','渡す札',{minus:'数の−2',zero:'数の0',four:'数の4',text:'文字で書いた4',fraction:'端数がある2.5'}]],
    ({card})=>[['返った数',adjust(inputs[card])]],Object.keys(inputs).map(card=>({card}))),
  measurement('部品を呼ぶには名前を合わせ、端数がない数の札を用意します。名前を直してから札を替え、返事を確かめよう。',
    [['label','呼ぶ名前',{missing:'足すだけの部品',known:'二倍して一つ足す部品'}],
      ['card','渡す札',{text:'文字で書いた4',number:'数の4'}]],({label,card})=>{
      const response=label==='missing'?'名前が見つからない':card==='text'?'数の札に替えてほしい':adjust(4);
      return [['部品からの返事',response]];
    },[{label:'missing',card:'text'},{label:'known',card:'text'},{label:'known',card:'number'}]),
  measurement('川辺の台と丘の台で、同じ形の部品を取り付けます。同じ三枚を渡して答えがそろうか調べよう。',
    [['place','部品を付ける台',{river:'川辺の台',hill:'丘の台'}]],({place})=>[
      ['三枚の答え',[-2,0,4].map(sites[place]).join('、')],
    ],[{place:'river'},{place:'hill'}]),
  measurement('同じ部品を、受け入れ口が合う台と合わない台へ持っていきます。取り付けるところで止まるか、答えまで出るか比べよう。',
    [['place','部品を付ける台',{new:'川辺の台',old:'口の形が違う古い台'}]],({place})=>{
      const installed=place==='new';
      return [['点検',installed?'台に取り付けた':'台の受け入れ口が合わない'],['答え',installed?sites.river(4):'まだ動かない']];
    },[{place:'new'},{place:'old'}]),
]);

const plans={basic,tuned};
const water=changingConditions([
  measurement('すぐ使う道具と先に組み立てる道具で、準備の水と仕事の水を量ります。一回だけの日と十回使う日を比べよう。',
    [['plan','道具の作り方',{basic:'簡単に用意する道具',tuned:'先に組み立てる道具'}],
      ['count','使う回数',{once:'一回',many:'十回'}]],({plan,count})=>{
      const chosen=plans[plan],n=count==='once'?1:10;
      return [['準備の水量',chosen.build],['使った水量',chosen.run*n],['合わせた水量',cost(chosen,n)]];
    },Object.keys(plans).flatMap(plan=>['once','many'].map(count=>({plan,count})))),
  measurement('荷の大きさに合わせた道具を二度使います。毎回組み立てる場合と、同じ大きさの日に使い回す場合を比べます。二回目の荷の大きさが違う場合も試そう。',
    [['reuse','準備の仕方',{rebuild:'使うたびに組む',keep:'合う道具なら使い回す'}],
      ['job','二回目の荷',{same:'同じ大きさ',changed:'違う大きさ'}]],({reuse,job})=>{
      const sizes=[4,job==='same'?4:6];
      let builds=0,prepared=null;
      const results=sizes.map(size=>{
        if(reuse==='rebuild'||size!==prepared){prepared=size;builds++;}
        return prepared;
      });
      return [['準備した回数',builds+'回'],['整えた荷',results.join('、')],
        ['合わせた水量',tuned.build*builds+tuned.run*results.length]];
    },[{reuse:'rebuild',job:'same'},{reuse:'keep',job:'same'},{reuse:'keep',job:'changed'}]),
  measurement('同じ仕事に同じ水量を使います。土を含む支流と、澄んだ水路で、川へ戻る濁りの見積もりがどう変わるか確かめよう。',
    [['intake','水の出所',{muddy:'土を含む支流',clear:'澄んだ水路'}]],({intake})=>[
      ['使った水量',100],['川へ戻る濁り',emitted(100,intake==='muddy'?360:90).replace(' g','')],
    ],[{intake:'muddy'},{intake:'clear'}]),
  measurement('工房で使う水だけを数える場合に、荷を運ぶ水も足します。道具を作る水まで含めたい場合は、どんな数字がそろっているか確かめよう。',
    [['scope','数える範囲',{run:'準備と仕事',delivery:'運ぶ分も足す',making:'道具を作った分も入れる'}]],({scope})=>{
      const work=cost(tuned,10);
      return [['数えた水',scope==='making'?'工房の道具を作った記録が必要':work+(scope==='delivery'?15:0)]];
    },['run','delivery','making'].map(scope=>({scope}))),
]);

export const workshopDeliveryAndMachines={
  'workshop-design-a-delivery-language':delivery,
  'workshop-one-binary-two-hosts':machine,
  'workshop-energy-across-a-language-tool':water,
};
