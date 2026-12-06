async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic','garden-loan-logic'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/道のつながりと調べる手間を比べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('garden graph group missing');
   };
   const quest=p.getByRole('button',{name:/庭の片道と枝道を地図にする/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#garden-path-graphs-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('garden graph overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-path-graphs-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='directed graph and traversals';
   await answer([0]);await check();await mustShow('逆向きの辺は別');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('incorrect edge accepted');
   await choice(0).click();await answer([1]);await mustShow('F は孤立');await check();
   await answer([0,1,3,4,2]);await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 8'))throw Error('DFS accepted as BFS');
   for(const index of [0,1,3,4,2])await choice(index).click();
   await choice(0).focus();await p.keyboard.press('Space');await choice(1).click();await resume();
   if(!(await choice(0).innerText()).startsWith('1番')||!(await choice(1).innerText()).startsWith('2番'))throw Error('BFS order not saved');
   await answer([2,3,4]);await mustShow('通る道が 0、1、2 本');await check();
   await answer([0,1,3,4,2]);await mustShow('最後の分かれ道');await check();
   await answer([1]);await mustShow('A→B→D→Eは3本です');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 8'))throw Error('depth-first route counted as the shortest');
   await choice(1).click();await answer([0]);
   const search=p.locator('.task-columns').getByRole('table',{name:'探索の結果'});
   if((await search.getByRole('rowheader').allTextContents()).join(',')!=='近い場所から訪ねる,枝の奥までたどる')throw Error('both search rows missing');
   await check();
   stage='binary tree models, proof and counting';
   await answer([2,0,1]);await mustShow('根 A の位置');await check();
   await answer([1,2,0]);await mustShow('フォロー');await check();
   await answer([1,3,0]);await mustShow('構造的帰納法');await check();
   await answer([1]);await check();await mustShow('隣の数が違います');
   const table=p.locator('.task-columns').getByRole('table',{name:'根から二歩進む'});
   if((await table.getByRole('rowheader').allTextContents()).join(',')!=='B,C')throw Error('counting cases missing');
   await choice(1).click();await answer([2]);await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('足あとのスタック'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-path-graphs.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
