from fixture import route
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
br=pw.webkit.launch()
pg=br.new_page(viewport={'width':1280,'height':800})
pg.set_default_timeout(3500)
errors=[]
pg.on('pageerror',lambda e:errors.append(str(e)))
pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
pg.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
pg.add_init_script("""window.used=[];for(const k of ['getItem','setItem','removeItem','clear'])Storage.prototype[k]=function(){used.push(k)}""")
pg.route("**/*",route)
pg.goto('https://test.local/ride/practice.html')
pg.wait_for_timeout(400)
print(errors)
def snap(n):pg.screenshot(path='/tmp/'+str(n)+'.jpg')
