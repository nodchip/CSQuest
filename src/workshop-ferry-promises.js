import {changingConditions,measurement} from './workshop-measurements.js';

const routes={
 whole:'「空きのある舟を選びたい。船着き場で満員だと困るから」',
 steps:'「空きを読む、便を選ぶ、満員なら別の便へ進む」',
 checked:'「満員なら残席は0のまま。次の便を見せる」',
};
const listenAtDock=measurement('組合が舟の案内を作り始めます。「なぜ欲しいか」「途中でどう進むか」「何ができればよいか」で、役に立つ控えが違います。聞きたいことを選び、三枚を一枚ずつ開こう。',
 [['ask','相談で決めたいこと',{whole:'旅人が困っていること',steps:'受け付けを動かす順番',checked:'でき上がった受け付けの確かめ方'}],
  ['note','開く控え',routes]],({ask,note})=>[
   ['控えから分かること',{whole:'船着き場へ行く前に、乗れる舟を知りたい',steps:'満員の時に別の便を選び直す順が分かる',
    checked:'試した後の残席と、見せる便を確認できる'}[note]],
   ['相談の続き',ask===note?'この札から始められる':'聞きたいことは別の札も見ないと決められない'],
 ],[{ask:'whole',note:'whole'},{ask:'steps',note:'whole'},{ask:'steps',note:'steps'},{ask:'checked',note:'checked'}]);

const fullBoat=measurement('満員の便に申し込んだ時の話を、もう少し詳しく書きます。旅人は次の便を選んでも、申し込みを終えてもかまいません。帳面に空きが残っていても、受け取る時に今の空きを確かめよう。',
 [['action','窓口が出す札',{newBoat:'別の便を選び直す札',leave:'申し込みを終える札'}],
  ['ledger','空きを読む時',{copy:'少し前に写した帳面を使う',fresh:'申し込みを受ける時の帳面を読む'}]],({action,ledger})=>[
   ['西から来た旅人',ledger==='copy'?'古い空きで満員の便に進んでしまった':
    action==='newBoat'?'満員の便を断られ、次の便を見られた':'満員の便を断られ、申し込みはここで終わった'],
   ['今の満員の便に新しく書いた申し込み',ledger==='copy'?1:0],
 ],[{action:'newBoat',ledger:'copy'},{action:'newBoat',ledger:'fresh'},{action:'leave',ledger:'fresh'}]);

const conflicting=measurement('受付の二つの控えに「どの便も申し込める」と「満員なら申し込めない」と書かれていました。空きがある時と満員の時に、両方を守れるか試そう。',
 [['seat','舟の状態',{open:'一席空いている',full:'満員'}],
  ['promise','窓口で守る約束',{both:'前の二つの約束を両方使う',fix:'空きがある時は受け付け、満員なら次の便を案内する'}]],({seat,promise})=>{
   const available=seat==='open';
   return [['二つの約束の関係',!available&&promise==='both'?'同じ申し込みを受ける約束と断る約束が重なった':'その場で返事を決められる'],
    ['旅人への返事',available?'残っていた一席を渡した':promise==='fix'?'空きを変えず、次の便を示した':'窓口はまだ決められない']];
 },[{seat:'open',promise:'both'},{seat:'full',promise:'both'},{seat:'full',promise:'fix'}]);

const verifiable=measurement('別の控えには「案内はすぐ届く」とあります。どんな時に、誰に、どこまで届けばよいか確かめるため、舟の知らせを一度出してみよう。',
 [['promise','知らせを試す時の約束',{vague:'旅人にすぐ届く',time:'便がある所では5分以内、止まった所では紙で場所を示す'}],
  ['path','旅人がいる場所',{connected:'便が届く船着き場',cut:'便が止まった峠'}],
  ['sign','行き先の見せ方',{paper:'場所と時刻を書いた札',map:'見つけた時刻が載る地図'}]],({promise,path,sign})=>{
  const measured=path==='connected'?'4分後に知らせが届いた':sign==='paper'?'紙で別の船着き場を示した':'地図に時刻があるが紙の掲示は出ない';
  return [['試した結果',measured],
   ['どこまでできたか',promise==='vague'?'どの時間や場所でよいか決めていない':
    path==='cut'&&sign==='map'?'峠で紙が読めるという決まりは満たしていない':'試した場所の約束を満たした']];
 },[{promise:'vague',path:'connected',sign:'paper'},{promise:'time',path:'connected',sign:'paper'},
    {promise:'time',path:'cut',sign:'map'},{promise:'time',path:'cut',sign:'paper'}]);

const questions={
 traveler:{target:'桟橋に降りてきた旅人',report:'重い荷があるので、次の舟までどこに座れるか聞きたい'},
 clerk:{target:'切符を渡す係',report:'満員の便でも、先に乗ると思って桟橋に並ぶ人がいる'},
 keeper:{target:'受け付け台を直す係',report:'別の便への乗り直しで台帳を直す人が決まっていない'},
};
const seek=measurement('渡し舟の受け付け台を直します。旅人、切符を渡す係、道具を直す係に順に会い、同じ一日でもどこに困りごとがあるか聞こう。',
 [['person','話を聞く人',Object.fromEntries(Object.entries(questions).map(([key,{target}])=>[key,target]))]],({person})=>[
   ['聞き取れたこと',questions[person].report],
 ],Object.keys(questions).map(person=>({person})));

const observation=measurement('集まった話から、何を直すか決める前にもう一つ調べます。広くたずねる、理由を聞く、窓口で何が起きるか見る。それぞれで残せることを比べよう。',
 [['method','集め方',{slips:'同じ問いを紙で渡す',talk:'旅人や係に理由を聞く',see:'窓口を見て混む時に数える'}]],({method})=>[
   ['手がかり',{slips:'同じ問いに何人が答えたか分かる',talk:'どうして桟橋に並んだか本人に聞けた',
    see:'満員を伝える札が人の後ろに隠れる時刻が分かった'}[method]],
   ['別に確かめたいこと',{slips:'答えられなかった人の事情',talk:'会えなかった旅人や窓口で起きる回数',
     see:'札を見なかった人が何を頼りに並んだか'}[method]],
 ],[{method:'slips'},{method:'talk'},{method:'see'}]);

const performance=measurement('試作の受付は申し込んだ人に番号を教えます。混んだ時の待ち時間と、名前を直してから申し込めるかも確かめたいそうです。',
 [['condition','受付を試す場所',{quiet:'空いている船着き場',busy:'旅人が重なる船着き場'}],
  ['method','旅人が使う合図',{point:'札を指で選ぶ',keys:'札を順に送って印を付ける'}]],({condition,method})=>{
   const times=Array.from({length:100},(_,i)=>i<94?1:condition==='busy'?2.4:1.6);
   return [['受け取った番号','港38番'],
    ['100回のうち短い方から95番目の時間',times[94]+'秒'],
    ['名前の直し方',method==='keys'?'前に戻る札を順に選べなかった':'札を選び直して申し込めた']];
 },[{condition:'quiet',method:'point'},{condition:'busy',method:'point'},{condition:'busy',method:'keys'}]);

const promises=measurement('組合は「番号を返す」「混む時も100回のうち短い方から95番目は2秒まで」「指ささなくても名前を直せる」と約束しました。確かめた結果から、今も守れていない約束を控えよう。',
 [['part','確かめる約束',{book:'旅人に申し込みの番号を返す',wait:'混んだ時でも決めた時間までに返す',input:'札を順に送って名前を直せる'}]],({part})=>[
   ['試作の受け付けを試した結果',{book:'港38番を受け取ったので約束を守れた',
     wait:'2.4秒かかったので2秒までの約束を守れていない',
     input:'番号は受け取れたが、直す札まで進めなかった'}[part]],
 ],[{part:'book'},{part:'wait'},{part:'input'}]);

export const workshopFerryPromises={
 'workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case':changingConditions([listenAtDock,fullBoat]),
 'workshop-check-whether-reservation-requirements-are-consistent-and-testable':changingConditions([conflicting,verifiable]),
 'workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers':changingConditions([seek,observation]),
 'workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets':changingConditions([performance,promises]),
};
