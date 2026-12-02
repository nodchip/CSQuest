import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const departure='西の渡し舟は九時三十五分に出ます。';
const instructions='申し込むなら四角、やめるなら細長い押し板を押してください。';
const guideStart=()=>({phase:'ready',phrase:'',repeats:0,booked:false,note:''});
function guideAction(state,action){
  switch(action){
    case 'round':
      if(state.booked)return {...state,note:'この便には申し込み済みです。'};
      return {...state,phase:'reading',phrase:departure,repeats:state.repeats+Number(state.phase==='waiting'),note:'丸い押し板で案内を最初から始めた。'};
    case 'advance':
      if(state.phase!=='reading')return {...state,note:'続く案内はない。'};
      return {...state,phase:'waiting',phrase:instructions,note:'申し込むか返事を待っている。'};
    case 'square':
      if(state.phase!=='waiting')return {...state,note:'案内を最後まで聞いてから申し込んでください。'};
      return {...state,phase:'booked',phrase:'西の渡し舟に申し込みました。',booked:true,note:'四角の押し板で申し込みを確定した。'};
    case 'long':
      if(state.booked)return {...state,note:'申し込みの変更は波止場の係にお尋ねください。'};
      return {...guideStart(),phrase:'案内を取り消しました。申し込みはしていません。',
        note:state.phase==='reading'?'読んでいる途中で案内を止めた。':'申し込む前の選択を取り消した。'};
    case 'cards':
      return {...state,note:'札でも同じ船と時刻を読める。'+departure};
  }
}
function guideView({phase,phrase,booked,note}){
  const states={ready:'案内を始められる',reading:'案内を読んでいる途中',waiting:'申し込むか返事を待つ',booked:'申し込み済み'};
  return [['案内板の状態',states[phase]],['案内板が読む言葉',phrase||'まだ案内はない'],['申し込み',booked?'済み':'なし'],['したこと',note]];
}
const guideControls={round:'丸い押し板で案内を聞く・聞き直す',advance:'案内の次の言葉へ進む',square:'四角の押し板で申し込む'};
const listening={
  prompt:'波止場に、画面のない案内板を作ります。丸い押し板で船と時刻を聞き、四角の押し板で申し込みます。試し台では、案内の言葉を一つずつ進められます。時刻を聞き直してから申し込んでみよう。',
  controls:guideControls,start:guideStart,send:guideAction,read:guideView,
  checks:{
    '時刻を聞いた時点で申し込まれていないことを記す':s=>s.phase==='reading'&&s.repeats===0&&!s.booked,
    '申し込む前に同じ時刻を聞き直せたことを記す':s=>s.phase==='reading'&&s.repeats>0&&!s.booked,
    '案内が終わってから四角の押し板で申し込んだことを記す':s=>s.booked&&s.repeats>0,
  },
};
const cancelling={
  prompt:'時刻を案内している途中に、旅人が行き先を変えました。細長い押し板で案内を止め、続きを読まず、申し込みもしていないことを確かめよう。音を聞けないときの札でも、同じ便の時刻を調べます。',
  controls:{...guideControls,long:'細長い押し板で案内を取り消す',cards:'同じ時刻を札で読む'},
  start:guideStart,send:guideAction,read:guideView,
  checks:{
    '読んでいる途中で案内を取り消したところを記す':s=>s.note==='読んでいる途中で案内を止めた。'&&!s.booked,
    '取り消した先の案内が続かないことを記す':s=>s.phase==='ready'&&s.note==='続く案内はない。'&&s.phrase.startsWith('案内を取り消しました'),
    '札からも同じ船と時刻を確かめたことを記す':s=>s.note.startsWith('札でも同じ船と時刻を読める。')&&!s.booked,
  },
};

function spectrum(speed,count,tones,offset=0){
  const samples=Array.from({length:count},(_,index)=>tones.reduce((sum,[frequency,amplitude])=>
    sum+amplitude*Math.cos(2*Math.PI*frequency*index/speed),offset));
  return Array.from({length:Math.floor(count/2)+1},(_,bin)=>{
    let real=0,imaginary=0;
    for(const [index,sample] of samples.entries()){
      const angle=2*Math.PI*bin*index/count;
      real+=sample*Math.cos(angle);
      imaginary-=sample*Math.sin(angle);
    }
    const amplitude=Math.hypot(real,imaginary)*(bin===0||bin===count/2?1:2)/count;
    return {frequency:bin*speed/count,amplitude:Number(amplitude.toFixed(3))};
  });
}
const sounds={low:[[200,2]],high:[[500,1]],both:[[200,2],[500,1]]};
const peaks=values=>values.filter(row=>row.frequency!==0&&row.amplitude>0);
const mixed=measurement('二つの鐘と、針をいつも同じだけ押す仕掛けがあります。毎秒1600回の速さで16点を取り、低い鐘、高い鐘、二つ同時の場合を測ろう。針のいつものずれと、繰り返す揺れは別に表示します。',
  [['sound','鳴らす鐘',{low:'低い鐘だけ',high:'高い鐘だけ',both:'二つ同時'}]],
  ({sound})=>{
    const values=spectrum(1600,16,sounds[sound],1);
    return [['針のいつものずれ',values[0].amplitude],['揺れを探す間隔',(values[1].frequency)+'回/秒'],
      ['見つかった揺れ',peaks(values).map(({frequency,amplitude})=>frequency+'回/秒（強さ'+amplitude+'）').join('・')]];
  },
  [{sound:'low'},{sound:'high'},{sound:'both'}],
  ({sound})=>workshopCanvasPicture('針のずれと鐘の揺れの強さ',ctx=>{
    const values=spectrum(1600,16,sounds[sound],1);
    ctx.fillStyle='#30291d';ctx.fillText('揺れの強さ',22,22);
    for(const [bin,{frequency,amplitude}] of values.entries()){
      const x=27+bin*31,height=amplitude*42;
      ctx.fillStyle='#315a50';ctx.fillRect(x,132-height,16,height);
      if(frequency===0||amplitude>0){ctx.fillStyle='#30291d';ctx.fillText(String(frequency),x-2,152);}
    }
    ctx.fillStyle='#30291d';ctx.fillText('一秒あたりの揺れ',180,170);
  }));

const sampling=measurement('今度は一秒に900回揺れる鐘を使います。針を読む速さを上げる場合と、同じ速さのまま長く記録する場合で、見つかる揺れを比べよう。',
  [['speed','針を読む速さ',{1600:'一秒に1600点',2400:'一秒に2400点'}],
   ['span','記録する長さ',{short:'短く記録する',long:'二倍の長さで記録する'}]],
  ({speed,span})=>{
    const rate=Number(speed), count=rate/(span==='short'?100:50);
    const values=spectrum(rate,count,[[900,1]]);
    return [['記録した点',count+'点'],['揺れを探す間隔',values[1].frequency+'回/秒'],
      ['針の記録で区別できる上限',rate/2+'回/秒'],['見つかった揺れ',peaks(values)[0].frequency+'回/秒']];
  },
  [{speed:1600,span:'short'},{speed:1600,span:'long'},{speed:2400,span:'long'}]);

export const workshopFerryStepsAndToneSamplesExperiments={
  'workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel':playEvents([listening,cancelling]),
  'workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis':changingConditions([mixed,sampling]),
};
