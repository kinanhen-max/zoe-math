from fixture import route
from playwright.sync_api import sync_playwright
import sys,os
w=int(sys.argv[1]);h={390:664,375:812,1280:800,1440:900}[w]; mobile=w<500
dest=f'/tmp/wave{w}';os.makedirs(dest,exist_ok=True);errors=[]
with sync_playwright() as p:
 br=p.webkit.launch()
 page=br.new_page(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 page.route('**/*',route)
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 page.add_init_script("""const delay=window.setTimeout;window.setTimeout=(f,t,...a)=>delay(f,t===960||t===1700?110:t,...a);const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>raf(t=>f(t*3))""")
 page.goto('https://repo.test/preview-v2/');page.set_default_timeout(5500)
 page.wait_for_selector('.poster');page.evaluate("document.fonts.ready")
 def check(n,photo=False):
  bad=page.evaluate("""()=>{
 const els=[...document.querySelectorAll("button,header strong,.eq,.coach,.bar,h2,aside,.blocks,.breakdown,.atlas,.intro,.poster h1,.song p,.staff")]
 const issues=[]
 if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)issues.push('overflow')
 els.forEach((e,i)=>{
 let r=e.getBoundingClientRect(),id=e.dataset.k||e.className||e.tagName
 if(r.x<-.2||r.y<-.2||r.right>innerWidth+.2||r.bottom>innerHeight+.2||e.tagName==='BUTTON'&&(r.width<43.98||r.height<43.98))issues.push([id,r.width,r.height,r.x,r.y])
 for (let j=i+1;j<els.length;j++){
 let f=els[j],b=f.getBoundingClientRect()
 if(e.contains(f)||f.contains(e)||e.closest('.piano')&&f.closest('.piano'))continue
 if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>.5&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>.5)issues.push([id,f.dataset.k||f.className||f.tagName])
 }
 })
 return issues}""")
  if bad: print(n,bad[:4]);errors.append(n)
  if photo:page.screenshot(path=f'{dest}/{n}.png')
 def press(k,real=False):
  b=page.locator(f'[data-k="{k}"]')
  if real:b.tap() if mobile else b.click()
  else:b.evaluate('x=>x.click()')
 def pos():
  return page.evaluate('''()=>[...document.querySelectorAll("article,.model,.eq,.coach,aside,aside button,.cube")].map(e=>e.getBoundingClientRect().toJSON())''')
 def answer(n):
  if mobile:
   for d in str(n):press(d)
   press('ok')
  else:page.keyboard.type(str(n));page.keyboard.press('Enter')
 def wait(): page.wait_for_timeout(160)
 check('home',True)
 press('ride',True)
 qs=page.evaluate("""async()=>{const m=await import('./stories.js');return [...m.rows,m.bonus]}""")
 for i,chapter in enumerate(qs):
  print('chapter',i)
  for j,row in enumerate(chapter):
   name=str(i)+str(j)
   if i<6:
    page.wait_for_selector('.target')
    if j==0:
     check(name+'ride',True)
     if mobile:
      press('up',True)
     else:
      page.keyboard.down('ArrowRight');page.keyboard.press('ArrowUp');page.wait_for_timeout(75);page.keyboard.up('ArrowRight')
    press('target')
   page.wait_for_selector('.quiz');check(name,True)
   a,b=row[1:3]
   if j==0:
    orig=pos()
    if max(a,a+b)<=20:
     press('cube0',True);assert orig==pos()
     press('cube0');press('cube9');press('reset')
    else:press('minus' if b>0 else 'plus',True)
    press('hint');check(name+'hint',True);press('hint');check(name+'help',True)
    assert orig==pos()
    answer(0);check(name+'wrong',True)
    if max(a,a+b)>20 and b%10:answer(a+int(b/10)*10);wait()
   answer(a+b);wait()
   if len(row)==6:
    check(name+'b',True);answer(a+b+row[4]);wait()
   if j==1 and i<6:
    page.reload();page.wait_for_selector('.poster');press('ride')
  if i<6:
   page.wait_for_selector('.card');check(str(i)+'prize',True)
   if i<5:press('next');check(str(i)+'intro',True);press('enter')
   else:press('surf');check('surf',True);press('end');press('map');check('final',True);press('extra')
 press('gear');check('gear',True);press('paint4');press('map');press('music')
 for i,n in enumerate([2,1,3,4,1,7,7,8,7,12]):
  check('p'+str(i),True);press('listen');press('note4');press('hint');press('hint')
  answer(0);answer(n);wait()
 page.wait_for_selector('.atlas')
 print('Errors',errors)
 assert not errors
 br.close()
