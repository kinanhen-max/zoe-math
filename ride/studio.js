import {items,palettes} from './figure.js?v=22'

// Orthographic ellipsoid renderer. Intersect the camera ray with each surface,
// keeping the nearest shaded sample per pixel, including on software-only PCs.
let paintCache
export function studio(canvas,pose='closet'){
 const interactive=pose==='closet', riding=pose!=='stand'&&pose!=='walk'
 let walking=0,stride=0,gallopUntil=0,canter=0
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
 // Face paint is sampled on the visible hemisphere, even at a profile angle.
 // Coordinates are in the local tangent plane of the face, in model units.
 function paintFace(closed,kind){
   const art=document.createElement('canvas')
   art.width=816;art.height=744
   const c=art.getContext('2d')
   c.translate(408,372);c.scale(4,4)
   function oval(x,y,a,b,fill){
     c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=fill;c.fill()
   }
   function line(x,y,u,v,w,h,color,r){
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,w,h)
     c.lineCap='round';c.strokeStyle=color;c.lineWidth=r;c.stroke()
   }
   const ink='#351933'
   if(kind==='muzzle'){
     for(const s of [-1,1])oval(s*41,-15,8,13,'#a1526b')
     line(-25,24,0,49,25,24,'#9e3967',6)
     return c.getImageData(0,0,816,744).data
   }
   if(kind==='pony'){
     for(const s of [-1,1]){
       c.save();c.scale(s,1)
       oval(69,24,12,6,'#fa85ab')
       if(closed)line(46,-1,60,12,76,-2,ink,6)
       else{
         oval(59,-7,16,23,ink)
         oval(59,2,12,11,'#9962c6')
         oval(59,-9,13,17,'#2a133b')
         line(70,-15,78,-15,80,-23,ink,4)
         oval(59-s*5,-16,6,7,'white')
         oval(59+s*4,1,3,3,'white')
       }
       c.restore()
     }
     return c.getImageData(0,0,816,744).data
   }
   for(const s of [-1,1]){
     c.save();c.scale(s,1)
     oval(58,31,13,6,'#ff8e83')
     line(32,-19,44,-27,54,-19,'#622335',5)
     if(closed)line(26,10,41,23,56,8,ink,5)
     else{
       oval(41,8,15,20,ink)
       oval(41,15,11,11,'#904356')
       oval(41,6,12,15,'#2b183c')
       for(let j=0;j<2;j++)line(52,-1+j*6,59,1+j*6,62,-6+j*6,ink,3)
       oval(41-s*5,1,5,6,'white')
       oval(41+s*5,15,2.6,2.6,'#fff0ff')
     }
     c.restore()
   }
   oval(0,25,4,2.5,'#e78152')
   c.beginPath();c.moveTo(-17,40);c.quadraticCurveTo(0,44,17,40)
   c.bezierCurveTo(15,62,-15,62,-17,40);c.fillStyle=ink;c.fill()
   line(-10,43,0,46,10,43,'#fff9e9',3)
   oval(0,53,7,2.6,'#ff7396')
   return c.getImageData(0,0,816,744).data
 }
 const faces=paintCache??=( [paintFace(false),paintFace(true),paintFace(false,'pony'),paintFace(true,'pony'),paintFace(false,'muzzle')] )
 let face=false
 function oval(x,y,z,a,b,c,color){
   if(head){
     const dx=x,dy=y-220
     x=dx*Math.cos(headAngle)-dy*Math.sin(headAngle)
     y=220+dx*Math.sin(headAngle)+dy*Math.cos(headAngle)
   }
   x*=scale;y*=scale;z*=scale;a*=scale;b*=scale;c*=scale
   const yaw=angle+(riding&&g.board===23?(head ? .42 : .71):riding&&g.board>=15&&g.board<=19 ? .19 : 0)
   const C=Math.cos(yaw),S=Math.sin(yaw)
   const ca=head?Math.cos(headAngle):1,sa=head?Math.sin(headAngle):0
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
       if(face){
         const f=(i-X)*C-(d-Z)*S,front=(i-X)*S+(d-Z)*C
         if(front>0){
           const u=f/a*102,l=dy*93
           const ix=Math.floor(408+4*(u*ca+l*sa)),iy=Math.floor(372+4*(l*ca-u*sa))
           const at=(iy*816+ix)*4,tex=faces[face===4?4:face===2?2+Number(blink):Number(blink)]
           if(ix>=0&&ix<816&&tex[at+3]>100){
             depth[k]=d
             rgba[k*4]=tex[at];rgba[k*4+1]=tex[at+1];rgba[k*4+2]=tex[at+2];rgba[k*4+3]=255
             continue
           }
         }
       }
       shade(k,d,dx/r-m*v/t,dy/b,v/t,red,green,blue)
     }
   }
 }
 function shade(k,d,nx,ny,nz,red,green,blue){
   depth[k]=d
   const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-15)
   nx*=inv;ny*=inv;nz*=inv
   const light=.73+.35*(-nx*.45-ny*.64+nz*.6)
   const shine=Math.max(0,(-nx*.3-ny*.4+nz*.865-.91)*530)+Math.max(0,(nx-ny*.25-.7)*110)
   rgba[k*4]=red*light+shine+10;rgba[k*4+1]=green*light+shine;rgba[k*4+2]=blue*light+shine+9;rgba[k*4+3]=255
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
   function link(x,y,z,u,v,w,r,q,color){
     // Intersect a continuous sweep of spheres. End caps are included.
     const C=Math.cos(angle+.71),S=Math.sin(angle+.71)
     const ca=head?Math.cos(headAngle):1,sa=head?Math.sin(headAngle):0
   const X=W/2+scale*(x*C+z*S),Y=scale*y,Z=scale*(z*C-x*S)
     const dx=scale*((u-x)*C+(w-z)*S),dy=scale*(v-y),dz=scale*((w-z)*C-(u-x)*S)
     const R=r*scale,D=(q-r)*scale
     const A=dx*dx+dy*dy-D*D
     if(A<=.0001){e(x,y,z,r,r,r,color);e(u,v,w,q,q,q,color);return}
     const factor=dz/Math.sqrt(A*(A+dz*dz))
     const x0=Math.max(0,Math.floor(Math.min(X-R,X+dx-R-D))),x1=Math.min(W-1,Math.ceil(Math.max(X+R,X+dx+R+D)))
     const y0=Math.max(0,Math.floor(Math.min(Y-R,Y+dy-R-D))),y1=Math.min(H-1,Math.ceil(Math.max(Y+R,Y+dy+R+D)))
     const col=parseInt(color.slice(1),16)
     for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
       const px=i-X,py=j-Y,B=px*dx+py*dy+R*D
       const h=R*R-px*px-py*py+B*B/A
       if(h<=0)continue
       const t=Math.min(1,Math.max(0,B/A+factor*Math.sqrt(h)))
       const nx=px-t*dx,ny=py-t*dy,radius=R+D*t,z2=radius*radius-nx*nx-ny*ny
       if(z2<=0)continue
       const nz=Math.sqrt(z2),d=Z+dz*t+nz,k=j*W+i
       if(d>=depth[k])shade(k,d,nx,ny,nz,col>>16,col>>8&255,col&255)
     }
   }
   if(pony){
     const pearl='#fff8fe', plum='#642668', leather='#8b4084', hoof='#9758c8'
     const mane=['#ff619a','#c885ff','#72cfff','#45dec3']
     const sway=lean*12+wave*6+canter*12
     // Swept strands taper from the rump to the tips of the tail.
     for(let j=0;j<4;j++){
       const tuft=t=>[3+sway*t,322+11*j+67*t-31*Math.sin(t*6.2),-109-105*t]
       for(let k=0;k<25;k++){
         const t=k/25,u=(k+1)/25
         link(...tuft(t),...tuft(u),16-14*t*t,16-14*u*u,mane[j])
       }
     }
     for(const s of [-1,1])for(const end of [-1,1]){
       const x=34*s,z=82*end+10*s
       const gait=s*end*canter
       const knee=z+(end===1?3:-14)+gait*15
       const footZ=z+gait*30,raise=Math.max(0,gait)*20
       link(x,340,z,x,400,knee,23,15,pearl)
       link(x,397,knee,x,449-raise,footZ-3,15,12,pearl)
       e(x,450-raise,footZ-3,16,6,17,gold)
       e(x,461-raise,footZ,18,11,21,hoof)
       e(x,464-raise,footZ+13,14,5,10,'#d28ef4')
     }
     e(0,342,0,64,60,132,pearl)
     e(0,335,-74,60,57,65,pearl)
     e(0,336,76,58,59,57,pearl)
     // Blanket, saddle seat, cantle.
     e(0,321,-19,67,50,73,gold)
     e(0,317,-19,68,50,72,'#9851cd')
     e(0,288,-19,60,21,61,plum)
     e(0,273,-68,42,16,13,leather)
     link(0,329,80,0,226,122,51,39,pearl)
     for(let j=0;j<4;j++){
       for(const s of [-1,1])link(s*29,204+j*21,111-j*8,s*26,242+j*21,60-j*8,20,8,mane[j])
     }
     for(const s of [-1,1]){
       link(s*26,198,120,s*37,155+wave*6,115,15,4,pearl)
       link(s*27,187,131,s*35,163+wave*6,122,8,2,'#ff91b0')
     }
     face=2;e(0,216,141,54,55,57,pearl);face=false
     link(0,225,155,0,255,189,41,31,pearl)
     face=4;e(0,259,188,40,24,32,'#ffb9ce');face=false
     for(let j=0;j<38;j++){
       const r=13-j*.30
       e(0,176-j*1.74,162+j*.87,r,4,r,j%8<2?'#fff1ae':gold)
     }
     for(const s of [-1,1]){
       // Bit and reins run back to the rider's hands.
       link(s*39,259,184,s*54,223,133,4,4,leather)
       link(s*54,223,133,s*39,181,113,4,4,leather)
       e(s*41,257,184,6,7,7,gold)
       link(s*41,258,183,s*53,288,105,2.7,2.7,plum)
       link(s*53,288,105,s*45,262,49,2.7,2.7,plum)
     }
     for(let j=0;j<3;j++)link(-29+j*15,165,138,-13+j*14,191-j*6,190,15,6,mane[j])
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
   if(pose==="wild"){ctx.putImageData(frame,0,0);return}
   let off=!riding?0:g.board===14?-20:skates?0:-4
   function ball(x,y,z,a,b,c,col){
     if(pony)e(x*.76,275+(y-326)*.76,z*.76-21,a*.76,b*.76,c*.76,col)
     else e(x,y+off,z,a,b,c,col)
   }
   for(let s of [-1,1]){
     if(pony){
       // Hip to knee runs forward around the saddle, calf folds back.
       link(s*22,271,-20,s*70,317,13,22,17,dark)
       link(s*60,308,6,s*71,319,14,18,17,pink)
       link(s*71,321,14,s*75,363,-3,14,12,skin)
       e(s*75,358,-3,15,15,15,top)
       e(s*75,370,6,17,13,29,top)
       e(s*75,380,7,18,6,31,white)
       link(s*90,350,2,s*92,381,2,3,3,gold)
       link(s*92,381,2,s*60,381,2,3,3,gold)
       // Elbows stay close, with both hands on the reins.
       e(s*43,225,-17,19,20,21,top)
       link(s*44,229,-10,s*52,263,3,12,11,skin)
       link(s*52,263,3,s*45,262,48,11,10,skin)
       e(s*45,262,49,13,13,13,skin)
       e(s*39,254,54,7,7,7,skin)
       continue
     }
     const foot=s*(skates?43:riding?63:36),step=s*stride*33,up=Math.max(0,-s*stride)*11
     for(let i=0;i<=32;i++)ball(s*35+(foot-s*35)*i/32,349+i*(1.81-up/32),skates?s*12*i/32:step*i/32,17,19,18,skin)
     ball(s*35,340,0,26,27,28,dark)
     ball(s*35,351,0,25,11,28,pink)
     if(skates){
       // High-top quad skates. Local x points from heel to toe on each foot.
       // Forward follows the toes, across follows the wheel axles.
       const boot=(forward,y,across,length,height,width,color)=>
         ball(foot+across,y,s*12+forward,width,height,length,color)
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
   ball(0,139,-16,111,107,99,hair);face=true;ball(0,150,10,102,93,94,skin);face=false
   for(let s of [-1,1]){
     ball(s*98,168,4,17,23,17,skin);ball(s*102,186,12,7,8,7,gold)
     ball(s*97,126,24,15,43,22,hair)
     if(g.face===7){ball(s*43,156,107,39,33,8,gold);ball(s*43,156,111,35,29,9,dark);ball(s*43-10,145,119,10,4,2,'#b5bfff');ball(0,151,112,14,4,4,gold)}
   }
   ball(0,78,22,100,48,80,hair)
   for(let i=-3;i<=3;i++)ball(i*24,88+Math.abs(i)*6,79-i*i*3,30,26,23,hair)
   if(g.head===4){
     for(let i=0;i<5;i++)ball(-77+18*Math.cos(i*1.257),107+18*Math.sin(i*1.257),83,14,14,12,white)
     ball(-77,107,93,13,13,11,gold)
   }else if(g.head===5){
     for(let s of [-1,1])ball(-61+s*25,83,86,23,26,14,pink)
     ball(-61,83,93,14,15,12,gold)
   }else{
     ball(0,43,28,64,14,64,gold)
     for(let i=0;i<7;i++)ball(50*Math.cos(i*.898),27,28+51*Math.sin(i*.898),13,22,13,gold)
     ball(0,42,91,11,12,9,pink)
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
     stride=walking&&!still?Math.sin(time/78):pose==='travel'&&g?.board>=15&&g.board<=19&&!still?Math.sin(time/92)*.55:0
     canter=!still&&time<gallopUntil?Math.sin(time/78):0
     const active=canter!==0||wave>0||lean!==0||walking!==0||stride!==0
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
 return {gallop(){gallopUntil=performance.now()+640},walk(dir){walking=dir;target=dir?dir*1.18:.25;dirty=true},set(outfit){g=outfit;dirty=false;draw()},turn(s){target+=s*Math.PI/4},spin(){if(!still)target+=Math.PI*2}}
}
