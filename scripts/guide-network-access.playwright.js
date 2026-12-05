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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/町の決まりと参加の方法を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-network-access group missing');
   };
   const id="guide-network-access",lesson="デジタル格差",trials=[
    [
     [["run"],"控えに載った町の割合 82％、控えに載った村の割合 56％、町から村を引いた差 26ポイント"],
     [["sample:winter","run"],"町から村を引いた差 27ポイント"],
     [["sample:ferry","run"],"町から村を引いた差 6ポイント"],
    ],
    [
     [["run"],"相談を申し込めた人 エダ、申し込めなかった人 シキ・ナズ・カノ"],
     [["scheme:help","run"],"相談を申し込めた人 エダ・シキ・ナズ、申し込めなかった人 カノ"],
     [["scheme:full","run"],"相談を申し込めた人 エダ・シキ・ナズ・カノ、申し込めなかった人 なし"],
    ],
    [
     [["run"],"学び舎に申し込むエダとナズ 1人、支援の窓口に相談するシキ 窓口へ行けなかった"],
     [["scheme:help","run"],"学び舎に申し込むエダとナズ 2人、支援の窓口に相談するシキ 届いた"],
     [["scheme:full","run"],"町へ意見を託すカノ 託せた"],
    ],
    [
     [["run"],"遠くから使う写し台を貸す 貸し台の工房、実際にある相談先 3か所"],
     [["organizers:bundled","run"],"遠くから使う写し台を貸す 伝令組合、実際にある相談先 1か所"],
    ],
    [
     [["run"],"別の伝令へ渡せた控え 0、町の木の掲示 閉鎖を読めない"],
     [["record:shared","run"],"別の伝令へ渡せた控え 4、町の木の掲示 閉鎖を読めない"],
     [["board:onsite","run"],"町の木の掲示 閉鎖を読める、町の窓口に来られない人への知らせ 別の伝令から届く"],
    ],
    [
     [["run"],"村で町の知らせを読む 読めない、村から町へ意見を届ける 届かない"],
     [["route:news","run"],"村で町の知らせを読む 読める、村から町へ意見を届ける 届かない"],
     [["route:reply","run"],"村で町の知らせを読む 読める、村から町へ意見を届ける 届けられる"],
    ],
    [
     [["run"],"町の知らせを読めた人 1人、事情に合わせて意見を送れた人 1人"],
     [["scheme:desk","run"],"町の知らせを読めた人 4人、事情に合わせて意見を送れた人 3人"],
     [["scheme:private","run"],"町の知らせを読めた人 4人、事情に合わせて意見を送れた人 4人、まだ意見を届けられない人 なし"],
    ],
   ];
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
   const explanations=["三地域の控えの差は82％と56％の26ポイント、冬に道が閉じる地域では27ポイント、渡し場の地域では6ポイントです","道を通しても、料金や時刻が合わない人は窓口を使えません","道だけでは学び舎の二人のうち一人しか申し込めず、シキの相談も届きません","一つの組が三つを引き受けると、どの決め事も同じ組が相談先になります","別の係が読めない控えでは、控えが残っていても連絡を引き継げません","町から村への便だけなら知らせは届きますが、村から意見を運ぶ道がありません","伝令と窓口があれば四人とも知らせを読めますが、相談が人に見えると一人は意見を出せません"];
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
   const art=p.locator('img[src$="result-guide-network-access.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
