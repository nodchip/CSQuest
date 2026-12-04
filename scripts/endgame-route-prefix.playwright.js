async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','tower-dnsexpiry-short','tower-dnsexpiry-long'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/^宛先と経路を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{if(await p.locator('#route-prefix-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-route-prefix-action="${x}"]`).click();await advance();},sequence=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/四つの宛先を送り分ける/}).count())throw Error('advanced opened early');
   stage='specific';await p.getByRole('button',{name:/重なる道しるべを調べる/}).focus();await p.keyboard.press('Enter');await p.locator('[data-route-prefix-action="toggle:two"]').focus();await p.keyboard.press('Enter');await act('check');if(!(await p.locator('#route-prefix-status').innerText()).includes('既定には数字の印がなく'))throw Error('missing match hint');await act('toggle:default');await p.reload();await p.locator('#continue').click();await p.locator('#route-prefix-status').waitFor();if(!(await p.locator('body').innerText()).includes('選んだ印：既定、101'))throw Error('partial state lost');await sequence(['toggle:one','check','route:B']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#route-prefix-finish').click();await p.locator('#route-prefix-back').click();await open();if(await p.getByRole('button',{name:/四つの宛先を送り分ける/}).count())throw Error('advanced opened after one');
   stage='fallback';await p.getByRole('button',{name:/既定の道を選ぶ/}).click();await sequence(['toggle:default','check','route:R']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#route-prefix-finish').click();await p.locator('#route-prefix-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/四つの宛先を送り分ける/}).click();await act('route:A');if(!(await p.locator('#route-prefix-status').innerText()).includes('101が最も長い'))throw Error('wrong route hint');await sequence(['route:B','route:A','route:C','route:R']);
   stage='ipv4';const heading=p.locator('#route-prefix-heading');
   if(!(await heading.innerText()).includes('番地の送り分け 1 / 5'))throw Error('IPv4 exercises not opened');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await heading.waitFor();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-routeprefix-compare');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('番地の送り分け 1 / 5'))throw Error('legacy save did not open IPv4');
   }
   await act('ipv4:net');
   if(!(await p.locator('#route-prefix-status').innerText()).includes('/26'))throw Error('longest match hint missing');
   await p.locator('[data-route-prefix-action="ipv4:quarter"]').focus();await p.keyboard.press('Space');await p.getByText(/最も長い.*\/26/).waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='route-prefix-heading')throw Error('next heading not focused');
   if(await p.locator('[data-route-prefix-action="ipv4:quarter"]').count())throw Error('withdrawn route remains available');
   await act('ipv4:half');await resume();
   if(!(await heading.innerText()).includes('既定経路を使う'))throw Error('IPv4 progress not restored');
   await act('ipv4:default');
   if(await p.locator('[data-route-prefix-action="ipv4:default"]').count())throw Error('removed default remains available');
   await act('ipv4:no-route');await act('ipv4:quarter');
   if(!(await p.locator('#route-prefix-status').innerText()).includes('0になる'))throw Error('TTL hint missing');
   await act('ipv4:expired');
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#route-prefix-finish').click();await p.waitForFunction(()=>document.activeElement.id==='route-prefix-heading',null,{timeout:3000});await resume();let body=await p.locator('body').innerText();if(!body.includes('1011 → B')||!body.includes('1110 → R')||!body.includes('番地ごとの送り分けの結果'))throw Error('result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#route-prefix-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/四つの宛先を送り分ける/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
