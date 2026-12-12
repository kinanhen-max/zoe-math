from ride_session import *
import os
os.makedirs('/tmp/qa',exist_ok=True)
def local(r):
 if r.request.url.endswith('ride/game.js'):
  r.fulfill(content_type='text/javascript', body=open('ride/game.js').read()+"""
 window.test={start,step,check, get state(){return {t,won,id,H,j,z}},get stats(){return results}}
 """)
 else: route(r)
pg.unroute('**/*')
pg.route('**/*',local)
pg.reload()
pg.wait_for_function('window.test!==undefined')
pg.evaluate("document.querySelector('#sound').click()")
q=pg.evaluate
exec(open('tests/ride_walk.py').read())
print('errors',errors,'storage',q('used'))
assert not errors and not q("used")
br.close()
