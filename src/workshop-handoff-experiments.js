import {changingConditions,measurement} from './workshop-measurements.js';

const people={
  keeper:['広場の運営係','灯りを保つ費用と引き継げる日'],
  guild:['案内を頼んだ組合','作ってほしい案内と受け取りを決める条件'],
  traveler:['峠へ向かう旅人','門が閉まった時に回り道を見つけられるか'],
};
const deliver=measurement('祭りの案内ができたそうよ。運営係、組合、旅人に同じ札を見せても、それぞれが決めたいことは違います。相談する相手と渡す札を替えよう。',
 [['person','会いに行く相手',Object.fromEntries(Object.entries(people).map(([key,[name]])=>[key,name]))],
  ['note','見せるもの',{keeper:'引き継げる日と、灯りを保つ費用の控え',
    guild:'頼まれた案内と、受け取り前に試した記録',traveler:'西門が閉じた時に回り道を探せる見本'}]],({person,note})=>[
   ['相手が決めたいこと',people[person][1]],
   ['話が進んだか',person===note?(person==='keeper'?'引き継ぐ日を相談できた':
     person==='guild'?'受け取りの条件を確かめられた':'旅人が見本を使い、東門を見つけた'):
     '札に書かれたことだけでは、この人の問いに答えられない'],
 ],[{person:'keeper',note:'keeper'},{person:'guild',note:'guild'},
    {person:'traveler',note:'guild'},{person:'traveler',note:'traveler'}]);

const timing=measurement('運営係は毎夕まとめて札を替えたいと言いました。でも門が昼に閉じたとき、夕方まで待つと旅人が困ります。二つの変更をそれぞれ知らせてみよう。',
 [['event','昼に起きたこと',{close:'西門が急に閉まった',ordinary:'店を出す人が増えた'}],
  ['plan','知らせる決まり',{evening:'どの知らせも夕方に出す',
    split:'門の閉鎖はすぐ知らせ、店の知らせは夕方にまとめる'}]],({event,plan})=>{
  const rush=event==='close'&&plan==='split';
  return [['知らせが出る時刻',rush?'閉鎖の連絡を受けてすぐ':'夕方の当番がまとめて出す'],
    ['昼に出発する旅人',event==='ordinary'?'通れる道は変わらない':
      rush?'東門へ向かえた':'閉まった西門まで行ってしまった']];
 },[{event:'close',plan:'evening'},{event:'close',plan:'split'},{event:'ordinary',plan:'split'}]);

const meetingTypes={
  room:'同じ部屋に集まる',separate:'別々の時刻に作業する',mixed:'部屋と遠くの水晶がつながる',
  virtual:'水晶に映る広場に集まる'
};
const seeHandoff=measurement('地図の担当が急に席を外しました。相談の仕方と控えを替え、席を外した仲間や離れた所にいる仲間が仕事を引き継げるか見よう。',
 [['people','仲間の集まり方',meetingTypes],
  ['record','決めたことの伝え方',{voice:'集まった時だけ声と身振りで伝える',
    text:'決めたことと次の担当を、あとで読める札に残す'}]],({people,record})=>[
   ['席を外した仲間と離れた仲間',record==='text'?'札を開いて次の仕事を読めた':
     {room:'部屋に戻った時には決まりが聞けない',separate:'次の当番まで引き継ぎが届かない',
      mixed:'遠くの水晶には部屋の会話が届かなかった',virtual:'水晶では身振りが文字に出ない'}[people]],
 ],[{people:'room',record:'voice'},{people:'separate',record:'voice'},
    {people:'mixed',record:'voice'},{people:'virtual',record:'voice'},{people:'virtual',record:'text'}]);

const recover=measurement('相談の途中で、進行役の水晶が止まりました。残った係が何を読んで仕事を引き継げるか試そう。',
 [['plan','相談をどう続けるか',{one:'進行役の水晶が戻るまで待つ',
  helper:'別の係が共有帳を開き、決まったことと保留の話を読み上げる'}]],({plan})=>[
   ['相談の続き',plan==='helper'?'次の係が残った話から始められた':'ほかの係には次の話が分からない'],
   ['復帰したら確認すること',plan==='helper'?'留守の間に決まったことと、まだ試すこと':'相談が止まった時刻'],
 ],[{plan:'one'},{plan:'helper'}]);

export const workshopHandoffExperiments={
 'workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users':changingConditions([deliver,timing]),
 'workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams':changingConditions([seeHandoff,recover]),
};
