import {changingConditions,measurement} from './workshop-measurements.js';
import {createProtection,setProtection,testProtection} from './layered-protection.js';
import {firewallRun} from './firewall-state.js';
import {intrusionEvaluate} from './intrusion-threshold.js';

const serviceIssue={
  open:['公開していない便を、担当以外が読んだ','読める相手','帳面の中身が漏れた'],
  changed:['日付が合わず、元の控えには別の日付がある','元の控えとの違い','日付が変わった'],
  delay:['工房に便は届いたが、順番を待つ間に受付が閉まった','受付が空く時刻','荷が遅れた'],
};
const issueOptions={open:'担当以外が便を読んだ',changed:'日付が変わっていた',delay:'受付に長い列ができた'};
const issue=measurement('受付から三枚の知らせが届きました。元の控えや受付の記録と照らし、何に困っているのか確かめよう。',
  [['case','受付で調べる知らせ',issueOptions]],({case:chosen})=>{
    const [fact,check,impact]=serviceIssue[chosen];
    return [['現場の知らせ',fact],['先に確認すること',check],['起きたこと',impact]];
  },[{case:'open'},{case:'changed'},{case:'delay'}]);
const queue=measurement('受付に一度で通せる札は四枚までです。待っている札の並びを替え、もともと約束していた三軒の依頼が何枚通るか調べよう。',
  [['sequence','受付に並んだ札',{usual:'約束の三枚が先、確認待ちは一枚',mix:'確認待ちと約束の札が交互に並んだ',full:'確認待ちの札が四枚先に並んだ'}]],({sequence})=>{
    const order=sequence==='usual'?['due','due','due','hold']:sequence==='mix'?['hold','due','hold','due','due']:['hold','hold','hold','hold','due','due','due'];
    return [['約束どおり通った札',order.slice(0,4).filter(n=>n==='due').length],['次の受付まで待つ札',Math.max(0,order.length-4)]];
  },[{sequence:'usual'},{sequence:'mix'},{sequence:'full'}]);
const seeTogether=measurement('書庫の係は、いつ読むか、写しと合うか、必要な刻に取り出せるかを別々に確かめます。複数の知らせが来たとき、困りごとはいくつあるでしょう。',
  [['reports','届いた知らせ',{one:'日付だけが違った',two:'日付が違い、引き取りも遅れた',three:'別の人も読んでおり、日付も配達も確かめる'}]],({reports})=>{
    const checks=reports==='one'?['日付']:reports==='two'?['日付','引き取り時刻']:['読んだ人','日付','引き取り時刻'];
    return [['確かめる欄',checks.join('、')],['困りごとの数',checks.length]];
  },[{reports:'one'},{reports:'two'},{reports:'three'}]);
const logDetails=measurement('同じ便の写しが増えたという知らせがいくつか来ました。係の点検の記録を開き、元の便にくっついていたのか、別々の場所にも同じものがあったのか、届いた品の名が違ったのかを見よう。',
  [['record','係が持ってきた記録',{attached:'元の便に別の札が付いていた',spread:'いくつもの受け取り所で同じ記録が増えた',masked:'頼まれた品の名前で届いたが、中身は別だった'}]],({record})=>{
    return [['確かめられること',record==='attached'?'元の便に同じ札が付いたか':record==='spread'?'いくつもの受付で同じ記録が増えたか':'表に書かれた名前と中身の違い']];
  },[{record:'attached'},{record:'spread'},{record:'masked'}]);

const needs={secret:'内緒の知らせを届ける',public:'公開する知らせの送り手を確かめる',name:'話を始める前に相手の窓口を確かめる'};
const sealPurpose=measurement('出した知らせには、内緒にしたいもの、送り手を確かめたいもの、相手の窓口を見たいものがあります。違う道具をどこで使うか、手本の帳面を開こう。',
  [['want','工房からの頼まれ事',needs]],({want})=>{
    return [['その場で照らし合わせるもの',want==='secret'?'受け手が預かった鍵と封の印':want==='public'?'送り手の印と、以前に届けられた見本':'訪ねる窓口の名前と、信用できる目録']];
  },[{want:'secret'},{want:'public'},{want:'name'}]);
const examineEnvelope=measurement('四通の見本の封に、それぞれ開けた結果が残っています。鍵、宛先、受け取った中身のどこが違う封か選んで、照合の結果を読もう。',
  [['trial','受け取った見本の封',{same:'届いた封と、鍵と宛先がそろう',copy:'封の中身の写しが違う',address:'宛先の控えが違う',key:'用意しておいた別の鍵を使う'}]],({trial})=>{
    const results={same:'封を開けられた',copy:'封を開けられなかった',address:'封を開けられなかった',key:'封を開けられなかった'};
    return [['前に行った照合の記録',results[trial]],['受け手が読めたもの',trial==='same'?'元の知らせ':'中身を渡さなかった']];
  },[{trial:'same'},{trial:'copy'},{trial:'address'},{trial:'key'}]);
const publicNotice=measurement('送り手を確かめた公開の知らせを、受け手の見本と照らします。元の知らせ、別の内容、別の送り手の見本で、照合の記録を読もう。',
  [['trial','知らせと照らし合わせた見本',{matched:'元の知らせと送り手の見本',changed:'内容だけが違う知らせ',other:'別の送り手の見本'}]],({trial})=>{
    return [['前に行った照合の記録',trial==='matched'?'知らせと送り手の印が合った':'送り手の印が合わなかった'],
      ['知らせの内容を読めるか','掲示した知らせなので読める']];
  },[{trial:'matched'},{trial:'changed'},{trial:'other'}]);
const keys=measurement('見本の封を作り直す係に、使った印の帳面を渡します。前と同じ鍵で封を作るときは、既に押した印をもう一度使わないよう確かめよう。',
  [['purpose','係が確かめるもの',{seal:'同じ鍵で新しく閉じる封',sender:'受け取る人が照らす見本',door:'最初に訪ねる窓口'}],
   ['stamp','使う印',{old:'前の封で使った印',fresh:'まだ使っていない印'}]],({purpose,stamp})=>{
    return [['次に照らし合わせる欄',purpose==='seal'?(stamp==='old'?'前に使った印なので作り直す':'印が未使用と確認できた'):
      purpose==='sender'?'誰の見本を受け取ったか':'想定した窓口の名と一致しているか']];
  },[{purpose:'seal',stamp:'old'},{purpose:'seal',stamp:'fresh'},{purpose:'sender',stamp:'fresh'},{purpose:'door',stamp:'fresh'}]);

const roles={guest:'広間に来た人',clerk:'受付の係',keeper:'書庫を預かる係'};
const jobs={read:'公開の知らせを読む',change:'公開の知らせを書き直す',ledger:'担当の帳面を読む',write:'担当の帳面を書き直す'};
const rights={guest:['read'],clerk:['read','change'],keeper:['read','change','ledger','write']};
const whoCan=measurement('書庫へ入れる人か確かめたあとも、頼みには読むことと書き直すことがあります。役と頼みを替えて、受け付ける範囲を確かめよう。',
  [['who','受付に来た人',roles],['ask','その人の頼み',jobs]],({who,ask})=>{
    return [['入り口で分かった役',roles[who]],['その頼みを受け付けるか',rights[who].includes(ask)?'受け付ける':'その役では受け付けない']];
  },[{who:'guest',ask:'read'},{who:'guest',ask:'ledger'},{who:'clerk',ask:'change'},{who:'clerk',ask:'write'},{who:'keeper',ask:'write'}]);
const walls={api:'受付へ頼みが届いた',boot:'朝の開け方が点検票と違う',disk:'持ち出し札のない帳面が戻った'};
function wallAnswers(key,protect){
  let state=createProtection();
  for(const id of protect==='all'?['api','boot','disk']:['api'])state=setProtection(state,id,true);
  return testProtection(state,key).results[key]==='blocked'?'今の守りで止めた':'受付の確認とは別の守りが必要';
}
const wall=measurement('受付の札を整えたあと、閉じた書庫の帳面と朝の開け方も調べます。守りを一つずつ増やし、それぞれで見逃すものを確かめよう。',
  [['case','届いた点検の知らせ',walls],['defense','書庫にある守り',{one:'受付で頼みを確かめる',all:'受付、帳面、朝の開け方を別々に守る'}]],({case:chosen,defense})=>{
    return [['書庫の点検結果',wallAnswers(chosen,defense)]];
  },[{case:'api',defense:'one'},{case:'boot',defense:'one'},{case:'disk',defense:'one'},{case:'boot',defense:'all'},{case:'disk',defense:'all'}]);
const logRights=measurement('最後に、何を断ったか見直せるよう、受付に控えを残します。本人の役、頼まれた操作、通したかどうかの欄がある場合とない場合で比べよう。',
  [['entries','控えに残すもの',{actor:'来た人の役だけ',action:'役と頼んだこと',decision:'役、頼んだこと、受付の判断'}]],({entries})=>{
    return [['あとで分かること',entries==='actor'?'どの役が来たか':entries==='action'?'どの役が何を頼んだか':'どの役の頼みを断ったかまで分かる']];
  },[{entries:'actor'},{entries:'action'},{entries:'decision'}]);
const unknown=measurement('帳面に載っていない頼みが来たら、受付がどう動くか確かめます。うっかり通す場合と、確認を待つ場合で、何が変わるでしょう。',
  [['rule','控えにない頼みの扱い',{pass:'いったん通す',pause:'係が確認するまで通さない'}]],({rule})=>{
    return [['帳面にない頼み',rule==='pass'?'その場で通った':'許可が分かるまで止まった']];
  },[{rule:'pass'},{rule:'pause'}]);

const directions={asked:'受付が頼んだ後に返事',late:'返事の期限を過ぎた後',new:'知らない人から新しい便'};
const passage=measurement('門には、頼んだ相手と返事の期限が残っています。頼みの記録がある返事と、その期限が過ぎたもの、別の便を比べよう。',
  [['letter','門へ来る便',directions],['policy','門の扱い',{stateful:'預かった頼みに合う返事だけ通す',open:'どの便も通す',closed:'返事も含め外からの便を止める'}]],({letter,policy})=>{
    const requests=letter==='asked'?['out','reply']:letter==='late'?['out','expire','reply']:['stranger'];
    const result=firewallRun(policy,requests);
    return [['門を通ったか',result.events.at(-1).allow?'通った':'止まった'],['頼みの記録が残るか',result.known?'残る':'残らない']];
  },[{letter:'asked',policy:'stateful'},{letter:'late',policy:'stateful'},{letter:'new',policy:'stateful'},{letter:'new',policy:'open'},{letter:'asked',policy:'closed'}]);
const notices=measurement('門番の見張り帳には、気がかりを知らせる印があります。早めに知らせる場合と強い印だけで知らせる場合を、同じ見本の札で比べよう。',
  [['level','見張りが知らせる境目',{3:'小さな合図でも知らせる',4:'中くらいの合図から知らせる',6:'強い合図だけ知らせる'}]],({level})=>{
    const {fp,fn}=intrusionEvaluate(Number(level));
    return [['必要な知らせの見逃し',fn],['不要だった知らせ',fp]];
  },[{level:'3'},{level:'4'},{level:'6'}]);
const inspection=measurement('係は、はじめに配っていた見本と、新しく配った札で包みを点検します。確かめる札が変わると、見つけた包みと間違って止めた包みがどう変わるか見よう。',
  [['cards','点検する係が持つ印',{old:'はじめに知っていた印だけ',new:'最近見つかった印も含める',review:'印に当たった包みを係がもう一度見る'}]],({cards})=>{
    const rows=[{harmful:true,marks:['old']},{harmful:true,marks:['new']},{harmful:false,marks:['new']},{harmful:false,marks:[]}];
    const flagged=rows.filter(row=>row.marks.length>0&&(cards!=='old'||row.marks.includes('old'))&&(cards!=='review'||row.harmful));
    return [['点検で留めた包み',flagged.length],['間違って留めた包み',flagged.filter(r=>!r.harmful).length],
      ['気づかずに見過ごした包み',rows.filter(r=>r.harmful&&!flagged.includes(r)).length]];
  },[{cards:'old'},{cards:'new'},{cards:'review'}]);
const rolesAtGate=measurement('門番と見張りと荷を点検する係は別々の札を持っています。誰に知らせるかを替えて、何を頼めるか確かめよう。',
  [['desk','知らせを受け取る係',{gate:'入口の門番',watch:'帳面を読む見張り',check:'荷を開けて点検する係'}]],({desk})=>{
    return [['その係がすること',desk==='gate'?'門を通すか決める':desk==='watch'?'調べる必要がある場合に合図を出す':'調べる間は荷を脇に置く']];
  },[{desk:'gate'},{desk:'watch'},{desk:'check'}]);

export const workshopSafeArchiveTrials={
  'workshop-three-ways-a-service-can-fail':changingConditions([issue,queue,seeTogether,logDetails]),
  'workshop-seal-the-message-and-check-its-source':changingConditions([sealPurpose,examineEnvelope,publicNotice,keys]),
  'workshop-different-locks-for-different-doors':changingConditions([whoCan,wall,logRights,unknown]),
  'workshop-which-guard-notices-what':changingConditions([passage,notices,inspection,rolesAtGate]),
};
