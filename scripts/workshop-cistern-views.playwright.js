async page=>{
 const results=[];
 for(const width of [390,1280]){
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-shared-mailbox','workshop-starting-tools','workshop-brief-signals','workshop-two-news-sources'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await p.locator('#lesson-load-status').waitFor({state:'detached'});};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/知らせが来たときに動く/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/一つの水槽の状態を二枚の板に伝える/});
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const check=async()=>{
    await p.locator('#new-check').click();
    await p.locator('#new-next').click();
   };
   await resume();await open();await quest.click();
   await p.locator('[data-experiment-action="pour"]').waitFor();
   stage='change and restore the water level';
   if(await p.locator('#new-check').count())throw Error('untried scene can advance');
   await act('pour');await check();
   await act('pour');await resume();
   if(!(await p.locator('#experiment-status').innerText()).includes('空 → 半分'))throw Error('lost saved observation');
   await act('pour');await act('pour');await check();
   stage='close the cistern and compare both displays';
   await act('pour');await act('latch');
   if(!(await p.locator('#experiment-status').innerText()).includes('閉じませんでした'))throw Error('half-full cistern closed');
   await act('pour');await act('latch');await check();
   await act('release');
   if(!(await p.locator('#experiment-status').innerText()).includes('水位は変わりません'))throw Error('sealed cistern changed');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('MVC'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-cistern-views.webp"]');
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
