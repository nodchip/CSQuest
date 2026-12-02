const cards = [
  ['海の道','波の音を聞きながら、浜に沿って歩く道。'],
  ['森の道','木陰をたどり、小さな橋へ出る道。'],
  ['工房の道','石畳を抜け、窯の灯りが見える道。'],
];
const controls = {
  previous:'前の札を開く',next:'次の札を開く',swipeLeft:'左への指の動きを試す',
  swipeRight:'右への指の動きを試す',vertical:'縦の指の動きを試す',cancel:'途中で取り消す',
};
const delta = {previous:-1,next:1,swipeLeft:1,swipeRight:-1};
const required = [
  {swipeLeft:'左へ指を動かして、次の札を開く',vertical:'縦の動きで札が変わらないことを確かめる'},
  {cancel:'途中で取り消し、同じ札を残す',previous:'前の札をボタンで開く',next:'次の札をボタンで開く'},
];
const outcome = {
  vertical:'縦へ動かした。札はそのまま。',cancel:'取り消した。札はそのまま。',
  swipeLeft:'左へ動かして次の札を開いた。',swipeRight:'右へ動かして前の札を開いた。',
  previous:'前の札を開いた。',next:'次の札を開いた。',
};
function gesture(dx,dy) {
  if(Math.abs(dy)>Math.abs(dx))return 'vertical';
  if(Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy))return dx<0?'swipeLeft':'swipeRight';
  return undefined;
}
const pending = (stage,state) => Object.entries(required[stage]).filter(([key])=>!state.seen.includes(key)).map(([,hint])=>hint);
const quest = {
  prompts:[
    '札を左へ動かすと次の道が見えます。札の上で横に動かし、下の案内を読むときは縦にも動かそう。二つの指の動きを試すボタンでも、札がどう変わるか確かめられます。',
    '札を動かし始めたあとで取り消すと、同じ道が残ります。「途中で取り消す」で確かめよう。前後のボタンを使って、道を行き来することも試してね。',
  ],
  controls:stage=>stage===0?Object.fromEntries(Object.entries(controls).filter(([key])=>key!=='cancel')):controls,
  start:stage=>({index:stage===0?0:1,seen:[]}),
  apply(state,action){
    const index=Math.max(0,Math.min(cards.length-1,state.index+(delta[action]??0)));
    const changed=index!==state.index;
    const observed=changed||action==='vertical'||action==='cancel';
    const seen=observed?[...state.seen,action]:state.seen;
    const note=observed?outcome[action]:'ここが札の端です。';
    return [{index,seen},note+cards[index][0]+'（'+(index+1)+' / '+cards.length+'）'];
  },
  view:state=>[['札の位置',(state.index+1)+' / '+cards.length]],
  pending,
  complete:(stage,state)=>pending(stage,state).length===0,
  swipe:(_,state)=>({gesture,title:cards[state.index][0],description:cards[state.index][1]}),
};

export const workshopMapCardSwipe = {
  'workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll':quest,
};
