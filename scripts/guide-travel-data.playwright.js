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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual'];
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
    throw Error('travel data group missing');
   };
   const quest=p.getByRole('button',{name:/旅の記録がどうつながるか調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["時間帯の通過数","すべてを同じ証拠","札が川の門と渡し場","写しを削除するか","予測を実際の通過と分ければ","札の番号を後からたどれません"];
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
    await p.locator('#guide-travel-data-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('travel data overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-travel-data-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='collection and linkage';
   await answer([0]);await mustShow('一日の移動までは');await check();
   await mustShow("移動を結びつけられます");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('unnecessary collection advanced');
   await choice(0).click();await answer([1]);await check();
   await choice(2).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('record ordering not saved');
   await answer([3,1]);await mustShow('使われる場合があります');await check();
   await answer([2]);await mustShow('途中の位置');await check();
   await choice(2).click();await answer([0]);await mustShow('所有者へつながる可能性');
   const linked=p.locator('.task-columns').getByRole('table',{name:'札の読み取り記録'});
   if((await linked.getByRole('cell',{name:'R7',exact:true}).count())!==2)throw Error('reused identifier missing');
   await check();
   stage='cloud AI and minimization';
   await answer([2]);await mustShow('収集から削除まで');await check();
   await answer([1]);await mustShow('モデル、元の記録、結果の記録');await check();
   await answer([0]);await mustShow('少人数');
   const counts=p.locator('.task-columns').getByRole('table',{name:'その朝に通った回数'});
   if((await counts.getByRole('rowheader').allTextContents()).join(',')!=='川の門,丘の門,渡し場')throw Error('flow counts missing');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('記録が示すことと予測を分け'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-travel-data.webp"]');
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
