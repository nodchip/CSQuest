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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/地区の案内と公開について相談する/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('ethical lenses group missing');
   };
   const quest=p.getByRole('button',{name:/雨の知らせを届ける三つの案を比べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["町と川辺の両方","18+6=24","札を断ると案内を全部失う","45％","双方が受け入れられる","残る負担","当番から話を聞けば"];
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
    await p.locator('#guide-ethical-lenses-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ethical lenses overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-ethical-lenses-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='effects duties and fairness';
   await answer([0]);await mustShow('人数に出ない情報公開');await check();
   await mustShow("公開しないという約束は守れていません");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('single aggregate accepted');
   await choice(0).click();await answer([1]);await check();
   await answer([0]);await mustShow('24、22、17');await check();
   await answer([2]);await mustShow('本人が情報の公開');await check();
   await answer([0]);await mustShow('60％');await check();
   await choice(0).click();await answer([1]);await mustShow('60％、70％、45％');
   const fairness=p.locator('.task-columns').getByRole('table',{name:'どの地区に届いたか'});
   if(await fairness.getByRole('row').count()!==4)throw Error('fairness inputs missing');
   await check();
   stage='other lenses and defensible alternatives';
   await choice(1).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('lens order not saved');
   await answer([2]);await mustShow('契約論');await check();
   await answer([2]);await mustShow('衝突すると');await check();
   await answer([2]);await mustShow('約束を破り');await check();
   await choice(2).click();await answer([width===390?1:0]);await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('残る課題'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-ethical-lenses.webp"]');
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
