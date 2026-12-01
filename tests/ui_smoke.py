"""React UI smoke. Run against a real Vite dev/preview server; not the engine harness."""
import os,pathlib,tempfile,subprocess,json
from playwright.sync_api import sync_playwright,expect
from PIL import Image
from ui_runtime import open_ui,OFFLINE,load_bouquet
BASE=os.environ.get('ASCII_TEST_URL','http://localhost:5173');FIXTURES=pathlib.Path(__file__).parent/'fixtures'
with sync_playwright() as p,tempfile.TemporaryDirectory() as tmp:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);page=browser.new_page(accept_downloads=True,viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    open_ui(page);page.get_by_role('button',name='MAKE IT ASCII').click();expect(page.get_by_role('heading',name='ASCII Visual.')).to_be_visible();expect(page.locator('.status')).to_have_text('Source ready.');expect(page.get_by_text('ASCII Visual — Pink Lilies.webp',exact=True)).to_be_visible();expect(page.locator('canvas')).to_be_visible();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    expect(page.get_by_text('1200 × 1200 · IMAGE',exact=True)).to_be_visible()
    expect(page.locator('.curated-grid img')).to_have_count(4,timeout=30000)
    assert len(set(page.locator('.curated-grid img').evaluate_all('(els)=>els.map(e=>e.src)')))==4
    expect(page.get_by_role('slider',name='Playback position',exact=True)).to_have_count(0)
    # The public collection contains three categories with four selectable looks each.
    collection=page.get_by_role('group',name='Effect category',exact=True)
    expect(collection.get_by_role('button',name='ASCII',exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.get_by_role('slider',name='Output width',exact=True)).to_have_value('201')
    page.get_by_role('button',name='Pink Blocks',exact=True).click()
    expect(page.get_by_role('slider',name='Output width',exact=True)).to_have_value('175')
    expect(page.get_by_role('slider',name='Output rows',exact=True)).to_have_value('148')
    with page.expect_download() as d:page.get_by_role('button',name='Save settings JSON',exact=True).click()
    pink=json.loads(pathlib.Path(d.value.path()).read_text())
    assert pink['style']=='curated-pink-blocks' and pink['settings']['textInk']=='#fa63cb' and pink['settings']['textBrightness']==-3 and pink['settings']['backdrop']=='transparent'
    for family,looks in [('Pixelizer',['Crisp Pixels','Soft Tiles','Vivid Mosaic','Retro Screen']),('Bedazzle',['Luminous Beads','Soft Pearls','Gloss Beads','Diamond'])]:
        collection.get_by_role('button',name=family,exact=True).click()
        group=page.get_by_role('group',name=family+' collection',exact=True)
        expect(group.get_by_role('button')).to_have_count(4)
        for name in looks:
            group.get_by_role('button',name=name,exact=True).click()
            expect(group.get_by_role('button',name=name,exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.get_by_role('slider',name='Output width',exact=True)).to_have_value('99')
    page.get_by_role('slider',name='Contrast',exact=True).fill('110')
    page.get_by_role('button',name='Reset recipe',exact=True).click()
    expect(page.get_by_role('slider',name='Contrast',exact=True)).to_have_value('135')
    # All twelve recipes produce distinct actual shared renderer results.
    results=page.evaluate("""async ()=>{
      const {curatedRecipes}=await import('/src/engine/curated.ts');
      const {Renderer}=await import('/src/engine/renderer.ts');
      const source=document.createElement('canvas');source.width=source.height=512;
      const c=source.getContext('2d'),g=c.createLinearGradient(0,0,512,512);g.addColorStop(0,'#110a30');g.addColorStop(.5,'#db469c');g.addColorStop(1,'#ffdccc');c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#46d3aa';c.fillRect(90,110,210,175);
      const out=document.createElement('canvas'),r=new Renderer(out);
      return curatedRecipes.map(recipe=>{r.draw(source,512,512,recipe.settings,0,true,512,false,{staticSource:true});return out.toDataURL();});
    }""")
    assert len(set(results))==12
    page.get_by_text('Manual & experimental tools',exact=True).click()
    page.get_by_role('button',name='Start Classic ASCII manually',exact=True).click()
    # Animated regression checks use the former demo as an explicit test fixture only.
    page.locator('input[type=file]').set_input_files(str(FIXTURES.parent.parent/'src/assets/demo-shrek.gif'))
    expect(page.get_by_text('demo-shrek.gif',exact=True)).to_be_visible()
    expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    # Render Lab uses a frozen source and real renderer; does not alter current settings.
    expect(page.get_by_label('Rendered ASCII artwork',exact=True)).to_have_attribute('width','960')
    page.get_by_role('button',name='Render Lab · compare 24 looks',exact=True).click()
    lab=page.get_by_role('region',name='Render Lab',exact=True)
    expect(lab.locator('.lab-card img')).to_have_count(12,timeout=30000)
    assert len(set(lab.locator('.lab-card img').evaluate_all('(els)=>els.map(e=>e.src)')))==12
    # Sticky preview must not cover the study cards. Test real pointer clicks.
    lab.get_by_role('button',name='Series 2 · new',exact=True).click()
    expect(lab.locator('.lab-card img')).to_have_count(12,timeout=30000)
    assert len(set(lab.locator('.lab-card img').evaluate_all('(els)=>els.map(e=>e.src)')))==12
    lab.get_by_role('button',name='Adjust C07',exact=True).click()
    study=lab.locator('[data-variant="C07"]');before=study.locator('img').get_attribute('src')
    study.get_by_role('combobox',name='Bead finish',exact=True).select_option('pearl')
    study.get_by_role('button',name='Update preview',exact=True).click()
    assert study.locator('img').get_attribute('src')!=before
    lab.get_by_role('button',name='Adjust C07',exact=True).click()
    study.get_by_role('slider',name='Output width',exact=True).fill('80')
    study.get_by_role('button',name='Update preview',exact=True).click()
    study.get_by_role('button',name='Select C07',exact=True).click()
    with page.expect_download() as d:lab.get_by_role('button',name='Save selected JSON (1)',exact=True).click()
    tuned=json.loads(pathlib.Path(d.value.path()).read_text())['variants'][0]
    assert tuned['settings']['textColumns']==80 and tuned['settings']['beadFinish']=='pearl' and tuned['grid']['cols']==80
    study.get_by_role('button',name='Select C07',exact=True).click()
    lab.get_by_role('button',name='Your shortlist',exact=True).click()
    expect(lab.locator('.lab-card img')).to_have_count(6)
    lab.get_by_role('button',name='Series 1',exact=True).click()
    lab.get_by_role('button',name='Select A02',exact=True).click()
    lab.get_by_role('button',name='Select P01',exact=True).click()
    with page.expect_download() as d:lab.get_by_role('button',name='Save selected JSON (2)',exact=True).click()
    picked=json.loads(pathlib.Path(d.value.path()).read_text());assert [r['id'] for r in picked['variants']]==['A02','P01']
    lab.get_by_role('button',name='Apply A02',exact=True).click()
    expect(page.get_by_role('slider',name='Output width',exact=True)).to_have_value('120')
    page.get_by_role('button',name='Reset classic settings',exact=True).click()
    # Classic ASCII is the new default; verify actual text download and shared grid.
    expect(page.get_by_role('slider',name='Output width',exact=True)).to_have_value('100')
    pos=page.get_by_role('slider',name='Playback position',exact=True);pos.fill('1.12')
    expect(page.get_by_role('button',name='Download .txt',exact=True)).to_be_enabled()
    with page.expect_download() as d:page.get_by_role('button',name='Download .txt',exact=True).click()
    text=pathlib.Path(d.value.path()).read_text();assert len(text.splitlines())==36 and all(len(row)==100 for row in text.splitlines())
    # Exercise polarity and alpha on a square source without touching the live demo.
    classic_result=page.evaluate("""async ()=>{
      const {Renderer}=await import('/src/engine/renderer.ts');
      const {classicSettings}=await import('/src/engine/settings.ts');
      const source=document.createElement('canvas');source.width=source.height=736;
      const c=source.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,736,736);c.fillStyle='#000';c.fillRect(184,184,368,368);
      const out=document.createElement('canvas'),r=new Renderer(out),s=classicSettings();
      r.draw(source,736,736,s,0,true,736);
      const a=r.getTextFrame().split('\\n'),alpha=out.getContext('2d').getImageData(368,368,1,1).data[3];
      r.draw(source,736,736,{...s,backdrop:'solid'},0,true,736);
      const b=r.getTextFrame().split('\\n');
      return {cols:a[0].length,rows:a.length,light:a[0][0],dark:a[23][50],paperLight:b[0][0],paperDark:b[23][50],alpha};
    }""")
    assert classic_result=={'cols':100,'rows':46,'light':'@','dark':' ','paperLight':' ','paperDark':'@','alpha':0},classic_result
    page.get_by_role('combobox',name='Row density',exact=True).select_option('manual')
    page.get_by_role('slider',name='Output rows',exact=True).fill('46')
    with page.expect_download() as d:page.get_by_role('button',name='Download .txt',exact=True).click()
    text=pathlib.Path(d.value.path()).read_text();assert len(text.splitlines())==46 and all(len(row)==100 for row in text.splitlines())
    with page.expect_download() as d:page.get_by_role('button',name='Save settings JSON',exact=True).click()
    recipe=json.loads(pathlib.Path(d.value.path()).read_text());assert recipe['settings']['textRows']==46 and recipe['settings']['classicText']
    page.get_by_role('button',name='Presets & creative tools →',exact=True).click()
    expect(page.get_by_role('combobox',name='Subject focus',exact=True)).to_have_value('auto')
    # The creative workspace retains its preset-first layout; advanced tools are opt-in.
    gallery=page.locator('.style-grid')
    expect(gallery.get_by_role('button')).to_have_count(8)
    expect(gallery.locator('img')).to_have_count(8,timeout=15000)
    assert gallery.get_by_role('button').evaluate_all('(els)=>els.map(el=>el.getAttribute("aria-label"))')==['Soft Hybrid','Bright Mono','Noir Film','Warm Print','Matrix Glow','Amber Signal','Vapor Drift','RGB Screen']
    expect(page.get_by_role('tablist',name='Studio settings')).to_have_count(0)
    expect(page.get_by_role('slider',name='Detail',exact=True)).to_have_count(0)
    expect(gallery.get_by_role('button',name='Noir Film',exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.get_by_text('384 × 304 · GIF',exact=True)).to_be_visible()
    pos=page.get_by_role('slider',name='Playback position',exact=True)
    pos.fill('0');expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    first=art.evaluate('(c)=>c.toDataURL()')
    pos.fill('1.12');expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    assert art.evaluate('(c)=>c.toDataURL()')!=first
    assert art.evaluate("c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nonblack=false;for(let i=0;i<d.length;i+=4){if(d[i]!==d[i+1]||d[i]!==d[i+2])return false;if(d[i]>0)nonblack=true;}return nonblack;}")
    # Native 384px source: a 4–5px cell fits well within Auto's existing 24k budget.
    for name in ['Soft Hybrid','Bright Mono','Noir Film','Warm Print','Matrix Glow','Amber Signal','Vapor Drift','RGB Screen']:
        gallery.get_by_role('button',name=name,exact=True).click()
        expect(page.get_by_role('combobox',name='Subject focus',exact=True)).to_have_value('auto')
        text=page.locator('.stage-meta span').first.inner_text();assert int(text.split('·')[1].strip().split(' ')[0])>=120,(name,text)
    print('PASS supplied GIF demo, frame seeking, grayscale and >=120-column featured preview',flush=True)
    gallery.get_by_role('button',name='Bright Mono',exact=True).click()
    fine=page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    gallery.get_by_role('button',name='Soft Hybrid',exact=True).click()
    hybrid=page.locator('canvas').evaluate('(c)=>c.toDataURL()');assert hybrid!=fine
    page.get_by_role('button',name='Advanced editor →',exact=True).click()
    expect(page.get_by_role('tablist',name='Studio settings')).to_be_visible()
    page.get_by_role('tab',name='Color',exact=True).click()
    expect(page.get_by_role('combobox',name='Backdrop',exact=True)).to_have_value('source')
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('60')
    changed=page.locator('canvas').evaluate('(c)=>c.toDataURL()');assert changed!=hybrid
    page.get_by_role('button',name='← Back to presets',exact=True).click()
    expect(page.get_by_role('tablist',name='Studio settings')).to_have_count(0)
    assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==changed
    for w,h in [(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        expect(page.get_by_role('button',name='Advanced editor →',exact=True)).to_be_visible()
    page.set_viewport_size({'width':1280,'height':900})
    page.get_by_role('button',name='Advanced editor →',exact=True).click()
    page.get_by_role('tab',name='Color',exact=True).click()
    expect(page.get_by_role('slider',name='Mark opacity',exact=True)).to_have_value('60')
    page.get_by_role('tab',name='Style',exact=True).click();page.get_by_role('button',name='Bloom',exact=True).click()
    # Foreground cleanup is visible even in the simple editor and survives style changes.
    page.get_by_role('button',name='← Back to presets',exact=True).click()
    gallery.get_by_role('button',name='Soft Hybrid',exact=True).click()
    page.get_by_role('combobox',name='Subject focus',exact=True).select_option('original')
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    base=art.evaluate('(c)=>c.toDataURL()')
    focus=page.get_by_role('combobox',name='Subject focus',exact=True)
    focus.select_option('subject')
    page.get_by_role('slider',name='Focus width',exact=True).fill('40')
    assert art.evaluate('(c)=>c.toDataURL()')!=base
    gallery.get_by_role('button',name='Bright Mono',exact=True).click()
    expect(focus).to_have_value('subject')
    expect(page.get_by_role('slider',name='Focus width',exact=True)).to_have_value('40')
    gallery.get_by_role('button',name='Soft Hybrid',exact=True).click()
    page.get_by_role('button',name='Reset cleanup',exact=True).click()
    expect(focus).to_have_value('original')
    assert art.evaluate('(c)=>c.toDataURL()')==base
    page.get_by_role('button',name='Advanced editor →',exact=True).click()
    page.get_by_role('tab',name='Style',exact=True).click()
    page.get_by_role('button',name='Bloom',exact=True).click()
    # A full-image backdrop must not reintroduce the removed source background.
    result=page.evaluate("""async ()=>{
      const {Renderer}=await import('/src/engine/renderer.ts');
      const {presets}=await import('/src/engine/settings.ts');
      const source=document.createElement('canvas');source.width=source.height=80;
      const c=source.getContext('2d');c.fillStyle='#f0f0f0';c.fillRect(0,0,80,80);c.fillStyle='#36b766';c.fillRect(24,20,32,40);
      const output=document.createElement('canvas'),r=new Renderer(output);
      const settings={...presets.Fine,backdrop:'source',backdropOpacity:100,markOpacity:0,threshold:0,cleanupMode:'simple',cleanupStrength:100,cleanupTolerance:10};
      r.draw(source,80,80,settings,0,true,80,false,{staticSource:true});
      const o=output.getContext('2d'),pixel=(x,y)=>Array.from(o.getImageData(x,y,1,1).data);
      const border=pixel(0,0),subject=pixel(40,40);
      r.draw(source,80,80,{...settings,cleanupMode:'original'},0,true,80,false,{staticSource:true});
      const restored=pixel(0,0);
      r.draw(source,80,80,{...settings,backdrop:'transparent',markOpacity:100,palette:'white'},0,true,80,false,{staticSource:true});
      const alpha=pixel(0,0)[3],visible=o.getImageData(25,25,30,30).data.some((v,i)=>i%4===3&&v>0);
      return {border,subject,restored,alpha,visible};
    }""")
    assert result['border']==[0,0,0,255] and result['subject']==[54,183,102,255],result
    assert result['restored']==[240,240,240,255] and result['alpha']==0 and result['visible'],result
    # Run the actual shared renderer with auto cleanup in every existing recipe.
    all_styles=page.evaluate("""async ()=>{
      const {Renderer}=await import('/src/engine/renderer.ts');
      const {presets,interactivePreset}=await import('/src/engine/settings.ts');
      const source=document.createElement('canvas');source.width=160;source.height=120;
      const ctx=source.getContext('2d');ctx.fillStyle='#e0e0e0';ctx.fillRect(0,0,160,120);ctx.fillStyle='#2ea650';ctx.fillRect(45,25,70,75);
      const out=document.createElement('canvas'),r=new Renderer(out),checks=[];
      for(const name of Object.keys(presets)){
        const p=interactivePreset(name);
        r.draw(source,160,120,{...p,cleanupMode:'original'},0,true,160,false,{staticSource:true});
        const before=out.toDataURL();
        r.draw(source,160,120,p,0,true,160,false,{staticSource:true});
        checks.push({name,active:p.cleanupMode==='auto',changed:before!==out.toDataURL()});
      }
      return checks;
    }""")
    assert len(all_styles)==37 and all(x['active'] and x['changed'] for x in all_styles),all_styles
    print('PASS automatic background cleanup changes actual rendering for all 37 recipes',flush=True)
    print('PASS synthetic background removal in actual shared compositor and alpha render',flush=True)
    print('PASS subject cleanup, shared backdrop, preset persistence and reset',flush=True)
    print('PASS preset-first default, Hybrid, advanced toggle, retained render/settings and mobile layout',flush=True)
    load_bouquet(page)
    def tab(name):
        target=page.get_by_role('tab',name=name,exact=True);target.click();expect(target).to_have_attribute('aria-selected','true')
    tab('Adjust');page.get_by_text('Advanced settings',exact=True).click();page.get_by_label('Reduce motion',exact=True).check();page.get_by_text('Advanced settings',exact=True).click();page.get_by_label('Export resolution').select_option('720');expect(page.locator('canvas')).to_have_attribute('width','720');expect(page.locator('canvas')).to_have_attribute('height','617')
    assert page.get_by_role('button',name='Upload file').is_visible();assert page.get_by_role('button',name='Download',exact=True).count()==1
    assert not page.get_by_label('Background mode').is_visible();tab('Style');assert page.get_by_role('button',name='Bloom').get_attribute('aria-pressed')=='true';tab('Adjust')
    assert page.get_by_role('slider',name='Detail').is_visible();assert page.get_by_role('slider',name='Color intensity').is_visible()
    frames=[]
    for ramp in ('Classic','Numbers','Binary','Blocks'):
        page.get_by_label('Characters',exact=True).select_option(ramp);page.wait_for_timeout(100);frames.append(page.locator('canvas').evaluate('(c)=>c.toDataURL()'))
    assert len(set(frames))==4, 'All ramps must change actual canvas pixels'
    tab('Style');page.get_by_role('button',name='Bloom').click();tab('Adjust');page.get_by_role('slider',name='Detail').fill('12');assert 'adjusted' in page.locator('.selected-style').inner_text();tab('Style');assert page.get_by_role('button',name='Bloom').get_attribute('aria-pressed')=='true';page.get_by_role('button',name='Bloom').click()
    print('PASS four distinct character ramps, style adjusted marker, primary controls',flush=True)
    tab('Adjust')
    tone_frame=lambda:page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    baseline=tone_frame()
    page.get_by_role('slider',name='Brightness',exact=True).fill('180')
    page.wait_for_timeout(100);assert tone_frame()!=baseline
    page.get_by_role('button',name='Auto enhance',exact=True).click()
    gamma=float(page.get_by_role('slider',name='Gamma',exact=True).input_value());assert 1<=gamma<=1.8
    page.get_by_role('button',name='Undo',exact=True).click()
    expect(page.get_by_role('slider',name='Brightness',exact=True)).to_have_value('180')
    page.get_by_role('button',name='Reset tone',exact=True).click()
    expect(page.get_by_role('slider',name='Brightness',exact=True)).to_have_value('100')
    ink=page.get_by_role('slider',name='Ink compensation',exact=True)
    ink.fill('0');page.wait_for_timeout(80)
    low=page.locator('canvas').evaluate("c=>{const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let sum=0;for(let i=0;i<p.length;i+=4)sum+=p[i]+p[i+1]+p[i+2];return sum}")
    ink.fill('100');page.wait_for_timeout(80)
    high=page.locator('canvas').evaluate("c=>{const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let sum=0;for(let i=0;i<p.length;i+=4)sum+=p[i]+p[i+1]+p[i+2];return sum}")
    assert high>low*1.05,(low,high)
    page.get_by_role('button',name='Reset tone',exact=True).click()
    tab('Style')
    print('PASS tonal controls, auto enhance, undo and measured ink compensation',flush=True)
    tab('Style');page.get_by_role('button',name='Fine',exact=True).click();tab('Adjust')
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    page.get_by_label('Custom characters',exact=True).fill('@.+#');page.get_by_role('button',name='Apply characters',exact=True).click()
    frame=lambda:art.evaluate('(c)=>c.toDataURL()')
    measured=frame();page.get_by_role('combobox',name='Glyph mapping',exact=True).select_option('ordered')
    assert frame()!=measured
    page.get_by_role('combobox',name='Glyph mapping',exact=True).select_option('measured')
    size=page.get_by_role('slider',name='Mark size',exact=True);size.fill('50')
    ink_sum=lambda:art.evaluate("c=>{const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<p.length;i+=4)if(p[i]+p[i+1]+p[i+2]>20)n++;return n}")
    small=ink_sum();size.fill('130');assert ink_sum()>small*1.1
    size.fill('100');density=page.get_by_role('slider',name='Density',exact=True);density.fill('50');sparse=frame()
    density.fill('160');assert frame()!=sparse
    density.fill('100');before=frame();page.get_by_role('slider',name='Edge emphasis',exact=True).fill('100');assert frame()!=before
    page.get_by_role('button',name='Reset geometry',exact=True).click()
    tab('Style');page.get_by_role('button',name='Bloom',exact=True).click()
    print('PASS measured mapping, independent mark size coverage, density and edge emphasis',flush=True)
    # Tabs use the expected keyboard navigation and only one panel is visible.
    page.get_by_role('tab',name='Style',exact=True).focus();page.keyboard.press('ArrowRight')
    expect(page.get_by_role('tab',name='Adjust',exact=True)).to_be_focused()
    expect(page.get_by_role('tab',name='Adjust',exact=True)).to_have_attribute('aria-selected','true')
    assert page.get_by_role('tabpanel').count()==1
    tab('Style');page.get_by_role('button',name='Fine',exact=True).click();tab('Adjust')
    detail=page.get_by_role('slider',name='Detail');detail.fill('11')
    original_hash=page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    page.get_by_label('Custom characters',exact=True).fill(' .ABC#@');page.get_by_role('button',name='Apply characters').click()
    custom_hash=page.locator('canvas').evaluate('(c)=>c.toDataURL()');assert custom_hash!=original_hash
    page.get_by_role('button',name='Undo',exact=True).click()
    assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==original_hash
    page.get_by_role('button',name='Redo',exact=True).click()
    assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==custom_hash
    page.get_by_role('button',name='Undo',exact=True).focus();page.keyboard.press('Control+z')
    assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==original_hash
    page.keyboard.press('Control+Shift+z');assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==custom_hash
    tab('Style');page.get_by_text('My looks',exact=False).first.click()
    page.get_by_label('Look name',exact=True).fill('QA custom');page.get_by_role('button',name='Save look',exact=True).click()
    expect(page.get_by_label('Saved look',exact=True)).to_have_value('QA custom')
    page.get_by_role('button',name='Surprise me',exact=True).click()
    assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')!=custom_hash
    page.get_by_role('button',name='Apply look',exact=True).click();assert page.locator('canvas').evaluate('(c)=>c.toDataURL()')==custom_hash
    page.get_by_role('button',name='Compare',exact=True).click()
    raw=page.locator('.original-overlay');art=page.get_by_label('Rendered ASCII artwork',exact=True)
    expect(raw).to_be_visible();assert raw.evaluate('(c)=>c.toDataURL()')!=art.evaluate('(c)=>c.toDataURL()')
    a,b=raw.bounding_box(),art.bounding_box();assert all(abs(a[k]-b[k])<1 for k in ('x','y','width','height'))
    page.get_by_role('slider',name='Before / After',exact=True).fill('73')
    assert '27%' in raw.evaluate('(el)=>el.style.clipPath')
    assert art.evaluate('(c)=>c.toDataURL()')==custom_hash
    for w,h in [(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        a,b=raw.bounding_box(),art.bounding_box();assert all(abs(a[k]-b[k])<1 for k in ('x','y','width','height'))
    page.set_viewport_size({'width':1280,'height':900})
    page.get_by_role('button',name='Compare',exact=True).click();expect(raw).to_have_count(0)
    page.get_by_role('button',name='Bloom',exact=True).click()
    print('PASS tabs/keyboard, custom ramp, Undo/Redo, curated surprise, local save/apply, comparison alignment and split',flush=True)
    def download(ext):
        page.get_by_label('Format',exact=True).select_option(ext)
        with page.expect_download(timeout=30000) as d:page.get_by_role('button',name='Download',exact=True).click()
        output=pathlib.Path(tmp)/d.value.suggested_filename;d.value.save_as(output);return output
    assert Image.open(download('png')).size==(720,617)
    # Zoom is view-only; framing is shared by comparison and exported frames.
    art=page.get_by_label('Rendered ASCII artwork',exact=True);before=art.evaluate('(c)=>c.toDataURL()')
    width=art.bounding_box()['width']
    page.get_by_label('Preview zoom',exact=True).select_option('200')
    assert art.bounding_box()['width']>width*1.5 and art.evaluate('(c)=>c.toDataURL()')==before
    assert Image.open(download('png')).size==(720,617)
    page.get_by_label('Preview zoom',exact=True).select_option('100')
    page.get_by_text('Crop & rotate',exact=True).click()
    page.get_by_role('slider',name='Crop left',exact=True).fill('50')
    page.get_by_role('button',name='Rotate right',exact=True).click()
    assert art.evaluate('(c)=>c.height>c.width') is False
    # Cropped bouquet is portrait before rotation, landscape after rotation.
    page.get_by_role('button',name='Compare',exact=True).click()
    original=page.get_by_label('Original source frame',exact=True)
    assert original.evaluate('(c)=>[c.width,c.height]')==art.evaluate('(c)=>[c.width,c.height]')
    page.get_by_role('button',name='Compare',exact=True).click()
    with Image.open(download('png')) as out:assert list(out.size)==art.evaluate('(c)=>[c.width,c.height]')
    with Image.open(download('gif')) as out:assert list(out.size)==art.evaluate('(c)=>[c.width,c.height]')
    page.get_by_label('Format',exact=True).select_option('png')
    page.get_by_role('button',name='Reset framing',exact=True).click()
    page.get_by_text('Crop & rotate',exact=True).click()
    page.get_by_label('Export resolution').select_option('720')
    assert art.evaluate('(c)=>c.toDataURL()')==before
    print('PASS view-only zoom, non-destructive crop/rotation, comparison and PNG/GIF dimensions',flush=True)
    # Backdrop and mark layer controls affect actual pixels, not CSS.
    page.get_by_role('button',name='Fine',exact=True).click();tab('Color')
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    frame=lambda:art.evaluate('(c)=>c.toDataURL()')
    pure=frame()
    page.get_by_role('button',name='Hybrid look',exact=True).click()
    hybrid=frame();assert hybrid!=pure
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('0')
    source_only=frame();assert source_only!=hybrid
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('100')
    assert frame()==hybrid
    page.get_by_role('combobox',name='Blend mode',exact=True).select_option('multiply')
    assert frame()!=hybrid
    page.get_by_role('combobox',name='Backdrop',exact=True).select_option('solid')
    page.get_by_label('Backdrop color',exact=True).fill('#123456')
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('0')
    with Image.open(download('png')) as out:assert out.convert('RGB').getpixel((0,0))==(18,52,86)
    page.get_by_role('combobox',name='Backdrop',exact=True).select_option('transparent')
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('100')
    with Image.open(download('png')) as out:
        alpha=out.convert('RGBA').getchannel('A')
        assert alpha.getextrema()[0]==0 and alpha.getextrema()[1]>0
    page.get_by_role('slider',name='Mark opacity',exact=True).fill('0')
    with Image.open(download('gif')) as out:assert out.convert('RGB').getextrema()==((0,0),(0,0),(0,0))
    page.get_by_role('combobox',name='Format',exact=True).select_option('png')
    page.get_by_label('Export resolution').select_option('720')
    page.get_by_role('button',name='Reset layers',exact=True).click()
    tab('Style');page.get_by_role('button',name='Bloom',exact=True).click()
    print('PASS hybrid composition, mark opacity, blending, solid color, true PNG alpha and GIF black flattening',flush=True)
    page.get_by_role('button',name='Fine',exact=True).click()
    page.get_by_role('button',name='Compare',exact=True).click()
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    expected=art.evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.convert('RGBA').tobytes()==bytes(expected)
    page.get_by_role('button',name='Compare',exact=True).click()
    page.get_by_role('button',name='Bloom',exact=True).click()
    # Actual rendered style gallery: each look is generated by the shared renderer.
    page.get_by_role('button',name='Browse all 37 styles').click()
    gallery=page.locator('.style-grid');expect(gallery.get_by_role('button')).to_have_count(37)
    expect(gallery.locator('img')).to_have_count(37,timeout=15000)
    style_names=gallery.get_by_role('button').all_text_contents()
    hashes=[]
    for name in style_names:
        button=gallery.get_by_role('button',name=name,exact=True);button.click();expect(button).to_have_attribute('aria-pressed','true')
        page.wait_for_timeout(80);hashes.append(page.locator('canvas').evaluate('(c)=>c.toDataURL()'))
    assert len(set(hashes))==37,'Each style must produce different actual artwork'
    gallery.get_by_role('button',name='Dither',exact=True).click();tab('Adjust')
    algorithm=page.get_by_role('combobox',name='Dither algorithm',exact=True);patterns=[]
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    for method in ('bayer4','bayer8','floyd-steinberg','atkinson','noise','threshold'):
        algorithm.select_option(method);patterns.append(art.evaluate('(c)=>c.toDataURL()'))
    assert len(set(patterns))==6
    page.get_by_role('slider',name='Dither threshold',exact=True).fill('20')
    assert art.evaluate('(c)=>c.toDataURL()')!=patterns[-1]
    tab('Style');gallery.get_by_role('button',name='Braille',exact=True).click();tab('Adjust')
    spatial=art.evaluate('(c)=>c.toDataURL()')
    page.get_by_role('combobox',name='Braille sampling',exact=True).select_option('density')
    assert art.evaluate('(c)=>c.toDataURL()')!=spatial
    page.get_by_role('combobox',name='Braille sampling',exact=True).select_option('spatial')
    assert art.evaluate('(c)=>c.toDataURL()')==spatial
    page.get_by_role('slider',name='Dot threshold',exact=True).fill('25')
    assert art.evaluate('(c)=>c.toDataURL()')!=spatial
    expected=art.evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.convert('RGBA').tobytes()==bytes(expected)
    tab('Style')
    print('PASS six distinct dither algorithms, thresholds, spatial Braille and PNG parity',flush=True)
    gallery.get_by_role('button',name='Lines',exact=True).click();tab('Adjust')
    line=art.evaluate('(c)=>c.toDataURL()');page.get_by_role('slider',name='Line angle',exact=True).fill('75');assert art.evaluate('(c)=>c.toDataURL()')!=line
    tab('Style');gallery.get_by_role('button',name='Voxel',exact=True).click();tab('Adjust')
    shaded=art.evaluate('(c)=>c.toDataURL()');page.get_by_role('slider',name='Surface relief',exact=True).fill('0');assert art.evaluate('(c)=>c.toDataURL()')!=shaded
    expected=art.evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.convert('RGBA').tobytes()==bytes(expected)
    tab('Style')
    print('PASS geometric angle, relief and PNG parity',flush=True)
    gallery.get_by_role('button',name='Halftone',exact=True).click()
    before=page.locator('canvas').evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.size==(720,617) and exported.convert('RGBA').tobytes()==bytes(before)
    gallery.get_by_role('button',name='Bloom',exact=True).click();page.get_by_role('button',name='Show essentials').click()
    print('PASS 37 real style thumbnails and distinct Canvas frames; PNG matches selected style',flush=True)
    # Every effect changes the real rendered frame, and resetting restores the original.
    page.get_by_role('button',name='Fine',exact=True).click()
    frame=lambda:page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    baseline=frame();tab('Effects')
    labels=('Glow','RGB split','CRT scanlines','Film grain','Distortion','Vignette')
    effect_frames=[]
    for name in labels:
        page.get_by_role('slider',name=name,exact=True).fill('85');page.wait_for_timeout(60)
        effect_frames.append(frame());assert effect_frames[-1]!=baseline,name
        page.get_by_role('button',name='Reset effects').click();page.wait_for_timeout(60);assert frame()==baseline,name
    assert len(set(effect_frames))==len(labels)
    tab('Color');palette=page.get_by_label('Color palette',exact=True)
    palette_frames=[]
    for name in ('source','rose','ocean','sunset','ice','custom'):
        palette.select_option(name);page.wait_for_timeout(50);palette_frames.append(frame())
    assert len(set(palette_frames))==6
    page.get_by_label('Highlight color',exact=True).fill('#24ff66');page.wait_for_timeout(60);assert frame()!=palette_frames[-1]
    tab('Effects');page.get_by_role('slider',name='Glow',exact=True).fill('70')
    page.get_by_role('slider',name='RGB split',exact=True).fill('35')
    page.get_by_role('slider',name='CRT scanlines',exact=True).fill('45')
    page.wait_for_timeout(60)
    composite=page.locator('canvas').evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.size==(720,617) and exported.convert('RGBA').tobytes()==bytes(composite)
    tab('Style');page.get_by_role('button',name='Bloom',exact=True).click()
    print('PASS 6 independent visual effects, palette changes, combined export pixels and reset',flush=True)
    tab('Effects');page.get_by_role('button',name='Reset finish',exact=True).click()
    frame=lambda:page.get_by_label('Rendered ASCII artwork',exact=True).evaluate('(c)=>c.toDataURL()')
    original=frame()
    page.get_by_role('slider',name='Glow',exact=True).fill('65');glow=frame()
    page.get_by_role('slider',name='Glow radius',exact=True).fill('90');assert frame()!=glow
    wider=frame();page.get_by_role('slider',name='Glow threshold',exact=True).fill('90');assert frame()!=wider
    page.get_by_role('button',name='Reset effects',exact=True).click();assert frame()==original
    for label,value in [('Spotlight','80'),('Sharpen','80'),('Output gamma','1.7'),('Black point','30'),('White point','170')]:
        page.get_by_role('slider',name=label,exact=True).fill(value);assert frame()!=original,label
        page.get_by_role('button',name='Reset finish',exact=True).click();assert frame()==original,label
    page.get_by_role('slider',name='Spotlight',exact=True).fill('80');lit=frame()
    page.get_by_role('slider',name='Light X',exact=True).fill('85');assert frame()!=lit
    page.get_by_role('slider',name='Sharpen',exact=True).fill('40')
    expected=page.get_by_label('Rendered ASCII artwork',exact=True).evaluate("(c)=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)")
    with Image.open(download('png')) as exported:assert exported.convert('RGBA').tobytes()==bytes(expected)
    page.get_by_role('button',name='Reset finish',exact=True).click();assert frame()==original
    print('PASS configurable bloom, spotlight position, sharpen, levels and PNG parity',flush=True)
    # New motion uses a separate still-image timeline, with true Canvas changes.
    tab('Style');page.get_by_role('button',name='Fine',exact=True).click()
    tab('Adjust');page.get_by_text('Advanced settings',exact=True).click();page.get_by_label('Reduce motion',exact=True).uncheck();page.get_by_text('Advanced settings',exact=True).click()
    tab('Motion')
    motion=page.get_by_role('combobox',name='Motion',exact=True)
    motion_frames=[]
    for name in ('assemble','disintegrate','breathing','rain','scan','spiral','flow','glitch','dissolve','shimmer'):
        motion.select_option(name)
        seek_motion=page.get_by_role('slider',name='Motion position',exact=True)
        seek_motion.fill('0');page.wait_for_timeout(60);first=frame()
        seek_motion.fill('0.9');page.wait_for_timeout(60);second=frame()
        assert first!=second,name
        motion_frames.append(second)
    assert len(set(motion_frames))==10
    motion.select_option('assemble');page.get_by_label('Motion playback').select_option('once');page.get_by_role('slider',name='Motion duration').fill('2')
    seek_motion.fill('2');page.wait_for_timeout(60);assembled=frame()
    seek_motion.fill('0');page.wait_for_timeout(60);assert frame()!=assembled
    page.get_by_role('slider',name='Motion intensity').fill('0');page.wait_for_timeout(60);assert frame()==assembled
    page.get_by_role('slider',name='Motion intensity').fill('100');page.get_by_label('Motion playback').select_option('loop')
    motion.select_option('breathing');page.get_by_role('slider',name='Motion duration').fill('2')
    animated=download('gif')
    with Image.open(animated) as g:
        assert g.n_frames==20
        g.seek(0);first=g.convert('RGB').tobytes();g.seek(5);assert first!=g.convert('RGB').tobytes()
    page.get_by_label('Format',exact=True).select_option('png')
    tab('Adjust');page.get_by_text('Advanced settings',exact=True).click();page.get_by_label('Reduce motion',exact=True).check();page.get_by_text('Advanced settings',exact=True).click()
    expect(seek_motion).to_be_disabled()
    tab('Style');page.get_by_role('button',name='Bloom',exact=True).click()
    print('PASS ten creative animations change Canvas, still scrub, once, intensity, GIF cycle and reduced motion',flush=True)
    # Dense preview and a real high-resolution PNG on a generated source.
    large=pathlib.Path(tmp)/'large.png';Image.new('RGB',(1920,1080),'#ee99bb').save(large)
    page.locator('input[type=file]').set_input_files(str(large));expect(page.get_by_text('large.png',exact=True)).to_be_visible()
    tab('Adjust');page.get_by_role('slider',name='Detail').fill('2');page.get_by_label('Preview quality').select_option('fast');expect(page.locator('.stage-meta')).to_contain_text('quality cap')
    page.get_by_label('Preview quality').select_option('high');expect(page.locator('.stage-meta')).not_to_contain_text('quality cap')
    page.get_by_label('Export resolution').select_option('1920');expect(page.locator('canvas')).to_have_attribute('width','960')
    assert Image.open(download('png')).size==(1920,1080)
    page.get_by_label('Format',exact=True).select_option('gif');assert '1920' not in page.get_by_label('Export resolution').locator('option').evaluate_all('(els)=>els.map(e=>e.value)')
    print('PASS 2 px detail, budget indicator, fresh 1920px PNG and animation cap',flush=True)
    # HTML embeds freshly rendered artwork and opens without external dependencies.
    import base64,re
    tab('Style');page.get_by_role('button',name='Fine',exact=True).click()
    page.get_by_label('Format',exact=True).select_option('html');page.get_by_label('Export resolution').select_option('1920')
    still_html=download('html');html=still_html.read_text()
    assert '<script' not in html and '<source' not in html
    from io import BytesIO
    with Image.open(BytesIO(base64.b64decode(re.search(r'data:image/png;base64,([A-Za-z0-9+/=]+)',html).group(1)))) as still:
        assert still.size==(1920,1080)
    tab('Adjust')
    advanced=page.locator('#source-mask-settings')
    if not advanced.evaluate('(el)=>el.open'):advanced.locator('summary').click()
    page.get_by_label('Reduce motion',exact=True).uncheck()
    tab('Motion');page.get_by_role('combobox',name='Motion',exact=True).select_option('breathing');page.get_by_role('slider',name='Motion duration',exact=True).fill('2')
    page.get_by_label('Format',exact=True).select_option('html-loop')
    animated_html=download('html-loop');html=animated_html.read_text()
    assert 'prefers-reduced-motion: no-preference' in html
    with Image.open(BytesIO(base64.b64decode(re.search(r'data:image/gif;base64,([A-Za-z0-9+/=]+)',html).group(1)))) as g:
        assert g.size==(480,270) and g.n_frames==20
        g.seek(0);first=g.convert('RGB').tobytes();g.seek(5);assert first!=g.convert('RGB').tobytes()
    html_page=browser.new_page(reduced_motion='reduce');external=[]
    html_page.on('request',lambda req:external.append(req.url) if req.url.startswith(('http://','https://')) else None)
    html_page.goto(animated_html.as_uri());html_page.wait_for_function("document.querySelector('img').naturalWidth===480")
    assert html_page.locator('img').evaluate("(el)=>el.currentSrc.startsWith('data:image/png')")
    html_page.emulate_media(reduced_motion='no-preference')
    html_page.wait_for_function("document.querySelector('img').currentSrc.startsWith('data:image/gif')")
    assert not external;html_page.close()
    # Native full-HD video is conditional on the runtime codec support, not on filename.
    tab('Style');page.get_by_role('button',name='Fine',exact=True).click()
    tab('Adjust');page.get_by_label('Reduce motion',exact=True).check();advanced.locator('summary').click()
    if page.get_by_label('Format',exact=True).locator('option[value=webm]').count():
        page.get_by_label('Format',exact=True).select_option('webm');page.get_by_label('Export resolution').select_option('1920')
        page.get_by_label('Target frame rate',exact=True).select_option('12');page.get_by_label('Video quality',exact=True).select_option('high')
        expect(page.locator('.actual-size').first).to_contain_text('1920 × 1080')
        hd=download('webm');probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(hd)]))
        assert (probe['streams'][0]['width'],probe['streams'][0]['height'])==(1920,1080)
        page.get_by_label('Target frame rate',exact=True).select_option('24');page.get_by_label('Video quality',exact=True).select_option('balanced')
    if page.get_by_label('Format',exact=True).locator('option[value=mp4]').count():
        page.get_by_label('Format',exact=True).select_option('mp4');page.get_by_label('Export resolution').select_option('1920')
        page.get_by_label('Target frame rate',exact=True).select_option('12')
        hd=download('mp4');probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(hd)]))
        assert (probe['streams'][0]['width'],probe['streams'][0]['height'])==(1920,1080)
        assert probe['streams'][0]['codec_name']=='h264'
        page.get_by_label('Target frame rate',exact=True).select_option('24')
    print('PASS standalone HTML with reduced-motion fallback, embedded animated GIF and conditional full-HD video',flush=True)
    # A replacement source must use the same resolution in the selector, label and actual export.
    page.get_by_label('Format',exact=True).select_option('gif')
    odd=pathlib.Path(tmp)/'odd-native.png';Image.new('RGB',(600,400),'#eac18b').save(odd)
    page.locator('input[type=file]').set_input_files(str(odd));expect(page.get_by_text('odd-native.png',exact=True)).to_be_visible()
    expect(page.get_by_label('Export resolution',exact=True)).to_have_value('480')
    expect(page.locator('.actual-size').first).to_contain_text('480 × 320')
    expect(page.get_by_label('Rendered ASCII artwork',exact=True)).to_have_attribute('width','480')
    expect(page.get_by_role('button',name='Play',exact=True)).to_be_disabled()
    assert Image.open(download('gif')).size==(480,320)
    page.get_by_role('button',name='Go to export ↓',exact=True).click()
    expect(page.get_by_role('heading',name='Save your artwork')).to_be_focused()
    print('PASS export resolution stays consistent on source replacement, still playback idle and jump to export',flush=True)
    upload=page.locator('input[type=file]')
    def source(name):
        tab('Style');upload.set_input_files(str(FIXTURES/name));expect(page.locator('.status')).to_have_text('Source ready.');expect(page.get_by_text(name,exact=True)).to_be_visible();expect(page.get_by_role('button',name='Fine')).to_be_enabled();page.get_by_role('button',name='Fine').click()
    def hash_frame():return page.locator('canvas').evaluate('(c)=>c.toDataURL()')
    def seek(value):
        page.get_by_role('slider',name='Playback position').fill(str(value));expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();return hash_frame()
    source('motion.gif');expect(page.get_by_text('64 × 48 · GIF')).to_be_visible();a=seek(0);b=seek(.15);c=seek(.45);assert len({a,b,c})==3;assert seek(.6)==c;assert seek(0)==a;page.wait_for_timeout(150);assert hash_frame()==a
    page.get_by_role('button',name='Restart').click();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();assert hash_frame()==a
    page.get_by_role('button',name='Browse all 37 styles').click();page.get_by_role('button',name='Pixel',exact=True).click();page.get_by_role('button',name='Show essentials').click()
    tab('Color');page.get_by_label('Color palette',exact=True).select_option('rose');tab('Effects');page.get_by_role('slider',name='Glow',exact=True).fill('70')
    gif=download('gif');assert gif.suffix=='.gif';assert Image.open(gif).n_frames==20
    for name in ('seek-colors.webm','seek-colors.mp4'):
        source(name);a,b,c=seek(.4),seek(1.4),seek(2.4);assert len({a,b,c})==3;assert seek(.4)==a
    source('motion.gif');page.get_by_role('button',name='Browse all 37 styles').click();page.get_by_role('button',name='LED',exact=True).click();page.get_by_role('button',name='Show essentials').click()
    page.get_by_text('Crop & rotate',exact=True).click()
    page.get_by_role('slider',name='Crop left',exact=True).fill('25');page.get_by_role('button',name='Rotate right',exact=True).click()
    expect(page.get_by_label('Rendered ASCII artwork',exact=True)).to_have_attribute('width','48')
    for ext in ('WEBM','MP4'):
        option=page.get_by_label('Format',exact=True).locator(f'option[value={ext.lower()}]')
        if option.count():
            output=download(ext.lower());assert output.suffix=='.'+ext.lower();probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(output)]));assert len(probe['streams'])==1 and probe['streams'][0]['codec_type']=='video';assert ext.lower() in probe['format']['format_name'];assert (probe['streams'][0]['width'],probe['streams'][0]['height'])==(48,48);print('PASS cropped UI download',ext,probe['streams'][0]['codec_name'],flush=True)
        else:print('SKIP unsupported UI download',ext,flush=True)
    page.get_by_role('button',name='Reset framing',exact=True).click();page.get_by_text('Crop & rotate',exact=True).click()
    tab('Adjust');page.get_by_text('Advanced settings',exact=True).click();page.get_by_label('Background mode').select_option('color');page.get_by_label('Background color').fill('#22aacc');page.get_by_role('slider',name='Background tolerance',exact=False).fill('10');page.get_by_label('Background mode').select_option('light')
    # Upload errors are local to the preview; the existing paused frame and settings survive.
    source('motion.gif');seek(.15);tab('Adjust');page.get_by_role('slider',name='Detail').fill('12')
    old_frame=hash_frame();old_position=page.get_by_role('slider',name='Playback position').input_value();old_detail=page.get_by_role('slider',name='Detail').input_value()
    oversized=pathlib.Path(tmp)/'oversized.png'
    with oversized.open('wb') as f:f.truncate(30*1024*1024+1)
    bad_cases=[({'name':'bad.txt','mimeType':'text/plain','buffer':b'not an image'},'Unsupported file'),(str(oversized),'30 MB limit'),({'name':'broken.png','mimeType':'image/png','buffer':b'not a PNG'},'could not be decoded')]
    for w,h in [(1280,900),(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)')
        for bad,reason in bad_cases:
            upload.set_input_files(bad);alert=page.get_by_role('alert');expect(alert).to_have_count(1);expect(alert).to_contain_text(reason);expect(alert).to_contain_text('Previous source kept.')
            expect(page.locator('.stage').get_by_role('alert')).to_be_visible();assert page.locator('.export-panel').get_by_role('alert').count()==0
            assert alert.evaluate('(el)=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}')
            assert alert.bounding_box()['y']<page.locator('.viewport').bounding_box()['y']
            expect(page.get_by_text('motion.gif',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
            assert hash_frame()==old_frame;assert page.get_by_role('slider',name='Playback position').input_value()==old_position;assert page.get_by_role('slider',name='Detail').input_value()==old_detail
    source('still.png');expect(page.get_by_role('alert')).to_have_count(0);assert hash_frame()!=old_frame
    page.set_viewport_size({'width':1280,'height':900});print('PASS unsupported, oversized and corrupt uploads: one visible alert near Upload at desktop/390/320, retained source/frame/settings/time, successful next upload',flush=True)
    page.get_by_role('button',name='Use demo').click();expect(page.get_by_text('ASCII Visual — Pink Lilies.webp',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    tab('Adjust');page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');expect(page.get_by_role('button',name='Download',exact=True)).to_be_visible();page.emulate_media(reduced_motion='reduce');expect(page.get_by_text('Reduced motion enabled')).to_be_visible();assert not errors,errors
    for w,h in [(390,844),(320,568)]:
        page.set_viewport_size({'width':w,'height':h});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert page.locator('.stage').bounding_box()['y']<page.locator('.appearance').bounding_box()['y']<page.locator('.export-panel').bounding_box()['y']
    page.set_viewport_size({'width':1280,'height':900});page.locator('input[type=file]').set_input_files(str(FIXTURES/'motion.gif'));expect(page.get_by_text('motion.gif',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();page.get_by_label('Format',exact=True).select_option('gif');page.get_by_role('button',name='Download',exact=True).click();expect(page.get_by_role('button',name='Cancel export')).to_be_visible();page.get_by_role('button',name='Cancel export').click();expect(page.locator('.status')).to_have_text('Export cancelled.');expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();print('PASS export progress and cancellation',flush=True)
    # Local recipe survives a page reload, but never stores media bytes.
    stored=page.evaluate("JSON.parse(localStorage.getItem('ascii-visual.looks.v1'))")
    assert len(stored)==1 and stored[0]['name']=='QA custom' and set(stored[0])=={'name','style','settings'}
    open_ui(page);page.get_by_role('button',name='MAKE IT ASCII').click();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    page.get_by_text('Manual & experimental tools',exact=True).click()
    page.get_by_role('button',name='Presets & creative tools →',exact=True).click()
    page.get_by_role('button',name='Advanced editor →',exact=True).click()
    page.get_by_text('My looks',exact=False).first.click();page.get_by_label('Saved look',exact=True).select_option('QA custom')
    page.get_by_role('button',name='Apply look',exact=True).click();tab('Adjust')
    expect(page.get_by_label('Custom characters',exact=True)).to_have_value(' .ABC#@')
    expect(page.get_by_role('slider',name='Detail',exact=True)).to_have_value('11')
    tab('Style');page.get_by_role('button',name='Remove',exact=True).click()
    assert page.evaluate("JSON.parse(localStorage.getItem('ascii-visual.looks.v1')).length")==0
    print('PASS local settings-only recipe survives reload and can be removed',flush=True)
    page.close();page=browser.new_page();open_ui(page);page.evaluate('window.MediaRecorder=undefined');page.get_by_role('button',name='MAKE IT ASCII').click();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();page.locator('input[type=file]').set_input_files(str(FIXTURES/'motion.gif'));expect(page.get_by_text('motion.gif',exact=True)).to_be_visible();expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled();assert page.get_by_label('Format',exact=True).locator('option').all_text_contents()==['PNG','GIF','HTML · still','HTML · animated'];expect(page.locator('.export-note')).to_contain_text('unavailable');print('PASS fallback when native video recording unavailable (simulated)',flush=True)
    browser.close();print('PASS '+('offline React runtime' if OFFLINE else 'Vite UI')+': full UI demo, source upload, scrub/pause/restart, settings, dimensions, PNG/video/GIF downloads, validation, mobile layout, reduced motion')
