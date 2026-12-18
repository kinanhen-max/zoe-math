import {items,palettes} from './figure.js?v=22'

// Orthographic ellipsoid renderer. Intersect the camera ray with each surface,
// keeping the nearest shaded sample per pixel, including on software-only PCs.
export function studio(canvas,pose='closet'){
 const interactive=pose==='closet', riding=pose!=='stand'&&pose!=='walk'
 let walking=0,stride=0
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
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let wave=0,beat=0,lean=0,headAngle=0,head=false,started=null,gesturing=false
 function oval(x,y,z,a,b,c,color){
   if(head){
     const dx=x,dy=y-220
     x=dx*Math.cos(headAngle)-dy*Math.sin(headAngle)
     y=220+dx*Math.sin(headAngle)+dy*Math.cos(headAngle)
   }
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
   resolution(pose==='walk'?480:interactive?(moving?960:1440):(moving?576:960))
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
   const skates=riding&&g.board>=15&&g.board<=19
   const pony=riding&&g.board===23
   if(pony){
     const pearl='#fff7ff',mane=['#e950a5','#ba7afa','#6bcfff','#60ecc7']
     for(const side of [-1,1])for(const rear of [-1,1]){
       const x=side*82+rear*13,z=rear*35
       e(x,420,z,17,43,15,pearl);e(x,455,z,19,13,19,'#bf76ef')
       e(x,443,z,18,6,18,gold)
     }
     for(let j=0;j<4;j++)for(let k=0;k<15;k++)e(-102-6*k,360+j*9+Math.sin(k*.31)*19-k,2+j*4,19,11,12,mane[j])
     e(0,376,0,131,51,64,pearl);e(0,343,0,77,21,65,'#934cd0')
     e(109,327,0,42,69,45,pearl)
     for(let j=0;j<4;j++)e(87+5*j,274+j*22,0,25,38,53,mane[j])
     for(const side of [-1,1]){
       e(117,223,side*21,13,32,13,pearl);e(118,219,side*30,7,19,6,pink)
     }
     e(141,267,0,52,53,48,pearl)
     e(177,296,0,38,27,41,'#ffaeca')
     for(let j=0;j<18;j++)e(157+j*1.65,226-3.3*j,0,14-j*.74,6,14-j*.74,j%4?gold:'#fff4bd')
     for(const side of [-1,1]){
       e(146,266,side*46,10,blink?2:14,7,dark);if(!blink)e(149,261,side*52,4,4,3,white)
       e(192,291,side*35,4,4,4,'#ad517a')
       e(122,286,side*43,10,5,5,'#ff99b4')
     }
     e(127,232,0,32,13,41,mane[1])
   }else if(riding&&g.board===14){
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
     const foot=s*(pony?23:riding?63:36),step=s*stride*33,up=Math.max(0,-s*stride)*11
     for(let i=0;i<=32;i++)ball(s*35+(foot-s*35)*i/32,349+i*(1.81-up/32),pony?s*80*i/32:skates?s*9*i/32:step*i/32,17,19,18,skin)
     ball(s*35,340,0,26,27,28,dark)
     ball(s*35,351,0,25,11,28,pink)
     if(skates){
       // High-top quad skates. Local x points from heel to toe on each foot.
       const ankle=foot-s*9-4
       const boot=(x,y,z,a,b,c,color)=>ball(ankle+x,y,z+s*9,a,b,c,color)
       const violet=g.board===15?'#5740af':palette[2], ivory='#fff3d7'
       for(const x of [-10,32]){
         boot(x,436,0,7,10,20,violet)
         for(const side of [-1,1]){
           const z=side*13, rubber=palette[x<0?1:2]
           boot(x,448,z,14,14,10,rubber)
           boot(x,448,z+side*9,7,7,3,ivory)
           boot(x,448,z+side*11,3,3,2,violet)
         }
       }
       boot(12,430,0,41,6,23,violet)
       boot(13,425,0,44,7,25,ivory)
       boot(0,401,0,24,28,23,deck)
       boot(16,412,0,39,15,24,deck)
       boot(43,416,0,11,8,19,ivory)
       boot(0,380,0,24,9,24,violet)
       boot(0,376,0,24,7,24,ivory)
       boot(0,385,0,25,5,25,palette[1])
       if(g.board>15)for(let d of [-1,1]){
         boot(0,403,24*d,10,10,3,ivory)
         for(let j=0;j<g.board-13;j++)boot(-6+4*j,402+4*Math.sin(j*2),27*d,3,3,2,g.board===19?gold:deck)
       }
       for(let j=0;j<3;j++) boot(19+5*j,390+6*j,0,5,3,22,ivory)
       for(const side of [-1,1]){
         boot(-5,402,side*22,9,9,3,ivory)
         boot(-5,402,side*25,5,5,2,pink)
       }
     }else if(pony){
       ball(foot,408,s*82,27,20,20,top);ball(foot,420,s*82,29,8,21,white)
     }else{
       ball(foot,411-up,8+step,27,22,39,top)
       ball(foot,425-up,8+step,28,9,40,white)
       for(let k=0;k<3;k++)ball(foot,396+k*3-up,24+k*5+step,13,3,4,white)
     }
     // Shoulder, elbow and wrist move on fixed-length arcs.
     const lift=s===1?wave:0, glide=pose==='travel'
     const shoulder=(glide?.42:1.05)-lift*.95+s*lean*.24
     const elbow=(glide?-.26:.93)-lift*(glide?.68:2.05)+lift*beat*.36+s*lean*.32
     const ex=54+46*Math.cos(shoulder),ey=263+46*Math.sin(shoulder)
     const wx=ex+47*Math.cos(elbow),wy=ey+47*Math.sin(elbow)
     function limb(x1,y1,z1,x2,y2,z2,r){
       for(let i=0;i<=30;i++){
         const f=i/30
         ball(s*(x1+(x2-x1)*f),y1+(y2-y1)*f,z1+(z2-z1)*f,r,r,r,skin)
       }
     }
     limb(54,263,0,ex,ey,4-step*.55,15)
     limb(ex,ey,4-step*.55,wx,wy,13-step,13)
     const hand=(along,across,z,r)=>ball(s*(wx+along*Math.cos(elbow)-across*Math.sin(elbow)),wy+along*Math.sin(elbow)+across*Math.cos(elbow),z-step,r,r,r,skin)
     hand(4,0,14,15)
     hand(4,-12,21,7)
     for(let i=-1;i<=1;i++)hand(15-Math.abs(i)*2,i*(7+lift*2),14,6)
     ball(s*55,262,0,24,26,26,top)
   }
   ball(0,326,0,58,29,45,dark);ball(0,315,0,60,16,47,pink)
   ball(0,278,0,62,54,49,top);ball(0,280,47,15,15,5,white);ball(0,279,51,10,10,4,gold)
   ball(0,226,0,26,20,26,skin)
   head=true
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
   head=false
   ctx.putImageData(frame,0,0)
 }
 function tick(time){
   if(!canvas.isConnected)return
   if(pose==='walk'&&canvas.parentNode.hidden){requestAnimationFrame(tick);return}
   if(started===null)started=time
   if(time-last>32){
     const spinning=drag!==null||Math.abs(target-angle)>.001
     if(spinning)started=time
     const elapsed=time-started,phase=elapsed%10600
     const pulse=(offset,length)=>{
       const t=(phase-offset)/length
       return t>0&&t<1?Math.sin(Math.PI*t)**2:0
     }
     const closed=!still&&elapsed%3700>3570
     wave=still?0:pulse(1850,1850)
     beat=Math.sin((phase-1850)*Math.PI/260)
     lean=still?0:pulse(6250,2200)*Math.sin((phase-6250)*Math.PI/1100)
     headAngle=-.085*wave+.17*lean
     stride=walking&&!still?Math.sin(time/67):0
     const active=wave>0||lean!==0||walking!==0
     if(dirty||spinning||closed!==blink||active||gesturing){
       angle+=drag===null?(target-angle)*.2:target-angle
       if(Math.abs(target-angle)<.001)angle=target
       blink=closed
       gesturing=active||drag!==null||angle!==target
       draw(gesturing)
       dirty=false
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
 return {walk(dir){walking=dir;target=dir?dir*1.18:.25;dirty=true},set(outfit){g=outfit;dirty=false;draw()},turn(s){target+=s*Math.PI/4},spin(){if(!still)target+=Math.PI*2}}
}
