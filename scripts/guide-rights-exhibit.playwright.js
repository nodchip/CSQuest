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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/作品と発明を使う決まりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-rights-exhibit group missing');
   };
   const quest=p.getByRole('button',{name:/案内の絵・仕組み・印を守る方法を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["地図は写せるが録音は流せない","仕組みをまねして作る条件","品の出所を誤解","情報をどう得たか","土地や期間","許可の範囲を判断"];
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
    await p.locator('#guide-rights-exhibit-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-rights-exhibit overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-rights-exhibit-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='distinguish media and types of protection';
   await answer([2]);await mustShow('描いた人が写して配ることまで許した');await check();
   await mustShow("地図を写して配る許可を出せる");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('physical ownership treated as copyright');
   await choice(2).click();await answer([0]);await mustShow('作り手が工夫した選び方');await check();
   await choice(2).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('rights classification order not saved');
   await answer([3,1]);await mustShow('確かめる相手も違います');
   if(await p.locator('.task-columns').getByRole('table',{name:'展示係が確かめる四つの約束'}).getByRole('rowheader').count()!==4)throw Error('rights not shown');
   await check();
   stage='overlap and conditions';
   await answer([1]);await mustShow('どこの工房の品だと受け取るか');await check();
   await answer([2]);await mustShow('独立して作った');await check();
   await answer([0]);await mustShow('工房で預かる作り方');await check();
   await answer([1]);await mustShow('何を公開してよいか');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('営業秘密は合理的に管理された情報'))throw Error('lesson missing');
   await p.locator('#success-dialog details').filter({hasText:'出典'}).locator('summary').click();
   if(await p.getByRole('link',{name:'米国特許商標庁の知的財産の案内'}).getAttribute('href')!=='https://www.uspto.gov/learning-and-resources/getting-started')throw Error('reference missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-rights-exhibit.webp"]');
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
