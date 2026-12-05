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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/知らせが人に届く条件を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-accessible-services group missing');
   };
   const id="guide-accessible-services",lesson="アクセシビリティを評価する際は、入力、言葉、画面幅、認知や支援技術を分けて試します",trials=[[[["run"],"次の説明が札の外に隠れた"],[["visitor:keys","run"],"「申し込む」にたどり着けない"],[["visitor:audio","run"],"申し込みが済んだか聞こえない"],[["visitor:newWords","run"],"言い回しで止まった"]],[[["run"],"4.4781"],[["ink:dark","run"],"4.5422"],[["ink:old","letters:large","run"],"目安を満たした"],[["ink:soft","run"],"目安に届かなかった"]],[[["run"],"最後の行まで読めた"],[["visitor:keys","run"],"「申し込む」にたどり着けない"],[["change:keys","run"],"申し込みの札にたどり着けた"],[["change:audio","visitor:audio","run"],"申し込みが済んだと聞こえた"],[["change:newWords","visitor:newWords","run"],"身近な言葉で手順が分かった"]],[[["run"],"この手引きには書かれていない"],[["book:ordinance","run"],"東の市で公の受付が備える範囲"],[["town:west","run"],"西の市で公の受付が備える範囲"]],[[["run"],"届かない"],[["invitation:letter","run"],"提案した人にはまだ分からない"],[["invitation:follow","run"],"返事を受け取り、試して確かめられた"]],[[["visit:cannot","run"],"札以外の連絡先が見つからない"],[["desk:help","run"],"別の受付がない"],[["desk:route","run"],"受付まで進める"],[["visit:read","run"],"受付まで進める"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if((await p.locator('#app').innerText()).includes('WCAG'))throw Error('real-world standards appear before the lesson');
   let firstInk;
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["文字を大きくした人は説明が途中で隠れ、鍵で順に進む人は申し込みの札に届きません","4.4781を小数1桁に丸めると4.5に見えますが、普通の字で見る元の値は4.5より小さいため届きません","折り返しで大きな文字を最後まで読めても、鍵で申し込むための順が変わるわけではありません","文字や入力をどう試すかは共通の手引きで分かります","昼の集まりだけでは来られない人の提案が届きません","文や対面で困ったことを伝えられても、申し込みを代わりに受ける方法がなければ手続きは終わりません"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===1&&j<2){
      const ink=await p.locator('#experiment-picture canvas').evaluate(canvas=>canvas.toDataURL());
      if(j===0)firstInk=ink;
      else if(ink===firstInk)throw Error('changing the ink did not change the drawing');
     }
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
   const art=p.locator('img[src$="result-guide-accessible-services.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("読める札を作っても、申し込みの最後まで進めるかは人によって違いましたね。困ったときの連絡先と、窓口でも頼めることを書いておきます。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
