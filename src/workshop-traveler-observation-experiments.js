import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[37,49,63],blue=[111,170,223],gold=[224,180,95],green=[121,181,138],red=[220,113,95];
const cards=(cells,columns,description)=>colorGrid(cells,columns,description,21);
const visitors={
  partial:{used:true,time:true,where:false},
  skipped:{used:false,time:null,where:null},
};
function answer({visitor,question}){
  const {used,time,where}=visitors[visitor];
  if(question==='focused')return used?time?'見つけた':'見つけられなかった':'時刻は調べていない';
  if(!used)return '当てはまる答えがない';
  return question==='paired'?(time&&where?'はい':'いいえ'):'そう思う';
}
const surveyResponses={
  day:['miss','miss','miss','miss','miss','miss','found','found',null,null],
  evening:['miss','found',null,null,null,null,null,null,null,null],
};
function responses(group){
  return group==='all'?[...surveyResponses.day,...surveyResponses.evening]:surveyResponses[group];
}
const percent=(n,total)=>(100*n/total)+'%';
const survey=changingConditions([
  measurement('便の札を使った人に質問を配ります。一人は時刻を見つけましたが、乗り場が分かりませんでした。もう一人はこの便を調べていません。質問の言葉を替え、どちらの人も答えられるか試しましょう。',
    [['visitor','質問を渡す人',{partial:'時刻は分かったが乗り場を見つけていない',skipped:'便を調べていない'}],
      ['question','質問札に書く言葉',{praised:'「便利な案内ならすぐ分かりましたよね」',paired:'「時刻と乗り場が見つかりましたか」',focused:'「最後に便を調べた時、時刻は見つかりましたか」'}]],settings=>{
      const response=answer(settings);
      return [['書けた答え',response],['時刻を見つけたか分かるか',settings.question==='focused'?
        settings.visitor==='skipped'?'調べた人の答えと分けられる':'この答えから分かる':'この答えだけでは区別できない']];
    },[{visitor:'partial',question:'praised'},{visitor:'partial',question:'paired'},{visitor:'partial',question:'focused'},
      {visitor:'skipped',question:'paired'},{visitor:'skipped',question:'focused'}],settings=>
      cards([gold,answer(settings)==='当てはまる答えがない'?red:green,settings.question==='focused'?blue:dark],3,'左は質問。中央は答えの有無、右は答えから時刻について分かるか。')),
  measurement('昼と夕方に十人ずつ、同じ質問を渡しました。答えが返った人のうち何人が時刻を見つけられなかったか調べます。返らなかった答えも含め、招いた人全体ではどこまで分かるでしょうか。',
    [['time','集計する時間帯',{day:'昼',evening:'夕方',all:'昼と夕方を合わせる'}]],({time})=>{
      const population=responses(time);
      const replied=population.filter(Boolean).length,misses=population.filter(value=>value==='miss').length;
      const unanswered=population.length-replied;
      return [['返った答え',replied+' / '+population.length+'人（'+percent(replied,population.length)+'）'],
        ['答えた人で時刻を見つけられなかった割合',percent(misses,replied)],
        ['返らなかった答え',unanswered+'人'],
        ['招いた人全体の割合の取りうる範囲',percent(misses,population.length)+'〜'+percent(misses+unanswered,population.length)]];
    },[{time:'day'},{time:'evening'},{time:'all'}],({time})=>
      cards(responses(time).map(value=>value==='miss'?red:value==='found'?green:dark),10,'赤は見つからなかった答え、緑は見つかった答え、灰色は返らなかった答え。')),
]);

const visitorsInTrial=[
  {first:'time',word:true},{first:'route',word:true},{first:'time',word:true},{first:'route',word:false},{first:'time',word:true},
];
function runTask(notice,request){
  return visitorsInTrial.map(({first,word})=>{
    if(request==='opinion')return {success:null,action:'好きかどうかだけ答えた'};
    if(request==='guide')return {success:true,action:'教わった欄を開いた'};
    if(notice==='first'&&first==='route')return {success:false,action:'行き先の欄を開いた'};
    if(!word&&notice==='split')return {success:false,action:'案内にある言葉で止まった'};
    return {success:true,action:'明日の出発時刻を読んだ'};
  });
}
const usability=changingConditions([
  measurement('明日の帰りの便を、案内の下書きで探してもらいます。目的だけを頼む時、開く場所まで教える時、好みだけ尋ねる時で、何を目の前で確かめられるでしょうか。',
    [['request','旅人への頼み方',{goal:'「明日、何時の便で帰りますか」',guide:'「右の時刻欄を開いてください」',opinion:'「この案内は好きですか」'}]],({request})=>{
      const results=runTask('first',request);
      return [['正しい時刻を読んだ人',request==='opinion'?'数えていない':results.filter(row=>row.success).length+' / '+results.length+'人'],
        ['自分で欄を見つけられるか',request==='goal'?'助言せずに確かめた':'この問いでは確かめられない'],
        ['見たこと',request==='goal'?results[1].action:results[0].action]];
    },[{request:'goal'},{request:'guide'},{request:'opinion'}],({request})=>
      cards(runTask('first',request).map(row=>row.success===null?dark:row.success?green:red),5,'左から旅人五人。緑は時刻を読めた、赤は読めなかった、灰色は作業を頼んでいない。')),
  measurement('時刻と行き先の欄を分けた札を試し、同じ目的を伝えます。一人は「その言葉を普段使わない」と話しました。実際に止まった所と本人の言葉を見て、言葉を直した札も試しましょう。',
    [['notice','使った案内',{first:'最初の一枚',split:'時刻と行き先を分けた札',plain:'分けた上で出発時刻と書いた札'}]],({notice})=>{
      const results=runTask(notice,'goal');
      const failures=results.filter(row=>!row.success);
      return [['自分で正しい時刻を読んだ人',results.length-failures.length+' / '+results.length+'人'],
        ['うまくいかなかった人の行動',failures.map(row=>row.action).join('、')||'この五人では見られなかった'],
        ['本人が話した言葉',notice==='split'?'「その言葉を普段使いません」':'この試し方では聞いていない']];
    },[{notice:'first'},{notice:'split'},{notice:'plain'}]),
]);

const roles={
  courier:{job:'門を通る時刻を調べる',effect:'門が閉まる前に荷を運ぶ',swatch:blue},
  resident:{job:'札は普段見ない',effect:'夜に道を尋ねる人が来て目が覚める',swatch:gold},
  guard:{job:'門が閉まる時刻の札を替える',effect:'急な変更を広場にも知らせる',swatch:green},
};
const footfall={
  observation:'日が暮れるころ、入口で足を止めた',
  quote:'「日が暮れる前なら探せる」と語った',
  explanation:'「暗くて読めない」はまだ推測',
  followup:'「掲示が暗かったけれど、その時は荷物を置き直していました」と答えた',
};
const affected=changingConditions([
  measurement('夕方に閉まる門の案内を直します。札を読んだ配達人、札を替える門番、近くに住む人に順番に話を聞き、札との関わりと、そのことで生活や仕事がどう変わるかを調べましょう。',
    [['person','話を聞く人',{courier:'荷を運ぶ人',resident:'近くに住む人',guard:'札を替える門番'}]],({person})=>{
      const {job,effect}=roles[person];
      return [['札との関わり',job],['仕事や暮らしに起きること',effect]];
    },[{person:'courier'},{person:'resident'},{person:'guard'}],({person})=>
      cards(Object.values(roles).map(role=>role===roles[person]?role.swatch:dark),3,'左から配達人、住民、門番。いま話を聞いた人の欄が明るくなります。')),
  measurement('配達人が入口で足を止めました。その場で見たこと、本人が語ったこと、工房で考えた理由を分けます。足を止めた理由を本人に尋ねると、想像だけで決めた理由と同じでしょうか。',
    [['note','帳面を調べる方法',{observation:'その場で見たことを読む',quote:'本人が語った言葉を読む',
      explanation:'工房で考えた理由を読む',followup:'足を止めた理由を本人に聞く'}]],({note})=>
      [['分かったこと',footfall[note]],['帳面の種類',{observation:'見た行動',quote:'本人の言葉',explanation:'確かめる前の推測',followup:'その場についての本人の説明'}[note]]],
    [{note:'observation'},{note:'quote'},{note:'explanation'},{note:'followup'}]),
]);

export const workshopTravelerObservationExperiments={
  'workshop-write-a-neutral-survey-and-interpret-who-did-not-answer':survey,
  'workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem':usability,
  'workshop-separate-who-uses-a-notice-from-who-is-affected':affected,
};
