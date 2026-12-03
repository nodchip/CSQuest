async page=>{
 const results=[];
 const starts=[
  {id:'workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump',title:'芽の精霊が跳ぶ場面を仕立てよう',region:'願いをかなえる仕立て屋',requester:'ダリオ',open:'#tailor-open-quests'},
  {id:'workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences',title:'墨の濃さを比べて札の境目を見つけよう',region:'夢見の観測所',requester:'セナ',open:'#observatory-open-quests'},
  {id:'workshop-review-fire-and-electrical-risks-before-a-local-network-game-event',title:'祭りの会場を開く前に、通り道と灯りを点検しよう',region:'灯花の街',requester:'ミナ',open:'#city-open-quests'},
 ];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(9000);
  let stage='load old workshop save';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark','workshop-keep-human-oversight-and-read-where-responsibility-lies',
     'workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament','workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries',
     'workshop-check-the-rights-and-provenance-of-original-game-stage-assets'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
     questGroups:{known:{workshop:['curriculum-git-animation','curriculum-ai-vision','curriculum-spd-sep-game']},pending:{workshop:['curriculum-git-animation']}}
    }));
   });
   await p.reload();await p.locator('#continue').click();
   for(const start of starts){
    stage='find '+start.id;
    await p.getByRole('button',{name:'学びの掲示板'}).first().focus();
    await p.keyboard.press('Space');
    const search=p.locator('#quest-board-name');
    await search.fill(start.title);
    await search.press('Enter');
    const match=p.locator('[data-quest-id="'+start.id+'"]');
    if(!(await match.evaluate(el=>el.closest('li').innerText)).includes(start.region))throw Error('board location missing');
    await match.focus();await p.keyboard.press('Space');
    await p.locator('#experiment-status').waitFor();
    if(!(await p.locator('.speech').first().innerText()).includes(start.requester))throw Error('regional requester missing');
    if(await p.evaluate(()=>document.activeElement.tagName)!=='H1')throw Error('focus did not move to the opened request heading');
    await p.locator('#new-back').click();
    await p.locator(start.open).waitFor();
    const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
    if((stored.questGroups.pending.workshop??[]).includes('curriculum-git-animation'))throw Error('notice stayed in the old region');
    if(!(stored.questGroups.known.tailor??[]).includes('curriculum-git-animation'))throw Error('saved notice was lost');
   }
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
