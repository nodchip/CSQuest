import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const content='ABCD';
const requestNames={all:'帳面を全部写す窓口',loan:'借りてから二文字を写す窓口',count:'二文字を写し、文字数も返す窓口'};
function readLedger(desk,found){
  if(!found){
    const notice=desk==='all'?'帳面が見つからないと書いた便り':desk==='loan'?'見つからない知らせ札':'写せなかった数と理由の札';
    return [['頼んだ結果',notice],['受け取った写し','なし']];
  }
  const copy=desk==='all'?content:content.slice(0,2);
  return [['頼んだ結果','帳面を読めた'],['受け取った写し',copy],...(desk==='count'?[['戻った数',copy.length]]:[])];
}
const desks=changingConditions([
  measurement('帳面の四文字を、三つの窓口に頼みます。全部写す窓口と、二文字だけを写して返す窓口で、届く文字や数を見比べよう。',
    [['desk','頼む窓口',requestNames]],
    ({desk})=>readLedger(desk,true),Object.keys(requestNames).map(desk=>({desk}))),
  measurement('借りて二文字を写す窓口へ、棚にある帳面と見つからない帳面を頼みます。次に、全部写す窓口にも、見つからない帳面を頼んでね。',
    [['desk','頼む窓口',{loan:requestNames.loan,all:requestNames.all}],
      ['book','帳面',{there:'棚にある帳面',missing:'棚にない帳面'}]],
    ({desk,book})=>readLedger(desk,book==='there'),
    [{desk:'loan',book:'there'},{desk:'loan',book:'missing'},{desk:'all',book:'missing'}]),
  measurement('工房で四つの仕事を頼みます。窓口に何を頼むかを替え、どの係が動いて何を返すか試そう。',
    [['task','頼みごと',{start:'集計係に仕事を始めさせる',open:'帳面を開く',drawer:'新しい引き出しを借りる',send:'別の係に知らせる'}]],
    ({task})=>{
      const tasks={start:['作業台の係','集計係が仕事を始めた'],open:['書庫の係','帳面の貸出札を受け取った'],
        drawer:['引き出しの係','新しい引き出しを使える'],send:['伝言の係','別の係に知らせが届いた']};
      return [['引き受けた人',tasks[task][0]],['頼んだ人への返事',tasks[task][1]]];
    },['start','open','drawer','send'].map(task=>({task}))),
]);

const requests=['棚の帳面を開く','二文字写す','帳面を返す'];
const routes=playEvents([{
  prompt:'手元の数を足す仕事と、書庫から二文字の写しを受け取る仕事を動かします。最後まで進めて、書庫へ行く使いが何通あるかを比べよう。',
  controls:{advance:'次の手順を進める',local:'手元の数を足す仕事に戻す',borrow:'帳面を借りる仕事に替える'},
  start:()=>({task:'local',step:0}),
  send(s,a){
    if(a!=='advance')return {task:a,step:0,note:'道具を替えて最初から始める。'};
    const max=s.task==='local'?1:requests.length;
    if(s.step===max)return {...s,note:'この頼みごとは済んでいる。'};
    return {...s,step:s.step+1,note:s.task==='local'?'手元の数を足した。':requests[s.step]+'使いを出した。'};
  },
  read:s=>{
    const borrow=s.task==='borrow';
    const result=borrow?(s.step>=2?content.slice(0,2):'まだ写していない'):(s.step?2+4:'まだ足していない');
    return [['書庫へ出した使い',borrow?s.step+'通':'0通'],['頼んだこと',borrow?requests.slice(0,s.step).join('、')||'なし':'手元の数を足す'],
      ['道具からの返事',result],['仕事',borrow?(s.step===3?'帳面を返した':'途中'):(s.step?'済んだ':'途中')]];
  },
  checks:{'手元にある数だけで計算する':s=>s.task==='local'&&s.step===1,'帳面を開いて読み、書庫に返す':s=>s.task==='borrow'&&s.step===3},
}]);
const at=i=>i===3?routes:desks;
const pos=i=>i===3?0:i;
export const workshopLedgerDesk={
  'workshop-ask-the-system-through-its-interface':{
    prompts:[...desks.prompts,routes.prompts[0]],
    start:i=>at(i).start(pos(i)),controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
