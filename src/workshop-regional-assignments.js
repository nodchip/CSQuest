import {workshopQuestGroups} from './workshop-quest-groups.js';

export const workshopGroupPlacements = {
  'curriculum-ai-vision': {region:'observatory',person:'sena',title:'目や耳で拾った手掛かりを調べる'},
  'curriculum-ai-machine-learning': {region:'observatory',person:'sena',title:'札の見本から見分け方を作る'},
  'curriculum-ai-social-effects': {region:'city',person:'mina',title:'街の評議会で、知らせや支援の届け方を見直す'},
  'curriculum-git-rendering': {region:'garden',person:'nagi',title:'庭の灯りと形を描く'},
  'curriculum-git-shading': {region:'garden',person:'nagi',title:'明るさと色で、庭の見え方を変える'},
  'curriculum-git-image': {region:'garden',person:'nagi',title:'絵と模様の見え方を調べる'},
  'curriculum-git-animation': {region:'tailor',person:'dario',title:'祭りの人形と舞台を仕立てる'},
  'curriculum-git-modeling': {region:'tailor',person:'dario',title:'舞台の飾りを三つの面から作る'},
  'curriculum-git-interaction': {region:'tailor',person:'dario',title:'舞台の幕や案内板を、旅人が動かせるようにする'},
  'curriculum-git-simulation': {region:'river',person:'mizuho',title:'水と風で動く模型を試す'},
  'curriculum-git-immersion': {region:'observatory',person:'sena',title:'目印を重ねて、景色の模型を歩く'},
  'curriculum-git-physical': {region:'forge',person:'akari',title:'灯りや手元の道具を組み立てる'},
  'curriculum-hci-user': {region:'guide',person:'marta',title:'旅人が案内で困るところを調べる'},
  'curriculum-hci-accountability': {region:'guide',person:'marta',title:'町の案内が通り道と暮らしに与える影響を調べる'},
  'curriculum-hci-accessibility': {region:'guide',person:'marta',title:'別々の道具で読める案内を作る'},
  'curriculum-hci-design': {region:'tailor',person:'dario',title:'旅人のための道具を仕立てて試す'},
  'curriculum-hci-evaluation': {region:'guide',person:'marta',title:'旅人と一緒に案内を確かめる'},
  'curriculum-hci-sep': {region:'guide',person:'marta',title:'旅人の暮らしと案内の仕組みを見直す'},
  'curriculum-sec-foundations': {region:'harbor',person:'ren',title:'港の約束と運行の記録を守る'},
  'curriculum-sec-engineering': {region:'harbor',person:'ren',title:'港の仕事を止めずに立て直す'},
  'curriculum-sec-forensics': {region:'mist',person:'shino',title:'関所の帳面から、起きたことをたどる'},
  'curriculum-sec-crypto': {region:'sky',person:'alto',title:'送り手を確かめ、知らせを封で守る'},
  'curriculum-sec-governance': {region:'city',person:'mina',title:'街で記録を守る約束を相談する'},
  'curriculum-spd-web': {region:'harbor',person:'ren',title:'港の知らせを遠くの旅人へ届ける'},
  'curriculum-spd-embedded': {region:'windmill',person:'toma',title:'風車のそばの灯りと合図を動かす'},
  'curriculum-spd-robot': {region:'windmill',person:'toma',title:'粉ひき場で荷車の仕掛けを試す'},
  'curriculum-ai-robotics': {region:'windmill',person:'toma',title:'風車を回る見回り役を手伝う'},
  'curriculum-spd-sep-game': {region:'city',person:'mina',title:'祭りで遊ぶ人と作る人の支度をする'},
  'curriculum-spd-game': {region:'city',person:'mina',title:'灯花祭にからくり遊びを出す'},
  'curriculum-spd-sep-interactive': {region:'guide',person:'marta',title:'案内を作る係と、知らせを確かめる窓口を決める'},
  'build-the-circuits-that-run-the-workshop': {region:'forge',person:'akari',title:'鍛冶街の道具へ合図を送る'},
  'see-how-the-workshop-runs-its-instructions': {region:'forge',person:'akari',title:'鍛冶街の計算台を一手ずつ動かす'},
  'choose-the-workshops-machines-under-real-limits': {region:'forge',person:'akari',title:'火と時間に合わせて使う台を選ぶ'},
  'trust-the-workshop-copy': {region:'valley',person:'yuno',title:'谷に預けた写しを取り出す'},
  'connect-the-workshops-devices-without-losing-work': {region:'sky',person:'alto',title:'途切れても知らせが届く道をつなぐ'},
  'split-and-coordinate-work-in-the-workshop': {region:'station',person:'haru',title:'駅の仕事を手分けして進める'},
  'coordinate-the-workshops-parallel-activities': {region:'station',person:'haru',title:'重なる便と荷物の順を整える'},
  'read-meaning-in-the-words-and-their-context': {region:'archive',person:'aoi',title:'巻物の言葉から人と出来事を読み取る'},
};

export const workshopQuestPlacements = new Map(
  workshopQuestGroups([], true, true).flatMap(group => {
    const placement = workshopGroupPlacements[group.id];
    return placement ? group.quests.map(id => [id, placement]) : [];
  }),
);

export const regionalWorkshopChains = {
  city: [['curriculum-ai-social-effects', 'curriculum-sec-governance'], ['curriculum-spd-game','curriculum-spd-sep-game']],
  harbor: [['curriculum-sec-foundations', 'curriculum-sec-engineering'], ['curriculum-spd-web']],
  observatory: [['curriculum-ai-vision', 'curriculum-ai-machine-learning'], ['curriculum-git-immersion']],
  garden: [['curriculum-git-rendering', 'curriculum-git-shading'], ['curriculum-git-image']],
  tailor: [['curriculum-git-modeling','curriculum-git-animation'], ['curriculum-hci-design'], ['curriculum-git-interaction']],
  guide: [['curriculum-hci-user', 'curriculum-hci-evaluation'], ['curriculum-hci-accessibility', 'curriculum-hci-sep'], ['curriculum-hci-accountability'], ['curriculum-spd-sep-interactive']],
  forge: [['curriculum-git-physical'], ['build-the-circuits-that-run-the-workshop','see-how-the-workshop-runs-its-instructions','choose-the-workshops-machines-under-real-limits']],
  valley: [['trust-the-workshop-copy']],
  windmill: [['curriculum-spd-embedded'], ['curriculum-spd-robot','curriculum-ai-robotics']],
  river: [['curriculum-git-simulation']],
  sky: [['curriculum-sec-crypto'], ['connect-the-workshops-devices-without-losing-work']],
  mist: [['curriculum-sec-forensics']],
  station: [['split-and-coordinate-work-in-the-workshop','coordinate-the-workshops-parallel-activities']],
  archive: [['read-meaning-in-the-words-and-their-context']],
};
