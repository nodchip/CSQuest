async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'city',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#city-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/番号の桁で札を分ける/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-radixparcel-action="${x}"]`).click(),seq=async xs=>{for(const x of xs)await act(x);},first=['bucket:1','bucket:1','bucket:2','bucket:2','bucket:1','gather'],second=['bucket:2','bucket:3','bucket:1','bucket:3','bucket:2','gather','bucket:2','bucket:3','bucket:1','bucket:1','bucket:2','gather'],stable=[...first,'bucket:2','bucket:1','bucket:1','bucket:1','bucket:2','gather'];
   const finish=async reason=>{
    if(await p.locator('#success-dialog').isVisible())throw Error('dialog opened before reason');
    const explained=p.locator('#inline-quest-reason'),openResult=p.locator('#open-result');
    if(!(await explained.innerText()).includes(reason))throw Error('specific reason missing');
    if(!await openResult.evaluate(e=>document.activeElement===e))throw Error('review focus lost');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#radixparcel-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/同じ番号の順を確かめる/}).count())throw Error('advanced opened early');
   stage='ones';await p.getByRole('button',{name:/一の位で品札を分ける/}).click();await act('bucket:2');if(!(await p.locator('#radixparcel-status').innerText()).includes('21の一の位は1'))throw Error('wrong choice hint missing');if(!(await p.locator('#radixparcel-status').evaluate(e=>document.activeElement===e)))throw Error('wrong choice focus lost');if(!(await p.locator('body').innerText()).includes('次の札：A（21）'))throw Error('wrong choice changed state');for(let i=0;i<6;i++){await act('bucket:1');await act('reset');}await p.reload();await p.locator('#continue').click();await p.getByText('次の札：A（21）').first().waitFor({timeout:8000});await p.locator('[data-radixparcel-action="bucket:1"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-radixparcel-action="bucket:1"]').evaluate(e=>document.activeElement===e)))throw Error('action focus lost');await p.reload();await p.locator('#continue').click();await p.getByText('次の札：B（11）').first().waitFor({timeout:8000});await seq(first.slice(1));await act('check');await finish('一の位が1の札は2の札より先');if(!(await p.locator('#radixparcel-status').evaluate(e=>document.activeElement===e)))throw Error('result focus lost');await p.locator('#radixparcel-back').click();await open();if(await p.getByRole('button',{name:/同じ番号の順を確かめる/}).count())throw Error('advanced opened after one');
   stage='full';await p.getByRole('button',{name:/二つの桁で品札を並べる/}).click();await seq(second.slice(0,6));await act('bucket:1');if(!(await p.locator('#radixparcel-status').innerText()).includes('21の十の位は2'))throw Error('tens feedback missing');await seq(second.slice(6));await act('check');await finish('一の位で先に整えた順も残ります');await p.locator('#radixparcel-back').click();await open();
   stage='stable';await p.getByRole('button',{name:/同じ番号の順を確かめる/}).click();await seq(stable);await act('answer:EB');if(!(await p.locator('#radixparcel-status').innerText()).includes('EがBを追い越すことはありません'))throw Error('wrong answer hint missing');await act('answer:BE');await finish('2回とも同じ箱に入ります');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#radixparcel-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/同じ番号の順を確かめる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
