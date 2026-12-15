from ride_session import *
pg.goto("https://test.local/ride/")
pg.wait_for_selector('.island')
pg.set_default_timeout(6500)
def tap(k):
 pg.locator('[data-k="'+str(k)+'"]').click()
def hit(k):
 pg.evaluate("""k=>document.querySelector('[data-k="'+k+'"]').click()""",str(k))
def done():
 pg.wait_for_selector('#foot [data-k=next]')
 tap('next')
tap('w0')
f=pg.frame_locator('iframe')
f.locator('#surfer canvas').wait_for()
for d in [11,12,13,19,18,21,28,37,18,28]:
 for v in [-10]*((d+5)//10)+([1]*(10-d%10) if d%10>=5 else [-1]*(d%10)):
  pg.keyboard.press({-10:'ArrowLeft',-1:'ArrowDown',1:'ArrowRight'}[v])
  pg.wait_for_timeout(725 if v==-10 else 430)
 f.locator('#launch').click()
print('surf ok',errors)
for w in range(1,7):
 tap('w'+str(w));pg.wait_for_selector('#prompt')
 for n in range(10):
  print(w,n,pg.inner_text('#prompt'),errors)
  if w==1:
   a=[12,15,23,50,53,96,105,195,275,365][n];b=[2,5,10,-5,10,-10,20,10,25,-15][n]
   for k in ['r1','r2',a+3*b,a+4*b]:tap(k);pg.wait_for_timeout(640)
  if w==2:
   num=[2,3,3,4,4,4,6,6,7,8][n]
   for i in range(num//2):hit('double')
   if num%2:hit('all')
  if w==3:
   for i in range([2,2,3,3,4,3,4,4,5,5][n]):hit('batch')
   pg.wait_for_selector('.cash')
   a=[3,8,6,7,4,16,8,23,33,22][n]
   for i in [10,5,2,1]:
    while a>=i:hit(i);a-=i
  if w==4:
   half=[2,3,4,4,5,6,6,7,8,9][n];a=min(6,half-1);b=half-a
   for i in [*range(1,a+1),*[a+7*j for j in range(1,b+1)],*[7*b+j for j in range(a-1,-1,-1)],*[j*7 for j in range(b-1,-1,-1)]]:hit(i//7*7+6-i%7 if n in [3,6] else i)
  if w==5:
   for i in [[0,3],[1,2],[0,1,3],[1,1,2],[0,2,1,3],[3,2,0,1,1],[0,0,3,1,2],[1,0,3,2,0,1],[3,1,2,3,2,0,1],[3,2,1,0,1,1,3,0]][n]*2:hit(i)
  if w==6:
   for i in [[0,2],[4,5],[7,9],[2,4],[11,12],[5,7],[9,12],[4,7],[5,9],[0,4]][n]:hit(i)
  snap(f'world{w}lv{n}')
  done()
print(pg.inner_text('#wallet'),errors)
assert pg.locator('.ready').count()==7
tap('next')
pg.wait_for_selector('.finale');snap('fin')
assert not errors and not pg.evaluate('used')
br.close()
