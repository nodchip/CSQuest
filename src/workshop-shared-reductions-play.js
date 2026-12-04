import {tryNoteReadings} from './workshop-shared-reductions.js';
import {changingConditions, measurement} from './workshop-measurements.js';

const methods={eager:'渡す前に計算する',name:'読むたび計算する',need:'初めて読んだ答えを控える'};
const use={twice:'札の数を二度足す',constant:'札を開かずに7を答える'};
const strategy=measurement('組み立て台に「2＋3」と書いた札を渡します。数を二度使う仕事と、札を開かない仕事で、いつ計算すると手間が変わるか比べよう。',
 [['method','計算する時',methods],['use','仕事',use]],
 ({method,use})=>tryNoteReadings(use,method),
 [{method:'eager',use:'twice'},{method:'name',use:'twice'},{method:'need',use:'twice'},
  {method:'eager',use:'constant'},{method:'need',use:'constant'}]);
const copies={same:'二人とも同じ札を見る',separate:'同じ式を書いた札を二枚渡す'};
const notes={near:'机の手前の札',far:'机の奥の札'};
const graph=measurement('机の手前と奥に札を一枚ずつ置きました。左の仕事と右の仕事がどちらの札を見るか決めてみよう。同じ答えを使い回すには、どこへ案内すればよいかな？',
 [['left','左の机から読む札',notes],['right','右の机から読む札',notes]],
 ({left,right})=>tryNoteReadings('twice','need',{twoNotes:left!==right}),
 [{left:'near',right:'far'},{left:'near',right:'near'}]);
const input={two:'2と記された棚を使う',four:'4と記された棚を使う'};
const cell=measurement('新しい札には「棚に記した数＋3」とあります。棚を指定して渡し、札を開く時までどの棚だったか覚えておくと、どんな数になるか比べよう。',
 [['input','渡す時に指定する棚',input]],
 ({input})=>tryNoteReadings('twice','need',{seed:input==='two'?2:4}),
 [{input:'two'},{input:'four'}]);
const identity=measurement('左右の机が、札の数を一度ずつ使います。左の机が先に済ませた答えを右でも使えるか、札を一枚にした時と二枚にした時を比べよう。',
 [['copies','机に置く札',copies]],
 ({copies})=>tryNoteReadings('twice','need',{twoNotes:copies==='separate'}),
 [{copies:'same'},{copies:'separate'}]);

export const workshopSharedReductionsPlay={
 'workshop-shared-reductions':changingConditions([strategy,graph,cell,identity]),
};
