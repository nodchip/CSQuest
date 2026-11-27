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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/掲示の判断と仕事の責任を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('public notices group missing');
   };
   const quest=p.getByRole('button',{name:/掲示の意見と個人の記録を分けて扱う/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-public-notices-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('public notices overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-public-notices-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='expression privacy and context';
   await answer([0]);await mustShow('批判になっていることだけ');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('disagreement alone allowed removal');
   await choice(0).click();await answer([1]);await mustShow('自由権規約 19 条');await check();
   await answer([0]);await mustShow('苦情');await check();
   await answer([2]);await mustShow('締めの時刻');await check();
   stage='notice, reasons and review';
   await choice(1).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('notice procedure not saved');
   await answer([3,2]);await mustShow('異議への対応');
   const procedure=report.getByRole('table',{name:'指摘から見直しまで'});
   if((await procedure.getByRole('rowheader').allTextContents()).join(',')!=='受付,確認,理由,再検討')throw Error('procedure missing');
   await check();
   await answer([0]);await mustShow('一般的な監視義務');await check();
   await choice(0).click();await answer([1]);await mustShow('免除の条件');await check();
   await answer([0]);await mustShow('判断の誤りを直し');await check();
   await answer([2]);await mustShow('数字は手がかり');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('異議を受けて'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-public-notices.webp"]');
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
