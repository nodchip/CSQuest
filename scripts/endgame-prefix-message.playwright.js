async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-windmill',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#windmill-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/短い印で伝言を届ける/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-prefix-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);};
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#prefix-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの符号の長さを比べる/}).count())throw Error('advanced opened early');
   stage='decode';await p.getByRole('button',{name:/符号を文字へ戻す/}).focus();await p.keyboard.press('Enter');await p.locator('[data-prefix-action="emit:B"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#prefix-status').innerText()).includes('Bの符号は10'))throw Error('wrong code hint missing');await act('emit:A');await p.reload();await p.locator('#continue').click();await p.getByText(/復元した文字：A/).waitFor();if(!(await p.locator('body').innerText()).includes('復元した文字：A'))throw Error('partial state lost');await sequence(['emit:C','emit:B','emit:A','check']);await review('0・11・10・0');await p.locator('#prefix-back').click();await open();if(await p.getByRole('button',{name:/二つの符号の長さを比べる/}).count())throw Error('advanced opened after one');
   stage='encode';await p.getByRole('button',{name:/文字を符号に変える/}).click();await sequence(['code:0','code:10','code:11','code:0','check']);await review('010110');await p.locator('#prefix-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの符号の長さを比べる/}).click();await sequence(['try:fixed','try:variable']);await act('answer:fixed');if(!(await p.locator('#prefix-status').innerText()).includes('11ビット'))throw Error('wrong comparison hint missing');await act('answer:variable');await review('16から11ビット');const body=await p.locator('body').innerText();if(!body.includes('固定長：16ビット')||!body.includes('可変長：11ビット'))throw Error('comparison result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#prefix-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの符号の長さを比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
