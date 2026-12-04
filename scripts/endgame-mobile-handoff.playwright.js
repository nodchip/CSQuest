async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('mobility group missing');
   };
   const id="tower-mobile-handoff",lesson="802.11r",trials=[
    [
     [["run"],"3目盛り、自分あての合図 重なって聞き取れない"],
     [["gap:far","run"],"1目盛り、自分あての合図 聞き取れる"],
     [["gap:near","note:different","run"],"0目盛り、自分あての合図 聞き取れる"],
    ],
    [
     [["page","run"],"帳面にある所 まだない"],
     [["detect","register","page","run"],"水晶が呼び出されたか 返事をした"],
    ],
    [
     [["run"],"北の区域の中、伝令が次にすること 今の控えで待てる"],
     [["destination:south1","run"],"北の区域の外、伝令が次にすること 南に着いたと届ける"],
    ],
    [
     [["move","page","run"],"前の区域で呼んだため届かなかった"],
     [["detect","register","page","run"],"今いる所 南の区域、帳面にある所 南の区域、水晶が呼び出されたか 返事をした"],
    ],
    [
     [["run"],"南で話せない"],
     [["listen:b","run"],"水晶を待つ塔が違う"],
     [["route:b","run"],"南の塔で続けられる"],
    ],
    [
     [["run"],"ここで聞ける灯台 AとB、水晶が返事をできるか 返事が届く"],
     [["tower:b","run"],"ここで聞ける灯台 AとB、水晶が返事をできるか 返事が届く"],
     [["place:valley","tower:a","run"],"ここで聞ける灯台 B、水晶が返事をできるか 範囲を出たので届かない"],
    ],
    [
     [["run"],"探す時間 5刻、つなぐ時間 4刻、続きが届くまで 9刻"],
     [["map:have","run"],"探す時間 2刻、つなぐ時間 4刻、続きが届くまで 6刻"],
     [["map:none","record:have","run"],"探す時間 5刻、つなぐ時間 2刻、続きが届くまで 7刻"],
     [["map:have","run"],"探す時間 2刻、つなぐ時間 2刻、続きが届くまで 4刻"],
    ],
    [
     [["run"],"今の水晶の番号 4、前の返事は使えるか 同じ番号で続けられる"],
     [["area:other","run"],"今の水晶の番号 9、前の返事は使えるか 今の番号でつなぎ直す"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['3目盛り混ざり', '今いる区域を記せば', '北1と北2は同じ区域', '帳面の登録は北', '返事は北へ向かう', '前もって谷の灯台に替えて', '5刻から2刻', '9番に取り直す'];
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    if(!(await reason.innerText()).includes(reasons[i]))throw Error('missing explanation '+reasons[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-mobile-handoff.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
