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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/地域と技術の決まりを考える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-ewaste-policy group missing');
   };
   const quest=p.getByRole('button',{name:/壊れた案内の道具の行き先を決める/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["差の73台","三台を修理して再利用","遠い地区で持ち込めていない","町が回収係","行政は別の地区","途中の土地の同意","窓口の場所や開く時刻"];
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
    await p.locator('#guide-ewaste-policy-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-ewaste-policy overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-ewaste-policy-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='global estimates and six-device model';
   await answer([1]);await mustShow('持ち主の家');await check();
   await mustShow("各町の倉に入ったという記録");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('undocumented disposal assumption accepted');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('record interpretation not saved');
   await trial();await mustShow('残り73台');await check();
   await answer([1]);await mustShow('三台は修理');
   const village=p.locator('.task-columns').getByRole('table',{name:'村にある六台の模型'});
   if((await village.getByRole('row').last().getByRole('cell').allInnerTexts()).join(',')!=='3,3,0')throw Error('six devices not conserved');
   await check();
   await answer([2]);await mustShow('同じ機器を両方の成果に数えない');await check();
   stage='policy roles and borders';
   await answer([0]);await mustShow('行政は複数');
   if(await p.locator('.task-columns').getByRole('table',{name:'計画を作る人と調べること'}).getByRole('rowheader').count()!==4)throw Error('policy roles missing');
   await check();
   await answer([1]);await mustShow('法的な効力');await check();
   await answer([2]);await mustShow('事前通告と同意');await check();
   await answer([0]);await mustShow('政策へ反映');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('22.3％'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-ewaste-policy.webp"]');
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
