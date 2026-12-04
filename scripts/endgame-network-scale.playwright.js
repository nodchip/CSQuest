async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'tower-name-lab','tower-queue-lab','tower-dnsexpiry-short','tower-dnsexpiry-long'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=async selector=>{
    await p.locator(selector).click({timeout:8000});
    if(selector!=='#new-check')return;
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).trim())throw Error('missing correct answer explanation');
    await next.click();
   };
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const quest=p.getByRole('button',{name:/増えた村を中継網につなぐ/});
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と経路を調べる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('prefix group missing');
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await click('#new-check');};
   await resume();
   await open();
   await quest.click();
   const villageRanges=p.locator('.task-conditions li');
   await villageRanges.nth(3).waitFor();
   if(await villageRanges.filter({hasText:/^村[1-4]：/}).count()!==4)throw Error('village ranges are not listed separately');
   if(!(await villageRanges.last().innerText()).includes('/26は64番地分'))throw Error('the address range rule is missing');
   await answer([2]);
   if(!(await p.locator('#new-status').innerText()).includes('四つの村の256番地分より広く'))throw Error('aggregation feedback missing');
   await choice(2).click();
   await choice(1).focus();
   await p.keyboard.press('Space');
   await click('#new-check');
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   for(const index of [0,2,0,2,1])await answer([index]);
   await answer([0,1]);
   await choice(0).click();
   await choice(3).click();
   await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true'||await choice(3).getAttribute('aria-pressed')!=='true')throw Error('selection was lost');
   await answer([1]);
   if(!(await p.locator('#new-status').innerText()).includes('地域をまたぐ道の選び方'))throw Error('incomplete answer was accepted');
   await answer([4]);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   if(!(await p.locator('#success-dialog').innerText()).includes('BGP'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-network-scale.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)===0)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
