async page=>{
 const results=[];
 const url=new URL('./',page.url()).href;
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',error=>errors.push(error.message));
  let stage='save';
  try{
   await p.goto(url);
   await p.evaluate(async()=>{
    const {questDefinitions}=await import('./src/quest-registry.js');
    const {storyRegions}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const {travelIds}=await import('./src/travel-map.js');
    const completed=[...questDefinitions.keys()].filter(id=>id!=='workshop-opening');
    const save={place:'choices',program:['forward','forward'],executed:true,completed,mapVisited:travelIds,
     storyHeard:storyRegions,storyKaedeMet:true,storyReflectionSeen:true,storyGatheringSeen:true,
     storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,fourFestivalSeen:true,
     questGroups:{known:{workshop:['flower']},pending:{workshop:['flower']}}};
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(save));
   });
   stage='title';
   await p.reload();
   await p.locator('.title-progress',{hasText:/全依頼達成.*2024 \/ 2024件/u}).waitFor();
   await p.locator('#continue').click();
   stage='workshop';
   await p.getByRole('heading',{name:'精霊の工房',level:1}).waitFor();
   if(!(await p.locator('.regional-visual .dialogue').innerText()).includes('やり遂げた'))throw Error('Lira used the early story dialogue');
   if(await p.locator('.quest-unlock-message').count())throw Error('An obsolete notification remains');
   await p.locator('.travel-journal').getByText('すべての依頼を達成しました！').waitFor();
   for(const companion of ['nono','kaede']){
    await p.locator(`[data-companion="${companion}"]`).click();
    if(!(await p.locator('.travel-journal-advice .dialogue').innerText()).includes('冒険と学びの記録'))throw Error('Missing advice at 100%');
   }
   stage='map';
   await p.locator('#travel').click();
   if(await p.locator('[data-travel-place] [data-progress="全依頼達成"]').count()!==16)throw Error('Not all regions display completion');
   await p.locator('#travel-list').selectOption('guide');
   if(!/依頼 (\d+) \/ \1件・すべて達成/u.test(await p.locator('.travel-quest-progress').innerText()))throw Error('Regional completion is inconsistent');
   stage='board';
   await p.locator('.travel-sidebar .open-quest-board').click();
   await p.locator('#quest-board-count',{hasText:/すべての依頼を達成しました/u}).waitFor();
   if(await p.locator('#quest-board-previous').isVisible()||await p.locator('#quest-board-next').isVisible())throw Error('Empty list has page actions');
   await p.locator('#quest-board-show-all').click();
   if(!(await p.locator('#quest-board-count').innerText()).includes('2023件中'))throw Error('The board does not show all completed regional requests');
   stage='record';
   await p.locator('#quest-board-progress').click();
   const record=p.locator('.adventure-record');
   await record.locator('.record-totals').getByText('2024 / 2024件（100%）').waitFor();
   await record.locator('.completion-memento > summary').click();
   await record.getByRole('heading',{name:'全依頼達成の証'}).waitFor();
   if(await record.locator('.completion-memento .speech .portrait').count()!==18)throw Error('Companion messages are missing');
   await record.locator('.completion-memento > summary').click();
   await record.locator('.learning-notes > summary').click();
   await record.locator('#learning-notes-region').selectOption('harbor');
   await record.locator('#learning-notes-query').fill('コールバック');
   await record.locator('.learning-notes-list summary').filter({hasText:'港の掲示板に荷物の重さと船の動きを載せる'}).waitFor();
   results.push({viewport,ok:errors.length===0,errors});
  }catch(error){results.push({viewport,ok:false,stage,error:String(error),heading:await p.locator('#app h1').first().textContent().catch(()=>''),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
