import {playEvents} from './workshop-measurements.js';

const signs={
  prompt:'港の道案内と、店が有料で出す案内を置きます。小さな札に二つまとめると場所を取らず、札を分けるとどちらを押すか分かりやすくなります。同じ「港への道を探す」用事で両方を試そう。',
  controls:{shared:'道案内と店の案内を一枚にまとめる',separate:'道案内と「店の広告」を分ける',
    route:'港への道を調べる',offer:'店の案内を読む',decline:'店への申し込みを見送る'},
  start:()=>({layout:'shared',view:null,offerOpened:false,declined:false,note:''}),
  send(state,action){
    if(action==='shared'||action==='separate')return {...signs.start(),layout:action,note:'案内の置き方を替えた。'};
    if(action==='decline')return {...state,view:null,declined:state.offerOpened||state.declined,note:'申し込まず案内へ戻った。'};
    const offerOpened=action==='offer'||state.layout==='shared';
    if(offerOpened)return {...state,view:'shop',offerOpened:true,note:'店の案内が開いた。申し込む前に代金を確かめられる。'};
    return {...state,view:'route',note:'店への申し込みなしで港への道を読めた。'};
  },
  read:({layout,view,note})=>[['札の並び',layout==='shared'?'道と店の案内が同じ札':'道と「店の広告」は別の札'],
    ['開いている案内',view==='shop'?'店への申し込みは一銀貨。まだ申し込んでいない。':view==='route'?'港へは橋を渡って左':'まだ開いていない'],
    ['店へ渡した旅人の情報','なし'],['したこと',note]],
  checks:{
    '一枚にまとめると、道を探しても店の案内が開くことを記す':s=>s.layout==='shared'&&s.view==='shop',
    '案内を分け、店への申し込みを見送っても道が読めることを記す':s=>s.layout==='separate'&&s.view==='route'&&s.declined,
  },
};

const stars={
  prompt:'港の待ち時間に、広場で星を拾う遊びを始められます。遊ぶ前にも舟を調べ、星を拾ったあとに休みます。通知を止め、次の便を調べたあと、星が残った状態から再開しよう。',
  controls:{timetable:'舟の時刻を調べる',start:'星集めを始める',collect:'広場の星を一つ拾う',pause:'星集めを休む',
    subscribe:'星集めの知らせを希望する',mute:'星集めの知らせを止める',resume:'星集めを再開する'},
  start:()=>({phase:'idle',stars:0,notify:false,seen:'',note:''}),
  send(state,action){
    switch(action){
      case 'timetable':return {...state,seen:state.phase,note:'次の舟は九時三十五分。星集めをしなくても読める。'};
      case 'start':return state.phase==='idle'?{...state,phase:'playing',note:'自分で選んで星集めを始めた。'}:state;
      case 'collect':return state.phase==='playing'&&state.stars<3?{...state,stars:state.stars+1,note:'星を一つ拾った。'}:
        {...state,note:state.phase==='playing'?'広場の星は三つとも拾った。':'遊ぶときだけ星を拾える。'};
      case 'pause':return state.phase==='playing'?{...state,phase:'paused',note:'星を残したまま休む。'}:state;
      case 'mute':return {...state,notify:false,note:'星集めの知らせを止めた。'};
      case 'subscribe':return {...state,notify:true,note:'星集めの知らせを希望した。'};
      case 'resume':return state.phase==='paused'?{...state,phase:'playing',note:'拾った星を残したまま再開した。'}:state;
    }
  },
  read:({phase,stars,notify,note})=>[['星集め',{idle:'始めていない',playing:'遊んでいる',paused:'休んでいる'}[phase]],
    ['拾った星',stars+'個'],['星集めの知らせ',notify?'受け取る':'受け取らない'],['したこと',note]],
  checks:{
    '遊ばず舟の時刻を読んだことを記す':s=>s.seen==='idle',
    '休んで知らせを止め、舟の時刻を読んだことを記す':s=>s.phase==='paused'&&!s.notify&&s.seen==='paused'&&s.stars>0,
    '星を残したまま自分で再開できたことを記す':s=>s.phase==='playing'&&s.stars>0&&s.note.includes('再開した'),
  },
};

const suggestions={
  guide:{speaker:'山の道案内役',result:'霧の少ない尾根道を歩く'},
  carpenter:{speaker:'山の木工師',result:'川沿いで橋を掛け直す'},
};
const story={
  prompt:'祭りへ向かう物語には、山の道案内役と木工師が登場します。初めの台本では、どちらに話しても二人は指示を待つだけです。別々の得意なことを持たせ、二人の提案で旅の先が変わるか試そう。',
  controls:{assigned:'二人が指示を待つ台本を使う',distinct:'二人がそれぞれ提案する台本を使う',
    guide:'山の道案内役に意見を聞く',carpenter:'山の木工師に意見を聞く',follow:'聞いた提案で先へ進む'},
  start:()=>({mode:'assigned',choice:null,result:null,note:''}),
  send(state,action){
    if(action==='assigned'||action==='distinct')return {...story.start(),mode:action,note:'物語の台本を替えた。'};
    if(action==='follow')return state.choice&&state.mode==='distinct'?
      {...state,result:state.choice,note:suggestions[state.choice].result+'ことになった。'}:{...state,note:'二人の提案で変わる行き先がない。'};
    return {...state,choice:action,result:null,note:state.mode==='assigned'?'二人とも町の係の指示を待つと言った。':
      suggestions[action].speaker+'が「'+suggestions[action].result+'」と提案した。'};
  },
  read:({mode,result,note})=>[['登場する山の人','道案内役と木工師の二人'],
    ['提案で変わった旅',result?suggestions[result].result:mode==='assigned'?'町の係が決めた道のまま':'まだ進んでいない'],['したこと',note]],
  checks:{
    '同じ指示を待つ台本で道が変わらないことを記す':s=>s.mode==='assigned'&&s.choice!==null&&s.note.includes('指示を待つと言った'),
    '道案内役の提案で尾根道へ進んだことを記す':s=>s.result==='guide',
    '木工師の提案で橋を掛け直したことを記す':s=>s.result==='carpenter',
  },
};

const square={
  prompt:'祭りの広場の試し台では、山から来た人を出身地だけで断っています。参加できなかった人が、事情を広場に出さずに係へ伝えます。係が入口の決まりを直したあと、同じ人が入れるか試そう。',
  controls:{tryGate:'山から来た旅人が広場へ入ろうとする',report:'事情を広場に貼らず、係にだけ伝える',
    resolve:'係が記録を確認し、入口の扱いを直す'},
  start:()=>({reported:false,decided:false,entry:null,note:''}),
  send(state,action){
    if(action==='report')return state.entry==='denied'?{...state,reported:true,note:'参加できなかった経緯を係だけが受け取った。'}:
      {...state,note:'まず入口で何が起きるかを調べよう。'};
    if(action==='resolve')return state.reported?
      {...state,decided:true,entry:null,note:'係が記録を確かめ、出身地だけで断らない決まりに直した。'}:
      {...state,note:'係は参加できなかった事情を確かめてから対応する。'};
    return {...state,entry:state.decided?'admitted':'denied',note:state.decided?'旅人はほかの人と同じ入口から広場に入れた。':'旅人は山から来たことを理由に断られた。'};
  },
  read:({reported,entry,note})=>[['報告を読める人',reported?'対応する係だけ':'まだ報告していない'],
    ['入口の結果',entry==='denied'?'断られた':entry==='admitted'?'広場に入れた':'まだ確かめていない'],['したこと',note]],
  checks:{
    '入口で何を理由に断られたか記す':s=>s.entry==='denied'&&!s.reported,
    '事情を係だけに伝えたことを記す':s=>s.reported&&!s.decided,
    '対応後に同じ旅人が参加できたことを記す':s=>s.entry==='admitted',
  },
};

const reactions={
  prompt:'二つの台本に出る人数は同じです。誰の提案で道が変わったかを数え、試しに読んだ人がどの場面を覚えていたかも調べよう。',
  controls:{count:'台本に登場する人数を数える',choices:'提案で行き先が変わった場面を数える',listen:'読んだ二人に覚えている場面を聞く'},
  start:()=>({view:null,note:''}),
  send:(state,view)=>({...state,view,note:'見る記録を替えた。'}),
  read({view}){
    if(view==='count')return [['初めの台本',Object.keys(suggestions).length+'人'],['直した台本',Object.keys(suggestions).length+'人']];
    if(view==='choices')return [['初めの台本の提案','0件'],['直した台本の提案',Object.keys(suggestions).length+'件']];
    if(view==='listen')return [['最初の読み手','道案内役が霧の少ない尾根を選んだ場面を覚えていた'],
      ['次の読み手','木工師の提案のあと橋を直した場面を覚えていた'],['これから確かめること','ほかの人も同じ印象を持つか']];
    return [['台本の控え','まだ調べていない']];
  },
  checks:{'登場人数は同じだと確かめて記す':s=>s.view==='count','提案で変わる場面の数を記す':s=>s.view==='choices','読み手が覚えていた場面を記す':s=>s.view==='listen'},
};

export const workshopFestivalSignsAndStoryExperiments={
  'workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional':playEvents([signs,stars]),
  'workshop-review-character-agency-and-community-exclusion-in-a-new-game-story':playEvents([story,square,reactions]),
};
