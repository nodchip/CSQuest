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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing'];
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
    throw Error('relay team group missing');
   };
   const quest=p.getByRole('button',{name:/時間の違う案内係と引き継ぐ/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#guide-relay-team-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('relay team overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-relay-team-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='participation and disagreement';
   await answer([0]);await mustShow('夜の運び手は条件を伝えられません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('unrepresented shifts accepted');
   await choice(0).click();await answer([1]);await mustShow('共有記録');
   const table=p.locator('.task-columns').getByRole('table',{name:'同じ町の時刻で見た参加条件'});
   if(await table.getByRole('rowheader').count()!==4)throw Error('shift constraints missing');
   await check();
   await choice(1).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('conflict plan not saved');
   await answer([2]);await mustShow('保留したこと');await check();
   await answer([0]);await mustShow('負担も一人に集中');await check();
   stage='preferred roles and delicate concerns';
   await answer([2]);await mustShow('人と補い合う');await check();
   await choice(2).click();await answer([width===390?1:0]);await check();
   await answer([0]);await mustShow('影響を大きくします');await check();
   await choice(0).click();await answer([2]);await mustShow('次の窓口');await check();
   await answer([1,2,0]);await mustShow('案内がどう変われば');await check();
   await answer([0]);await mustShow('別の時間に参加');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('繊細な懸念'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-relay-team.webp"]');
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
