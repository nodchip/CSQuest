import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const kioskRoles={traveler:'次に申し込む旅人',clerk:'受付の係',public:'広場を通りかかった人'};
const appointment='受付番号と来る時刻';
const publicBoard='空いている時刻と祭りの案内';
const resumeBoard='自分の申し込みを始める札';
function viewDesk({viewer,after}) {
  if(viewer==='clerk')return {visible:appointment,canEdit:true};
  if(after==='leave')return {visible:'前の人の'+appointment,canEdit:false};
  return {visible:viewer==='public'?publicBoard:resumeBoard,canEdit:false};
}
const kiosk=changingConditions([
  measurement('祭りの広場に、何人も続けて使う申し込みの案内板を置きます。一人が申し込みを終えたら、板が映すものを切り替えて、次の人に何が見えるか確かめましょう。',[
    ['viewer','案内板の前に来た人',kioskRoles],
    ['after','申し込みが終わったあと',{leave:'前の人の受付の札を開いたままにする',clear:'受付の札をしまい、次の案内を出す'}],
  ],settings=>{
    const {visible,canEdit}=viewDesk(settings);
    return [['案内板から見えるもの',visible],['前の人の時刻の訂正',canEdit?'窓口の係が担当する申し込みだけ直せる':'この場所では直せない']];
  },[{viewer:'traveler',after:'leave'},{viewer:'traveler',after:'clear'},{viewer:'clerk',after:'clear'},{viewer:'public',after:'clear'}],
  settings=>{
    const {visible,canEdit}=viewDesk(settings);
    return colorGrid([visible.startsWith('前の人')?red:dark,visible===publicBoard||visible===resumeBoard?blue:dark,canEdit?gold:dark],3,
      '左は前の人の受付、中央は次の案内、右は受付係による訂正。見えた内容は下に表示します。',23);
  }),
  measurement('広場の灯りが消え、案内板が一度止まりました。戻ったときに何を開くか変えて、前の人の内容が残らないか確かめます。申し込みに理由まで書いてもらう必要があるかも見直します。',[
    ['restart','板が止まり、また映るとき',{old:'止まる直前の札を開く',fresh:'広場の案内から始める'}],
    ['fields','申し込みに記す内容',{extra:'受付番号と時刻、申し込む理由',needed:'受付番号と時刻'}],
  ],({restart,fields})=>{
    const stored=fields==='extra'?appointment+'と申し込む理由':appointment;
    return [['再開した板で見える内容',restart==='old'?'前の人の'+stored:publicBoard],['係が保管する内容',stored],
      ['受付番号と時刻で申し込みを続けられるか','続けられる']];
  },[{restart:'old',fields:'extra'},{restart:'fresh',fields:'extra'},{restart:'fresh',fields:'needed'}]),
]);

const routePlans={
  crystal:{paper:false,tracking:true},
  paper:{paper:true,tracking:false},
};
const routeMax={clear:18,remote:11,night:9};
function followRoute({plan,area,update='late',tracking='default'}) {
  const {paper,tracking:usualTracking}=routePlans[plan];
  const relay=area!=='remote';
  const currentPaper=paper&&(area!=='night'||update==='early');
  const reaches=relay||currentPaper;
  const tracked=relay&&(tracking==='default'?usualTracking:tracking==='keep');
  return {currentPaper,reaches,tracked,people:reaches?routeMax[area]:0};
}
const planField=['plan','分かれ道に置くもの',{crystal:'水晶だけ',paper:'水晶と紙の案内'}];
const areaField=['area','知らせを待つ場所',{clear:'水晶の合図が届く広場',remote:'水晶の合図が届かない里',night:'暗くなる前に道が閉まった峠'}];
const routes=changingConditions([
  measurement('水晶で通行止めを知らせます。合図が届かない里には、紙の案内を置く案があります。場所を変えて試し、何人が迂回先を確かめられ、通った場所の記録まで残るか見ましょう。',[
    planField,areaField,
  ],settings=>{
    const {currentPaper,people,tracked}=followRoute(settings);
    return [['迂回先を確かめた人',people+'人'],['その場で読めた紙',currentPaper?'新しい案内':'新しい紙はなかった'],
      ['一人ずつの通り道の記録',tracked?'水晶に残った':'残らなかった']];
  },[{plan:'crystal',area:'clear'},{plan:'crystal',area:'remote'},{plan:'paper',area:'remote'}],
  settings=>{
    const {currentPaper,reaches,tracked}=followRoute(settings);
    return colorGrid([reaches?blue:red,currentPaper?gold:dark,tracked?gold:dark],3,
      '左は迂回先、中央は紙で読めた案内、右は一人ずつの通り道の記録。結果は下に表示します。',23);
  }),
  measurement('峠で道が閉まると、水晶にはすぐ新しい迂回路が出ます。紙が朝のままだと、紙だけを見た旅人は古い道へ向かいます。一月に四回、三か所の札を替えるとき、いつ替え、何を帳面に残すか試しましょう。',[
    planField,
    ['update','峠の紙を替える時刻',{late:'次の朝',early:'暗くなる前'}],
    ['tracking','水晶に残すもの',{keep:'一人ずつの通り道も控える',drop:'通れる道だけを知らせる'}],
  ],settings=>{
    const {currentPaper,tracked}=followRoute({...settings,area:'night'});
    const includesPaper=settings.plan==='paper';
    return [['水晶で迂回先を確かめる','暗くなる前に分かった'],
      ['分かれ道の紙',currentPaper?'暗くなる前に新しい迂回先を読めた':includesPaper?'暗くなるまで古い道が出たまま':'紙からは確認できなかった'],
      ['ひと月に替える紙',includesPaper?4*3+'枚':'0枚'],['ひと月に峠を回る回数',includesPaper?'4回':'0回'],
      ['一人ずつの通り道の記録',tracked?'水晶に残った':'残さなかった']];
  },[{plan:'crystal',update:'late',tracking:'keep'},{plan:'paper',update:'late',tracking:'keep'},
    {plan:'paper',update:'early',tracking:'keep'},{plan:'paper',update:'early',tracking:'drop'}]),
]);

export const workshopRouteServiceExperiments={
  'workshop-test-who-can-view-shared-kiosk-information-after-a-visit':kiosk,
  'workshop-compare-broad-side-effects-before-choosing-a-route-notice-system':routes,
};
