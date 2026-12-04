import {changingConditions,measurement} from './workshop-measurements.js';

// GroupLens MovieLens latest-small evaluation totals. See docs/workshop-recommendation-evaluation.md.
const laterReports={users:26,positives:886,save:[86220,14616],
  popular:{five:[16,8],ten:[29,10],twenty:[53,12]},
  personal:{five:[11,6],ten:[22,7],twenty:[47,10]},
};
const methodOptions={popular:'よく選ばれた演目順',personal:'前に気に入った演目に似た順'};
const topSizes={five:'五枚まで渡す',ten:'十枚まで渡す',twenty:'二十枚まで渡す'};
const stageChoices={
  bridge:{name:'古い橋の踊り',fans:[1,2,3,4]},
  hill:{name:'峠の鈴',fans:[1,2,3]},
  boat:{name:'小舟の歌',fans:[4,5,6,7,8]},
  moon:{name:'月明かりの唄',fans:[2,3,4,7]},
  rain:{name:'雨明かりの劇',fans:[5,6,7]},
};
const visits={bridge:['bridge'],boat:['boat'],none:[]};
function rankOne(watch,order){
  const history=visits[watch];
  const choices=Object.entries(stageChoices).filter(([key])=>!history.includes(key));
  const affinity=([,item])=>history.reduce((max,key)=>{
    const example=stageChoices[key];
    const overlap=example.fans.filter(n=>item.fans.includes(n)).length;
    const union=example.fans.length+item.fans.length-overlap;
    return Math.max(max,overlap/union);
  },0);
  choices.sort((a,b)=>(order==='personal'?affinity(b)-affinity(a):0)||b[1].fans.length-a[1].fans.length||a[0].localeCompare(b[0]));
  return choices[0][1].name;
}
const list=measurement('祭りの演目を一つ勧めます。前に気に入った演目が分かる人と、初めて来た人に、二つの並べ方を試そう。',
  [['watch','来た人の前の感想',{bridge:'古い橋の踊りが好き',boat:'小舟の歌が好き',none:'前の感想はない'}],
   ['order','演目の並べ方',methodOptions]],({watch,order})=>{
    const used=order==='personal'&&watch==='none'?'前の感想がないので人気順':methodOptions[order];
    return [['最初に渡す演目',rankOne(watch,order)],['使った手がかり',used]];
  },[{watch:'bridge',order:'popular'},{watch:'bridge',order:'personal'},{watch:'boat',order:'personal'},{watch:'none',order:'personal'}]);
const beforeAfter=measurement('祭りの前に候補を作り、祭りの後で当たり具合を調べます。前と後、どちらの感想を候補づくりに使うと、当時は知らない情報が混ざりますか？',
  [['role','今ひらく帳面',{before:'祭りを決める前の感想',after:'後に届いた感想で答え合わせ'}]],({role})=>{
    const read=role==='before';
    return [['帳面にある感想',laterReports.save[read?0:1]],['この帳面を開く時期',read?'候補の演目を決める前':'候補を決めた後'],
      ['集計に含めるもの',read?'候補を作る時点までに読める感想':'候補を作った後に好きと答えた、前には未評価の演目']];
  },[{role:'before'},{role:'after'}]);
const scores=measurement('同じ人の後の感想と照らしました。札を渡す枚数を替えて、多く合った並べ方と、一枚でも見つかった人の数を比べよう。',
  [['order','演目の並べ方',methodOptions],['limit','一人に渡す枚数',topSizes]],({order,limit})=>{
    const [found,users]=laterReports[order][limit];
    return [['前に出した札であとから好きと答えた演目',found+'／'+laterReports.positives],
      ['一つ以上見つけた人',users+'／'+laterReports.users]];
  },[{order:'popular',limit:'five'},{order:'popular',limit:'ten'},{order:'personal',limit:'ten'},
    {order:'personal',limit:'twenty'},{order:'popular',limit:'twenty'}]);

export const workshopFestivalRecommendations={
  'workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings':changingConditions([list,beforeAfter,scores]),
};
