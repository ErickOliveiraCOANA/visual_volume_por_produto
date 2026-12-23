import json,zipfile,glob,os
from pathlib import Path
from playwright.sync_api import sync_playwright
f=glob.glob(str(Path(__file__).resolve().parents[1]/'dist'/'*.2.0.0.0.pbiviz'))[0]
with zipfile.ZipFile(f) as z:
 assert z.testzip() is None
 p=json.loads(z.read('package.json')); meta=json.loads(z.read(p['resources'][0]['file']))
 assert meta['visual']['guid']==p['visual']['guid']
 assert meta['visual']['version']=='2.0.0.0'
 js=meta['content']['js']; css=meta['content']['css']; guid=p['visual']['guid']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1104,'height':376},device_scale_factor=1)
 err=[];page.on('pageerror',lambda e:err.append(str(e)))
 page.set_content('<html><head><style>html,body{margin:0;width:100%;height:100%;background:#fff}#target{width:100%;height:100%;}</style></head><body><div id="target"></div><script>window.powerbi={visuals:{plugins:{}}};</script></body></html>')
 page.add_style_tag(content=css);page.add_script_tag(content=js)
 page.evaluate('''(guid)=>{
    const id=(p,c)=>({p,c,getKey(){return p+'|'+(c??'');},equals(o){return this.getKey()===o.getKey()},includes(o){return this.p===o.p&&(this.c==null||this.c===o.c)}});
    let selected=[],cb;
    const selection={getSelectionIds:()=>selected,registerOnSelectCallback:x=>cb=x,clear:()=>{selected=[];cb?.(selected);return Promise.resolve([])},select:(a,m)=>{selected=m?[...selected,a]:[a];cb?.(selected);return Promise.resolve(selected)},showContextMenu:()=>Promise.resolve({})};
    window.tip=null;window.fail=[];
    const host={instanceId:'test1',hostCapabilities:{allowInteractions:true},colorPalette:{isHighContrast:false,foreground:{value:'#000'},background:{value:'#fff'}},createSelectionManager:()=>selection,createSelectionIdBuilder:()=>({p:null,c:null,withCategory(a,i){this.p=a.values[i];return this;},withSeries(v,g){this.c=g.name;return this;},createSelectionId(){return id(this.p,this.c);}}),tooltipService:{enabled:()=>true,show:o=>window.tip=o,move:o=>window.tip=o,hide:()=>window.tip=null},eventService:{renderingStarted:()=>{},renderingFinished:()=>{},renderingFailed:(o,e)=>window.fail.push(e)}};
    window.visual=window.powerbi.visuals.plugins[guid].create({element:document.getElementById('target'),host});
    const names=['A15','CTC','ACR','A36','SCR','TIM','CSP','MEL','CDR','VIT','MIX A15/ARD36','MIX CTC/CSP'];
    const sets=[
      ['UK/USA/RIK',[2150000,1650000,1120000,660000,480000,490000,110000,160000,90000,70000,12000,18000],[3020000,1850000,1250000,770000,770000,370000,140000,120000,85000,85000,30000,30000]],
      ['EU/COA',[1450000,700000,330000,300000,490000,70000,12000,20000,10000,15000,0,0],[1350000,860000,280000,250000,420000,140000,20000,20000,10000,10000,0,0]],
      ['EU (-)/CRZ',[750000,110000,220000,220000,310000,50000,10000,40000,15000,30000,0,0],[400000,0,150000,120000,220000,20000,10000,10000,0,0,0,0]],
      ['GEN/RX',[310000,420000,50000,80000,190000,60000,40000,20000,10000,10000,0,0],[450000,430000,100000,100000,200000,80000,10000,10000,0,0,0,0]]
    ];
    const gs=sets.map(([name,a,f])=>({name,values:[{source:{roles:{realizado:true}},values:a},{source:{roles:{previsao:true}},values:f}]}));
    const points=gs.flatMap(g=>g.values);points.source={roles:{classificacao:true}};points.grouped=()=>gs;
    window.dv={metadata:{objects:{}},categorical:{categories:[{source:{roles:{variedade:true}},values:names}],values:points}};
    window.refresh=(w,h)=>window.visual.update({viewport:{width:w,height:h},dataViews:[window.dv],type:2});
    window.refresh(1104,376);
 }''',guid)
 assert page.locator('.vpp-point').count()==48, page.evaluate('window.fail')
 page.screenshot(path='vpp-preview2.png')
 bar=page.locator('.vpp-point').first
 bar.locator('rect.vpp-focus').hover()
 assert page.locator('.vpp-tooltip').count()==1
 assert '71,19%' in page.locator('.vpp-tooltip').inner_text()
 bar.locator('rect.vpp-focus').click()
 assert page.locator('.vpp-point[opacity="0.24"]').count()==47
 page.locator('.vpp-point').nth(1).locator('rect.vpp-focus').click(modifiers=['Control'])
 assert page.locator('.vpp-point[opacity="1"]').count()==2
 page.locator('.vpp-legend').click(position={'x':5,'y':5})
 assert page.locator('.vpp-point[opacity="1"]').count()==48
 page.set_viewport_size({'width':640,'height':320})
 page.evaluate('refresh(640,320)')
 assert page.locator('.vpp-scroll').evaluate('(e)=>e.scrollWidth>e.clientWidth')
 page.evaluate('dv.metadata.objects={aparencia:{legenda:false,eixoY:false,rotulos:true,ordenar:false},analise:{zoom:200},interacao:{tooltip:false}};refresh(640,320)')
 assert page.locator('.vpp-legend').count()==0
 assert page.locator('.vpp-point text').count()>0
 page.locator('.vpp-point rect.vpp-focus').first.hover()
 assert page.evaluate('window.tip.dataItems.some(x=>x.displayName==="Realizado")')
 # Validate formatting descriptors against the packaged capability metadata.
 cards=page.evaluate('visual.getFormattingModel().cards')
 assert len(cards)==9
 for card in cards:
  for sl in card['groups'][0]['slices']:
   assert sl['control']['type'] in ['Dropdown','NumUpDown','ColorPicker','ToggleSwitch']
 # Mode switch, TopN, KPIs and deviation.
 page.set_viewport_size({'width':1104,'height':460})
 page.evaluate('dv.metadata.objects={aparencia:{modo:"atingimento",controles:true,rotulos:true},kpis:{mostrar:true},analise:{topN:3},barras:{linhaMeta:true}};refresh(1104,460)')
 assert page.locator('.vpp-point').count()==12
 assert page.locator('.vpp-kpi').count()==5
 assert page.locator('.vpp-note').inner_text()=='Top 3 de 12 itens.'
 assert page.locator('svg line[stroke-dasharray="5 3"]').count()==1
 page.screenshot(path='vpp-attainment.png')
 page.locator('.vpp-toolbar select').select_option('desvioKg')
 assert page.locator('svg[aria-label$="desvioKg"]').count()==1
 assert page.locator('rect.vpp-actual[fill="#CF3D51"]').count()>=1
 assert page.locator('rect.vpp-actual[fill="#16864E"]').count()>=1
 page.evaluate('dv.metadata.objects={aparencia:{modo:"desvioPct",layout:"multiples"},analise:{topN:4},legenda:{posicao:"right"}};refresh(1104,460)')
 assert page.locator('.vpp-panel').count()==4
 assert page.locator('.vpp-point').count()==16
 page.screenshot(path='vpp-multiples.png')
 # ungrouped classification-only data; a missing forecast, a zero forecast, a negative difference
 page.evaluate("""window.dv={metadata:{objects:{aparencia:{modo:'atingimento'},analise:{criterio:'auto'}}},categorical:{categories:[{source:{roles:{classificacao:true}},values:['GEN/RX','EU/COA','UK/USA/RIK','EU (-)/CRZ']}],values:[{source:{roles:{realizado:true}},values:[20,0,10,80]},{source:{roles:{previsao:true}},values:[null,0,20,40]},{source:{roles:{tooltip:true},displayName:'Clientes'},values:[1,2,3,4]}]}};refresh(1104,460)""")
 assert page.locator('.vpp-point').count()==4, page.evaluate('window.fail')
 assert page.locator('.vpp-xlabel').first.text_content().startswith('UK/USA/RIK')
 assert page.locator('rect.vpp-actual').count()==2
 page.locator('.vpp-point rect.vpp-focus').nth(1).hover()
 assert 'Clientes' in page.locator('.vpp-tooltip').inner_text()
 assert '—' in page.locator('.vpp-tooltip').inner_text()
 page.screenshot(path='vpp-classification.png')
 page.evaluate('dv.metadata.objects={aparencia:{modo:"volume"},eixos:{automatico:false,minimo:0,maximo:20},cores:{uk:{solid:{color:"#123456"}}}};refresh(1104,460)')
 assert 'recortados' in page.locator('.vpp-note').inner_text()
 assert page.locator('rect.vpp-actual[fill="#123456"]').count()==1
 # Cross-highlight and high-level validation for responsive resize.
 page.evaluate("""dv.metadata.objects={aparencia:{modo:'volume'}};dv.categorical.values[0].highlights=[5,null,4,null];dv.categorical.values[1].highlights=[10,null,10,null];refresh(640,320)""")
 assert page.locator('rect.vpp-actual[fill-opacity="0.25"]').count()==4
 assert not page.evaluate('window.fail'),page.evaluate('window.fail')
 assert not err,err
 print('PASS: cross-highlight, v2 package, render, rich/native tooltip, selection, resize, scroll, 9 formatting cards, four modes, Top N, KPIs, toolbar, small multiples, classification only, null/zero handling, extra tooltip fields, manual limits, custom colors.')
 browser.close()
