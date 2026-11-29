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
    const count = Math.min(2, workshopHelpingIds.filter(id => done.has(id)).length);
    return {
      goal: '工房の近くを手伝って、旅に出る', count, total: 2, unit: '件',
      advice: count ? 'あと一つ手伝えば、川向こうへ行けるよ。' : '困っている人を探そう。まずは森の入口に行ってみない？',
      quest: workshopHelpingIds.find(id => !done.has(id) && readyQuests.includes(id)),
    };
  }

  const afterStory = !!state.storyClimaxComplete;
  const places = afterStory ? fourRegionIds : storyRegions;
  const progress = afterStory ? festivalProgress(state.completed) : worldRegionProgress(state.completed);
  const count = places.filter(id => progress[id] === 2).length;
  const total = places.length;
  if (!afterStory && count === total) {
    return {
      goal: '各地の仲間とレンの手紙を届ける', count, total, unit: 'か所',
      advice: '力を貸してくれる仲間がそろったよ。みんなと手紙の行方を確かめよう。', action: 'gathering',
    };
  }
  if (afterStory && count === total) {
    return state.fourFestivalSeen
      ? { goal: '旅を続けて、気になる依頼を探す', advice: '行ってみたい土地や学びたいことから、次の依頼を探せるよ。', quest: companion === 'nono' ? localQuest : undefined, action: 'board' }
      : { goal: '四つの土地から届いた品を祭りに届ける', count, total, unit: 'か所', advice: 'みんなの準備がそろったよ。広場の様子を見に行こう。', action: 'festival' };
  }

  const goal = afterStory ? '四つの土地で、祭りの準備を手伝う' : '各地を手伝い、知らせをつなぐ仲間を増やす';
  const localProgress = places.includes(region) ? progress[region] : undefined;
  const localUseful = localProgress !== undefined && localProgress < 2;
  if (localQuest && (localUseful || companion === 'nono')) {
    return {
      goal, count, total, unit: 'か所', localProgress,
      advice: localUseful ? `ここでお手伝いをあと${2 - localProgress}件終えると、力を貸してもらえるよ。` : 'この土地には、まだ手伝えることがあるよ。',
      quest: localQuest,
    };
  }

  const destinations = reachable.filter(place => place.id !== region && places.includes(place.id) && progress[place.id] < 2);
  const destination = destinations.find(place => !(state.mapVisited ?? []).includes(place.id)) ?? destinations[0];
  return {
    goal, count, total, unit: 'か所', localProgress,
    advice: destination ? `${destination.name}で、まだ話を聞けそうだよ。` : '地図を開いて、手伝えそうな場所を探そう。',
    destination, action: 'map',
  };
}
