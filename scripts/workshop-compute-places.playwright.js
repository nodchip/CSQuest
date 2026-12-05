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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-confirmed-parcels','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/複数の作業を同時に進める/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-compute-places",lesson="クラウドの伸縮は需要に応じて資源を変えます",trials=[[[["job:road","run"],"必要な仕事ができない"],[["job:counter","run"],"仕事を引き受けられるか 引き受けられる"],[["job:compute","station:studios","run"],"仕事を引き受けられるか 引き受けられる"],[["job:phase","station:mirror","run"],"仕事を引き受けられるか 引き受けられる"],[["job:road","station:lantern","run"],"仕事を引き受けられるか 引き受けられる"]],[[["run"],"待っている仕事 1件"],[["staff:two","run"],"待っている仕事 0件"],[["load:seven","staff:three","run"],"待っている仕事 0件"],[["load:two","run"],"戻せる係 2人"],[["staff:one","run"],"戻せる係 0人"]],[[["run"],"全体が終わる時点 12刻目"],[["people:two","run"],"全体が終わる時点 10刻目"],[["place:far","run"],"全体が終わる時点 13刻目"]],[[["run"],"丸の印 50%、角の印 50%"],[["way:again","run"],"丸の印 100%、角の印 0%"],[["way:turn","run"],"丸の印 0%、角の印 100%"]],[[["link:outage","run"],"点灯した回数 1回"],[["rule:nearby","run"],"まだ知らせていない回数 2回"],[["link:restored","run"],"知らせた回数 3回、まだ知らせていない回数 0回"]]];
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
   const explanations=["受付なら人を増やせる場所、測量なら結果を合わせられる場所が役立ちます","4件に1人では1件残ります","1人なら準備4刻と計測8刻です","一度分けてすぐ見ると、丸と角は半々です","離れた受付の指示が必要だと、つながらない間は灯りをともせません"];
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
   const art=p.locator('img[src$="result-workshop-compute-places.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("どこで何をするか決めたから、離れた受付から返事がない間も道を照らせるね。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
