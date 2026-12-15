from ride_session import *
q=pg.evaluate
pg.goto('https://test.local/ride/waves.html')
pg.set_default_timeout(4500)
def hop(d,keyboard):
 if keyboard:pg.keyboard.press({-10:'ArrowLeft',-1:'ArrowDown',1:'ArrowRight'}[d])
 else:pg.click(f'[data-hop="{d}"] kbd')
 pg.wait_for_function('document.querySelector("#now").textContent!==""')
def check():
 assert q('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight')
 assert not q('''()=>{let a=[...document.querySelectorAll('#mission,#sound,#waterHint,#now,#gate,#moves button,#launch,#rail b')].filter(e=>e.offsetWidth&&e.offsetHeight).map(e=>e.getBoundingClientRect());return a.some((r,i)=>r.x<0||r.right>innerWidth||r.bottom>innerHeight||a.slice(i+1).some(s=>s.x<r.right&&r.x<s.right&&s.y<r.bottom&&r.y<s.bottom))}''')
for w,h in [(893,770),(1280,800),(1440,900),(1024,650)]:
 pg.set_viewport_size(dict(width=w,height=h));pg.reload();pg.wait_for_selector('#surfer canvas');pg.evaluate('document.fonts.ready')
 if w==893:pg.click('#sound');pg.click('#sound')
 for i,(n,d) in enumerate([(24,11),(35,12),(36,13),(42,19),(54,18),(63,21),(73,28),(84,37),(123,18),(134,28)]):
  check();snap(f'play{w}-{i}')
  assert pg.inner_text('#task')==f'{n} − {d}'
  if i==1:
   pg.click('#waterHint');pg.click('#waterHint');check()
  assert pg.is_visible('#gate')
  moves=[-10]*((d+5)//10)+([1]*(10-d%10) if d%10>=5 else [-1]*(d%10))
  if i==2 and w==893:moves=[-10,-10]+[1]*7
  if i==4 and w==1280:moves=[-10]+[-1]*8
  pos=n
  for k,m in enumerate(moves):
   hop(m,w in [893,1440]);pos+=m
   assert pg.inner_text('#now')==str(pos)
   check()
   if i==0:snap(f'jump{w}-{k}')
  print(w,i,pg.inner_text('#task'),errors)
  assert pg.inner_text('#task')==f'{n} − {d} = {n-d}'
  pg.click('#launch')
 assert pg.inner_text('#task')=='25 − 11'
 assert not q('used') and not errors
br.close()
