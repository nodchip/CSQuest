import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const comments={
 cheaper:'橋を使うお金を少し減らしてほしい',
 keep:'橋を直すために今のお金が必要だ',
};
const hearing=measurement('橋を使うお金について、別々の意見が広場へ届きました。どちらも橋をどう手入れするか相談する札です。当番が先に聞きたい意見を決めたら何が見えなくなるか調べよう。',
 [['speaker','掲示へ届いた意見',comments],
  ['plan','当番が読む決まり',{own:'今の係と同じ意見だけ掲示する',open:'賛成でも反対でも、書かれた内容を確かめて扱う'}]],({speaker,plan})=>[
   ['広場で読めた札',plan==='own'&&speaker==='cheaper'?'意見は外されて読めない':comments[speaker]],
   ['意見の札に書いてあった人の記録','誰かの名前や滞在先は書いていない'],
 ],[{speaker:'cheaper',plan:'own'},{speaker:'cheaper',plan:'open'},{speaker:'keep',plan:'open'}]);

const removeName=measurement('同じ橋の相談ですが、今度は別の旅人の宿の場所まで書かれています。書いた人の意見を伝えながら、宿を明かさずに掲示できる案を試そう。',
 [['plan','広場に残す部分',{all:'届いた札をそのまま出す',none:'札を全部外す',narrow:'料金への意見を残し、宿の場所だけ外す'}]],({plan})=>{
   const fragments=[['意見','橋を使うお金を減らしてほしい'],['場所','西の宿の二階']];
   const posted=fragments.filter(([kind])=>plan==='all'||plan==='narrow'&&kind==='意見');
   return [['広場で読めた部分',posted.map(([,text])=>text).join('。')||'この札は読めない'],
    ['書いた人への返事',plan==='narrow'?'宿の場所だけ外した理由と相談先を知らせた':'掲示の扱いを知らせる必要がある']];
 },[{plan:'all'},{plan:'none'},{plan:'narrow'}]);

const context=measurement('聞き慣れない「戸をしめる」に、当番の目印がつきました。川辺では、今日の会を終える合図にも使うそうです。その文の前後を開いて、どう使った言葉か確かめよう。',
 [['place','札が書かれた場面',{close:'川辺の会のしまいに書いた',door:'見張りの人に入り口を閉めてと頼んだ'}],
  ['read','どこまで読んだか',{only:'目印がついた言葉だけ',more:'札の前後と、誰に向けたか'}]],({place,read})=>[
   ['当番に分かったこと',read==='only'?'同じ言葉だけでは何の話か決まらない':
    place==='close'?'会の締めを知らせていた':'見張りに入り口を確認する仕事を頼んでいた'],
   ['掲示を外す判断',read==='only'?'理由を確かめるまでは決めない':'具体的な内容と町の約束を照らし合わせる'],
 ],[{place:'close',read:'only'},{place:'close',read:'more'},{place:'door',read:'more'}]);

const reviewSteps={
 inspect:'届いた知らせと、掲示の前後を調べる',
 reply:'書いた人へ、外した所と理由を渡す',
 appeal:'異議を受け取り、別の係が見直す',
};
const desk={
 prompt:'掲示に旅人の宿の場所が書かれていると知らせが届きました。意見を外すか決める前に事実を確かめます。理由の知らせと、異議を受ける係まで順に渡そう。',
 controls:reviewSteps,
 start:()=>({steps:[],note:''}),
 send(event,action){
   const order=Object.keys(reviewSteps);
   const next=order[event.steps.length];
   if(next!==action)return {...event,note:'先にする仕事が残っています。'};
   return {steps:[...event.steps,action],note:reviewSteps[action]+'。'};
 },
 read({steps}){
   return [['当番が確かめたこと',steps.includes('inspect')?'滞在先が書かれていた箇所':'札がまだ確認されていない'],
     ['書いた人に届いたこと',steps.includes('reply')?'外した理由と相談先を知らせた':'まだ理由が届いていない'],
     ['見直しの経路',steps.includes('appeal')?'別の係が異議と元の札を見比べた':'別の係には異議が届いていない']];
 },
 checks:{'元の掲示を確かめ、理由を知らせ、異議を別の係へ渡す':({steps})=>steps.length===3},
};

const help=measurement('町の係が自分で書くお知らせと、旅人が出した札を預かる掲示では、どの係が何を直せるか違います。知らせが届いた後に必要な相手と手続きも確かめよう。',
 [['notice','扱う札',{own:'町の係が自分で書いた知らせ',host:'旅人の札を預かって見せる掲示'}],
  ['report','見直しを頼まれたこと',{vague:'気に入らない札だとだけ届いた',clear:'札の場所と、困る理由が具体的に届いた'}]],({notice,report})=>[
   ['はじめに知らせる相手',notice==='own'?'その札を書いた町の係':'旅人の札を預かる係'],
   ['当番ができたこと',report==='clear'?'札を確認し、理由を添えて返事する':'まずどの札を確かめるか尋ねる'],
 ],[{notice:'own',report:'clear'},{notice:'host',report:'vague'},{notice:'host',report:'clear'}]);

const appeal=measurement('川辺の旅人が、札の言葉は会を終える合図だと話しました。新しく聞いたことをもう一人の係が見た時と、先に外したままの時の結果を比べよう。',
 [['plan','異議を受け取った時',{old:'初めの判断だけ見て返事をする',learn:'言葉の使い方を確かめて、当番と判断をやり直す'}]],({plan})=>[
   ['広場で見られる札',plan==='learn'?'会を終える知らせが掲示に戻った':'会を終える知らせは外れたまま'],
   ['旅人に渡した控え',plan==='learn'?'新しく聞いたことと、判断を替えた理由':'最初の外した理由だけ'],
 ],[{plan:'old'},{plan:'learn'}]);

const reports=measurement('一月が過ぎ、外した札の数が12枚から8枚に減りました。減った理由を知るために、どの控えを開くといいでしょう。',
 [['record','一月の見直しに使う控え',{counts:'外した札の数だけ',voices:'理由、戻した札、相談できなかった人の聞き取りも開く'}]],({record})=>[
   ['数だけで分かること','外した札は4枚減った'],
   ['次に調べられること',record==='voices'?'どの札が戻ったか、どの相談が届きにくかったか':'なぜ減ったかは分からない'],
 ],[{record:'counts'},{record:'voices'}]);

const reads=changingConditions([hearing,removeName,context,help,appeal,reports]);
const review=playEvents([desk]);
const scenes=[[reads,0],[reads,1],[reads,2],[review,0],[reads,3],[reads,4],[reads,5]];
export const guideNoticeDesk={
 'guide-public-notices':{
   prompts:scenes.map(([model,stage])=>model.prompts[stage]),
   start:stage=>scenes[stage][0].start(scenes[stage][1]),
   controls:stage=>scenes[stage][0].controls(scenes[stage][1]),
   apply:(state,action,stage)=>scenes[stage][0].apply(state,action,scenes[stage][1]),
   complete:(stage,state)=>scenes[stage][0].complete(scenes[stage][1],state),
   pending:(stage,state)=>scenes[stage][0].pending(scenes[stage][1],state),
   view:(state,stage)=>scenes[stage][0].view(state,scenes[stage][1]),
 },
};
