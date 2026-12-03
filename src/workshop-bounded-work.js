import {changingConditions,measurement} from './workshop-measurements.js';

const shelves=[4,9,2];
function takeStock(index,amount) {
  if(!Number.isInteger(index)||index<0||index>=shelves.length||amount<1||amount>shelves[index]) return null;
  return shelves[index]-amount;
}

const shelf=measurement('棚は0番、1番、2番の三つです。初めに入っている品は順に4個、9個、2個です。係の札から棚と取る数を選び、残りが合う時だけ品を渡そう。',
 [['index','係が探す棚',{zero:'0番',one:'1番',two:'2番',minus:'−1番',three:'3番'}],
  ['amount','持っていく数',{one:'1個',two:'2個',five:'5個',none:'0個'}]],({index,amount})=>{
   const at={zero:0,one:1,two:2,minus:-1,three:3}[index], wanted={one:1,two:2,five:5,none:0}[amount];
   const result=takeStock(at,wanted);
   return [['棚の有無',Object.hasOwn(shelves,at)?'棚がある':'その番号の棚はない'],
     ['渡した後に残る数',result===null?'渡さず、もとの棚のまま':result+'個']];
 },[{index:'one',amount:'five'},{index:'two',amount:'two'},{index:'minus',amount:'one'},{index:'three',amount:'one'},
    {index:'zero',amount:'none'},{index:'zero',amount:'five'}]);

const checkShelf=measurement('棚に触れる前に行う確認を書いた札が三枚あります。番号と品の数を別々に調べ、足りないときには品を減らさないところまで確かめよう。',
 [['test','確認しておく場所',{shelf:'番号の棚が見つかるか',amount:'その棚に頼まれた数が入っているか',both:'番号を見つけてから品が足りるか'}]],({test})=>[
   ['棚がない時',test==='amount'?'品の数をどこで読むか決められない':'品を数える前に断る'],
   ['棚に品が足りない時',test==='shelf'?'品を渡せるか、次の確認が必要':'品を出す前に断る']
 ],[{test:'shelf'},{test:'amount'},{test:'both'}]);

const receipt=measurement('帳面の記入欄は64字までです。最初に4字、続く伝票1件につき8字を使います。何件分まで頼めるか、書き始める前に長さを比べよう。',
 [['count','伝票の件数',{six:'6件',seven:'7件',eight:'8件',large:'数え切れないほど多い件数'}]],({count})=>{
   const records={six:6,seven:7,eight:8,large:Number.MAX_SAFE_INTEGER}[count];
   const representable=records<=Math.floor((Number.MAX_SAFE_INTEGER-4)/8);
   const width=representable?4+8*records:null;
   return [['書くのに要る広さ',width===null?'字数を正確に数えられる範囲を越えた':width+'字'],
    ['帳面の記入',width!==null&&width<=64?'書く広さを確保した':'書き始めずに断った']];
 },[{count:'six'},{count:'seven'},{count:'eight'},{count:'large'}]);

const lastBox=measurement('確保した書く場所は先頭から64字です。最後の伝票は8字を使います。書き始める位置が変わっても、どこまで書く必要があるか考えよう。',
 [['index','使い終えた字数',{fiftyTwo:'52字',fiftySix:'56字',sixty:'60字'}]],({index})=>{
   const used={fiftyTwo:52,fiftySix:56,sixty:60}[index], next=used+8;
   return [['最後の伝票を書いた後に要る広さ',next+'字'],
    ['帳面の判断',next<=64?'枠の中に収まるので書ける':'枠から出るので書き始めない']];
 },[{index:'fiftyTwo'},{index:'fiftySix'},{index:'sixty'}]);

const seatProcess=measurement('舟には一席だけ空きがあります。二つの窓口が同じ時に残りを読みました。申し込みの時に確認する札を替え、何人に席を渡すことになるか調べよう。',
 [['policy','窓口が読む空きの数',{copy:'先ほど読んだ空きの控え',fresh:'今の空きを読み、空いていればその場で取る'}],
  ['first','先に申し込む窓口',{east:'東の窓口',west:'西の窓口'}]],({policy,first})=>{
   let seats=1;
   const order=first==='east'?['東','西']:['西','東'];
   const result=order.map(name=>{
    const canBook=(policy==='copy'?1:seats)>0;
    seats-=Number(canBook);
    return [name+'の窓口の返事',canBook?'席を渡した':'満席と伝えた'];
   });
   return [...result,['席の帳面',seats+'席']];
 },[{policy:'copy',first:'east'},{policy:'fresh',first:'east'},{policy:'fresh',first:'west'}]);

const examine=measurement('台帳の控えには、係が見た時の空きと、実際に席を取れたかの両方が残っています。最後の一席に申し込んだ二人に、どちらの控えを見て返事をするか試そう。',
 [['report','窓口が返事に使う控え',{copy:'申し込む前に見た空き',commit:'実際に席を取れたかの記録'}]],({report})=>[
   ['席を取れたと言われた人数',report==='copy'?2:1],
   ['断られた人に知らせること',report==='copy'?'二人とも席があると聞いてしまう':'満席なので別の便を案内する']
 ],[{report:'copy'},{report:'commit'}]);

const reveal=measurement('助けを求めた人がいる日は、当番が掲示を5分遅らせています。掲示の文はいつも同じです。時刻を知られた時に何が分かるか調べよう。',
 [['request','係だけが知っている事情',{no:'助けを頼んだ人はいない',yes:'助けを頼んだ人がいる'}],
  ['policy','掲示する時刻の決め方',{linked:'頼みがあった日は5分遅くする',same:'頼みとは別に、いつも同じ時刻に出す'}]],({request,policy})=>[
   ['広場で読む文','通常どおり運行'],
   ['広場で札が出た時刻',policy==='linked'&&request==='yes'?'8時05分':'8時00分']
 ],[{request:'no',policy:'linked'},{request:'yes',policy:'linked'},
    {request:'no',policy:'same'},{request:'yes',policy:'same'}]);

const possible=measurement('日によって当番が交代します。早い当番は8時に、次の当番は8時5分に出します。時刻を頼みの有無で決める場合と当番で決める場合、それぞれで外の人が見る時刻を並べよう。',
 [['policy','掲示時刻の決め方',{linked:'頼みの有無で時刻を変える',shift:'頼みと関係ない当番で時刻を決める'}]],({policy})=>{
   const clock=[0,5];
   const possibleTimes=request=>clock.filter(minute=>policy==='shift'||minute===(request?5:0))
      .map(minute=>'8時0'+minute+'分').join('・');
   return [['頼みがない日に見える時刻',possibleTimes(false)],
    ['頼みがある日に見える時刻',possibleTimes(true)],
    ['見える時刻の範囲',possibleTimes(false)===possibleTimes(true)?'どちらも同じ二つの時刻になり得る':'掲示時刻だけで二つの事情を見分けられる']];
 },[{policy:'linked'},{policy:'shift'}]);

export const workshopBoundedWork={
 'workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations':changingConditions([shelf,checkShelf]),
 'workshop-check-the-size-of-a-bounded-receipt-before-reserving-space':changingConditions([receipt,lastBox]),
 'workshop-confirm-the-last-ferry-seat-with-one-atomic-decision':changingConditions([seatProcess,examine]),
 'workshop-compare-what-the-public-can-observe-when-private-status-changes':changingConditions([reveal,possible]),
};
