"""Actual shared-renderer outputs for editorial recipes on the optimized GIF."""
import base64,io,json,os,pathlib
from PIL import Image,ImageStat,ImageDraw,ImageOps
import math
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
      const {default:fixtureUrl}=await import('/src/assets/demo-shrek.gif?url');
      const {loadSource}=await import('/src/media/source.ts');
      const {Renderer}=await import('/src/engine/renderer.ts');
      const {presets,featuredPresets}=await import('/src/engine/settings.ts');
      const {previousRecipes}=await import('/tests/editorial_before.ts');
      const {decodeGif}=await import('/src/media/gif.ts');
      const {simpleBackgroundMask,automaticBackgroundMask,cleanupSettings}=await import('/src/engine/cleanup.ts');
      const file=new File([await (await fetch(fixtureUrl)).blob()],'regression.gif',{type:'image/gif'}),source=await loadSource(file);
      try{
        const canvas=document.createElement('canvas'),renderer=new Renderer(canvas),rows=[];
        const gif=decodeGif(await file.arrayBuffer());
        const sample=document.createElement('canvas');sample.width=320;sample.height=Math.round(320*gif.height/gif.width);
        const ctx=sample.getContext('2d',{willReadFrequently:true});
        const raw=document.createElement('canvas');raw.width=gif.width;raw.height=gif.height;const rc=raw.getContext('2d');
        const safety=gif.frames.map((f,i)=>{
          rc.putImageData(new ImageData(f.rgba,gif.width,gif.height),0,0);ctx.clearRect(0,0,sample.width,sample.height);ctx.drawImage(raw,0,0,sample.width,sample.height);
          const data=ctx.getImageData(0,0,sample.width,sample.height).data;
          const simple=simpleBackgroundMask(data,sample.width,sample.height,16,100);
          const auto=automaticBackgroundMask(data,sample.width,sample.height,cleanupSettings({...presets['Soft Hybrid'],cleanupMode:'auto'}));
          let removed=0,minAuto=255;for(let p=0;p<simple.length;p++){if(simple[p]<255)removed++;minAuto=Math.min(minAuto,auto[p]);}
          return {frame:i,removed,minAuto};
        });
        for(const t of [0,1.12,1.8]){
          const frame=source.frame(t),original=frame.toDataURL();
          const looks=featuredPresets.map(name=>{
            renderer.draw(frame,source.width,source.height,presets[name],t,true,384);
            const png=canvas.toDataURL();renderer.draw(frame,source.width,source.height,previousRecipes[name],t,true,384);
            return {name,png,before:canvas.toDataURL()};
          });
          rows.push({t,original,looks});
        }
        return {bytes:file.size,duration:source.duration,width:source.width,height:source.height,rows,safety};
      }finally{source.dispose();}
    }""")
    browser.close()
assert (result['width'],result['height'])==(384,304)
assert abs(result['duration']-2.34)<.001 and result['bytes']<1100000
# Regression: the exact GIF and 16% tolerance/100% strength reported by the user.
assert len(result['safety'])==35
assert all(f['removed']==0 and f['minAuto']>=204 for f in result['safety']),result['safety']
(folder/'cleanup-safety.json').write_text(json.dumps(result['safety'],indent=2))
print('PASS all 35 Shrek frames protected from ambiguous color-key removal',flush=True)
sheet=Image.new('RGB',(3*290,9*245),'#181818');draw=ImageDraw.Draw(sheet)
metrics=[]
comparison=Image.new('RGB',(3*384,24*328),'#181818');labels=ImageDraw.Draw(comparison)
def structure(im,source):
    # Low-pass enough to compare the subject and tonal structure rather than individual glyph edges.
    a=list(im.convert('L').resize((24,19),Image.Resampling.BOX).getdata());b=list(source.convert('L').resize((24,19),Image.Resampling.BOX).getdata())
    am,bm=sum(a)/len(a),sum(b)/len(b);av=[x-am for x in a];bv=[x-bm for x in b]
    corr=sum(x*y for x,y in zip(av,bv))/max(1e-9,math.sqrt(sum(x*x for x in av)*sum(y*y for y in bv)))
    sorted_a=sorted(a);return {'correlation':round(corr,4),'p95_p05':sorted_a[int(.95*len(a))]-sorted_a[int(.05*len(a))]}
for i,row in enumerate(result['rows']):
    images={'Source':decode(row['original']),**{r['name']:decode(r['png']) for r in row['looks']}}
    for k,look in enumerate(row['looks']):
        name=look['name'];before=decode(look['before']);after=images[name];original=images['Source'];row_y=(i*8+k)*328
        old_m,new_m=structure(before,original),structure(after,original)
        metrics.append({'time':row['t'],'recipe':name,'before_structure':old_m,'after_structure':new_m})
        assert new_m['p95_p05']>=12,(name,row['t'],new_m,'flat output')
        if name in ('Soft Hybrid','Noir Film','Bright Mono'):assert new_m['correlation']>.65,(name,row['t'],new_m,'lost source structure')
        for col,(caption,img) in enumerate([('Source',original),('Before',before),('After',after)]):
            labels.text((col*384+6,row_y+5),f'{row["t"]:.2f}s / {name} / {caption}',fill='white');comparison.paste(img,(col*384,row_y+24))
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
comparison.save(folder/'before-after.png')
(folder/'metrics.json').write_text(json.dumps({'source_bytes':result['bytes'],'duration':result['duration'],'frames':metrics,'note':'Real RGB means, low-pass luma correlation and tonal span; not aesthetic scores or competitor parity.'},indent=2))
print('PASS optimized demo, 24 distinct recipe renders across 3 frames, monochrome and nonempty images',flush=True)
