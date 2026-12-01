"""Release gate against the built site, without dev imports or mocked rendering."""
import base64,hashlib,io,json,os,pathlib,re,tempfile,time
from urllib.parse import urlsplit
from PIL import Image,ImageDraw,ImageOps
from playwright.sync_api import sync_playwright,expect

BASE=os.environ.get('ASCII_TEST_URL','http://127.0.0.1:4173/')
FOLDER=pathlib.Path(os.environ.get('ASCII_SCREENSHOTS','artifacts/screenshots'))/'release'
FOLDER.mkdir(parents=True,exist_ok=True)
families={'ASCII':['Fine ASCII','Crisp ASCII','Color ASCII','Pink Blocks'],
          'Pixelizer':['Crisp Pixels','Soft Tiles','Vivid Mosaic','Retro Screen'],
          'Bedazzle':['Luminous Beads','Soft Pearls','Gloss Beads','Diamond']}
def rgba_bytes(url):return Image.open(io.BytesIO(base64.b64decode(url.split(',',1)[1]))).convert('RGBA')
def composite(im):
    canvas=Image.new('RGBA',im.size,(0,0,0,255));canvas.alpha_composite(im.convert('RGBA'));return canvas.convert('RGB')
def varied(im):return any(b-a>12 for a,b in composite(im).getextrema())
def digest(im):return hashlib.sha256(im.convert('RGBA').tobytes()).hexdigest()
def same_origin(url):
    a,b=urlsplit(url),urlsplit(BASE)
    return a.scheme in ('data','blob','about') or (a.scheme,a.netloc)==(b.scheme,b.netloc)

with sync_playwright() as p,tempfile.TemporaryDirectory() as td:
    browser=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(accept_downloads=True,viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[];requests=[];metrics=[];hashes=set();thumbs=set()
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
    page.goto(BASE);page.get_by_role('button',name='MAKE IT ASCII').click()
    expect(page.get_by_text('ASCII Visual — Pink Lilies.webp',exact=True)).to_be_visible(timeout=20000)
    expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    expect(page.get_by_role('slider',name='Playback position',exact=True)).to_have_count(0)
    # Public bundle must never expose our internal planning/editor tools.
    for label in ['Render Lab · compare 24 looks','Save settings JSON','Full settings for this look','Start Classic ASCII manually','Presets & creative tools →','Fine Pixels · tuned study','Advanced editor →']:
        expect(page.get_by_role('button',name=label,exact=True)).to_have_count(0)
    expect(page.get_by_text('Manual & experimental tools',exact=True)).to_have_count(0)
    expect(page.get_by_text('LAB / EXPERIMENT 01',exact=True)).to_have_count(0)
    expect(page.get_by_role('button',name='Reset settings',exact=True)).to_be_visible()
    art=page.get_by_label('Rendered ASCII artwork',exact=True)
    categories=page.get_by_role('group',name='Effect category',exact=True)
    fmt=page.get_by_label('Format',exact=True);res=page.get_by_label('Export resolution',exact=True)
    def choose(family,name):
        categories.get_by_role('button',name=family,exact=True).click()
        group=page.get_by_role('group',name=family+' collection',exact=True)
        expect(group.get_by_role('button')).to_have_count(4)
        group.get_by_role('button',name=name,exact=True).click()
        expect(group.get_by_role('button',name=name,exact=True)).to_have_attribute('aria-pressed','true')
        expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
        return group
    def download(button='Download'):
        with page.expect_download(timeout=90000) as d:page.get_by_role('button',name=button,exact=True).click()
        return pathlib.Path(d.value.path()).read_bytes()
    def png():return Image.open(io.BytesIO(download())).convert('RGBA')
    fmt.select_option('png');res.select_option('960')
    sheet=Image.new('RGB',(4*300,3*322),'#161616');labels=ImageDraw.Draw(sheet)
    for i,(family,names) in enumerate(families.items()):
        for j,name in enumerate(names):
            group=choose(family,name);expect(group.locator('img')).to_have_count(4,timeout=30000)
            thumbs.add(group.get_by_role('button',name=name,exact=True).locator('img').get_attribute('src'))
            expect(art).to_have_attribute('width','960');expect(art).to_have_attribute('height','960')
            # A fresh PNG at identical raster and quality must match the actual preview.
            preview=rgba_bytes(art.evaluate('(c)=>c.toDataURL("image/png")'))
            exported=png();assert exported.size==(960,960),(name,exported.size)
            assert digest(preview)==digest(exported),(name,'preview/export mismatch')
            assert varied(exported),(name,'blank/flat output')
            hashes.add(digest(exported))
            if name=='Pink Blocks':
                lo,hi=exported.getchannel('A').getextrema();assert lo==0 and hi>0,(lo,hi)
            if family=='ASCII':
                raw=download('Download .txt').decode('utf-8');lines=raw.split('\n')
                grid=page.get_by_label('Actual character grid',exact=True).inner_text()
                cols,rows=map(int,re.match(r'(\d+) × (\d+)',grid).groups())
                assert len(lines)==rows and all(len(line)==cols for line in lines),(name,cols,rows)
                assert any(line.strip() for line in lines),name
            metrics.append({'family':family,'name':name,'sha256_rgba':digest(exported),'size':exported.size,'preview_matches_png':True,'alpha_range':exported.getchannel('A').getextrema()})
            exported.save(FOLDER/(name.lower().replace(' ','-')+'.png'))
            x,y=j*300,i*322;labels.text((x+8,y+6),family+' / '+name,fill='white');sheet.paste(composite(exported).resize((280,280),Image.Resampling.LANCZOS),(x+8,y+30))
        # Still HTML must contain the exact artwork and no external script.
        choose(family,names[0]);fmt.select_option('html');res.select_option('960')
        html=download().decode('utf-8');assert '<script' not in html.lower()
        embedded=re.search(r'data:image/png;base64,([A-Za-z0-9+/=]+)',html).group(1)
        poster=Image.open(io.BytesIO(base64.b64decode(embedded))).convert('RGBA')
        assert digest(poster)==digest(rgba_bytes(art.evaluate('(c)=>c.toDataURL("image/png")')))
        fmt.select_option('png');res.select_option('960')
    assert len(hashes)==12 and len(thumbs)==12
    # All categories keep their compact controls and no internal controls after navigation.
    expect(page.get_by_role('button',name='Reset settings',exact=True)).to_be_visible()
    expect(page.get_by_role('button',name='Save settings JSON',exact=True)).to_have_count(0)
    expect(page.get_by_text('Manual & experimental tools',exact=True)).to_have_count(0)
    page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(FOLDER/'public-mobile.png'),full_page=True)
    page.set_viewport_size({'width':1440,'height':900})
    sheet.save(FOLDER/'all-twelve.png')
    # Animated color fixture with actual spatial motion. No third-party media.
    gif=pathlib.Path(td)/'release-motion.gif';frames=[]
    for i in range(4):
        im=Image.new('RGB',(480,480),'#101020');d=ImageDraw.Draw(im)
        d.ellipse((30+i*90,65,155+i*90,205),fill='#fc76b7')
        d.rectangle((60,280,400,400),fill='#38b9df');d.polygon([(240,215),(185,345),(295,345)],fill='#f7dc7b')
        frames.append(im)
    frames[0].save(gif,save_all=True,append_images=frames[1:],duration=500,loop=0,disposal=2)
    page.locator('input[type=file]').set_input_files(str(gif))
    expect(page.get_by_text('release-motion.gif',exact=True)).to_be_visible()
    expect(page.get_by_role('button',name='Download',exact=True)).to_be_enabled()
    for family,name in [('ASCII','Pink Blocks'),('Pixelizer','Vivid Mosaic'),('Bedazzle','Gloss Beads')]:
        choose(family,name);fmt.select_option('gif');res.select_option('480')
        data=download()
        with Image.open(io.BytesIO(data)) as im:
            assert im.size==(480,480) and im.n_frames>=2,(family,im.size,im.n_frames)
            first=im.convert('RGB');im.seek(im.n_frames//2);middle=im.convert('RGB')
            assert first.tobytes()!=middle.tobytes(),(family,'animation lost')
        (FOLDER/(family.lower()+'-motion.gif')).write_bytes(data)
    # Verify the built site and the upload/export process stay local.
    assert not errors,errors
    assert all(same_origin(url) for url in requests),[u for u in requests if not same_origin(u)]
    assert not any('shrek' in url.lower() for url in requests),requests
    (FOLDER/'results.json').write_text(json.dumps({'png_checks':metrics,'distinct_pngs':len(hashes),'distinct_thumbnails':len(thumbs),'gif_families':list(families),'html_still_families':list(families),'external_requests':0,'browser_errors':0,'note':'Automated output integrity, not subjective aesthetic approval.'},indent=2))
    browser.close()
    print('PASS production release: 12 distinct PNGs match preview, 4 TXT, 3 HTML still, 3 animated GIF, local requests only',flush=True)
