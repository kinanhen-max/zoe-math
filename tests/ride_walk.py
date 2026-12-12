for hard in [0,1]:
 pg.set_viewport_size(dict(width=1280 if not hard else 1440,height=800 if not hard else 900))
 for n in range(35):
  q('([n,h])=>test.start(n,h)',[n,hard])
  for step in range(8):
   s=q('test.state')
   if s['won']:break
   t=s['t']; kind=t.get('type','num')
   if not hard or step==0:pg.screenshot(path=f'/tmp/qa/{hard}-{n:02}-{step}.jpg')
   dim=q('[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight, ...["#model","#controls","article"].map(s=>{let e=document.querySelector(s);return e.scrollWidth-e.clientWidth})]')
   if max(dim)>1:print('overflow',hard,n,step,dim)
   assert max(dim)<=1
   if step==0 and n!=34:q("document.querySelector('#hint').click();document.querySelector('#hint').click()")
   a=t['a']
   def tap(i):q("""i=>document.querySelector('article [data-i="'+i+'"]').dispatchEvent(new MouseEvent("click",{bubbles:true}))""",i)
   def fill(*args):
    for k,v in enumerate(args):pg.locator('input').nth(k).fill(str(v))
   if kind=='plan':tap('trade' if n==33 else 'split' if n==34 else 'round');continue
   if kind=='num':fill(a)
   elif kind=='fix':tap(1);fill(a)
   elif kind=='place':
    for i,x in enumerate(str(a)):
     for _ in range(int(x)):tap(i)
   elif kind=='trade':
    if q('test.state.z[1]')==0:tap(0)
    tap(1)
    if q('test.state.z[1]')<t['y']//10%10:tap(0)
   elif kind=='share':
    for _ in range(a//t['k']):tap(1)
   elif kind=='words':tap(2);tap(3)
   elif kind=='pair':tap(0);tap(2)
   elif kind=='digits':
    for k in [0,1,0,2,1,2]:tap(k)
   elif kind=='axis':
    for val in [37,34,74]:
     q("n=>{let el=document.querySelector('[data-i=axis]'),b=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:b.left+(30+n*4.4)/500*b.width,clientY:b.top+40}))}",val)
   elif kind=='ineq':fill(a+(1 if hard else -1),a+(2 if hard else -2))
   elif kind=='rows':
    for i,x in enumerate(a):
     for _ in range(x-1):tap(i)
   elif kind=='factors' or kind=='time':fill(*a)
   elif kind=='coins':
    for x in [10,5,2,1]:
     while a>=x:tap(x);a-=x
   elif kind=='chart':
    for i,v in enumerate(a):q("""([i,v])=>{let el=document.querySelectorAll('.graph')[i],p=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientY:p.bottom-v*12}))}""",[i,v/t['scale']])
   elif kind=='edge':
    for k in range(a):tap(k)
   elif kind=='poly':
    for k in ([1,4,12,25,22,7,1] if hard else [1,4,12,23,7,1]):tap(k)
   elif kind=='piano':
    for k in a:tap(k)
   q('test.check()')
   if not q('test.state.won') and q('test.state.j')==step:print('FAIL',hard,n,step,kind,q('test.state.z'),errors);break
  else:print('timeout',n)
 print('pass',hard,len(q('test.stats')))
 assert len(q("test.stats"))==35*(hard+1)
