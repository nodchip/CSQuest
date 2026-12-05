async page=>{
 const p=page;
 p.setDefaultTimeout(9000);
 const errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 try{
  await p.setViewportSize({width:1280,height:800});
  const loopTitle=await p.evaluate(async()=>{
   const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
   const {climaxSteps}=await import('./src/story-climax.js');
   const {getQuestDefinition}=await import('./src/quest-registry.js');
   const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
   completed.push('garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
    'guide-needs','guide-signs');
   localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
    place:'choices',program:['forward','forward'],executed:true,completed,storyHeard:storyRegions,storyReflectionSeen:true,
    storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,fourFestivalSeen:true,
   }));
   return getQuestDefinition('loop').title;
  });
  await p.reload();
  await p.locator('#continue').click();
  const openQuests=p.locator('#workshop-open-quests'),notice=p.locator('#story-conversation-next, #unlock-continue').first();
  for(let i=0;i<5;i++){
   await openQuests.or(notice).first().waitFor();
   if(await openQuests.isVisible())break;
   await notice.click();
  }
  await openQuests.click();
  const menu=p.locator('.windmill-quest-menu');
  const pageSelect=menu.locator('#region-quest-page');
  const first=await menu.locator('.quest-nav-card').first().textContent();
  await pageSelect.selectOption('1');
  if(first===await menu.locator('.quest-nav-card').first().textContent())throw Error('Direct page selection did not change the list');
  if(!/達成 \d+ \/ \d+件|✓ \d+ \/ \d+件/u.test(await menu.locator('.quest-nav-card').first().innerText()))throw Error('Missing category progress');
  await menu.locator('#region-quest-search').fill(loopTitle);
  await menu.locator('.quest-nav-card').first().click();
  await menu.locator('[data-board-quest="loop"]').waitFor();
  await menu.locator('#region-quest-search').fill('');
  await menu.locator('#region-quest-remaining').check();
  if(await menu.locator('[data-board-quest="forest"]').isVisible())throw Error('Completed request still visible');
  await menu.locator('#region-quest-remaining').uncheck();
  await menu.locator('#windmill-menu-back').click();
  await menu.locator('#windmill-menu-back').click();
  await p.locator('.travel-journal-record').click();
  const record=p.locator('.adventure-record');
  await record.locator('.learning-notes > summary').click();
  await record.locator('#learning-notes-area:not([disabled])').waitFor();
  await record.locator('#learning-notes-region').selectOption('harbor');
  await record.locator('#learning-notes-query').fill('コールバック');
  await record.locator('.learning-notes-status',{hasText:'1 / 1件'}).waitFor();
  const note=record.locator('.learning-notes-list summary').filter({hasText:'港の掲示板に荷物の重さと船の動きを載せる'});
  await note.click();
  await record.locator('.learning-note-content').filter({hasText:'コールバック'}).waitFor();
  await p.keyboard.press('Escape');
  await p.locator('.travel-journal [data-companion="kaede"]').click();
  await p.locator('.travel-journal-next').click();
  await p.locator('#travel-list').selectOption('harbor');
  if(!/依頼 \d+ \/ \d+件・残り\d+件/u.test(await p.locator('.travel-quest-progress').innerText()))throw Error('Missing regional quest totals');
  if(await p.locator('[data-travel-place="harbor"] [data-progress]').getAttribute('data-progress')!=='完了')throw Error('Story completion was confused with all requests');
  return {ok:errors.length===0,errors};
 }catch(error){return {ok:false,error:String(error),heading:await p.locator('#app h1').first().textContent().catch(()=>''),errors};}
}
