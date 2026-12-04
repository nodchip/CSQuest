async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','tower-layers-wrap','tower-layers-relay','tower-ipv4pieces-capacity','tower-ipv4pieces-parts'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<10;i++){const group=p.getByRole('button',{name:/^三通の知らせを順に届ける/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{if(await p.locator('#window-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-window-action="${x}"]`).click();await advance();},sequence=async xs=>{for(const x of xs)await act(x);},sends=['send:1','send:2','send:3'];
   await open();if(await p.getByRole('button',{name:/足りない知らせから送り直す/}).count())throw Error('advanced opened early');
   stage='clean';await p.getByRole('button',{name:/三通を続けて送る/}).focus();await p.keyboard.press('Enter');await p.locator('[data-window-action="ack:3"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#window-status').innerText()).includes('まだ1番も届いていません'))throw Error('wrong reply hint missing');await act('send:1');await p.reload();await p.locator('#continue').click();await p.locator('#window-status').waitFor();if(!(await p.locator('body').innerText()).includes('受信側が順に保存した番号：1'))throw Error('partial send lost');await sequence(['send:2','send:3','ack:3']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#window-finish').click();await p.locator('#window-back').click();await open();if(await p.getByRole('button',{name:/足りない知らせから送り直す/}).count())throw Error('advanced opened after one');
   stage='gap';await p.getByRole('button',{name:/届く順番の違いを確かめる/}).click();await sequence(sends);const text=await p.locator('body').innerText();if(!text.includes('受信側が順に保存した番号：1')||!text.includes('順序外で保存しなかった番号：3'))throw Error('out of order state missing');await act('ack:3');if(!(await p.locator('#window-status').innerText()).includes('1番まで'))throw Error('wrong cumulative reply hint missing');await act('ack:1');await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#window-finish').click();await p.locator('#window-back').click();await open();if(!await p.getByRole('button',{name:/足りない知らせから送り直す/}).isVisible())throw Error('advanced missing');
   stage='retry';await p.getByRole('button',{name:/足りない知らせから送り直す/}).click();await sequence([...sends,'ack:1']);await act('resend:2');if(!(await p.locator('#window-status').innerText()).includes('待ち時間が切れた'))throw Error('timeout hint missing');await sequence(['timeout','resend:2','resend:3','ack:3']);
   stage='timing';const heading=p.locator('#window-comparison-heading');
   if(!(await heading.innerText()).includes('時刻を比べる'))throw Error('timing comparison missing');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await heading.waitFor();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-window-retry');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('時刻を比べる'))throw Error('legacy save did not open the comparison');
   }
   await p.locator('[data-window-action="timing:tick"]').focus();await p.keyboard.press('Space');
   await sequence(Array(5).fill('timing:tick'));await resume();
   if(!(await p.locator('body').innerText()).includes('時刻 5。1通ずつ：1通確認。最大3通：3通確認'))throw Error('timing state not restored');
   await sequence(Array(4).fill('timing:tick'));
   if(await p.evaluate(()=>document.activeElement.id)!=='window-comparison-heading')throw Error('review heading not focused');
   await act('review:same');
   if(!(await p.locator('#window-status').innerText()).includes('時刻9'))throw Error('timing feedback missing');
   await sequence(['review:different','review:factors']);
   stage='receiver';await act('receiver:send');
   if(!(await p.locator('#window-status').innerText()).includes('3番を入れる空きがありません'))throw Error('full receiver feedback missing');
   await act('receiver:read');await resume();
   if(!(await p.locator('body').innerText()).includes('空き：1通'))throw Error('receiver state not restored');
   await act('receiver:send');
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#window-finish').click();await p.waitForFunction(()=>document.activeElement.id==='window-comparison-heading',null,{timeout:3000});if(!(await p.locator('body').innerText()).includes('送信した番号：1・2・3・2・3'))throw Error('retransmit history missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#window-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/足りない知らせから送り直す/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
