import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],red=[217,111,93];
const detour='西門は閉鎖中です。荷物を運ぶ人も東門へ回ってください。';
const gateLabel='西門の閉鎖と迂回先を見る';
function withGate(experiment,gateStage,prompt) {
  const prompts=experiment.prompts.slice();
  prompts.splice(gateStage,0,prompt);
  return {
    prompts,
    start:stage=>stage===gateStage?{open:false,compared:false}:experiment.start(0),
    controls:stage=>stage===gateStage?{gate:gateLabel}:experiment.controls(0),
    apply(state,action,stage) {
      if(stage!==gateStage)return experiment.apply(state,action,0);
      const open=!state.open;
      return [{open,compared:state.compared||!open},open?detour:'札を閉じました。'];
    },
    view:(state,stage)=>stage===gateStage?[['札の状態',state.open?'開いている':'閉じている']]:experiment.view(state,0),
    pending(stage,state) {
      if(stage!==gateStage)return experiment.pending(0,state);
      if(state.compared)return [];
      return state.open?['札を閉じる']:['札を開いて行き先を確かめる','札を閉じる'];
    },
    complete:(stage,state)=>stage===gateStage?state.compared:experiment.complete(0,state),
    picture:(stage,state)=>stage===gateStage?undefined:experiment.picture(0,state),
    disclosure:(stage,state)=>stage===gateStage?{action:'gate',open:state.open,text:detour}:undefined,
  };
}

const tools={
  reader:'印と操作に付けた名前を声にする耳飾り',
  lens:'文字を拡大するレンズ',
  switch:'順にたどって決める押し子',
};
const barriers={reader:'目で札を読めない',lens:'小さい文字だけ読みづらい',switch:'小さな印を指せない'};
const known={
  reader:'内容を開く操作と東門への迂回を聞き取れた',
  lens:'大きくなった文を折り返して最後まで読めた',
  switch:'案内にたどり着き、自分で開けた',
};
const assistive=withGate(changingConditions([
  measurement('旅人が普段使っている道具を借りて、門の知らせを試します。文字を読めない、小さい字なら見づらい、小さな印を指せないという三つの場面で、どの道具なら自分で迂回先を知れるでしょう。',[
    ['barrier','旅人が困ること',barriers],['aid','使う道具',tools],
  ],({barrier,aid})=>{
    const help=barrier===aid;
    return [['道具を使った結果',help?known[aid]:'この道具では、旅人が困った操作を終えられなかった']];
  },[{barrier:'reader',aid:'lens'},{barrier:'reader',aid:'reader'},{barrier:'lens',aid:'lens'},
    {barrier:'switch',aid:'reader'},{barrier:'switch',aid:'switch'}],({barrier,aid})=>
    colorGrid(Object.keys(tools).map(tool=>tool!==aid?dark:barrier===aid?blue:red),3,
      '左は耳飾り、中央はレンズ、右は押し子。選んだ道具でできたことは下に表示します。',24)),
]),1,'今度は広場に置く札を使います。札の名前から何が書かれているか考え、開いて迂回先を読み、また閉じましょう。手元のキーで順にたどる場合も、この札を開けます。');

const revisions={names:'札の名前と開閉の印を照らす',keys:'札までたどって開閉する',walker:'旅人に行き先まで確かめてもらう'};
const reveal={
  names:'札の名前と開閉は分かるが、この確認では掲示の後ろに回り込めるか分からない',
  keys:'札を開けるが、広場では花かごが手元の押し子をふさいでいる',
  walker:'広場では花かごを移すと旅人が札を開き、東門へ向かえた',
};
const keyboard=withGate(changingConditions([
  measurement('西門の札を広場にも置くことになりました。札の見た目は同じでも、人が通る向きや周りの荷物は変わります。工房と広場で、どの確かめ方なら何が分かるか比べます。',[
    ['site','札を置く場所',{bench:'工房の机',square:'花かごのある広場'}],
    ['check','確かめる方法',revisions],
  ],({site,check})=>[
    ['確かめたこと',site==='square'?reveal[check]:
      check==='keys'?'順に進んで札を開き、同じ手順で閉じられた':check==='names'?'名前と今の開け閉めを確かめた':'旅人は東門へ行けばよいと分かった'],
  ],[{site:'bench',check:'keys'},{site:'square',check:'names'},{site:'square',check:'keys'},{site:'square',check:'walker'}],
  ({site,check})=>colorGrid([site==='bench'?blue:dark,site==='square'?blue:dark,check==='keys'&&site==='square'?red:blue],3,
    '左は工房の机、中央は広場、右は確かめたこと。結果は下に表示します。',24)),
]),0,'西門の知らせを開いてみましょう。キーで試すなら、Tabで札まで進み、札に目印が付いたらSpaceかEnterを押します。東門への案内を確かめて、もう一度閉じましょう。');

const records={play:'祭りを映す水鏡',aid:'冬に薪を届ける帳面',seal:'門の通行印を読む水晶'};
const families=[
  {house:'橋のそばの家',paid:6,remaining:1},
  {house:'坂の上の家',paid:0,remaining:1},
  {house:'広場の奥の家',paid:5,remaining:7},
];
const sealCounts=[
  {light:'明るい',shade:'濃い',count:5,missed:0},
  {light:'明るい',shade:'薄い',count:5,missed:0},
  {light:'暗い',shade:'濃い',count:5,missed:0},
  {light:'暗い',shade:'薄い',count:5,missed:3},
];
function reviewRecords({record,plan}) {
  const changed=plan==='changed';
  if(record==='play')return [['声を聞き取りづらい客',changed?'水鏡の文字から開演と場面の音が分かった':'開演を告げる声だけでは始まったと分からなかった']];
  if(record==='aid'){
    const selected=families.filter(home=>changed?home.remaining<2:home.paid>=5);
    return [['薪を届ける家',selected.map(home=>home.house).join('、')]];
  }
  if(changed)return sealCounts.map(({light,shade,count,missed})=>[light+'場所・'+shade+'印',count+'枚のうち'+missed+'枚を見落とした']);
  const total=sealCounts.reduce((sum,row)=>sum+row.count,0);
  const successful=sealCounts.reduce((sum,row)=>sum+row.count-row.missed,0);
  return [['通行印',total+'枚のうち'+successful+'枚を読めた']];
}
const historical=changingConditions([
  measurement('書庫から、水鏡、冬の薪、門の通行印の記録が届きました。古い工房が確かめた方法で、一人ずつ何が起きたかを読み直します。',[
    ['record','開く帳面',records],
  ],({record})=>reviewRecords({record,plan:'original'}),
  Object.keys(records).map(record=>({record})),({record})=>
    colorGrid(Object.keys(records).map(key=>key===record?blue:dark),3,'左から水鏡、冬の薪、門の通行印。帳面の内容は下に表示します。',23)),
  measurement('水鏡には音を伝える文を添えます。薪は、以前のように代金を五枚以上払った家に届けるか、残りが二束未満の家に届けるかで比べます。通行印は、光と印の色を分けて数えてみましょう。',[
    ['record','開く帳面',records],
    ['plan','帳面で比べること',{original:'古い工房の方法',changed:'伝え方や数えるものを見直す'}],
  ],reviewRecords,
  [{record:'play',plan:'changed'},{record:'aid',plan:'changed'},{record:'seal',plan:'original'},{record:'seal',plan:'changed'}]),
]);

export const workshopGateBenchExperiments={
  'workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls':assistive,
  'workshop-inspect-a-keyboard-operated-gate-control-against-web-standards':keyboard,
  'workshop-trace-historical-exclusion-to-choices-in-data-and-media-design':historical,
};
