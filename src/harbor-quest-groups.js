const groups=[
 {id:'local',title:'知らせと荷物を運ぶ',local:true,quests:['harbor-message','harbor-parallel','harbor-structure-choice','harbor-manifest-tools','harbor-dependencies','harbor-board-tools','harbor-work-span','harbor-scaling-tides']},
 {id:'counting',title:'旅支度や役割を選ぶ',quests:['harbor-counting-gear','harbor-counting-roles','harbor-counting-pigeon']},
 {id:'deadlock',title:'道具を借りる順番を考える',quests:['harbor-deadlock-cycle','harbor-deadlock-order','harbor-deadlock-fairness']},
 {id:'performance',title:'荷物を数える時間を調べる',quests:['harbor-performance-serial','harbor-performance-parallel','harbor-performance-overhead']},
 {id:'cooperation',title:'荷数の札と知らせをまとめる',quests:['harbor-count','harbor-join','harbor-lock']},
 {id:'onebox',title:'一つ箱で巻物を渡す',quests:['harbor-onebox-empty','harbor-onebox-full','harbor-onebox-deliver']},
 {id:'condition',title:'届く荷物を待つ',quests:['harbor-condition-wait','harbor-condition-notify','harbor-condition-recheck']},
 {id:'rendezvous',title:'精霊の待ち合わせを調べる',quests:['harbor-rendezvous-free','harbor-rendezvous-barrier','harbor-rendezvous-compare']},
 {id:'parallel-map',title:'札を分けて数える',quests:['harbor-parallel-map','harbor-parallel-reduce','harbor-parallel-pipeline']},
];
const prerequisites={
 'harbor-work-span':['harbor-dependencies'],
 'harbor-scaling-tides':['harbor-work-span'],
 'harbor-counting-pigeon':['harbor-counting-gear','harbor-counting-roles'],
 'harbor-deadlock-fairness':['harbor-deadlock-cycle','harbor-deadlock-order'],
 'harbor-performance-overhead':['harbor-performance-serial','harbor-performance-parallel'],
 'harbor-lock':['harbor-count','harbor-join'],
 'harbor-onebox-deliver':['harbor-onebox-empty','harbor-onebox-full'],
 'harbor-condition-recheck':['harbor-condition-wait','harbor-condition-notify'],
 'harbor-rendezvous-compare':['harbor-rendezvous-free','harbor-rendezvous-barrier'],
 'harbor-parallel-pipeline':['harbor-parallel-map','harbor-parallel-reduce'],
};
export function harborQuestGroups(completed,endgameAvailable){
 const done=new Set(completed);
 return groups.map(g=>{const available=g.quests.filter(id=>done.has(id)||(g.local||endgameAvailable)&&(!prerequisites[id]||prerequisites[id].every(x=>done.has(x))));return {...g,available,remaining:available.filter(id=>!done.has(id)).length,complete:g.quests.every(id=>done.has(id))};});
}
