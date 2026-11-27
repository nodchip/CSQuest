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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/集まりの記録と調査を見直す/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('privacy context group missing');
   };
   const quest=p.getByRole('button',{name:/集まりに来る人の記録をどう扱うか決める/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-privacy-context-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('privacy context overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-privacy-context-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='privacy views and local customs';
   await answer([0,2,1]);await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('misaligned privacy meanings advanced');
   for(const index of [0,2,1])await choice(index).click();
   await choice(1).focus();await p.keyboard.press('Space');await choice(2).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(2).innerText()).startsWith('2番'))throw Error('privacy selection not saved');
   await answer([0]);await mustShow('使う場面に合った情報の流れ');await check();
   await answer([1]);await mustShow('相手、情報の内容');await check();
   await answer([1]);await mustShow('一人ずつの希望');await check();
   await choice(1).click();await answer([0]);await check();
   stage='charter and peaceful assembly';
   await answer([0]);await mustShow('独立した監督');await check();
   await choice(0).click();await answer([2]);
   const rights=report.getByRole('table',{name:'プライバシーと個人データの保護'});
   if(await rights.getByRole('rowheader').count()!==4)throw Error('rights references missing');
   await check();
   await answer([1]);await mustShow('いつでも探せる');await check();
   await choice(1).click();await answer([0]);await mustShow('定員確認に氏名が必要か');await check();
   await answer([1]);await mustShow('参加の条件とは分けます');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('平和な集まり'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-privacy-context.webp"]');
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
