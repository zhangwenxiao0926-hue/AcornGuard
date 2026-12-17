"""Smoke tests for the self-contained offline build. Requires Playwright and Chrome."""
from pathlib import Path
import sys, tempfile, os
from playwright.sync_api import sync_playwright
OUT=Path(tempfile.gettempdir())/'AcornGuard-check-20261217'
OUT.mkdir(exist_ok=True)
url=(Path(__file__).resolve().parents[1]/'橡果卫队.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True,args=['--no-first-run','--disable-background-timer-throttling'])
    page=browser.new_page(viewport={'width':1280,'height':720},offline=True)
    errors=[]
    page.on('pageerror',lambda exc: (errors.append(str(exc)),print('ERROR',exc,flush=True)))
    page.on('console',lambda msg: print(msg.type,msg.text[:200]) if msg.type=='error' else None)
    page.goto(url)
    ev=page.evaluate
    page.wait_for_function("typeof started!=='undefined'&&started&&buttons.length>5",timeout=15000)
    def snap(name):
        page.wait_for_timeout(100)
        page.screenshot(path=OUT/(name+'.png'))
    def click(x,y):
        page.mouse.click(x,y)
    def key(k):
        page.keyboard.press(k)
    def check(js):
        assert ev(js),js
    snap('ready')
    click(554,310);click(617,377)
    check("aim?.pad===game.pads[4]")
    click(433,392)
    check("!aim&&Math.abs(game.pads[4].rally.y-392)<20")
    click(260,264);click(328,331);check("game.pads[0].priority===1")
    key('Escape')
    key('m');check("!sound.enabled");key('m')
    click(476,182)
    page.mouse.move(542,242)
    snap('buy')
    click(542,242)
    check("game.cash===130&&game.pads[3].kind==='cannon'")
    click(263,259)
    snap('upgrade')
    click(264,173)
    check("game.pads[0].lv===2&&game.cash===35")
    click(640,33);snap('map');click(643,390);snap('maple')
    click(640,33);click(944,390);snap('moon')
    click(640,33);click(339,390)
    click(1053,37);snap('guide');click(720,151);snap('guide2');key('Escape')
    click(1140,654)
    check("game.status==='play'")
    key('f');key('f')
    page.mouse.move(990,420)
    page.wait_for_function("game.clock>5")
    snap('wave')
    key('w');click(158,265);check('game.cd[1]>0');snap('ice')
    key('q');click(181,248);key('e');click(190,243)
    key('h');click(309,221)
    check('game.hero.home.x===309 && game.cd[2]>0 && game.cd[0]>0')
    click(1247,42);check("overlay==='pause'");snap('pause')
    key('p');check("overlay===''");
    ev("""()=>{speed=1;for(let i=0;i<5000&&game.status==='play';i++){
    if(game.canStart)game.start();
    if(!game.pads[2].kind)game.build(game.pads[2],'magic');
    game.step(1/30)}paintBoard()}""")
    snap('perk')
    check("game.status==='boon'");click(380,393);check('game.perks.has(0)')
    ev("""()=>{for(let i=0;i<30000&&game.status!=='lost';i++){
    if(game.status==='boon')game.choose(game.choices[0]);
    if(game.canStart)game.start();
    game.step(1/30)}paintBoard()}""")
    snap('loss')
    check("game.status==='lost'");click(640,414);check("game.status==='ready'")
    result=ev("""()=>{
      let b=game;const build=['magic','cannon','arrow','magic','arrow','magic','barracks','cannon'];
      const order=[2,3,7,1,5,6,9,8];
      for(let i=0;i<30000&&!['won','lost'].includes(b.status);i++){
       if(b.status==='boon')b.choose(b.choices[0]);
       if(b.canStart){
        for(let j=0;j<8;j++)if(!b.pads[order[j]].kind&&!b.build(b.pads[order[j]],build[j]))break;
        for(let n=2;n<=3;n++)for(let p of b.pads)if(p.lv<n&&!b.upgrade(p))break;
        b.start()
       }
       const e=b.creeps.find(e=>e.kind==='king'||e.s>b.path.length*.55);
       if(e)for(let n=0;n<3;n++)if(b.cd[n]<=0)b.cast(n,e);
       b.step(1/30)
      }
      paintBoard();return [b.status,b.wave,b.life,b.dead]
    }""")
    print('Campaign',result)
    snap('win')
    check("game.status==='won'");click(509,488);check("game.endless&&game.status==='play'")
    key('p'); click(645,435); click(715,199); click(946,362);click(726,417)
    check("game.level===2&&game.mode===1")
    page.set_viewport_size({'width':910,'height':600})
    snap('narrow')
    click(910/2,44+36*910/1280)
    check("overlay==='map'")
    key('Escape')
    click(224*910/1280,44+526*910/1280)
    check('selected===game.pads[0]')
    key('Escape')
    page.set_viewport_size({'width':1280,'height':720})
    # Step the real campaign to capture mid-wave frames in a reproducible formation.
    page.mouse.move(1002,530)
    ev("""()=>{reset(0,0);window.autoplay=(w,t)=>{
      let b=game;const build=['magic','cannon','arrow','magic','arrow','magic','barracks','cannon'];
      const order=[2,3,7,1,5,6,9,8];
      for(let i=0;i<30000&&!['won','lost'].includes(b.status)&&(b.wave<w||b.clock<t);i++){
       if(b.status==='boon')b.choose(b.choices[0]);
       if(b.canStart){
        for(let j=0;j<8;j++)if(!b.pads[order[j]].kind&&!b.build(b.pads[order[j]],build[j]))break;
        for(let n=2;n<=3;n++)for(let p of b.pads)if(p.lv<n&&!b.upgrade(p))break;
        b.start()
       }
       if(b.wave<8){
        const e=b.creeps.find(e=>e.s>b.path.length*.55);
        if(e)for(let n=0;n<3;n++)if(b.cd[n]<=0)b.cast(n,e);
       }
       b.step(1/60)
      }
      notice=null;paintBoard();return [game.status,game.wave,game.clock,game.creeps.length];
    }}""")
    for w,t in [(7,15),(8,16),(8,21),(8,24)]:
        print('Preview',ev('autoplay(%d,%d)'%(w,t)))
        snap('combat%d'%t)
    ev("()=>{reset(0,0);paintBoard()}")
    click(476,182);click(411,240);check("game.pads[3].kind==='magic'")
    click(476,157);click(413,252);check("!game.pads[3].kind&&game.cash===220")
    key('Space');check("game.status==='play'")
    check("records['0_0'].stars===3")
    page.reload();page.wait_for_function("typeof started!=='undefined'&&started&&buttons.length>5")
    check("records['0_0'].stars===3")
    assert not errors,errors
    print('PASS',OUT)
    browser.close()
