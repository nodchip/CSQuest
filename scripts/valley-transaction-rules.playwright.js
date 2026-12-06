async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  const noOverflow=async()=>{
   const overflow=await p.evaluate(()=>{
    const {clientWidth,scrollWidth}=document.documentElement;
    return scrollWidth>clientWidth?{clientWidth,scrollWidth,elements:[...document.querySelectorAll('main *')].filter(element=>element.getBoundingClientRect().right>clientWidth+.5).slice(0,5).map(element=>element.className||element.tagName)}:null;
   });
   if(overflow)throw Error('horizontal overflow: '+JSON.stringify(overflow));
  };
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#valley-transaction-rules-trial');
   const report=p.locator('#valley-transaction-rules-trial-results');
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   const id="valley-transaction-rules",lesson="ACIDの原子性・一貫性・分離性・永続性はそれぞれ、途中で失敗した移動、在庫規則、並行更新、確定後の停止に対応します",trials=[[[["run"],"北2・南1"],[["rules:safe","run"],"北5・南1"],[["case:consistency","rules:bare","run"],"北-1・南7"],[["rules:safe","run"],"北1・南5"],[["case:isolation","rules:bare","run"],"在庫1"],[["rules:safe","run"],"在庫0"],[["case:durability","rules:bare","run"],"再起動後4"],[["rules:safe","run"],"再起動後7"]],[[["run"],"書きかけた間に読んだ束数 1"],[["rule:each","run"],"書きかけた間に読んだ束数 5"]],[[["run"],"四束で確定した後の読み直し 4"],[["rule:copy","run"],"四束で確定した後の読み直し 5"]],[[["run"],"S4の札を足した後に見つけた札 S1、S4"],[["rule:copy","run"],"S4の札を足した後に見つけた札 S1"],[["rule:order","run"],"S4の札を足した後に見つけた札 S1"]],[[["run"],"係が誰もいない"],[["rule:order","run"],"南の係は確かめ直して持ち場に残る"]]];
   let stage='open';
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['途中で失敗したとき', 'まだ確定していない一束', '作業の途中では値が変わらず', 'S4が加わっても', '二人とも休憩に行けてしまいます'];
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
    await noOverflow();
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    if(!(await reason.innerText()).includes(reasons[i]))throw Error('missing explanation '+reasons[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-transaction-rules.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("最初に見た台帳を持っているだけでは、二人とも休憩に行けましたね。先に休んだ係がいると分かれば、もう一人は持ち場に残れます。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await noOverflow();
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
