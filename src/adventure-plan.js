import { festivalProgress, fourRegionIds } from './four-regions.js?v=world-finale1';
import { storyRegions, worldRegionProgress } from './world-progress.js?v=story-climax1';
import { unlocked, workshopHelpingIds } from './workshop-journey-data.js?v=world-finale1';
import { questCollectionProgress } from './quest-registry.js';

const regionalActivities = {
  workshop: [
    ['forest', 'ノノに進む順番を教えて、森で薬草を届けよう。'],
    ['branch', '倒れた木を見つけたら向きを変える手順を、ノノと試そう。'],
    ['loop', '同じお願いを繰り返して、水路の灯りまでノノを案内しよう。'],
  ],
  river: [['river', '川の水かさを変えながら、水辺の道を照らす手順を試そう。']],
  city: [
    ['city-sort', '市場の品札を、隣り合う札を入れ替えながら並べよう。'],
    ['city-queue', 'ギルドに着いた荷物を、先に来たものから届けよう。'],
  ],
  harbor: [['harbor-message', '中継所を一つずつ選び、知らせを待つ家に届けよう。']],
  archive: [
    ['archive-search', '棚の番号を調べ、頼まれた薬草の記録を見つけよう。'],
    ['archive-filter', '本と地図を見分け、山の集落に届ける本を選ぼう。'],
  ],
  windmill: [
    ['windmill-lamp', '橋の状態と合図を切り替え、安全を伝える灯りを試そう。'],
    ['windmill-order', '必要な道具が先にそろうように、橋を直す作業を並べよう。'],
  ],
  mountain: [
    ['mountain-connect', '地図で行き先を一つずつ選び、山の集落まで進もう。'],
    ['mountain-time', '道ごとの時間を見比べ、早く着ける道を探そう。'],
    ['mountain-hops', '通る道が少なくなるように、中継所を選ぼう。'],
  ],
  valley: [
    ['data-record', '記録を番号順に並べ、頼まれた届け先を探そう。'],
    ['data-filter', '荷札を照らし合わせ、山へ運べる荷物だけを集めよう。'],
  ],
  sky: [
    ['tower-forward', '送り先を見て、知らせを次に渡す場所を選ぼう。'],
    ['tower-packets', 'ばらばらに届いた知らせを、札の番号を見て並べ直そう。'],
  ],
  mist: [['gate-verify', '届いた札を見比べ、誰からの知らせか確かめよう。']],
  forge: [
    ['forge-bits', '灯りの点け方を組み替え、頼まれた数を表そう。'],
    ['forge-cpu', '指示を一つずつ進め、道具の中で数がどう変わるか見よう。'],
  ],
  station: [
    ['station-fcfs', '着いた順に荷物を送り出そう。'],
    ['station-round', '順番に短い時間ずつ道具を貸し、荷物を送り出そう。'],
  ],
  garden: [
    ['garden-logic', '赤と青の灯りを切り替えて、庭の門がいつ開くか試そう。'],
    ['garden-combinations', '石の色と形を組み合わせて、花壇の飾りを作ろう。'],
  ],
  observatory: [['observatory-classify', '観測した雲の札を見て、形が似た雲を同じ帳面に集めよう。']],
  tailor: [
    ['tailor-design', '布や留め具を選んで、頼まれた持ち物を作ろう。'],
    ['tailor-debug', '鞄の留め具を調べ、直せたか試そう。'],
  ],
  guide: [['guide-signs', '行き先が伝わる札を選んで、道しるべを作ろう。']],
};

function readyRegionalActivity(region, readyQuests, completed) {
  const match = (regionalActivities[region] ?? []).find(([id]) => readyQuests.includes(id) && !completed.has(id));
  return match && { quest: match[0], advice: match[1] };
}

export function adventureCompanions(state) {
  return state.storyKaedeMet || state.storyGatheringSeen || state.storyClimaxComplete ? ['nono', 'kaede'] : ['nono'];
}

export function nextUnfinishedDestination(reachable, region, regions, progress, mapVisited) {
  const destinations = reachable.filter(place => place.id !== region && regions.includes(place.id) && progress[place.id] < 2);
  const visited = new Set(mapVisited);
  return destinations.find(place => !visited.has(place.id)) ?? destinations[0];
}

export function adventurePlan(state, region, reachable, readyQuests, companion) {
  const done = new Set(state.completed);
  const localQuest = readyQuests.find(id => id !== 'workshop-opening' && !done.has(id));

  if (state.storyClimaxComplete && questCollectionProgress(state).complete) {
    return {
      goal: 'すべての依頼を達成しました！', action: 'record',
      milestone: state.fourFestivalSeen ? undefined : 'festival',
      advice: companion === 'kaede'
        ? 'どの土地のお手伝いも終わったね。冒険と学びの記録を眺めて、もう一度遊びたい依頼を思い出してみよう。'
        : '最後の依頼まで一緒にできたね！ 冒険と学びの記録で、二人で見つけたことを振り返ろう。',
    };
  }

  if (!unlocked(state.completed)) {
    const count = workshopHelpingIds.filter(id => done.has(id)).length;
    const plan = { goal: '工房の近くを手伝って、旅に出る', count, total: 2, unit: '件' };
    if (companion === 'kaede') {
      return { ...plan, advice: count ? '工房の近くであと一つ手伝えば、川向こうへ行けるよ。' : '工房の近くで二つ手伝えば、川向こうへ行けるよ。' };
    }
    const quest = workshopHelpingIds.find(id => !done.has(id) && readyQuests.includes(id)) ?? localQuest;
    const activity = readyRegionalActivity(region, quest ? [quest] : [], done);
    return quest ? { ...plan, quest, ...activity } : { ...plan, advice: '学びの掲示板で受けられる依頼を探そう。', action: 'board' };
  }

  const afterStory = !!state.storyClimaxComplete;
  const places = afterStory ? fourRegionIds : storyRegions;
  const progress = afterStory ? festivalProgress(state.completed) : worldRegionProgress(state.completed);
  const count = places.filter(id => progress[id] === 2).length;
  const total = places.length;
  const goal = afterStory ? '四つの土地で、祭りの準備を手伝う' : '各地を手伝い、知らせをつなぐ仲間を増やす';
  const localProgress = places.includes(region) ? progress[region] : undefined;
  let plan = { goal, count, total, unit: 'か所', localProgress };
  if (count === total) {
    if (!afterStory) plan = { ...plan, goal: '各地の仲間とレンの手紙を届ける', milestone: 'gathering' };
    else if (!state.fourFestivalSeen) plan = { ...plan, goal: '四つの土地から届いた品を祭りに届ける', milestone: 'festival' };
    else plan = { goal: '旅を続けて、気になる依頼を探す' };
  }

  if (companion === 'nono') {
    const activity = localProgress < 2 ? readyRegionalActivity(region, readyQuests, done) : undefined;
    if (activity) return { ...plan, ...activity };
    return localQuest
      ? { ...plan, quest: localQuest }
      : { ...plan, advice: 'ここで今受けられる依頼はないよ。学びの掲示板でほかの依頼を探そう。', action: 'board' };
  }

  const destination = nextUnfinishedDestination(reachable, region, places, progress, state.mapVisited) ??
    reachable.find(place => place.id !== region && !state.mapVisited?.includes(place.id));
  return {
    ...plan,
    advice: destination ? `${destination.name}にも行けるよ。地図で場所を確かめよう。` : '地図を開いて、次に訪ねたい土地を選ぼう。',
    destination, action: 'map',
  };
}
