async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const click=selector=>p.locator(selector).click();
   const open=async()=>{
    await click('#workshop-open-quests');
    const link=p.locator('[data-board-quest="workshop-reused-call-frames"]');
    const group=p.getByRole('button',{name:/道具の中の置き場所をたどる/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   const id="workshop-reused-call-frames",lesson="反復、通常の再帰、末尾再帰はこの和を同じ値にできます",trials=[[[["run"],"机を使った最大数 1"],[["method:ordinary","run"],"合計 10、机を使った最大数 5"],[["method:tail","run"],"合計 10、机を使った最大数 1"]],[[["ordinary","advance","run"],"答えを待つ机 2"],[["advance","advance","advance","run"],"仕上がった合計 3"],[["tail","advance","run"],"答えを待つ机 なし"],[["advance","run"],"仕上がった合計 3"]],[[["copy","work","run"],"元の札に書かれた数 5、隣の人が出した答え 7"],[["original","work","run"],"元の札に書かれた数 7、隣の人が出した答え 7"]],[[["send","run"],"空くまで残す仕事 返った答えに4を足す"],[["work","run"],"返す答え 7"],[["return","run"],"仕上がった合計 11"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const initialChecks=await next.locator('li').count();
   const explanations=["戻ってから足す方法は、まだ足していない仕事を各机に残したまま次を頼みます","先に足してから渡すと、次の机はここまでの合計を受け取り、前の机に答えを戻す必要がありません","写しに書けば変わるのは写した札だけで、もとは5です","隣が7を返しても、手前の足し算はまだ残っています"];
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
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(await next.locator('li').count()!==initialChecks-1)throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-reused-call-frames.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("つづきの仕事がある机と、次の人に任せて空けられる机が見分けられたね。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
