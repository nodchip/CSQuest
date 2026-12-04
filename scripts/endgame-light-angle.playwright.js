async page=>{
  const results=[];
  for(const width of [390,1280]){
    const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
    const p=await context.newPage();
    const errors=[];
    p.on('pageerror',error=>errors.push(String(error)));
    p.setDefaultTimeout(5000);
    let stage='fixture';
    try{
      await p.goto(new URL('./',page.url()).href);
      const save=await p.evaluate(async()=>{
        const world=await import('./src/world-progress.js');
        const story=await import('./src/story-climax.js');
        return {place:'garden',program:['forward','forward'],executed:true,storyClimaxComplete:true,
          storyClimaxHistory:story.climaxSteps.map(step=>step.answer),
          completed:[...new Set([...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
            'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
            'guide-needs','guide-signs','garden-lightdot-positive','garden-lightdot-zero'])]};
      });
      await p.evaluate(value=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(value)),save);
      await p.reload();
      await p.locator('#continue').click();
      const openGroup=async()=>{
        await p.locator('#garden-open-quests').click();
        const group=p.getByRole('button',{name:/^光の矢印と向きを調べる/});
        while(!await group.count()){
          await p.getByRole('button',{name:'次の種類 →'}).click();
        }
        await group.click();
      };
      await openGroup();
      const quest=p.getByRole('button',{name:/光の角度を計算する/});
      if(await quest.count())throw Error('angle exercise unlocked early');
      stage='unlock';
      await p.getByRole('button',{name:/反対向きの光を探す/}).click();
      for(const action of ['ray:shadow','dot:-5','angle:greater']){
        await p.locator(`[data-lightdot-action="${action}"]`).click();
        if(await p.locator('#lightdot-next').count())await p.keyboard.press('Enter');
      }
      await p.locator('#open-result').click();
      await p.locator('#lightdot-finish').click();
      await p.locator('#lightdot-back').click();
      await openGroup();
      await quest.click();
      stage='answer and resume';
      const action=value=>p.locator(`[data-lightangle-action="${value}"]`);
      await action('dot:0').click();
      if(!await p.locator('#lightangle-feedback').evaluate(el=>el===document.activeElement && el.textContent.includes('成分'))){
        throw Error('correction feedback was not focused');
      }
      await action('dot:6').focus();
      await p.keyboard.press('Enter');
      await p.locator('#inline-quest-reason').waitFor();
      await p.keyboard.press('Enter');
      await p.reload();
      await p.locator('#continue').click();
      await action('length:6,5').click();
      if(!(await p.locator('#lightangle-feedback').innerText()).includes('それぞれの平方根')){
        throw Error('length feedback missing after resume');
      }
      await action('length:9,5').click();
      await p.keyboard.press('Enter');
      await p.getByText('候補の余弦を調べる',{exact:true}).click();
      if(!await p.getByText('26.6° の余弦は約 0.894',{exact:true}).isVisible())throw Error('cosine reference missing');
      for(const value of ['angle:26.6','dot:-2','length:4,2','angle:135.0','dot:0','length:9,2','angle:90.0',
        'dot:18','length:9,36','angle:0.0','dot:-18','length:9,36','angle:180.0',
        'dot:0','length:0,14','angle:undefined']){
        await action(value).click();
        if(await p.locator('#lightangle-next').count())await p.keyboard.press('Enter');
      }
      stage='completion';
      await p.locator('#inline-quest-reason').waitFor();
      await p.locator('#open-result').click();
      const dialog=p.locator('#success-dialog[open]');
      if(!await dialog.isVisible())throw Error('completion dialog missing');
      await dialog.getByRole('button',{name:'結果を見る'}).click();
      if(!await p.locator('#lightangle-step').evaluate(el=>el===document.activeElement))throw Error('lost result focus');
      if(await p.locator('details ol li').count()!==6)throw Error('result explanation missing');
      if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
      await p.locator('#lightangle-back').click();
      await p.reload();
      await p.locator('#continue').click();
      await openGroup();
      if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('lost completion');
      results.push({width,ok:errors.length===0,errors});
    }catch(error){
      results.push({width,ok:false,stage,error:String(error),errors});
    }finally{
      await context.close();
    }
  }
  return {ok:results.every(result=>result.ok),results};
}
