from ride_session import *
pg.goto("https://test.local/ride/")
pg.wait_for_selector('.island')
def click(k):pg.click('[data-k="'+str(k)+'"]')
pg.keyboard.press('ArrowLeft')
assert pg.get_attribute('.selected','data-k')=='w1'
pg.keyboard.press('ArrowRight')
pg.keyboard.press('Enter')
f=pg.frame_locator('iframe')
f.locator('#surfer canvas').wait_for()
assert f.locator('#gate').is_visible()
snap('small')
f.locator('#waterHint').click()
pg.keyboard.press('ArrowLeft')
pg.wait_for_timeout(770)
assert f.locator('#now').inner_text()=='14'
pg.keyboard.press('ArrowDown');pg.wait_for_timeout(550)
assert f.locator('#now').inner_text()=='13'
f.locator('#launch').click()
assert f.locator('#task').inner_text()=='25 − 11'
pg.keyboard.press('Escape')
pg.click('#closet');click('i14')
assert pg.is_disabled('[data-k="buy"]')
wallet=pg.inner_text('#wallet')
assert pg.locator('#swatches button').count()==6
assert pg.locator('[data-k=demo]').count()==0
click('w3')
assert pg.get_attribute('#swatches [data-k=w3]', 'aria-pressed')=='true'
assert pg.inner_text('#wallet')==wallet
assert pg.evaluate('window.zoeGear.board')==8
pg.click('#back');click('w0')
f.locator('#surfer canvas').wait_for()
assert f.locator('#surfer canvas').count()==1
assert f.locator('#task').inner_text()=='25 − 11'
pg.keyboard.press('ArrowLeft');pg.wait_for_timeout(700)
pg.keyboard.press('ArrowDown');pg.wait_for_timeout(550)
f.locator('#launch').click()
assert f.locator('#task').inner_text()=='36 − 12'
pg.click('#back')
click('w5');pg.wait_for_selector('#pattern')
for i in [1,0,3,0,3]:click(i)
click('next')
assert 'רָמָה 1' in pg.inner_text('#foot')
for i in [1,0,1,0]:click(i)
click('next')
assert 'רָמָה 2' in pg.inner_text('#foot')
print('correct and retry, navigation, wardrobe ok',errors,pg.evaluate('used'))
br.close()
