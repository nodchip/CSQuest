import {changingConditions,measurement} from './workshop-measurements.js';

const faults=measurement('工房の道しるべは夕方になると点きます。時計が止まったり、合図を送ったのに灯りが点かなかったりしたら、何を見て気づくでしょう。故障を一つずつ起こし、時計の控えと、実際に見える灯りを確かめよう。',
  [['fault','仕掛けの具合',{normal:'どちらも動く',clock:'時計が昼のまま止まる',lamp:'灯りが点かない'}]],
  ({fault})=>{
    const clockAge=fault==='clock'?3:0;
    const command=clockAge<2;
    const glow=command&&fault!=='lamp';
    const notice=!command?'時計が止まったので係を呼ぶ':!glow?'合図を送っても点かないので係を呼ぶ':'灯りを確認できた';
    return [['最後に時計が進んだのは',clockAge?clockAge+'拍前':'今'],
      ['点灯の合図',command?'送った':'時刻が分かるまで送らない'],['道しるべの灯り',glow?'点いた':'消えている'],['知らせ札',notice]];
  },
  [{fault:'normal'},{fault:'clock'},{fault:'lamp'}]);

const secondWatch=measurement('別の試し台には、時計が最後に進んだ時刻の控えがありません。二人の見張りを呼び、同じ時計を見る場合と、一人が外の鐘を聞く場合を試そう。風で鐘が聞こえない場合も、二人の控えを見よう。',
  [['watch','時刻を確かめる方法',{shared:'二人とも同じ時計を見る',bell:'一人は外の鐘を聞く'}],
   ['bell','外の鐘',{heard:'夕方の鐘が聞こえる',silent:'風で鐘が聞こえない'}]],
  ({watch,bell})=>{
    const independent=watch==='bell',second=!independent?'昼':bell==='heard'?'夕方':'分からない';
    const response=!independent?'二人が昼と判断し、遅れに気づかない':
      second==='夕方'?'時刻が食い違うので操作を保留し、係を呼ぶ':'別の手掛かりがないので操作を保留し、係を呼ぶ';
    return [['一人目の控え','昼'],['二人目の控え',second],['仕掛けの結果',response]];
  },
  [{watch:'shared'},{watch:'bell',bell:'heard'},{watch:'bell',bell:'silent'}]);

const trial=measurement('道しるべは合図から八拍以内に点けます。印を読む、点け方を決める、灯りへ知らせる、の順で進むので、それぞれの時間を足すと何拍かかるか分かります。間に合うとき、ちょうど八拍のとき、遅れるときを試そう。',
  [['read','印を読む',{1:'一拍',2:'二拍',3:'三拍'}],['decide','点け方を決める',{1:'一拍',2:'二拍',3:'三拍',4:'四拍'}],
   ['light','灯りへ知らせる',{1:'一拍',2:'二拍',3:'三拍'}]],
  ({read,decide,light})=>{
    const total=Number(read)+Number(decide)+Number(light);
    return [['灯りが点くまで',total+'拍'],['八拍の約束',total>8?'遅れた':total===8?'ちょうど間に合った':'余裕を残して間に合った']];
  },
  [{read:1,decide:1,light:1},{read:2,decide:3,light:3},{read:3,decide:4,light:3}]);

function findDelays(decideMax,waitMax){
  let trials=0,late=0,example;
  for(let read=1;read<=3;read++){
    for(let decide=1;decide<=decideMax;decide++){
      for(let light=1;light<=3;light++){
        for(let wait=0;wait<=waitMax;wait++){
          const total=read+decide+light+wait;
          trials++;
          if(total>8){late++;example=[read,decide,light,wait,total];}
        }
      }
    }
  }
  return {trials,late,example};
}
const bounds=measurement('印を読む時間と灯りに知らせる時間は、それぞれ一拍から三拍です。点け方を決める時間の上限を変え、ありうる組み合わせを全部調べよう。待ち時間が一拍増える場合も試してね。',
  [['limit','点け方を決める',{4:'一拍から四拍',2:'一拍から二拍'}],
   ['wait','途中で待つ時間',{0:'待たない',1:'一拍待つことがある'}]],
  ({limit,wait})=>{
    const {trials,late,example}=findDelays(Number(limit),Number(wait));
    return [['調べた組',trials+'通り'],['遅れた組',late+'通り'],
      ['遅れた例',example?example.slice(0,4).join('＋')+'で'+example[4]+'拍':'この条件では見つからなかった']];
  },
  [{limit:4,wait:0},{limit:2,wait:0},{limit:2,wait:1}]);

export const workshopLanternFaultsAndDeadlinesExperiments={
  'workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern':changingConditions([faults,secondWatch]),
  'workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample':changingConditions([trial,bounds]),
};
