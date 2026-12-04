async page=>{
 const results=[];
 for(const width of [320,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width:width===320?213:width,height:width===320?600:width===1280?800:844},deviceScaleFactor:width===320?1.5:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const openGroup=async()=>{
    await p.locator('#sky-open-quests').click();
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/^宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('name quest category missing');
   };
   const nameQuest=()=>p.getByRole('button',{name:/名前から宛先を調べる/});
   const advance=async()=>{if(await p.locator('#name-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-name-action="${x}"]`).click();await advance();};
   stage='entry';await openGroup();await nameQuest().click();
   await p.locator('.speech').getByText(/塔の名前帳や、各地の帳面をたどって探してくれる/).waitFor();
   await act('cache');if(!(await p.locator('#name-status').innerText()).includes('名前帳'))throw Error('missing cache not explained');
   await act('lookup');await act('address:35');if(!(await p.locator('#name-status').innerText()).includes('水辺の村の掲示係'))throw Error('wrong address not explained');
   await act('address:21');await p.reload();await p.locator('#continue').click();
   await p.locator('#name-heading').getByText(/2つ目：水辺の村の掲示係/).waitFor();
   stage='solve';for(const action of ['lookup','address:35','lookup','missing','cache'])await act(action);
   if(!(await p.locator('body').innerText()).includes('期限切れ'))throw Error('expiry not shown');
   await act('cache');if(!(await p.locator('#name-status').innerText()).includes('期限2分に達しました'))throw Error('expired cache accepted');
   await act('lookup');await act('address:48');
   stage='dns';
   const actionFor=id=>p.locator('[data-name-action="dns:'+id+'"]');
   if(!(await p.locator('#name-heading').innerText()).includes('書庫から問い合わせる'))throw Error('DNS trace did not open');
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-name-lab');localStorage.setItem(key,JSON.stringify(saved));
    });
    await p.reload();await p.locator('#continue').click();
    await actionFor('a').waitFor();
   }
   await actionFor('aaaa').focus();await p.keyboard.press('Enter');
   if(!(await p.locator('#name-status').innerText()).includes('短い書き方の番地'))throw Error('incorrect record type was not explained');
   await actionFor('a').focus();await p.keyboard.press('Space');await p.locator('#inline-quest-reason').waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='name-heading')throw Error('next heading lacks focus');
   await act('dns:tld');
   await p.reload();await p.locator('#continue').click();
   if(!(await p.locator('#name-heading').innerText()).includes('書庫の名前を管理する'))throw Error('DNS progress not restored');
   await act('dns:authority');await act('dns:a');await act('dns:expiry');
   await p.locator('#open-result').click();
   await p.locator('#success-dialog').getByText(/DNS の再帰リゾルバーは/).waitFor();
   await p.locator('#name-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='name-heading',null,{timeout:3000});
   const text=await p.locator('body').innerText();if(!text.includes('3つ目 登録なし')||!text.includes('5つ目 48番')||!text.includes('途中の紹介も控え'))throw Error('results missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.reload();await p.locator('#continue').click();
   await p.locator('#name-restart').waitFor();
   await p.locator('#name-back').click();await openGroup();if(!(await nameQuest().getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
