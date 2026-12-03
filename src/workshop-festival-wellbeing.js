import {changingConditions,measurement} from './workshop-measurements.js';

const postures={reach:'手を伸ばす時間が長かった',twist:'手首を曲げたまま遊んだ'};
const setup=measurement('競技場の席を二人に試してもらいました。道具の位置と台の高さのどちらを変えると、困っていた動きが減ったか確かめよう。',
  [['report','前の試合で聞いたこと',postures],['change','係が調整すること',{none:'前の席のまま',near:'手を伸ばさず届くところへ道具を動かす',height:'台と椅子の高さを本人に合わせる'}]],({report,change})=>{
    const matches=(report==='reach'&&change==='near')||(report==='twist'&&change==='height');
    return [['本人が報告した試し方',postures[report]],['今の席で試した感想',matches?'さっきより続けやすい':'同じ動きが気になる']];
  },[{report:'reach',change:'none'},{report:'reach',change:'near'},{report:'twist',change:'near'},{report:'twist',change:'height'}]);
const breaks=measurement('試合には休みたい人と、手を替えて操作したい人がいます。区切りの案内と中断できる決まりで、どちらの希望が使えるか確かめよう。',
  [['options','会場の取り決め',{fixed:'同じ操作で休まず続ける',round:'試合の区切りで休み、操作の置き方も選ぶ',now:'頼めば今の試合を止め、係と調整できる'}],
   ['wish','遊んでいる人の希望',{change:'次の試合で操作を替える',stop:'いま一度やめたい'}]],({options,wish})=>{
    const result=wish==='change'?(options==='fixed'?'同じ操作を使う':'別の操作を選べた'):
      options==='now'?'係に知らせて中断できた':options==='round'?'次の区切りなら休める':'中断の取り決めがない';
    return [['会場でできたこと',result]];
  },[{options:'fixed',wish:'change'},{options:'round',wish:'change'},{options:'round',wish:'stop'},{options:'now',wish:'stop'}]);

const items={exit:'出口の前に荷が並んでいる',lights:'まだ点検していない灯りの道具がある',ready:'道は空き、担当の点検が済んだ'};
const openVenue=measurement('祭りの会場を開ける前に、通れる道と灯りの道具を当番と見ます。困りごとが見つかったら、開ける前に誰に伝えるか確かめよう。',
  [['case','会場の点検票',items],['choice','係から知らせること',{open:'そのまま受け入れる',wait:'受け入れを待ち、担当に知らせる'}]],({case:chosen,choice})=>{
    if(chosen==='ready')return [['会場の受け入れ','出口と点検を確かめてから始められる']];
    return [['会場の受け入れ',choice==='open'?'問題が残ったまま人を迎える':'受け入れを待つ'],
      ['対応する係',chosen==='exit'?'出口を案内する当番':'設備を点検する担当']];
  },[{case:'exit',choice:'open'},{case:'exit',choice:'wait'},{case:'lights',choice:'wait'},{case:'ready',choice:'open'}]);
const closeVenue=measurement('開催中の異常があったとき、当番が誰に知らせるかを試します。来場者には通れる道を案内し、部品のことは点検役に任せます。',
  [['report','当番に届いた知らせ',{blocked:'一つの出口が荷で通れない',device:'灯りの道具がいつもと違う',shop:'用意した新しい道具の材料が確認されていない'}],
   ['authority','取り決め',{only:'人に知らせる担当が決まっていない',named:'中止する当番と受け取り先が決まっている'}]],({report,authority})=>{
    const person=report==='blocked'?'道を案内する当番':report==='device'?'設備の担当':'道具を検査する作り手';
    return [['連絡を受ける係',person],['異常があった時',authority==='named'?'当番が中断と連絡を決められる':'中断を決める人を探す必要がある']];
  },[{report:'blocked',authority:'only'},{report:'blocked',authority:'named'},{report:'device',authority:'named'},{report:'shop',authority:'named'}]);

const breakResult=measurement('遊びの途中で旅人に用ができました。ここで休むと何が残るか、友人と区切って次に来たときの様子を比べよう。',
  [['mode','遊びの取り決め',{reset:'席を立つと今回の進みを消す',save:'進みを残し、次に来た人が続けられる'}],
   ['notice','次に遊ぶ知らせ',{forced:'毎日必ず届く',control:'本人が知らせるか決める'}]],({mode,notice})=>{
    return [['次に来たとき',mode==='save'?'途中の依頼から続けられる':'今回の依頼をはじめ直す'],
      ['遊ぶ日の知らせ',notice==='control'?'届けるかをその人が決める':'休みの日も知らせが届く']];
  },[{mode:'reset',notice:'forced'},{mode:'save',notice:'forced'},{mode:'save',notice:'control'}]);
const checkNeeds=measurement('同じほど長く遊んだ人から、別々の話を聞きました。楽しかったときと、やめたいのに区切れなかったときで、何を尋ねるとよいか見よう。',
  [['report','本人が話した困りごと',{time:'どのくらいの時間遊んだかだけ話した',stop:'終えたいのに区切れず、他の用事にも困ると話した',friends:'友人と楽しんでいて、今日は特に困らなかった'}]],({report})=>{
    return [['この話から分かること',report==='time'?'時間だけでは本人の負担は分からない':
      report==='stop'?'困ったことと、どんな助けがあるとよいかを本人に聞く':'遊ぶ目的と、今の区切り方が本人に合っていた']];
  },[{report:'time'},{report:'stop'},{report:'friends'}]);

export const workshopFestivalWellbeing={
  'workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament':changingConditions([setup,breaks]),
  'workshop-review-fire-and-electrical-risks-before-a-local-network-game-event':changingConditions([openVenue,closeVenue]),
  'workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone':changingConditions([breakResult,checkNeeds]),
};
