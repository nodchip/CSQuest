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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments'];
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
    throw Error('guide community group missing');
   };
   const quest=p.getByRole('button',{name:/地区の人と案内の出し方を相談する/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["地区を一人の返事","一人の返事では足りません","閉まった後の旅人","影響は住む人に尋ねて","現地で通れる道を確かめて","聞く相手と目的が変わる","夜に使った人の報告"];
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
    await p.locator('#guide-community-notices-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide community overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-community-notices-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='customs and situated experience';
   await answer([2]);await mustShow('地区の慣習は一人ひとりの意見を決めません');await check();
   await mustShow("自宅の印を載せたくない人");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('stereotype accepted');
   await choice(2).click();await answer([1]);await check();
   await choice(2).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('stakeholder order not saved');
   await answer([1,3]);await mustShow('この表にいない関係者');
   const voices=p.locator('.task-columns').getByRole('table',{name:'案内を作る前に聞いた話'});
   if((await voices.getByRole('rowheader').allTextContents()).join(',')!=='丘の歌の教え手,川辺の地図の描き手,夜の運び手,案内所の当番')throw Error('stakeholders missing');
   await check();
   await answer([2]);await mustShow('作る側が置く前提');await check();
   stage='rules and consent';
   await answer([1]);await mustShow('別に扱います');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 7'))throw Error('legal permission was treated as enough');
   await choice(1).click();await answer([0]);await mustShow('住む人が受ける影響');await check();
   await answer([1]);await mustShow('公開の手続き');await check();
   await answer([2]);await mustShow('修正や取り下げ');await check();
   stage='two supported trial plans';
   await answer([3]);await mustShow('範囲が決まっていません');await check();
   await choice(3).click();await answer([width===390?1:0]);await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('地域の慣習'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-community-notices.webp"]');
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
