async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(9000);
  let stage='reach the notice office';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
     questGroups:{known:{guide:['local-60']},pending:{guide:['local-60']}},
    }));
   });
   const openGroup=async (name,firstPage=false)=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name});
    if(firstPage&&await group.count()!==1)throw Error('missing active group on the first page');
    for(let i=0;i<12;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('missing group '+name);
     await next.click();
    }
    throw Error('unexpected number of guide pages');
   };
   const openQuest=id=>p.locator('[data-board-quest="'+id+'"]').click();
   const act=name=>p.locator('[data-experiment-action="'+name+'"]').click();
   await p.reload();await p.locator('#continue').click();
   stage='try a route for travellers and a route for tools';
   await openGroup(/知らせが人に届く条件を調べる/,true);
   await openQuest('guide-notice-exposure');
   await act('way:meeting');await act('run');
   if(!(await p.locator('#experiment-status').innerText()).includes('夜の当番は来られない'))throw Error('no travel notice result');
   await p.locator('#new-back').click();
   await openGroup(/案内を届ける道具を選ぶ/,true);
   await openQuest('guide-platform-budgets');
   await p.locator('[data-new-choice="0"]').click();
   await p.locator('#guide-platform-budgets-trial').focus();await p.keyboard.press('Space');
   if(!(await p.locator('#guide-platform-budgets-trial-results').innerText()).includes('山の記録は手元の道具に残し'))throw Error('no tool result');
   await p.locator('#new-back').click();
   stage='choose one of the branches and retain an old unlock';
   await p.getByRole('button',{name:'学びの掲示板'}).first().click();
   const search=p.locator('#quest-board-name');
   await search.fill('案内の絵・仕組み・印を守る方法を調べる');
   await search.press('Enter');
   await p.locator('[data-quest-id="guide-rights-exhibit"]').click();
   await p.locator('#guide-rights-exhibit-trial').waitFor();
   await p.locator('#new-back').click();
   await openGroup(/離れた土地と案内を共有する/);
   await openQuest('guide-festival-cultures');
   await p.locator('#guide-festival-cultures-trial').waitFor();
   if(errors.length)throw Error(errors.join(', '));
   results.push({width,ok:true,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
