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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/配達の条件と推論を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('loan logic group missing');
   };
   const id="garden-loan-logic",lesson="『すべての袋は、乾いていて札があれば貸せる』は、乾くをP、札をQ、貸せるをLとして ∀x ((P(x) ∧ Q(x)) → L(x)) と表せます",trials=[[[["run"],"白い袋 貸せないと答えた"],[["rule:some","run"],"白い袋 貸せると答えた"]],[[["run"],"台に出せたか 出せた"],[["before:reserve","run"],"予定を決められない"],[["before:prepare","after:reserve","run"],"受取口に届ける予定か 届ける予定"]],[[["run"],"そろっていなかったと分かる"],[["lid:closed","run"],"道具がそろうとは限らない"]],[[["run"],"箱の決まりに合うか 合う"],[["sample:gap","run"],"閉まっていても道具が足りない箱がある"],[["sample:stuck","run"],"箱の決まりに合うか 合わない"],[["sample:unpacked","run"],"箱の決まりに合うか 合う"]],[[["run"],"この袋を貸せる"],[["bag:white","run"],"この袋だけでは貸せる見本にならない"],[["bag:green","run"],"札があるか はい"]],[[["run"],"乾いた袋 1個、札がある袋 1個"],[["check:same","run"],"両方そろう袋 0個"]],[[["run"],"乾いたかを先に確かめる"],[["evidence:dry","run"],"貸せるか 貸せる"],[["evidence:wet","run"],"乾くまで貸さない"]]];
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
   const explanations=["両方を確かめれば青だけを貸せます","整っているなら、まず台に出せるという決まりを使えます","閉まらなければ、全てそろっていれば閉まるという決まりから、道具が足りなかったと分かります","道具が足りなくても閉まる箱は、もとの決まりには反しませんが、閉まれば全てあるという逆向きの決まりを破ります","白は乾いても札がなく、緑は札があっても濡れています","乾いた袋と札の付いた袋はそれぞれ一つありますが、別の袋です","札があっても乾き具合が分からない間はまだ貸せません"];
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
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-loan-logic.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("乾いた袋も札のある袋もあったけれど、同じ袋で両方見つかるかを調べる必要があったね。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
