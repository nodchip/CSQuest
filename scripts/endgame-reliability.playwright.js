async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-windmill',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();const copies=p.getByRole('button',{name:/三枚の控えを確かめる/});
   const pipeline=p.getByRole('button',{name:/二つの作業台を使う/});
   const recovery=p.getByRole('button',{name:/灯りの知らせを立て直す/});
   const menu=async()=>{
    if(await copies.count())return;
    await p.locator('#windmill-open-quests').click({timeout:8000});
    for(let i=0;i<15;i++){
     const group=p.getByRole('button',{name:/知らせと作業台を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('category missing');
     await next.click();
    }
    throw Error('too many pages');
   };
   const completed=async button=>((await button.getAttribute('aria-label'))??await button.innerText()).includes('達成済み');
   await menu();
   if(await recovery.count())throw Error('recovery unlocked early');const press=async seq=>{
    for(const x of seq){
     await p.locator(`[data-reliability="${x}"]`).click();
     const next=p.locator('#reliability-next');
     if(await next.count()){
      if(!(/6刻|4刻|一枚まで/u).test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
      if(!await next.evaluate(e=>e===document.activeElement))throw Error('next focus missing');
      await p.keyboard.press('Enter');
     }
    }
   };
   const review=async (id,reason)=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#'+id+'-finish').click();
   };
   stage='copies';await copies.click();await press(['check']);if(!(await p.locator('#reliability-status').innerText()).includes('最大一枚'))throw Error('incorrect copies not explained');await press(['flip:2']);await p.reload();await p.locator('#continue').click();await p.getByText(/最初に届いた控え：赤・赤・青/).waitFor();if(!(await p.locator('[data-reliability="flip:2"]').innerText()).includes('赤')||!(await p.locator('body').innerText()).includes('最初に届いた控え：赤・赤・青'))throw Error('copy choice or original not restored');await press(['check','flip:1','check','check','certain']);if(!(await p.locator('#reliability-status').innerText()).includes('二枚'))throw Error('assumption not explained');await press(['uncertain']);await review('reliability','二枚が青に変わると');await p.locator('#reliability-back').click();await menu();if(await recovery.count())throw Error('one quest unlocked recovery');await copies.click();await p.locator('#reliability-restart').click();await press(['flip:2','check','flip:1','check','check','uncertain']);await review('reliability','二枚が青に変わると');await p.locator('#reliability-back').click();await menu();if(await recovery.count())throw Error('repeated quest unlocked recovery');
   stage='pipeline';await pipeline.click();await press(['B:1','tick']);if(!(await p.locator('#reliability-status').innerText()).includes('準備済み'))throw Error('dependency not explained');await press(['reset','A:1','tick','A:1','tick']);if(!(await p.locator('#reliability-status').innerText()).includes('まだ準備していない'))throw Error('duplicate preparation not explained');await p.reload();await p.locator('#continue').click();await p.getByText(/経過：1刻/).waitFor();if(!(await p.locator('body').innerText()).includes('経過：1刻'))throw Error('pipeline not restored');await press(['A:0','B:1','tick','A:2','tick','B:2','tick','A:3','tick','B:3','tick','check']);await press(['A:2','tick','A:3','B:2','tick','A:1','B:3','tick','B:1','tick','check']);await press(['A:1','tick','B:1','tick','check']);await review('reliability','6刻から4刻');const text=await p.locator('body').innerText();if(!text.includes('全体 4刻、最初の荷物が終わるまで 2刻'))throw Error('non-number-order comparison missing');await p.locator('#reliability-back').click();await menu();await p.reload();await p.locator('#continue').click();await menu();if(!await completed(pipeline)||!await recovery.count())throw Error('completion or recovery unlock missing');
   stage='recovery';await recovery.click();const repair=async seq=>{for(const x of seq)await p.locator(`[data-recovery="${x}"]`).click();};await p.locator('#recovery-status').focus();await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement?.getAttribute('data-recovery'))!=='inspect')throw Error('inspect not keyboard reachable');await p.keyboard.press('Enter');if(!(await p.locator('#recovery-status').innerText()).includes('奇数で規則違反'))throw Error('odd parity not announced');await repair(['release']);if(!(await p.locator('#recovery-status').innerText()).includes('保留'))throw Error('early release not explained');await repair(['hold','flip:1','verify']);if(!(await p.locator('#recovery-status').innerText()).includes('完全一致'))throw Error('parity alone incorrectly accepted');await repair(['flip:1','flip:0']);await p.reload();await p.locator('#continue').click();if(!(await p.locator('[data-recovery="flip:0"]').innerText()).includes('点灯'))throw Error('repair not restored');await repair(['verify','release','inspect']);if(!(await p.locator('#recovery-status').innerText()).includes('偶数ですが、控えとは異なります'))throw Error('undetected error not announced');await repair(['certain']);if(!(await p.locator('#recovery-status').innerText()).includes('一枚目は消灯、二枚目は点灯'))throw Error('undetected error not explained');await repair(['uncertain']);await review('recovery','点灯数は2枚のまま');await p.locator('#recovery-back').click();await p.reload();await p.locator('#continue').click();await menu();if(!await completed(recovery))throw Error('recovery not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
