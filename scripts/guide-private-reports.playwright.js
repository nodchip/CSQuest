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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/通行記録と伝言を守る/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('private reports group missing');
   };
   const quest=p.getByRole('button',{name:/伝言を隠して、希望の傾向を知らせる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-private-reports-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('private reports overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-private-reports-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='encryption and metadata';
   await answer([0]);await mustShow('中継には本文が見えます');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('segment encryption accepted');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('encryption selection not saved');
   await trial();await mustShow('鍵の確認');
   const transit=report.getByRole('table',{name:'伝言を受け渡す二つの方法'});
   if((await transit.getByRole('rowheader').allTextContents()).join(',')!=='区間ごとの暗号化,端から端まで暗号化')throw Error('encryption comparison missing');
   await check();
   await answer([2]);await mustShow('バックアップ');await check();
   await answer([0]);await mustShow('守る対象が違います');await check();
   stage='privacy probabilities and reuse';
   await answer([2]);await mustShow('元がいいえでも');await check();
   await choice(2).click();await answer([1]);await mustShow('ln 3');await check();
   await answer([2]);await mustShow('0.8');await check();
   await answer([1]);await mustShow('対数');await check();
   await choice(1).click();await answer([0]);await mustShow('最大 3 × 3 = 9');
   const repeats=report.getByRole('table',{name:'独立に二回引いたとき'});
   if(await repeats.getByRole('cell',{name:'9 / 16',exact:true}).count()!==2)throw Error('probability table incomplete');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('出力確率の変化'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-private-reports.webp"]');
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
