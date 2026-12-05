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
   const quest=p.getByRole('button',{name:/届いた知らせを帳面にそろえる/});
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/塔の記録を受け取る/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('record group missing');
   };
   const pick=async indices=>{for(const index of indices)await choice(index).click();};
   const answer=async indices=>{await pick(indices);await click('#new-check');};
   await resume();
   await open();
   await quest.click();
   await answer([0,1,2]);
   if(!(await p.locator('#new-status').innerText()).includes('送り手の控えでは7は1回'))throw Error('datagram feedback missing');
   await choice(2).click();
   await choice(4).focus();
   await p.keyboard.press('Space');
   await click('#new-check');
   if(await p.evaluate(()=>document.activeElement.id)!=='new-step')throw Error('next question lacks focus');
   await pick([0,1,3]);
   await click('#datagram-trial');
   if(await p.evaluate(()=>document.activeElement.id)!=='datagram-trial')throw Error('trial moves focus');
   const records=p.locator('#datagram-trial-results');
   if(!(await records.innerText()).includes('7番の確認を採用'))throw Error('wrong sender was not executed');
   await pick([1,2]);
   await click('#new-check');
   if(!(await p.locator('#new-status').innerText()).includes('すべての試験に成功'))throw Error('trial requirement was skipped');
   await click('#datagram-trial');
   if(!(await p.locator('#new-status').innerText()).includes('4件中4件成功'))throw Error('correct sender failed');
   await click('#new-check');
   await pick([2,0]);
   await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('saved order lost');
   await pick([1]);
   await click('#datagram-trial');
   if(!(await records.innerText()).includes('帳面に写す前に確認を返しました'))throw Error('wrong receiver was not executed');
   await click('#new-check');
   if(!(await p.locator('#new-status').innerText()).includes('記録する前に確認を返す'))throw Error('wrong order was accepted');
   await pick([0,1]);
   await pick([1,0]);
   await click('#datagram-trial');
   if(!(await p.locator('#new-status').innerText()).includes('4件中4件成功'))throw Error('correct receiver failed');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial has horizontal overflow');
   await click('#new-check');
   for(const index of [1,2,0,1])await answer([index]);
   if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
   if(!(await p.locator('#success-dialog').innerText()).includes('結果は未確認'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-datagram-rules.webp"]');
   await art.evaluate(img=>img.decode());
   if(!await art.evaluate(img=>img.naturalWidth>0&&img.naturalHeight>0))throw Error('result art did not load');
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
