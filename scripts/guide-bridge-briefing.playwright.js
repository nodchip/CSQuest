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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内の点検を引き継ぎ、橋の知らせを伝える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('bridge briefing group missing');
   };
   const quest=p.getByRole('button',{name:/橋の案内を相手に合わせて伝える/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#guide-bridge-briefing-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('bridge briefing overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-bridge-briefing-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='audiences and channels';
   await answer([0,2,1]);await mustShow('責任者には決めること');await check();
   await answer([0,1]);await mustShow('あとから別の場所');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('unreached porter allowed');
   let reach=p.locator('.task-columns').getByRole('table',{name:'送った案内が読めるか'});
   if(!(await reach.getByRole('row').last().textContent()).includes('届かない'))throw Error('remote recipient marked as reached');
   await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true'||await choice(1).getAttribute('aria-pressed')!=='true')throw Error('channel selection not saved');
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   if((await report.getByRole('cell',{name:'届く',exact:true}).count())!==3)throw Error('combined channels did not reach all three');
   await check();
   stage=' dates, source and formal presentation';
   await answer([1]);await mustShow('4月5日と5月4日');await mustShow('午後か午前か');await check();
   await choice(1).click();await answer([0]);await check();
   await answer([0]);await mustShow('水車橋の荷車を点検すること');await mustShow('18時に通れることも確認されていません');await check();
   await choice(0).click();await answer([1]);await mustShow('情報源');await check();
   await answer([2,0,1]);await mustShow('発表の文字記録');await check();
   await answer([2]);await mustShow('同じ条件が届きます');await check();
   await answer([0]);await mustShow('理解した内容と行動');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('どう理解したか'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-bridge-briefing.webp"]');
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
