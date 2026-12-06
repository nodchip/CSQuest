async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800},reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,
     completed:[...new Set(completed)].filter(id=>id!=='garden-combinations'),
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const radio=index=>p.locator(`[data-group-choice="${index}"]`);
   await resume();
   await click('.open-quest-board');
   await p.locator('#quest-board-name').fill('星花の石飾り');
   await p.locator('.quest-board-row').filter({hasText:'星花の石飾り'}).click();
   await radio(0).waitFor({timeout:8000});
   if((await p.locator('.task-choice-groups legend').allTextContents()).join('、')!=='色、形')throw Error('the color and shape groups are missing');
   await radio(0).check();
   await radio(0).press('ArrowDown');
   if(await radio(0).isChecked()||!await radio(1).isChecked())throw Error('two colors remained selected');
   if(!(await p.locator('.stone-work').innerText()).includes('色：青'))throw Error('the preview did not follow the selection');
   await resume();
   if(!await radio(1).isChecked())throw Error('the unfinished stone did not resume');
   await radio(0).check();await radio(3).check();
   if(!(await p.locator('.stone-work').innerText()).includes('形：星'))throw Error('the preview did not show the star');
   await click('#four-check');
   await click('#new-next');
   await radio(1).check();await radio(3).check();await click('#four-check');await click('#new-next');
   await p.locator('#success-dialog[open]').waitFor({timeout:8000});
   if(!(await p.locator('#success-dialog').innerText()).includes('情報科学とのつながり'))throw Error('the lesson is missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
