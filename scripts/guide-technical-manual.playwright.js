async page=>{
 const results=[];
 for(const width of [213,390,1200]){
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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内係と手引きを引き継ぐ/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('technical manual group missing');
   };
   const quest=p.getByRole('button',{name:/灯具の版に合う手引きをまとめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#guide-technical-manual-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('technical manual overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-technical-manual-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='materials and document structure';
   await answer([3,5,4,2,0]);await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong version advanced');
   for(const index of [3,5,4,2,0])await choice(index).click();
   await answer([3,5,1,2,0]);await mustShow('同じ版の参照');await check();
   await choice(0).focus();await p.keyboard.press('Space');await choice(3).click();await resume();
   if(!(await choice(0).innerText()).startsWith('1番')||!(await choice(3).innerText()).startsWith('2番'))throw Error('manual sections not saved');
   await answer([2,1]);await mustShow('対応版と出典');await check();
   await answer([1]);
   const references=p.locator('.task-columns').getByRole('table',{name:'版ごとの灯具の操作'});
   if((await references.getByRole('rowheader').allTextContents()).join(',')!=='版 1,版 2')throw Error('version records missing');
   await check();
   stage='examples and evidence';
   await answer([1]);await mustShow('5 に丸められません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('clamped value accepted');
   await choice(1).click();await answer([0]);await mustShow('直前の 3');
   const examples=p.locator('.task-columns').getByRole('table',{name:'版 2 の動作を巻物と照合'});
   if((await examples.getByRole('row').allTextContents()).length!==4)throw Error('example outputs missing');
   await check();
   await answer([1]);await mustShow('図を見られなくても');await check();
   await answer([1]);await mustShow('仕様が保証する範囲');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('対象の版と前提'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-technical-manual.webp"]');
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
