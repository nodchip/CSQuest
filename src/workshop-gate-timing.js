import {cacheAffinitySchedule} from './cache-affinity.js';
import {tlbSwitchState} from './tlb-switch.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const counter=measurement('写しを作る作業はどちらも30刻。窓口は一往復に2刻かかります。頼みを別々に出す場合と、同じ量をまとめて頼む場合で、窓口の時間と全体の時間を比べましょう。',
  [['batch','頼み方',{single:'別々に十回頼む',grouped:'まとめて四回頼む'}]],
  ({batch})=>{
    const trips=batch==='single'?10:4;
    const crossing=2*trips;
    return [['往復',trips+'回'],['往復の時間',crossing+'刻'],['全体',(30+crossing)+'刻']];
  },[{batch:'single'},{batch:'grouped'}]);

const startLookup=mode=>({mode,stage:0});
const lookup=playEvents([{
  prompt:'東と西の職人は、同じ「一番」の札で別々の棚を使います。東が引く、交代する、西が引く、東に交代する、東が引く、の順に一手ずつ進めてね。交代で控えを消す場合と、持ち主の印を付けて控えを残す場合を比べましょう。',
  controls:{next:'次の一手を進める',flush:'交代のたびに控えを消す方法で試し直す',tagged:'持ち主の印を付ける方法で試し直す'},
  start:()=>startLookup('flush'),
  send(s,action){
    if(action!=='next')return {...startLookup(action),note:'最初の棚を引く前に戻りました。'};
    if(s.stage===5)return {...s,note:'この方法で最後まで進めました。'};
    const stage=s.stage+1;
    if(stage===2||stage===4)return {...s,stage,note:'職人が交代しました。'};
    const {last}=tlbSwitchState(s.mode,stage);
    return {...s,stage,note:last.hit?'持ち主が合う控えから棚を見つけました。':'棚帳を引き直して場所を控えました。'};
  },
  read:s=>{
    const {process,hits,misses,last}=tlbSwitchState(s.mode,s.stage);
    return [['今の職人',process==='Ｐ'?'東の職人':'西の職人'],['控えを使えた回数',hits+'回'],
      ['控えを調べ直した回数',misses+'回'],['最後に使った棚',last?last.frame+'番の棚':'まだ読んでいない']];
  },
  checks:{'交代のたびに消して最後まで進める':s=>s.mode==='flush'&&s.stage===5,
    '持ち主の印を付けて最後まで進める':s=>s.mode==='tagged'&&s.stage===5},
}]);

const benches=measurement('東の台には二人の仕事の控えがあります。二人とも東で順番を待つ場合と、片方を西へ移して同時に始める場合を試しましょう。西では控えを探し直すので、一人分の仕事は少し長くかかります。',
  [['first','一人目の台',{'0':'東','1':'西'}],['second','二人目の台',{'0':'東','1':'西'}]],
  ({first,second})=>{
    const {jobs,makespan}=cacheAffinitySchedule('together',first+second);
    return [...jobs.map(({warm,start,end},i)=>['二人の仕事のうち'+(i+1)+'人目',start+'刻から'+end+'刻まで（控え'+(warm?'あり':'なし')+'）']),
      ['二人が終わるまで',makespan+'刻']];
  },[{first:0,second:0},{first:0,second:1}]);

const guardian=measurement('台を交代するたびに、見張りが次の職人の札を確かめます。交代が一回の日と四回の日を、同じ台で比べましょう。四回の日は、見張りが一刻で確認できる別の台も試してね。確認の決まりはどちらの台でも同じです。',
  [['work','交代の回数',{once:'一回',swaps:'四回'}],
    ['bench','確認にかかる時間',{standard:'一回に二刻の台',quick:'一回に一刻の台'}]],
  ({work,bench})=>{
    const checks=work==='once'?1:4, perCheck=bench==='standard'?2:1;
    return [['確認した回数',checks+'回'],['確認にかかった時間',checks*perCheck+'刻']];
  },[{work:'once',bench:'standard'},{work:'swaps',bench:'standard'},{work:'swaps',bench:'quick'}]);

const measurements=changingConditions([counter,benches,guardian]);
const at=stage=>stage===1?lookup:measurements;
const pos=stage=>[0,0,1,2][stage];

export const workshopGateTiming={
  'workshop-measure-the-cost-of-crossing-the-gate':{
    prompts:[counter.prompt,...lookup.prompts,benches.prompt,guardian.prompt],
    start:stage=>at(stage).start(pos(stage)),
    controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),
    view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),
    pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};
