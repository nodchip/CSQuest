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
    throw Error('wired/wireless group missing');
   };
   const id="tower-wired-wireless",lesson="FCS",trials=[[[["sender","run"],"1枚目に届け先の印が必要"],[["clear","destination","sender","kind","text","seal","run"],"順に読めた"]],[[["run"],"46ます、受け手の返事 まだ短い"],[["pad:exact","run"],"64ます、受け手の返事 必要な長さがある"]],[[["run"],"C0018DF7、受け手の返事 印が一致した"],[["damage:changed","run"],"B706BD61、受け手の返事 印が違うので受け取らない"]],[[["run"],"甲→乙・乙→甲、重なった知らせ なし"],[["wire:shared","run"],"どちらも届かない"]],[[["run"],"残り 2刻、Bが送れたか 空いてから送れた"],[["count:keep","run"],"残り 0刻、Bが送れたか Aの知らせと重なった"]],[[["run"],"聞き取れた声 なし、声が重なった刻 1刻"],[["time:later","run"],"聞き取れた声 A、C、声が重なった刻 0刻"]],[[["run"],"渡った、送り手の次の仕事 返事を確認して終了"],[["loss:letter","run"],"渡らなかった、送り手の次の仕事 成功が分からない"],[["loss:reply","run"],"渡った、送り手の次の仕事 成功が分からない"]],[[["run"],"灯台の範囲外で届かない"],[["tower:b","run"],"つなぎ直してから送れた"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['自分が受け取る知らせか', '全体は64ます', '余白の灯を一つ変える', '二人で使う場合', 'Bの残りは2刻', '時刻をずらした', '送り手だけでは区別できません', '丘の灯台の範囲から外れています'];
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('destination').waitFor();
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
      await resume();await act('destination').waitFor();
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
   const art=p.locator('img[src$="result-tower-wired-wireless.webp"]');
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
