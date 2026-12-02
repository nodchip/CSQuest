import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const routes={plain:{tests:100,blocked:5,map:'今朝'},hill:{tests:20,blocked:6,map:'三日前'}};
const places={plain:'平地',hill:'坂の道'};
const survey={
  prompt:'旅の札が勧めた道を、平地と坂で試した控えがあります。通れなかった件数と、試した全件数に占める割合を比べよう。地図を確かめた日も見てください。',
  controls:{counts:'通れなかった道の件数を数える',rates:'試した件数に占める割合を出す',dates:'地図を確かめた日を見る'},
  start:()=>({field:null,note:''}),
  send:(state,field)=>({...state,field,note:'調べる項目を替えた。'}),
  read({field}){
    if(!field)return [['道の控え','まだ読んでいない']];
    return Object.entries(routes).map(([id,{tests,blocked,map}])=>[places[id],field==='counts'?blocked+'件／'+tests+'件':
      field==='rates'?100*blocked/tests+'％（'+blocked+'/'+tests+'件）':'地図を確かめた日：'+map]);
  },
  checks:{
    '平地と坂の件数を記す':s=>s.field==='counts',
    'それぞれの全件数で割った値を記す':s=>s.field==='rates',
    '使った地図の日付を記す':s=>s.field==='dates',
  },
};

const recovery={
  prompt:'三日前に確かめた坂の近道は、今朝は落ち葉で入口がふさがっています。地図を読み、確かめられない近道の代わりを選びます。係に知らせ、通れないことを確かめてもらってから案内を直そう。',
  controls:{recommend:'近道の勧めを出す',manual:'確認できている川沿いの道を選ぶ',report:'坂の入口が通れないと係に伝える',
    inspect:'係が坂の入口を見に行く',revise:'確認した結果を案内に入れる'},
  start:()=>({case:'old',reported:false,verified:false,manual:false,note:''}),
  send(state,action){
    switch(action){
      case 'recommend':return {...state,note:state.case==='old'?'坂の地図は三日前。今通れるか分からないので近道の勧めを保留した。':'坂の入口は通行止め。川沿いの道を案内した。'};
      case 'manual':return {...state,manual:true,note:'確認済みの川沿いの道を選んだ。'};
      case 'report':return {...state,reported:true,note:'坂の入口の通行について係に調査を頼んだ。'};
      case 'inspect':return state.reported?{...state,verified:true,note:'係は落ち葉で入口がふさがっているのを確認した。'}:
        {...state,note:'確認する場所を先に係へ知らせよう。'};
      case 'revise':return state.verified?{...state,case:'closed',note:'地図に坂の通行止めと確認した時点を記した。'}:
        {...state,note:'場所を確かめてから地図を直そう。'};
    }
  },
  read:({case:record,reported,verified,manual,note})=>[['坂の地図',record==='old'?'三日前の地図':'今朝、通行止めを確認'],
    ['係への知らせ',verified?'現地で確認した':reported?'係に届いた':'まだ送っていない'],
    ['確認済みの道',manual?'川沿いを選んだ':'川沿いの道がある'],['したこと',note]],
  checks:{
    '古い地図で近道の勧めを保留したことを記す':s=>s.case==='old'&&s.note.includes('勧めを保留した'),
    '確認済みの道を手で選んで記す':s=>s.manual,
    '係が確認した変更で案内が変わったことを記す':s=>s.case==='closed'&&s.note.includes('川沿いの道を案内した'),
  },
};

const transfer=measurement('千回、港の絵札を見に来ます。絵札を毎回送る場合と、版の番号を照らし合わせて更新があるときだけ送る場合で、運んだ量を比べよう。更新が百回の日と、五百回の日を試せます。',
  [['method','絵札の送り方',{full:'毎回絵札を送る',version:'版が変わったときだけ絵札を送る'}],
   ['change','千回のうち絵札が新しくなった回数',{100:'百回',500:'五百回'}]],
  ({method,change})=>{
    const updates=Number(change), full=method==='full'?1000:updates, small=1000-full;
    return [['運んだ絵札',full+'枚'],['版が同じと伝えた返事',small+'通'],
      ['運んだ量の合計',(200*full+2*small).toLocaleString('en-US')+'目盛り'],['確かめたこと','運んだ量。使った力や煙の量はまだ測っていない']];
  },
  [{method:'full',change:100},{method:'version',change:100},{method:'version',change:500}]);

const delivery=measurement('手元には昨日の絵札があり、港では今朝の絵札ができました。光の道が細い村と、途切れた村で確認しよう。昨日の札を読むときは、確認できた日を一緒に示します。',
  [['method','新しい版を調べるか',{version:'版を確かめる',cached:'手元の絵札をそのまま使う'}],
   ['path','光の道',{normal:'港の広い道',narrow:'村の細い道',offline:'村で途切れている'}]],
  ({method,path})=>{
    const capacity={normal:200,narrow:50,offline:0}[path], updated=method==='version'&&capacity>0;
    const time=updated?Math.ceil(200/capacity):null;
    const shown=updated?'今朝の絵札':method==='cached'?'昨日の絵札。新しい版は調べていない':'昨日の絵札。今朝の版は確認できない';
    return [['表示できた案内',shown],['新しい絵札を運ぶ時間',time===null?'届いていない':time+'拍'],
      ['確かめたこと',updated?(path==='narrow'?'細い道でも版の変更を受け取れた':'広い道で版の変更を受け取れた'):
        '新しい知らせには掲示板か係の確認が必要']];
  },
  [{method:'cached',path:'narrow'},{method:'version',path:'narrow'},{method:'version',path:'offline'}]);

export const workshopRouteRecoveryAndNoticeCopiesExperiments={
  'workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route':playEvents([survey,recovery]),
  'workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal':changingConditions([transfer,delivery]),
};
