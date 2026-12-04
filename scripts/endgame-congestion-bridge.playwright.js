async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','tower-layers-wrap','tower-layers-relay','tower-ipv4pieces-capacity','tower-ipv4pieces-parts','tower-window-clean','tower-window-gap','tower-handshaketowers-first','tower-handshaketowers-second'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/^伝令路の混雑を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{if(await p.locator('#congestion-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-congestion-action="${x}"]`).click();await advance();},sequence=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/混雑の後の送信枠を調べる/}).count())throw Error('advanced opened early');
   stage='grow';await p.getByRole('button',{name:/送る数を少しずつ増やす/}).focus();await p.keyboard.press('Enter');await p.locator('[data-congestion-action="send"]').focus();await p.keyboard.press('Enter');await act('adjust:half');if(!(await p.locator('#congestion-status').innerText()).includes('すべて届いたので'))throw Error('wrong adjustment hint missing');await act('adjust:up');await p.reload();await p.locator('#continue').click();await p.locator('#congestion-status').waitFor();if(!(await p.locator('body').innerText()).includes('送信枠：2通'))throw Error('partial state lost');await sequence(['send','adjust:up','check']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#congestion-finish').click();await p.locator('#congestion-back').click();await open();if(await p.getByRole('button',{name:/混雑の後の送信枠を調べる/}).count())throw Error('advanced opened after one');
   stage='loss';await p.getByRole('button',{name:/混雑したら数を減らす/}).click();await sequence(['send','adjust:half','check']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#congestion-finish').click();await p.locator('#congestion-back').click();await open();
   stage='recover';await p.getByRole('button',{name:/混雑の後の送信枠を調べる/}).click();await sequence(['send','adjust:up','send','adjust:up','send','adjust:half','send','adjust:up','check']);
   stage='signals';const heading=p.locator('#congestion-heading');
   if(!(await heading.innerText()).includes('混雑の印を使わない'))throw Error('comparison not opened');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await heading.waitFor();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-congestion-recover');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('混雑の印を使わない'))throw Error('legacy save did not open the comparison');
   }
   await act('signal:mark');
   if(!(await p.locator('#congestion-status').innerText()).includes('印を使えない'))throw Error('wrong early mark not explained');
   await p.locator('[data-congestion-action="signal:drop"]').focus();await p.keyboard.press('Space');await p.getByText(/印を付けても混雑が伝わりません/).waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='congestion-heading')throw Error('next question lost focus');
   await sequence(['signal:timeout','signal:half','signal:mark']);await resume();
   if(!(await heading.innerText()).includes('受信側が混雑'))throw Error('ECN step did not resume');
   await act('signal:quiet');
   if(!(await p.locator('#congestion-status').innerText()).includes('到着だけ返すと'))throw Error('ECE feedback missing');
   await sequence(['signal:echo','signal:half','signal:distinguish']);
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#congestion-finish').click();await p.waitForFunction(()=>document.activeElement.id==='congestion-heading',null,{timeout:3000});await resume();if(!(await heading.innerText()).includes('混雑の手がかりを比べました'))throw Error('comparison result not restored');if(!(await p.locator('body').innerText()).includes('3回目：3通を送り、0通が到着'))throw Error('loss result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#congestion-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/混雑の後の送信枠を調べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
