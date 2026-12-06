async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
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
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const category=p.getByRole('button',{name:/塔の記録を受け取る/});
     if(await category.count()){await category.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('distributed patterns category missing');
   };
   const quest=p.getByRole('button',{name:/水位を見守る網を組み立てる/});
   await resume();await open();await quest.click();
   const pick=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const answer=async indices=>{await pick(indices);await check();};
   await answer([1]);
   if(!(await p.locator('#new-status').innerText()).includes('村から水位を尋ねています'))throw Error('client and server feedback missing');
   await choice(1).click();
   await choice(0).focus();await p.keyboard.press('Space');await check();
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   await answer([1]);await answer([2]);await answer([0]);
   await pick([2,0]);await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('processing order lost on reload');
   await answer([1]);
   if(!(await p.locator('#new-status').innerText()).includes('近い村どうしで地域ごとにまとめます'))throw Error('wrong fog order not explained');
   await pick([0,1]);await answer([1,0]);
   await answer([0]);
   if(await p.locator('#new-next:visible').count()||!(await p.locator('#new-status').innerText()).includes('仲間'))throw Error('incomplete architecture choice was accepted');
   await answer([2]);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-distributed-patterns.webp"]');
   await art.evaluate(img=>img.decode());
   if(!await art.evaluate(img=>img.naturalWidth>0&&img.naturalWidth===Number(img.getAttribute('width'))&&img.naturalHeight===Number(img.getAttribute('height'))))throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
