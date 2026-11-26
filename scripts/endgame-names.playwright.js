async page=>{
 const results=[];
 for(const width of [320,390,1200]){
  const c=await page.context().browser().newContext({viewport:{width:width===320?213:width,height:width===320?600:900},deviceScaleFactor:width===320?1.5:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const openGroup=async()=>{
    await p.locator('#sky-open-quests').click();
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('name quest category missing');
   };
   const nameQuest=()=>p.getByRole('button',{name:/名前から宛先を調べる/});
   stage='entry';await openGroup();await nameQuest().click();await p.locator('[data-name-action="cache"]').click();if(!(await p.locator('#name-status').innerText()).includes('名前帳'))throw Error('missing cache not explained');
   await p.locator('[data-name-action="lookup"]').click();await p.locator('[data-name-action="address:35"]').click();if(!(await p.locator('#name-status').innerText()).includes('照らし合わせ'))throw Error('wrong address not explained');
   await p.locator('[data-name-action="address:21"]').click();await p.reload();await p.locator('#continue').click();
   if(!(await p.locator('body').innerText()).includes('2つ目：水辺の村の掲示係'))throw Error('progress not restored');
   stage='solve';for(const action of ['lookup','address:35','lookup','missing','cache'])await p.locator(`[data-name-action="${action}"]`).click();
   if(!(await p.locator('body').innerText()).includes('期限切れ'))throw Error('expiry not shown');
   await p.locator('[data-name-action="cache"]').click();if(!(await p.locator('#name-status').innerText()).includes('期限切れ'))throw Error('expired cache accepted');
   await p.locator('[data-name-action="lookup"]').click();await p.locator('[data-name-action="address:48"]').click();
   stage='dns';
   const actionFor=id=>p.locator('[data-name-action="dns:'+id+'"]');
   if(!(await p.locator('#name-heading').innerText()).includes('端末から問い合わせる'))throw Error('DNS trace did not open');
   if(width===1200){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-name-lab');localStorage.setItem(key,JSON.stringify(saved));
    });
    await p.reload();await p.locator('#continue').click();
    if(!await actionFor('a').isVisible())throw Error('legacy completed save did not open the new steps');
   }
   await actionFor('aaaa').focus();await p.keyboard.press('Enter');
   if(!(await p.locator('#name-status').innerText()).includes('IPv4'))throw Error('incorrect record type was not explained');
   await actionFor('a').focus();await p.keyboard.press('Space');
   if(await p.evaluate(()=>document.activeElement.id)!=='name-heading')throw Error('next heading lacks focus');
   await actionFor('tld').click();
   await p.reload();await p.locator('#continue').click();
   if(!(await p.locator('#name-heading').innerText()).includes('書庫の名前を管理する'))throw Error('DNS progress not restored');
   await actionFor('authority').click();await actionFor('a').click();await actionFor('expiry').click();
   if(!await p.locator('#success-dialog').isVisible())throw Error('success not shown');await p.locator('#name-finish').click();
   if(await p.evaluate(()=>document.activeElement.id)!=='name-heading')throw Error('result heading lacks focus');
   const text=await p.locator('body').innerText();if(!text.includes('3つ目 登録なし')||!text.includes('5つ目 48番')||!text.includes('権威サーバーから得た答え'))throw Error('results missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.reload();await p.locator('#continue').click();
   if(!await p.locator('#name-restart').isVisible())throw Error('completed DNS results not restored');
   await p.locator('#name-back').click();await openGroup();if(!(await nameQuest().getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
