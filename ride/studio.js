import {items,palettes} from './figure.js?v=18'

// Orthographic ellipsoid renderer. Intersect the camera ray with each surface,
// keeping the nearest shaded sample per pixel, including on software-only PCs.
export function studio(canvas,pose='closet'){
 const interactive=pose==='closet', riding=pose!=='stand'
 const ctx=canvas.getContext('2d')
 // Render beyond the displayed size for clean silhouettes on Retina screens.
 // Reuse the smaller rotation buffer until the view settles.
 const sizes=new Map()
 let W,H,frame,rgba,depth,scale
 function resolution(side){
   if(W===side)return
   W=H=side;scale=W/480
   canvas.width=W;canvas.height=H
   if(!sizes.has(W))sizes.set(W,{frame:ctx.createImageData(W,H),depth:new Float32Array(W*H)})
   ;({frame,depth}=sizes.get(W))
   rgba=frame.data
 }
 let angle=.32,target=.32,g,drag=null,dirty=true,last=0,blink=false
 function oval(x,y,z,a,b,c,color){
   x*=scale;y*=scale;z*=scale;a*=scale;b*=scale;c*=scale
   const C=Math.cos(angle),S=Math.sin(angle)
   const X=W/2+x*C+z*S,Y=y,Z=z*C-x*S
   const r=Math.hypot(a*C,c*S),m=(c*c-a*a)*S*C/(r*r),t=a*c/r
   const lo=Math.max(0,Math.ceil(X-r)),hi=Math.min(W-1,Math.floor(X+r))
   const col=parseInt(color.slice(1),16),red=col>>16,green=col>>8&255,blue=col&255
   for(let j=Math.max(0,Math.ceil(Y-b));j<=Math.min(H-1,Y+b);j++){
     const dy=(j-Y)/b,f=1-dy*dy
     for(let i=lo;i<=hi;i++){
       let dx=(i-X)/r,h=f-dx*dx
       if(h<=0)continue
       const v=Math.sqrt(h),d=Z+m*(i-X)+t*v,k=j*W+i
       if(d<depth[k])continue
       depth[k]=d
       let nz=v/t,nx=dx/r-m*nz,ny=dy/b
       const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
       nx*=inv;ny*=inv;nz*=inv
       let light=.73+.35*(-nx*.45-ny*.64+nz*.6)
       let shine=Math.max(0,(-nx*.3-ny*.4+nz*.865-.91)*530)+Math.max(0,(nx-ny*.25-.7)*110)
       rgba[k*4]=red*light+shine+10;rgba[k*4+1]=green*light+shine;rgba[k*4+2]=blue*light+shine+9;rgba[k*4+3]=255
     }
   }
 }
 function draw(moving=false){
   resolution(interactive?(moving?768:1440):960)
   depth.fill(-999);rgba.fill(0)
   const skin='#ffc18a',hair='#622335',pink='#ff4376',gold='#ffbe29',dark='#291739',white='#ffffff',top=items[g.top][4],deck=items[g.board][4]
   const e=oval
   const palette=palettes[g.wheels?.[g.board]??0]
   function wheel(x,y,z,size,side,index){
     const color=palette[index]
     e(x,y,z,size,size,size*.78,color)
     e(x,y,z+side*size*.68,size*.59,size*.59,size*.2,white)
     e(x,y,z+side*size*.84,size*.34,size*.34,size*.13,dark)
     e(x-size*.1,y-size*.1,z+side*size*.95,size*.12,size*.12,size*.05,'#c6eaff')
   }
   // Exactly one mode is drawn. A fitting has no pedestal behind the wheels.
   const skates=riding&&g.board===15
   if(riding&&g.board===14){
     for(let i of [-1,1])for(let j of [-1,1]){
       e(i*97,432,j*29,12,16,10,dark)
       wheel(i*97,448,j*29,20,j,i<0?1:2)
     }
     e(0,424,0,148,10,48,dark)
     e(0,419,0,150,8,49,deck)
     for(let i of [-1,1])for(let k=0;k<=14;k++){
       e(i*(126+k*2),419-k*.8,0,9,7,34-k,deck)
     }
   }else if(riding&&!skates){
     e(0,445,0,212,14,65,pink)
     e(0,438,0,214,12,66,deck)
     e(0,438,57,125,4,11,'#ff8d40')
   }
   let off=!riding?0:g.board===14?-20:skates?0:-4
   function ball(x,y,z,a,b,c,col){e(x,y+off,z,a,b,c,col)}
   for(let s of [-1,1]){
     const foot=s*(riding?63:36)
     for(let i=0;i<=32;i++)ball(s*35+(foot-s*35)*i/32,349+i*1.81,0,17,19,18,skin)
     ball(s*35,340,0,26,27,28,dark)
     ball(s*35,351,0,25,11,28,pink)
     ball(foot,411,8,27,22,39,skates?deck:top)
     ball(foot,425,8,28,9,40,white)
     for(let k=0;k<3;k++)ball(foot,396+k*3,24+k*5,13,3,4,white)
     if(skates){
       ball(foot,392,2,24,24,26,deck)
       ball(foot,378,1,24,8,27,palette[1])
       ball(foot,433,7,31,6,37,dark)
       for(let j of [-1,1])for(let k of [-1,1])wheel(foot+k*18,448,8+j*24,15,j,k<0?1:2)
     }
     const reach=riding?145:102, palm=riding?258-s*24:324
     for(let i=0;i<=54;i++)ball(s*(54+(reach-54)*i/54),265+(palm-265)*i/54,0,15,16,16,skin)
     ball(s*reach,palm,0,19,17,17,skin);ball(s*(reach-5),palm-12,12,11,12,10,skin)
     ball(s*55,262,0,24,26,26,top)
   }
   ball(0,326,0,58,29,45,dark);ball(0,315,0,60,16,47,pink)
   ball(0,278,0,62,54,49,top);ball(0,280,47,15,15,5,white);ball(0,279,51,10,10,4,gold)
   ball(0,226,0,26,20,26,skin)
   if(g.hair===11){
     ball(0,87,-98,37,27,36,pink)
     ball(0,132,-134,64,87,48,hair);ball(0,192,-150,55,61,37,hair)
   }else if(g.hair===13){
     for(let i=0;i<8;i++)ball((i%2-.5)*20,128+i*27,-107-i*3,39-i*2,31,30,hair)
     ball(0,335,-130,24,13,23,pink)
   }else for(let s of [-1,1]){ball(s*92,79,-20,38,36,43,pink);ball(s*103,59,-22,41,38,42,hair)}
   ball(0,139,-16,111,107,99,hair);ball(0,150,10,102,93,94,skin)
   for(let s of [-1,1]){
     ball(s*98,168,4,17,23,17,skin);ball(s*102,186,12,7,8,7,gold)
     ball(s*97,126,24,15,43,22,hair)
     ball(s*42,158,95,17,blink?2:22,10,dark)
     if(!blink){
       ball(s*42,165,103,11,10,3,'#723249')
       ball(s*42,156,104,10,13,4,'#21142d')
       ball(s*42-5,149,108,6,7,4,white)
       ball(s*42+5,165,107,3,3,2,white)
       for(let k=0;k<8;k++)ball(s*(54+k),147-k*.7,100,2.3,2.3,2.3,dark)
     }
     ball(s*60,185,78,14,7,6,'#ff8076')
     for(let i=-12;i<=12;i++)ball(s*(41+i),127+.034*i*i,93,3,2.5,4,hair)
     if(g.face===7){ball(s*43,156,107,39,33,8,gold);ball(s*43,156,111,35,29,9,dark);ball(s*43-10,145,119,10,4,2,'#b5bfff');ball(0,151,112,14,4,4,gold)}
   }
   ball(0,198,92,17,11,5,dark);ball(0,193,96,15,4,3,white);ball(0,203,96,9,4,2,pink)
   ball(0,176,103,6,5,5,'#ffae79')
   ball(0,78,22,100,48,80,hair)
   for(let i=-3;i<=3;i++)ball(i*24,88+Math.abs(i)*6,79-i*i*3,30,26,23,hair)
   if(g.head===4){
     for(let i=0;i<5;i++)ball(-77+18*Math.cos(i*1.257),107+18*Math.sin(i*1.257),83,14,14,12,white)
     ball(-77,107,93,13,13,11,gold)
   }else if(g.head===5){
     for(let s of [-1,1])ball(-61+s*25,83,86,23,26,14,pink)
     ball(-61,83,93,14,15,12,gold)
   }else{
     e(0,43,28,64,14,64,gold)
     for(let i=0;i<7;i++)e(50*Math.cos(i*.898),27,28+51*Math.sin(i*.898),13,22,13,gold)
     e(0,42,91,11,12,9,pink)
   }
   ctx.putImageData(frame,0,0)
 }
 function tick(time){
   if(!canvas.isConnected)return
   if(time-last>30){
     let closed=time%3900<115
     if(dirty||Math.abs(target-angle)>.001||closed!==blink||interactive&&W===768&&drag===null){
       angle+=drag===null?(target-angle)*.19:target-angle
       blink=closed;draw(drag!==null||Math.abs(target-angle)>.001);dirty=false
     }
     last=time
   }
   requestAnimationFrame(tick)
 }
 if(interactive){
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;target=angle}
 canvas.onpointermove=e=>{if(drag!==null){target+=(e.clientX-drag)*.016;drag=e.clientX}}
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null
 }
 requestAnimationFrame(tick)
 return {set(outfit){g=outfit;dirty=false;draw()},turn(s){target+=s*Math.PI/4},spin(){target+=Math.PI*2}}
}
