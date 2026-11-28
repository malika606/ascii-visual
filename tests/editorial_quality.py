"""Actual shared-renderer outputs for editorial recipes on the optimized GIF."""
import base64,io,json,os,pathlib
from PIL import Image,ImageStat,ImageDraw,ImageOps
from playwright.sync_api import sync_playwright
from ui_runtime import BASE,OFFLINE
assert not OFFLINE
folder=pathlib.Path(os.environ.get('ASCII_SCREENSHOTS','artifacts/screenshots'))/'editorial'
folder.mkdir(parents=True,exist_ok=True)
def decode(url):return Image.open(io.BytesIO(base64.b64decode(url.split(',',1)[1]))).convert('RGB')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    page=browser.new_page()
    page.goto(BASE)
    result=page.evaluate("""async ()=>{
      const {demoFile}=await import('/src/media/demo.ts');
      const {loadSource}=await import('/src/media/source.ts');
      const {Renderer}=await import('/src/engine/renderer.ts');
      const {presets,featuredPresets}=await import('/src/engine/settings.ts');
      const file=await demoFile(),source=await loadSource(file);
      try{
        const canvas=document.createElement('canvas'),renderer=new Renderer(canvas),rows=[];
        for(const t of [0,1.12,1.8]){
          const frame=source.frame(t),original=frame.toDataURL();
          const looks=featuredPresets.map(name=>{
            renderer.draw(frame,source.width,source.height,presets[name],t,true,384);
            return {name,png:canvas.toDataURL()};
          });
          rows.push({t,original,looks});
        }
        return {bytes:file.size,duration:source.duration,width:source.width,height:source.height,rows};
      }finally{source.dispose();}
    }""")
    browser.close()
assert (result['width'],result['height'])==(384,304)
assert abs(result['duration']-2.34)<.001 and result['bytes']<1100000
sheet=Image.new('RGB',(3*290,9*245),'#181818');draw=ImageDraw.Draw(sheet)
metrics=[]
for i,row in enumerate(result['rows']):
    images={'Source':decode(row['original']),**{r['name']:decode(r['png']) for r in row['looks']}}
    assert len({im.tobytes() for name,im in images.items() if name!='Source'})==8
    mono=images['Noir Film'];r,g,b=mono.split();assert r.tobytes()==g.tobytes()==b.tobytes()
    for j,(name,im) in enumerate(images.items()):
        assert im.size==(384,304) and im.getbbox() is not None
        avg=sum(ImageStat.Stat(im).mean)/3
        assert avg>4,(name,avg)
        metrics.append({'time':row['t'],'recipe':name,'mean_rgb':avg})
        im.save(folder/f'{i}-{name.lower().replace(" ","-")}.png')
        x=(j%3)*290;y=(i*3+j//3)*245
        draw.text((x+6,y+4),f'{row["t"]:.2f}s / {name}',fill='white')
        thumb=ImageOps.contain(im,(278,216));sheet.paste(thumb,(x+6,y+24))
sheet.save(folder/'comparison.png')
(folder/'metrics.json').write_text(json.dumps({'source_bytes':result['bytes'],'duration':result['duration'],'frames':metrics,'note':'Real RGB pixel means; not aesthetic scores or competitor parity.'},indent=2))
print('PASS optimized demo, 24 distinct recipe renders across 3 frames, monochrome and nonempty images',flush=True)
