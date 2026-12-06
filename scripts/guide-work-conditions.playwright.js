async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/懸念を伝え、安全に働く/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-work-conditions group missing');
   };
   const quest=p.getByRole('button',{name:/案内所で働く人の相談と作業台を見直す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["どれも仕事への参加に影響","その人とは別の経路","事情を確認する人数を絞れば","首を反らしたり","体を傾けずに読めます","同じ関節や筋肉"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=async()=>{
    await p.locator('#guide-work-conditions-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-work-conditions overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-work-conditions-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='recognize and respond to work conditions';
   await answer([2,0,3]);await mustShow('仕事上の理由');await check();
   await mustShow("仕事の誤りを直すため");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('ordinary job feedback misclassified');
   await choice(3).click();await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('choices not saved');
   await trial();await mustShow('話し方への侮辱');
   if(await p.locator('.task-columns').getByRole('table',{name:'仕事の場で起きたこと'}).getByRole('rowheader').count()!==4)throw Error('work examples missing');
   await check();
   await answer([1]);await mustShow('その場で言い返すことを条件にせず');await check();
   await answer([0]);await mustShow('公平に調べ');await check();
   stage='adjust tools and the work schedule';
   await answer([0]);await mustShow('画面や入力台');await check();
   await choice(0).click();await answer([2]);await mustShow('人間工学');
   if(await p.locator('.task-columns').getByRole('table',{name:'台の調整を試したとき'}).getByRole('rowheader').count()!==3)throw Error('work station choices missing');
   await check();
   await answer([1]);await mustShow('光の位置');await check();
   await answer([0]);await mustShow('姿勢や仕事を変える');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('人間工学'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-work-conditions.webp"]');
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
