import { festivalProgress, fourRegionIds } from './four-regions.js?v=world-finale1';
import { storyRegions, worldRegionProgress } from './world-progress.js?v=story-climax1';
import { unlocked, workshopHelpingIds } from './workshop-journey-data.js?v=world-finale1';

export function adventureCompanions(state) {
  return state.storyKaedeMet || state.storyGatheringSeen || state.storyClimaxComplete ? ['nono', 'kaede'] : ['nono'];
}

export function adventurePlan(state, region, reachable, readyQuests, companion) {
  const done = new Set(state.completed);
  const localQuest = readyQuests.find(id => id !== 'workshop-opening' && !done.has(id));

  if (!unlocked(state.completed)) {
    const count = workshopHelpingIds.filter(id => done.has(id)).length;
    const plan = { goal: '工房の近くを手伝って、旅に出る', count, total: 2, unit: '件' };
    if (companion === 'kaede') {
      return { ...plan, advice: count ? '工房の近くであと一つ手伝えば、川向こうへ行けるよ。' : '工房の近くで二つ手伝えば、川向こうへ行けるよ。' };
    }
    const quest = workshopHelpingIds.find(id => !done.has(id) && readyQuests.includes(id)) ?? localQuest;
    return quest ? { ...plan, quest } : { ...plan, advice: '学びの掲示板で受けられる依頼を探そう。', action: 'board' };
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
    return localQuest
      ? { ...plan, quest: localQuest }
      : { ...plan, advice: 'ここで今受けられる依頼はないよ。学びの掲示板でほかの依頼を探そう。', action: 'board' };
  }

  const destinations = reachable.filter(place => place.id !== region && places.includes(place.id) && progress[place.id] < 2);
  const visited = new Set(state.mapVisited);
  const destination = destinations.find(place => !visited.has(place.id)) ?? destinations[0] ??
    reachable.find(place => place.id !== region && !visited.has(place.id));
  return {
    ...plan,
    advice: destination ? `${destination.name}にも行けるよ。地図で場所を確かめよう。` : '地図を開いて、次に訪ねたい土地を選ぼう。',
    destination, action: 'map',
  };
}
