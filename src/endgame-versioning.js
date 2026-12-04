export const snapshotCases=[
 {v1:'森の道',v2:'橋の道',draft:'港の道',target:'v1'},
 {v1:'細い道',v2:'広い道',draft:'川の道',target:'v2'}
];
export const mergeCases=[
 {base:{route:'森の道',notice:'注意なし'},a:{route:'橋の道'},b:{notice:'雨に注意'},goal:{route:'橋の道',notice:'雨に注意'}},
 {base:{route:'森の道',notice:'注意なし'},a:{route:'橋の道'},b:{route:'舟の道'},goal:{route:'舟の道',notice:'注意なし'}}
];
export const releaseCases=[{passed:'v1',target:'v2'},{passed:'v2',target:'v1'}];
export const releaseReview=[
 {title:'試験に合格した版に印を付ける',
  prompt:'道案内帳の新版Bは公開前の試験に合格しました。開発ブランチの最新の版Cはまだ試験していません。今回の公開版が分かるように、公開用のタグ「第3版」をどこに付けますか？',
  choices:[['old','以前の公開版A'],['approved','今回検証した版B'],['branch','開発ブランチの最新の版C']],
  answer:'approved',feedback:{old:'版Aに付けると、今回合格した版Bを取り出せず、以前の案内帳を配ることになります。',branch:'先端の版Cは試していません。版Cに印を付けると、合格した版Bと違う内容を公開してしまいます。'},review:'公開する版Bをタグで指します。開発ブランチは更新されても、タグを付け替えなければ版Bを指し続けます。'},
 {title:'後日、公開した版を取り出す',
  prompt:'開発ブランチの先端は版Dに進みました。公開中の案内帳で誤りが見つかりました。利用者が受け取った版の内容を調べるには、何を取り出しますか？',
  choices:[['latest','開発ブランチの最新の版D'],['draft','担当者が作業中の書きかけ'],['tag','公開タグが指す版B']],
  answer:'tag',feedback:{latest:'版Dには公開後の変更が入っています。版Dを調べても、報告した人が読んだ案内帳に同じ誤りがあったか確かめられません。',draft:'書きかけには担当者の未公開の変更が混ざります。受け取った版Bの内容を探す印にはなりません。'},review:'タグを使えば、報告があった時点の開発中の内容から、利用者に届けた版を区別できます。'},
 {title:'公開した成果物を確かめる',
  prompt:'同じ版から案内帳を作り直すとき、別の版の変換道具を使うとページの並びが変わることがあります。公開時の成果物と照合するには、タグのほかに何を残しますか？',
  choices:[['source','タグの名前だけ'],['artifact','公開した成果物と、使用した道具・設定の記録'],['branch','開発ブランチの最新の名前']],
  answer:'artifact',feedback:{source:'同じ版を呼び出せても、違う変換道具では並びが変わります。タグ名だけでは、配った案内帳のページを照合できません。',branch:'開発の先端は公開後にも動きます。その名前を残しても、利用者に渡した案内帳も変換に使った条件も分かりません。'},review:'タグは元の内容を特定します。配った成果物と作成時の道具・設定も残すと、利用者に渡ったものを照合できます。'}
];
export function replayVersioning(kind,history){
 if(!['snapshot','merge','release'].includes(kind)||!Array.isArray(history))return null;
 let scene=0,viewed=[],current=null,applied=[],merged={...mergeCases[0].base},conflict=false,pending=false,passed=[releaseCases[0].passed],done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(kind==='release'&&scene>=releaseCases.length){
   if(action!==`review:${releaseReview[scene-releaseCases.length].answer}`)return null;
   scene++;
   done=scene===releaseCases.length+releaseReview.length;
   continue;
  }
  if(action==='reset'){viewed=[];current=null;applied=[];merged={...mergeCases[scene].base};conflict=false;pending=false;passed=[releaseCases[scene].passed];continue;}
  if(kind==='snapshot'){
   const v=/^view:(v[12])$/.exec(action);
   if(v){current=v[1];if(!viewed.includes(current))viewed.push(current);continue;}
   if(action===`choose:${snapshotCases[scene].target}`&&viewed.length===2){scene++;done=scene===snapshotCases.length;viewed=[];current=null;continue;}
   return null;
  }
  if(kind==='merge'){
   const m=/^merge:([ab])$/.exec(action),c=mergeCases[scene];
   if(m&&!applied.includes(m[1])&&!pending){
    const changes=c[m[1]],overlap=Object.keys(changes).some(field=>merged[field]!==c.base[field]&&merged[field]!==changes[field]);
    applied.push(m[1]);if(overlap){conflict=true;pending=true;}else Object.assign(merged,changes);continue;
   }
   const resolved=/^resolve:([ab])$/.exec(action);
   if(resolved&&conflict&&applied.length===2){merged.route=c[resolved[1]].route;pending=false;continue;}
   if(action==='check'&&applied.length===2&&!pending&&Object.keys(c.goal).every(field=>merged[field]===c.goal[field])){scene++;done=scene===mergeCases.length;if(!done)merged={...mergeCases[scene].base};applied=[];conflict=false;pending=false;continue;}
   return null;
  }
  const t=/^test:(v[12])$/.exec(action);
  if(t){if(!passed.includes(t[1]))passed.push(t[1]);continue;}
  if(action===`release:${releaseCases[scene].target}`&&passed.includes(releaseCases[scene].target)){scene++;if(scene<releaseCases.length)passed=[releaseCases[scene].passed];continue;}
  return null;
 }
 return {scene,viewed,current,applied,merged,conflict,pending,passed,done};
}
