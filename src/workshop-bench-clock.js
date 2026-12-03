import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const jobs=changingConditions([
  measurement('帳面係は最初の一拍で仕事を始め、次の二拍は荷が届くのを待ちます。もう一件は札を仕上げる二拍の仕事です。一件ずつ預ける、まとめて預ける、待つ間に台を譲る、の三つを比べよう。',
    [['mode','仕事の入れ方',{single:'一件が済むごとに次を預ける',batch:'まとめて預け、順に仕上げる',share:'まとめて預け、待つ間は別の仕事をする'}]],
    ({mode})=>{
      let letters=0,idle=0;
      for(let tick=1;tick<=4;tick++){
        if(tick===2||tick===3){
          if(mode==='share')letters++;
          else idle++;
        }
      }
      return [['台が空いた拍',idle+'拍'],['帳面を待つ間に進めた札の仕事',letters+'拍'],
        ['次の仕事の受付',mode==='single'?'一件ずつ':'まとめて']];
    },['single','batch','share'].map(mode=>({mode}))),
  measurement('甲と乙の道具は、どちらも引き出しを1番と呼びます。同じ引き出しを使う場合と、係が道具ごとに別の場所へつなぐ場合を試そう。',
    [['drawer','引き出しの割り当て',{direct:'二つとも手前の1番につなぐ',mapped:'道具ごとに奥の違う引き出しへつなぐ'}]],
    ({drawer})=>{
      const [a,b]=drawer==='direct'?[1,1]:[2,5];
      return [['両方の道具が呼ぶ番号',1],['道具ごとの引き出し',a===b?'共通の引き出し':'甲は奥の'+a+'番、乙は奥の'+b+'番']];
    },[{drawer:'direct'},{drawer:'mapped'}]),
  measurement('二つの仕事があります。一つの台で進める場合、二つの台に別々の仕事を渡す場合、二つの台があっても片方がもう一方の答えを待つ場合で、一拍で終わる数を比べよう。',
    [['plan','台と仕事',{one:'一つの台で別々の仕事',two:'二つの台で別々の仕事',follow:'二つの台で、後の仕事は先の答えを待つ'}]],
    ({plan})=>{
      const benches=plan==='one'?1:2;
      const available=['先の仕事',...(plan==='follow'?[]:['後の仕事'])];
      const done=available.slice(0,benches);
      return [['使える台',benches+'台'],['終わった仕事',done.length+'件'],['終わったもの',done.join('、')]];
    },['one','two','follow'].map(plan=>({plan}))),
]);

const trial=mode=>({mode,time:0,long:0,short:0,next:'long'});
const clock=playEvents([{
  prompt:'長い仕事はまだ台を譲りません。まず、仕事をしている係が時計も預かると、三拍たっても短い仕事が始まらないことを見よう。次は時計を台番に渡し、二拍の合図で交代してね。',
  controls:{advance:'作業台を一拍進める',worker:'時計を作業中の係に預け、初めに戻す',keeper:'時計を台番に預け、初めに戻す'},
  start:()=>trial('worker'),
  send(s,a){
    if(a!=='advance')return {...trial(a),note:'時計を預け直して開始した。'};
    const time=s.time+1,long=s.long+Number(s.next==='long'),short=s.short+Number(s.next==='short');
    const switched=s.mode==='keeper'&&time%2===0;
    const next=switched?(s.next==='long'?'short':'long'):s.next;
    return {...s,time,long,short,next,note:switched?'鐘が鳴り、台番が続きを控えて交代した。':'作業台を一拍使った。'};
  },
  read:s=>[['経過',s.time+'拍'],['長い仕事',s.long+'手'],['短い仕事',s.short+'手'],
    ['台番の決まり',s.next==='long'?'次は長い仕事':'次は短い仕事']],
  checks:{'三拍たっても長い仕事が台を使う':s=>s.mode==='worker'&&s.time>=3&&s.short===0,
    '台番が二拍で交代する':s=>s.mode==='keeper'&&s.time===2&&s.next==='short',
    '短い仕事を一手進める':s=>s.mode==='keeper'&&s.short>=1},
}]);

const at=i=>i===1?clock:jobs;
const pos=i=>[0,0,1,2][i];
export const workshopBenchClock={
  'workshop-a-clock-that-returns-the-bench':{
    prompts:[jobs.prompts[0],clock.prompts[0],...jobs.prompts.slice(1)],
    start:i=>at(i).start(pos(i)),controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
