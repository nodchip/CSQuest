import {changingConditions,measurement} from './workshop-measurements.js';

const ledgers={
 ledger:{label:'港の台帳',event:'時刻の古い行を新しく書いた'},
 notice:{label:'広場の掲示',event:'新しい時刻の札を掲げた'},
 traveler:{label:'旅人の持つ道具',event:'掲げた札の控えが道具に届いた'},
};
const kinds=Object.fromEntries(Object.entries(ledgers).map(([name,{label}])=>[name,label]));
const evidence=measurement('港の時刻が変わった日の控えが届きました。全部に同じ申し込みの印があり、台帳、掲示、旅人の道具では記録した仕事が違います。どこまで分かったか見比べよう。',
 [['source','読む控え',kinds],['record','照らし合わせるもの',{only:'時刻だけ読む',id:'時刻と、三枚に残る同じ申し込みの印を見る'}]],({source,record})=>[
   ['この控えが記したこと',ledgers[source].event],
   ['ほかの控えと結べるか',record==='id'?'同じ申し込みの印を、別の控えと照らし合わせられる':'時刻が似ているだけでは、同じ申し込みか分からない'],
   ['まだ分からないこと','誰が本当に案内を読んだかは、この控えだけでは分からない'],
 ],[{source:'ledger',record:'only'},{source:'ledger',record:'id'},
    {source:'notice',record:'id'},{source:'traveler',record:'id'}]);

const times=[
 {label:'港の台帳',date:'2000-09-02T01:00:01',offset:'+00:00'},
 {label:'広場の掲示',date:'2000-09-01T20:00:02',offset:'-05:00'},
 {label:'旅人の持つ道具',date:'2000-09-02T10:00:03',offset:'+09:00'},
];
const clock=measurement('広場の時計は港より5時間前を指し、旅人の道具は港より9時間先を指します。書いた数字の順と、港の時刻にそろえた順を比べ、時計のずれがある時の限界も考えよう。',
 [['mode','控えを並べる方法',{written:'書いてある日と時刻の順',same:'三つを港と同じ時刻へ直してから並べる'}],
  ['drift','元の時計の状態',{stable:'ずれを確かめている',unknown:'数秒ずれていたかもしれない'}]],({mode,drift})=>{
  const rows=times.map(({label,date,offset})=>({label,value:Date.parse(date+(mode==='same'?offset:'Z'))}));
  const ordered=[...rows].sort((a,b)=>a.value-b.value);
  return [['最初に並んだ控え',ordered[0].label],
    ['並んだ順',ordered.map(({label})=>label).join(' → ')],
    ['各控えの日時',ordered.map(({label,value})=>{
      const shown=new Date(value).toISOString();
      return label+' '+Number(shown.slice(8,10))+'日 '+shown.slice(11,19);
    }).join('、')],
    ['順をどう読めるか',mode==='written'?'基準が違うので、書いた順だけでは確かめられない':drift==='stable'?'三つの記録を同じ時刻で読める':'わずかな差なら、時計のずれで順が変わることもある']];
 },[{mode:'written',drift:'stable'},{mode:'same',drift:'stable'},{mode:'same',drift:'unknown'}]);

export const harborEvidenceClocks={
 'workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones':changingConditions([evidence,clock]),
};
