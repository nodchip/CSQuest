async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:width===390?844:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','observatory-forecast-lab','observatory-errors-lab'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の札の確かさを調べる/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('probability category missing');
   };
   const weather=p.getByRole('button',{name:/空模様の札を分ける/});
   const draws=p.getByRole('button',{name:/二枚の札で灯りを用意/});
   const reports=p.getByRole('button',{name:/雲の知らせを読み直す/});
   const back=async()=>{await p.locator('#probability-back').click();await open();};
   await open();
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const select=async ids=>{for(const id of ids)await p.locator(`[data-probability-toggle="${id}"]`).click();await p.locator('#probability-check').click();await advance();};
   const place=async pairs=>{for(const [id,n] of pairs){await p.locator(`[data-probability-pick="${id}"]`).click();await p.locator(`[data-probability-put="${n}"]`).click();}await p.locator('#probability-check').click();await advance();};
   stage='weather';await weather.click();await p.locator('[data-probability-toggle="0"]').focus();await p.keyboard.press('Enter');await p.locator('#probability-check').click();if(!(await p.locator('#probability-status').innerText()).includes('札2（雨・赤）'))throw Error('wrong selection not explained');await select([1,2]);await p.reload();await p.locator('#continue').click();if(!(await p.getByRole('heading',{name:'2つ目の場面',exact:true}).innerText()).includes('2つ目の場面'))throw Error('progress not restored');await select([0,1]);await select([0,1,2,3]);await select([0]);if(!await p.locator('#success-dialog').isVisible())throw Error('weather success missing');await p.locator('#probability-finish').click();if(!(await p.locator('body').innerText()).includes('1/4'))throw Error('weather result missing');await back();if(await reports.count())throw Error('advanced opened after one');await weather.click();await p.locator('#probability-restart').click();await select([0,1,2]);await select([0,1]);await select([0,1,2,3]);await select([0]);await p.locator('#probability-finish').click();await back();if(await reports.count())throw Error('replay incorrectly opened advanced');
   stage='draws';await draws.click();await p.setViewportSize({width,height:600});await p.locator('[data-probability-pick="0-0"]').click();await p.locator('[data-probability-put="0"]').scrollIntoViewIfNeeded();const before=await p.evaluate(()=>scrollY);await p.locator('[data-probability-put="0"]').click();const after=await p.evaluate(()=>scrollY);if(Math.abs(after-before)>5)throw Error(`shelf action moved page: ${before} -> ${after}`);await p.setViewportSize({width,height:width===1280?800:width===390?844:900});await p.locator('#probability-check').click();if(!(await p.locator('#probability-status').innerText()).includes('赤 2 回の棚'))throw Error('wrong placement not explained');await place([['0-0',2],['0-1',1],['1-0',1],['1-1',0]]);await p.reload();await p.locator('#continue').click();await place([['0-0',2],['0-1',1],['0-2',1],['1-0',1],['1-1',0],['1-2',0],['2-0',1],['2-1',0],['2-2',0]]);if(!await p.locator('#success-dialog').isVisible())throw Error('draw success missing');await p.locator('#probability-finish').click();if(!(await p.locator('body').innerText()).includes('6/9'))throw Error('mean result missing');await back();if(!await reports.isVisible())throw Error('advanced not opened');
   stage='reports';await reports.click();await select([0,1,2]);await select([0,1,2]);await select([0,1,2,3,4,5,6,7]);await select([0,1,2,3,4,5,6,7]);if(!await p.locator('#success-dialog').isVisible())throw Error('report success missing');const fits=await p.locator('#probability-finish').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;});if(!fits)throw Error('success button outside viewport');await p.locator('#probability-finish').click();const text=await p.locator('body').innerText();if(!text.includes('3/9')||!text.includes('3/4')||!text.includes('8/11')||!text.includes('8/10'))throw Error('conditional results missing');await p.locator('#probability-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await reports.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
