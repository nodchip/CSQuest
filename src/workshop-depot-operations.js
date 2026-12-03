import {warehouseEvaluate} from './warehouse-architecture.js';
import {sparkAdvance,sparkCreate,sparkRecords,sparkCounts,sparkColors} from './spark-shuffle.js';
import {vfsCreate,vfsStep} from './linux-vfs-trail.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const depot=stages([
  condition(measurement('最後の一束に二人が申し込みました。係が二人とも同じ数を読んで同時に返事する場合と、一人ずつ数を減らしてから次の人に返す場合を試そう。',
    [['policy','受け渡しの順',{simultaneous:'二人の係が残り一束を同時に見る',line:'一人の記録を残してから次へ'}]],
    ({policy})=>{
      let stock=1;
      const promises=Array.from({length:2},()=>{
        const canHandOver=stock>0;
        if(policy==='line'&&canHandOver)stock--;
        return canHandOver;
      });
      return [['渡すと約束した数',promises.filter(Boolean).length+'束'],['二人目に届いた返事',promises[1]?'受け取れる':'在庫切れ']];
    },[{policy:'simultaneous'},{policy:'line'}])),
  event({
    prompt:'一束を取りに来た薬師に、届いた依頼の返事を出します。先に返事を出すと何が足りないか調べよう。次は受付で確かめ、帳面を更新してから返事を送ってね。',
    controls:{check:'薬師の通し札を確かめる',reserve:'薬草の数と受け渡しを帳面に書く',reply:'申し込んだ人へ返事を送る',reset:'薬師の到着からやり直す'},
    start:()=>({accepted:false,reserved:false,replied:false,early:false}),
    send(state,action){
      if(action==='reset')return {accepted:false,reserved:false,replied:false,early:false,note:'受付の前に戻った。'};
      if(action==='check')return {...state,accepted:true,note:'通し札と薬草一束の申し込みを確かめた。'};
      if(action==='reserve')return state.accepted?{...state,reserved:true,note:'帳面に受け渡しを書き、残りを0にした。'}:
        {...state,note:'受付で通し札を確かめていない。'};
      return state.reserved?{...state,replied:true,note:'薬草を渡す知らせが届いた'}:
        {...state,early:true,note:'帳面を確定するまでは返事を送れない'};
    },
    read:s=>[['薬草の残り',s.reserved?0:1],['受け渡しの記録',s.reserved?'1件':'なし'],['窓口の知らせ',s.note??'申し込みが届いた']],
    checks:{'早く返事を出した場合を見る':s=>s.early,'確定のあとに返事を送る':s=>s.replied},
  }),
  condition(measurement('いつもの受け取りから試します。次に最後の一束、書きかけの停止、倉庫の再開、通し札なしを選び、困りごとに合うよう帳面や手順を替えてね。',
    [['case','試す場面',{normal:'いつもの受け取り',race:'最後の一束に同時に申し込む',crash:'帳面を書きかけで止める',restart:'倉庫を閉じてから開け直す',unauthorized:'通し札なしで来た人'}],
      ['storage','帳面の置き場',{memory:'一時の控え',disk:'閉じても残る記録庫'}],
      ['concurrency','薬草を渡す順',{unsafe:'同時に残りを読む',serial:'一人ずつ受け渡す'}],
      ['commit','残りと受け渡しの記録',{partial:'別々に書く',atomic:'二つを一緒に確定する'}],
      ['access','通し札',{open:'確かめない',checked:'確かめる'}]],
    ({case:scene,...config})=>{
      const {pass,result}=warehouseEvaluate(config,scene);
      return [['薬草と帳面',scene==='normal'?'一人は受け取れる':result],['点検',pass?'約束を守った':'約束と違う']];
    },[{case:'normal'},{case:'race',concurrency:'unsafe'},{case:'race',concurrency:'serial'},
      {case:'crash',storage:'memory',commit:'partial'},{case:'crash',storage:'disk',commit:'partial'},{case:'crash',storage:'disk',commit:'atomic'},
      {case:'restart',storage:'disk'},{case:'unauthorized',access:'open'},{case:'unauthorized',access:'checked'}])),
  condition(measurement('一拍に窓口一つで三件、記録庫は全部で七件まで扱えます。窓口を一つから四つに増やし、それでも待つなら記録庫を広げてね。',
    [['fronts','窓口の数',{one:'一つ',many:'四つ'}],['store','記録庫で一拍に書ける数',{seven:'七件',more:'十二件'}]],
    ({fronts,store})=>{
      const incoming=(fronts==='one'?1:4)*3,capacity=store==='seven'?7:12;
      return [['受付を通った依頼',incoming+'件'],['確定した依頼',Math.min(incoming,capacity)+'件'],['記録庫で待つ依頼',Math.max(incoming-capacity,0)+'件']];
    },[{fronts:'one',store:'seven'},{fronts:'many',store:'seven'},{fronts:'many',store:'more'}])),
]);

const messageDesk=free=>free?'先に別の依頼を進められる':'係が空くまで待つ';
function colorsCount(){
  const routes=sparkRecords.map(record=>record.key==='red'?'A':'B');
  return Object.entries(sparkCounts(routes)).map(([key,count])=>sparkColors[key]+count).join('、');
}
const readText={ext:'棚にしまった巻物を読めた',proc:'水位の印を読めた'};
const systems=stages([
  condition(measurement('一人目の伝令は、返事を書き終えた後も受け取りに来ません。係がその場に残る決まりと、返事を棚に預ける決まりで、次の伝令が仕事を始められるか試そう。',
    [['desk','待つ間の取り決め',{stay:'係が返事を持って待つ',free:'返事を棚に預け、係は次の仕事に移る'}]],
    ({desk})=>[['最初の返事','受け取り待ち'],['次の伝令',messageDesk(desk==='free')]],[{desk:'stay'},{desk:'free'}])),
  event({
    prompt:'二つの村の色札を数えます。まず集計結果を求めて何が足りないか試そう。次は数える仕事を頼み、二つの村で数え始め、同じ色の札を一か所に集めてから数を受け取ってね。',
    controls:{plan:'色ごとの数を出す仕事を頼む',map:'村ごとに札の色を読む',shuffle:'同じ色を同じ所へ送る',collect:'色ごとの数を受け取る',reset:'数える前に戻す'},
    start:()=>({plan:sparkCreate(),early:false,shuffled:false,total:null}),
    send(state,action){
      if(action==='reset')return {plan:sparkCreate(),early:false,shuffled:false,total:null,note:'色札を村へ戻した。'};
      const plan={...state.plan};
      if(action==='collect'&&!state.shuffled)return {...state,early:true,note:'村の数がまだそろっていない'};
      if(action==='plan')return sparkAdvance(plan,'map')?{...state,plan,note:'色ごとに数え始めるよう頼んだ。'}:{...state,note:'その仕事はもう頼んだ。'};
      if(action==='map')return sparkAdvance(plan,'reduce')?{...state,plan,note:'二つの村で色を読んだ。'}:{...state,note:'先に仕事を頼もう。'};
      if(action==='shuffle')return plan.stage>=2?{...state,shuffled:true,note:'色をそろえて札を届けた。'}:{...state,note:'先に各村で色を読む必要がある。'};
      if(sparkAdvance(plan,'collect'))return {...state,plan,total:colorsCount(),note:'二つの村から数を受け取った。'};
      return {...state,note:'色ごとの数は受け取っている。'};
    },
    read:s=>[['色ごとの数',s.total??'まだ届いていない'],['係からの知らせ',s.note??'村に札が残っている']],
    checks:{'早く数を求めた場合を見る':s=>s.early,'同じ色の札を集めて数を受け取る':s=>s.total!==null},
  }),
  event({
    prompt:'しまった巻物と、いまの水位を映している巻物を同じ窓口で開きます。札を受け取る前にも読もうとし、札が必要なことを確かめてね。',
    controls:{saved:'棚にしまった巻物を選ぶ',live:'いまの水位を映す巻物を選ぶ',open:'窓口に巻物の場所を伝えて札を受け取る',read:'札を渡して巻物を読む'},
    start:()=>({shelf:'ext',plan:vfsCreate(),early:false}),
    send(state,action){
      if(action==='saved'||action==='live'){
        const shelf=action==='saved'?'ext':'proc';
        return {...state,shelf,plan:{...vfsCreate(),selected:shelf},note:'読む巻物を替えた。'};
      }
      const plan={...state.plan,progress:{...state.plan.progress}};
      if(action==='open'){
        if(plan.progress[state.shelf]===0)for(const step of ['path','vfs','method','fd'])vfsStep(plan,step);
        return {...state,plan,note:'開いた巻物の札を受け取った。'};
      }
      if(plan.progress[state.shelf]===0)return {...state,early:true,note:'窓口から札を受け取るまで読めない'};
      vfsStep(plan,'fd');
      return {...state,plan,note:readText[state.shelf]};
    },
    read:s=>[['窓口の返事',s.note??'まだ場所を伝えていない']],
    checks:{'札を受け取る前に試す':s=>s.early,'しまった巻物を読む':s=>s.plan.progress.ext===5,'水位の巻物を読む':s=>s.plan.progress.proc===5},
  }),
  condition(measurement('伝令、色札を数えるお願い、巻物を開くお願いをそれぞれの窓口へ送ろう。預けるものと返事の違いを見てね。',
    [['work','持ち込むもの',{letter:'伝令と頼みごと',cards:'色札の集計依頼',scroll:'開きたい巻物の場所'}]],
    ({work})=>{
      const result={letter:['伝令と頼みごと','先の伝令は待ち、別の頼みごとを進める'],cards:['色札の集計依頼',colorsCount()],
        scroll:['開きたい巻物の場所','開いた巻物の札を返す']};
      return [['窓口に届いたもの',result[work][0]],['窓口の返事',result[work][1]]];
    },['letter','cards','scroll'].map(work=>({work})))),
]);

export const workshopDepotOperations={
  'workshop-design-the-shared-depot':depot,
  'workshop-three-systems-three-jobs':systems,
};
