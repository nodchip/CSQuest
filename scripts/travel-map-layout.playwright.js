async page=>{
 const results=[];
 const url=new URL('./',page.url()).href;
 const viewports=[{width:1280,height:800},{width:900,height:700},{width:390,height:844}];
 for(const viewport of viewports){
  const mobile=viewport.width<760;
  const context=await page.context().browser().newContext({viewport,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(7000);
  p.on('pageerror',error=>errors.push(error.message));
  const check=(ok,message)=>{if(!ok)throw new Error(message);};
  let stage='seed';
  try{
   await p.goto(url);
   const [seed,storyClimaxHistory]=await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
    return [{place:'river',program:['forward','forward'],executed:true,completed,storyHeard:storyRegions},climaxSteps.map(step=>step.answer)];
   });
   const map=p.locator('.travel-map'),frame=p.locator('.travel-frame'),window=p.locator('.travel-window');
   const inButton=p.locator('#travel-zoom-in'),outButton=p.locator('#travel-zoom-out');
   const dismissNotices=async(destination)=>{
    const notice=p.locator('#story-conversation-next, #unlock-continue').first();
    for(let i=0;i<5;i++){
     await destination.or(notice).first().waitFor();
     if(await destination.isVisible())return;
     await notice.click();
    }
    await destination.waitFor();
   };
   const readLayout=()=>map.evaluate(async node=>{
    const viewport=node.closest('.travel-window');
    const terrains=await Promise.all([...node.querySelectorAll('.travel-terrain')].map(async terrain=>{
     const img=terrain.querySelector('picture img');
     await img.decode();
     const {width,height}=img.getBoundingClientRect();
     const box=terrain.getBoundingClientRect();
     const inside=[...terrain.querySelectorAll('[data-travel-place]')].every(pin=>{
      const rect=pin.getBoundingClientRect();
      return rect.x>=box.x-.5&&rect.y>=box.y-.5&&rect.right<=box.right+.5&&rect.bottom<=box.bottom+.5;
     });
     return {file:new URL(img.currentSrc).pathname.split('/').at(-1),width,height,inside,
      naturalRatio:img.naturalWidth/img.naturalHeight,rendersAt:img.ownerDocument.defaultView.getComputedStyle(img).objectFit};
    }));
    const {width,height}=node.getBoundingClientRect();
    return {width,height,terrains,scrollX:viewport.scrollWidth-viewport.clientWidth,scrollY:viewport.scrollHeight-viewport.clientHeight};
   });
   for(const expanded of [false,true]){
    stage=expanded?'expanded':'mainland';
    await p.evaluate(record=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(record)),
     {...seed,...(expanded?{storyClimaxComplete:true,storyClimaxHistory}:{})});
    await p.reload();
    await p.locator('#continue').click();
    await dismissNotices(p.locator('#travel'));
    await p.locator('#travel').click();
    await map.waitFor();
    const ids=await map.locator('[data-travel-place]').evaluateAll(pins=>pins.map(pin=>pin.dataset.travelPlace));
    check(ids.length===(expanded?16:12),`Unexpected destinations: ${ids.join(', ')}`);
    const files=[mobile?'travel-terrain-mobile.webp':'travel-terrain.webp'];
    if(expanded)files.push(mobile?'travel-island.webp':'travel-island-desktop.webp');
    const firstFrame=await frame.boundingBox();
    let base;
    for(const zoom of [1,1.5,2]){
     stage=`${expanded?'expanded':'mainland'} ${zoom*100}%`;
     if(zoom>1)await inButton.click();
     const layout=await readLayout();
     base??=layout;
     check(layout.terrains.length===files.length,'Unexpected number of terrain panels');
     check(Math.abs(layout.width-base.width*zoom)<1&&Math.abs(layout.height-base.height*zoom)<1,'Zoom scales the two axes differently');
     for(const [index,tile] of layout.terrains.entries()){
      check(tile.file===files[index],`Wrong responsive artwork: ${tile.file}`);
      check(Math.abs(tile.width/tile.height-tile.naturalRatio)<.004&&tile.rendersAt==='contain',`Artwork stretches: ${tile.file}`);
      check(Math.abs(tile.width-base.terrains[index].width*zoom)<1&&Math.abs(tile.height-base.terrains[index].height*zoom)<1,'Terrain zoom differs from map zoom');
      check(tile.inside,`A pin extends beyond ${tile.file}`);
     }
     check(zoom===1?(layout.scrollX===0&&layout.scrollY<=1):(layout.scrollX>0&&layout.scrollY>0),'Unexpected map scrolling');
     for(const id of ids){
      const pin=map.locator(`[data-travel-place="${id}"]`);
      if(mobile)await pin.tap();else await pin.click();
      check((await pin.getAttribute('aria-pressed'))==='true'&&(await p.locator('#travel-list').inputValue())===id,`Cannot select ${id}`);
     }
     if(zoom===1&&!mobile){
      await p.locator('#travel-list').selectOption('harbor');
      const depart=await p.locator('#travel-depart').boundingBox();
      check(firstFrame.y+firstFrame.height<=viewport.height&&depart.y+depart.height<=viewport.height,'Map or travel button is below the first screen');
     }
    }
    await outButton.click();
    await outButton.click();
    const offset=await window.evaluate(node=>[node.scrollLeft,node.scrollTop]);
    check(offset.every(value=>value===0)&&await outButton.isDisabled(),'Map did not reset to the overview');
    const destination=expanded?'garden':'harbor';
    await p.locator('#travel-list').selectOption(destination);
    await p.locator('#travel-depart').click();
    await dismissNotices(p.getByRole('heading',{level:1,name:expanded?'星読みの庭園':'風の港町'}));
   }
   results.push({viewport,ok:errors.length===0,errors});
  }catch(error){results.push({viewport,ok:false,stage,error:error.message,errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
