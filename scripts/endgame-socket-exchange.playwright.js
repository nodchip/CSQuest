async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:width===390?844:900}});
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
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const category=p.getByRole('button',{name:/塔の記録を受け取る/});
     if(await category.count()){await category.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('socket exchange category missing');
   };
   const quest=p.getByRole('button',{name:/塔の窓口と伝令をつなぐ/});
   await resume();await open();await quest.click();
   const pick=async indices=>{for(const index of indices)await choice(index).click();};
   const answer=async indices=>{await pick(indices);await click('#new-check');};
   await answer([1,0,3,4]);
   if(!(await p.locator('#new-status').innerText()).includes('5000番を割り当てます'))throw Error('bind/listen feedback missing');
   await pick([1,0,3,4]);
   await choice(1).focus();await p.keyboard.press('Space');
   await answer([3,0,4]);
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   await answer([2,0,3,1]);
   await answer([2]);
   if(!(await p.locator('#new-status').innerText()).includes('受け入れた別の口'))throw Error('wrong TCP socket not explained');
   await choice(2).click();await answer([1]);
   await answer([2]);await answer([1,2,3]);
   await pick([3,4]);await resume();
   if(!(await choice(3).innerText()).startsWith('1番')||!(await choice(4).innerText()).startsWith('2番'))throw Error('UDP order lost on reload');
   await answer([0,2]);await answer([0]);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-socket-exchange.webp"]');
   await art.evaluate(img=>img.decode());
   if(!await art.evaluate(img=>img.naturalWidth>0&&img.naturalHeight>0))throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
