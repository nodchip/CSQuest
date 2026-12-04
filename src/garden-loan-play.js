import { changingConditions, measurement } from './workshop-measurements.js';

const samples={
 blue:{label:'青い袋',dry:true,tag:true},
 white:{label:'白い袋',dry:true,tag:false},
 green:{label:'緑の袋',dry:false,tag:true},
};
const canLend=({dry,tag})=>dry===true&&tag===true;
const rules=measurement('乾いていて名前の札が付いた袋を貸します。三つの袋を受付に並べ、どんな決まりなら間違えずに受け付けられるか比べよう。',
 [['rule','受取口に貼る決まり',{both:'乾いていて、札もあれば貸す',some:'乾いている袋か、札が付いた袋なら貸す'}]],
 ({rule})=>{
  const canPass=bag=>rule==='both'?canLend(bag):bag.dry||bag.tag;
  return Object.values(samples).map(bag=>[bag.label,canPass(bag)?'貸せると答えた':'貸せないと答えた']);
 },[{rule:'both'},{rule:'some'}]);
const chooseRules={
 prepare:['整った袋は台に出せる','ready','counter'],
 reserve:['台に出せる袋は受取口に届く予定','counter','pickup'],
};
const chain=measurement('袋を整えたことは確かめました。受取口へ届ける予定と書くには、どの札を先に使えばよいか試そう。',
 [['before','先に使う札',Object.fromEntries(Object.entries(chooseRules).map(([key,[label]])=>[key,label]))],
  ['after','次に使う札',Object.fromEntries(Object.entries(chooseRules).map(([key,[label]])=>[key,label]))]],
 ({before,after})=>{
  const states={ready:true,counter:false,pickup:false};
  for(const key of [before,after]){
   const [,need,result]=chooseRules[key];
   if(states[need])states[result]=true;
  }
  return [['台に出せたか',states.counter?'出せた':'まだ出せない'],['受取口に届ける予定か',states.pickup?'届ける予定':'予定を決められない']];
 },[{before:'prepare',after:'prepare'},{before:'reserve',after:'prepare'},{before:'prepare',after:'reserve'}]);

const closed=measurement('道具が全てそろっていれば、道具箱のふたは閉まります。箱を閉められなかった場合と、ふたが閉まっていた場合で、どこまで言えますか？',
 [['lid','箱を見た時',{open:'ふたが閉まらなかった',closed:'ふたは閉まっていた'}]],
 ({lid})=>[['道具は全部そろっていたか',lid==='open'?'決まりから、そろっていなかったと分かる':'閉まっただけでは、道具がそろうとは限らない']],
 [{lid:'open'},{lid:'closed'}]);
const scenarios={
 ready:['道具がそろい、箱も閉まる',true,true],
 gap:['道具が足りないが、箱は閉まる',false,true],
 stuck:['道具がそろっているのに、箱が閉まらない',true,false],
 unpacked:['道具が足りず、箱も閉まらない',false,false],
};
const reasoning=measurement('「道具がそろえば箱は閉まる」という決まりを使います。閉まったことから道具がそろうと言えるか、実際の組を見て確かめよう。',
 [['sample','試す箱',Object.fromEntries(Object.entries(scenarios).map(([key,[label]])=>[key,label]))]],
 ({sample})=>{
  const [,ready,closed]=scenarios[sample];
  return [['箱の決まりに合うか',!ready||closed?'合う':'合わない'],
   ['ふたが閉まれば道具もそろったと言えるか',closed&&!ready?'閉まっていても道具が足りない箱がある':'この箱からは逆向きの決まりまで言えない']];
 },[{sample:'ready'},{sample:'gap'},{sample:'stuck'},{sample:'unpacked'}]);

const witness=measurement('窓口へ出せる袋が一つあると伝えたいそうです。乾き具合と札を確かめ、広場へ持っていける見本を探そう。',
 [['bag','受取口で見せる袋',Object.fromEntries(Object.entries(samples).map(([key,{label}])=>[key,label]))]],
 ({bag})=>{
  const item=samples[bag];
  return [['乾いているか',item.dry?'はい':'いいえ'],['札があるか',item.tag?'はい':'いいえ'],
   ['貸せる見本になるか',canLend(item)?'この袋を貸せる':'この袋だけでは貸せる見本にならない']];
 },[{bag:'blue'},{bag:'white'},{bag:'green'}]);
const same=measurement('白い袋は乾いています。緑の袋には札があります。二つの条件を満たす同じ袋があるか、帳面で数えて確かめよう。',
 [['check','同じ袋にあるもの',{separate:'乾いた袋と、札のある袋を別々に数える',same:'一つの袋で両方そろうものを探す'}]],
 ({check})=>{
  const seen=[samples.white,samples.green];
  return check==='separate'?[['乾いた袋',seen.filter(bag=>bag.dry).length+'個'],['札がある袋',seen.filter(bag=>bag.tag).length+'個']]:
   [['両方そろう袋',seen.filter(canLend).length+'個']];
 },[{check:'separate'},{check:'same'}]);

const verify=measurement('最後の袋に札はあります。乾いたかはまだ控えにありません。袋を確かめる前と、触って確かめた後の答えを比べよう。',
 [['evidence','乾いたかの控え',{unknown:'まだ確かめていない',dry:'乾いていると確かめた',wet:'まだ濡れていると確かめた'}]],
 ({evidence})=>{
  const dry={unknown:null,dry:true,wet:false}[evidence];
  return [['札','ある'],['貸せるか',dry===null?'乾いたかを先に確かめる':canLend({dry,tag:true})?'貸せる':'乾くまで貸さない']];
 },[{evidence:'unknown'},{evidence:'dry'},{evidence:'wet'}]);

export const gardenLoanPlay={
 'garden-loan-logic':changingConditions([rules,chain,closed,reasoning,witness,same,verify]),
};
