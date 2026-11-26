export function drawPercentageChart(report,{caption:description,ticks,series}){
 const document=report.ownerDocument;
 const figure=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
 const width=Math.min(480,Math.max(150,report.clientWidth-18)),height=164;
 canvas.width=width;
 canvas.height=height;
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const left=34,right=width-18,top=12,bottom=height-28;
 const x=value=>left+(right-left)*value,y=value=>bottom-(bottom-top)*value;
 ctx.fillStyle='#fbfbff';
 ctx.fillRect(0,0,width,height);
 ctx.font='11px system-ui, sans-serif';
 ctx.fillStyle='#26354c';
 ctx.strokeStyle='#c0ccd9';
 for(const value of [0,0.5,1]){
  ctx.fillText(String(value*100),6,y(value)+4);
  ctx.beginPath();ctx.moveTo(left,y(value));ctx.lineTo(right,y(value));ctx.stroke();
 }
 for(const [value,label] of ticks)ctx.fillText(String(label),x(value)-4,bottom+17);
 for(const {points,color,dash} of series){
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);
  ctx.beginPath();
  for(const [index,[horizontal,vertical]] of points.entries()){
   const draw=index===0?'moveTo':'lineTo';
   ctx[draw](x(horizontal),y(vertical));
  }
  ctx.stroke();
  for(const [horizontal,vertical] of points){
   ctx.beginPath();ctx.arc(x(horizontal),y(vertical),2.5,0,2*Math.PI);ctx.fill();
  }
 }
 figure.className='quest-percentage-chart';
 caption.textContent=description;
 figure.append(canvas,caption);
 report.querySelector('ol').before(figure);
}
