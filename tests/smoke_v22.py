import json,zipfile,glob,os
from pathlib import Path
from playwright.sync_api import sync_playwright
f=glob.glob(str(Path(__file__).resolve().parents[1]/'dist'/'*.2.2.0.0.pbiviz'))[0]
with zipfile.ZipFile(f) as z:
 assert z.testzip() is None
 p=json.loads(z.read('package.json')); meta=json.loads(z.read(p['resources'][0]['file']))
 assert meta['visual']['guid']==p['visual']['guid']
 assert meta['visual']['version']=='2.2.0.0'
 js=meta['content']['js']; css=meta['content']['css']; guid=p['visual']['guid']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1104,'height':376},device_scale_factor=1)
 err=[];page.on('pageerror',lambda e:err.append(str(e)))
 page.set_content('<html><head><style>html,body{margin:0;width:100%;height:100%;background:#fff}#target{width:100%;height:100%;}</style></head><body><div id="target"></div><script>window.powerbi={visuals:{plugins:{}}};</script></body></html>')
 page.add_style_tag(content=css);page.add_script_tag(content=js)
 page.evaluate('''(guid)=>{
    const id=(p,c)=>({p,c,getKey(){return p+'|'+(c??'');},getSelector(){return {data:[...(p===null?[]:[{category:p}]),...(c===null?[]:[{series:c}])]};},equals(o){return this.getKey()===o.getKey()},includes(o){return this.p===o.p&&(this.c==null||this.c===o.c)}});
    let selected=[],cb;
    const selection={getSelectionIds:()=>selected,registerOnSelectCallback:x=>cb=x,clear:()=>{selected=[];cb?.(selected);return Promise.resolve([])},select:(a,m)=>{selected=m?[...selected,a]:[a];cb?.(selected);return Promise.resolve(selected)},showContextMenu:()=>Promise.resolve({})};
    window.tip=null;window.fail=[];
    const host={instanceId:'test1',hostCapabilities:{allowInteractions:true},colorPalette:{isHighContrast:false,foreground:{value:'#000'},background:{value:'#fff'},getColor:name=>({value:({'Norte':'#118DFF','Sul':'#12239E','Leste':'#E66C37','Oeste':'#6B007B','Central':'#E044A7','Externo':'#744EC2'})[name]||'#D64550'})},createSelectionManager:()=>selection,createSelectionIdBuilder:()=>({p:null,c:null,withCategory(a,i){this.p=a.values[i];return this;},withSeries(v,g){this.c=g.name;return this;},createSelectionId(){return id(this.p,this.c);}}),tooltipService:{enabled:()=>true,show:o=>window.tip=o,move:o=>window.tip=o,hide:()=>window.tip=null},eventService:{renderingStarted:()=>{},renderingFinished:()=>{},renderingFailed:(o,e)=>window.fail.push(e)}};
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
 assert 'Atingimento' not in page.locator('.vpp-tooltip').inner_text()
 assert page.locator('.vpp-tooltip .vpp-track').count()==0
 bar.locator('rect.vpp-focus').click()
 assert page.locator('.vpp-point[opacity="0.24"]').count()==47
 assert page.locator('.vpp-point.vpp-selected').count()==1
 assert page.locator('.vpp-xlabel[font-weight="700"]').count()==1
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
 assert page.evaluate('window.tip.dataItems.some(x=>x.displayName==="Produzido")')
 # Validate formatting descriptors against the packaged capability metadata.
 cards=page.evaluate('visual.getFormattingModel().cards')
 assert len(cards)==9
 colors=next(c for c in cards if c['uid']=='cores')
 slices=colors['groups'][0]['slices']
 assert [sl['displayName'] for sl in slices]==['UK/USA/RIK','EU/COA','EU (-)/CRZ','GEN/RX','Desvio positivo','Desvio negativo']
 assert all(sl['control']['properties']['descriptor']['selector']=={'data':[{'series':sl['displayName']}]} for sl in slices[:4])
 for card in cards:
  for sl in card['groups'][0]['slices']:
   assert sl['control']['type'] in ['Dropdown','NumUpDown','ColorPicker','ToggleSwitch','TextInput']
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
 # Dynamic category names, host palette (>4 categories), measure names and rounded outer corners.
 page.evaluate("""const cats=['Norte','Sul','Leste','Oeste','Central','Externo'];const gs=cats.map((name,i)=>({name,values:[{source:{displayName:'Kg produzidos',roles:{realizado:true}},values:[10+i,-15-i]},{source:{displayName:'Planejamento',roles:{previsao:true}},values:[20+i,-10-i]}]}));const vs=gs.flatMap(g=>g.values);vs.source={roles:{classificacao:true},displayName:'Região'};vs.grouped=()=>gs;window.dv={metadata:{objects:{aparencia:{rotulos:true},barras:{arredondamento:5},eixos:{tituloX:true,textoTituloX:'Cultivar',tituloY:true,textoTituloY:'Peso líquido',negritoX:true,italicoY:true,sublinhadoTituloY:true,corFonteX:{solid:{color:'#125678'}},corFonteTituloY:{solid:{color:'#654321'}}},legenda:{negrito:true,corFonte:{solid:{color:'#345678'}}},rotulagem:{negrito:true,italico:true,sublinhado:true,corFonte:{solid:{color:'#113355'}}}}},categorical:{categories:[{source:{roles:{variedade:true},displayName:'Produto'},values:['A','B']}],values:vs}};refresh(1104,460)""")
 page.set_viewport_size({'width':1104,'height':460})
 assert page.locator('.vpp-point').count()==12,page.evaluate('window.fail')
 assert page.locator('.vpp-category-keys .vpp-key').count()==6
 assert page.locator('.vpp-measure-keys').inner_text()=='Planejamento\nKg produzidos'
 assert page.locator('.vpp-measure-keys .vpp-swatch').first.evaluate('(e)=>getComputedStyle(e).backgroundImage.includes("rgb(77, 90, 108)")')
 assert page.locator('.vpp-measure-keys .vpp-swatch').first.evaluate('(e)=>getComputedStyle(e).borderRadius')=='5px'
 assert page.locator('path.vpp-actual').count()==12
 assert page.locator('path.vpp-actual[fill="#118DFF"]').count()==2
 assert page.locator('path.vpp-actual[fill="#744EC2"]').count()==2
 assert page.locator('.vpp-xtitle').text_content()=='Cultivar'
 assert page.locator('.vpp-ytitle').text_content()=='Peso líquido'
 assert page.locator('.vpp-ytitle').get_attribute('text-decoration')=='underline'
 assert page.locator('.vpp-ytitle').get_attribute('fill')=='#654321'
 assert page.locator('.vpp-xlabel').first.get_attribute('fill')=='#125678'
 assert page.locator('.vpp-point text').first.get_attribute('fill')=='#113355'
 assert page.locator('.vpp-point text').first.get_attribute('font-style')=='italic'
 page.locator('.vpp-point rect.vpp-focus').first.hover()
 assert 'Atingimento' not in page.locator('.vpp-tooltip').inner_text()
 assert 'Kg produzidos' in page.locator('.vpp-tooltip').inner_text()
 assert 'Planejamento' in page.locator('.vpp-tooltip').inner_text()
 page.screenshot(path='/tmp/vpp-v21.png')
 page.evaluate('dv.metadata.objects.aparencia.layout="multiples";refresh(1104,460)')
 assert page.locator('.vpp-panel').count()==6
 # Dynamic formatting: every series (including fifth/sixth) has a selector, without X identity.
 def color_slices():
  return page.evaluate("visual.getFormattingModel().cards.find(c=>c.uid==='cores').groups[0].slices.filter(s=>s.control.properties.descriptor.propertyName==='categoria')")
 cs=color_slices()
 assert [x['displayName'] for x in cs]==['Norte','Sul','Leste','Oeste','Central','Externo']
 assert len(set(x['uid'] for x in cs))==6
 assert all(x['control']['properties']['descriptor']['selector']=={'data':[{'series':x['displayName']}]} for x in cs)
 # Simulate Power BI's persisted per-series formatting in DataViewValueColumnGroup.objects.
 page.evaluate("const gs=dv.categorical.values.grouped();gs[4].objects={cores:{categoria:{solid:{color:'#445566'}}}};gs[5].objects={cores:{categoria:{solid:{color:'#ABCDEF'}}}};dv.metadata.objects.aparencia.layout='grouped';refresh(1104,460)")
 cs=color_slices()
 assert [x['control']['properties']['value']['value'] for x in cs[4:]]==['#445566','#ABCDEF']
 assert page.locator('path.vpp-actual[fill="#445566"]').count()==2
 assert page.locator('path.vpp-actual[fill="#ABCDEF"]').count()==2
 # Reorder and filter series; a chosen color must remain associated with the identity, not its index.
 page.evaluate("window.fullGroups=dv.categorical.values.grouped().slice();const gs=[fullGroups[5],fullGroups[0],fullGroups[4]];const vs=gs.flatMap(g=>g.values);vs.source={roles:{classificacao:true}};vs.grouped=()=>gs;dv.categorical.values=vs;refresh(1104,460)")
 cs=color_slices()
 assert [x['displayName'] for x in cs]==['Externo','Norte','Central']
 assert cs[0]['control']['properties']['value']['value']=='#ABCDEF' and cs[2]['control']['properties']['value']['value']=='#445566'
 assert cs[0]['uid']=='cores_categoria_null|Externo'
 assert page.locator('path.vpp-actual[fill="#ABCDEF"]').count()==2
 # Reset formatting scope for one category in the returned DataView, restoring default.
 page.evaluate("const gs=dv.categorical.values.grouped();delete gs[0].objects;refresh(1104,460)")
 assert color_slices()[0]['control']['properties']['value']['value']!='#ABCDEF'
 assert color_slices()[2]['control']['properties']['value']['value']=='#445566'
 reset=page.evaluate("visual.getFormattingModel().cards.find(c=>c.uid==='cores').revertToDefaultDescriptors")
 assert any(x.get('selector')=={'data':[{'series':'Central'}]} for x in reset)
 page.evaluate("const gs=fullGroups.slice();const vs=gs.flatMap(g=>g.values);vs.source={roles:{classificacao:true}};vs.grouped=()=>gs;dv.categorical.values=vs;refresh(1104,460)")
 # Non-original categories <=4, use custom first four colors.
 page.evaluate("""const gs=dv.categorical.values.grouped().slice(0,3);const vs=gs.flatMap(g=>g.values);vs.source={roles:{classificacao:true}};vs.grouped=()=>gs;dv.categorical.values=vs;dv.metadata.objects={barras:{arredondamento:0},cores:{uk:{solid:{color:'#123456'}}}};refresh(1104,460)""")
 assert page.locator('.vpp-point').count()==6
 assert page.locator('rect.vpp-actual[fill="#123456"]').count()==2
 assert page.locator('.vpp-swatch').first.evaluate('(e)=>getComputedStyle(e).borderRadius')=='0px'
 # Eixo X only and arbitrary categories as the only legend axis.
 page.evaluate("""dv.categorical.values=[{source:{displayName:'Produção',roles:{realizado:true}},values:[10,20]},{source:{displayName:'Meta',roles:{previsao:true}},values:[15,25]}];refresh(1104,460)""")
 assert page.locator('.vpp-point').count()==2
 assert page.locator('.vpp-category-keys').count()==0
 page.evaluate("""dv.categorical.categories=[{source:{roles:{classificacao:true},displayName:'Região'},values:['Leste','Oeste']}];refresh(1104,460)""")
 assert page.locator('.vpp-point').count()==2
 assert page.locator('.vpp-category-keys .vpp-key').count()==2
 cs=color_slices()
 assert [x['displayName'] for x in cs]==['Leste','Oeste']
 assert cs[1]['control']['properties']['descriptor']['selector']=={'data':[{'category':'Oeste'}]}
 page.evaluate("dv.categorical.categories[0].objects=[{}, {cores:{categoria:{solid:{color:'#102030'}}}}];refresh(1104,460)")
 assert color_slices()[1]['control']['properties']['value']['value']=='#102030'
 assert page.locator('rect.vpp-actual[fill="#102030"]').count()==1
 # Blank DataView clears stale dynamic controls.
 page.evaluate("visual.update({viewport:{width:640,height:320},dataViews:[],type:2})")
 assert color_slices()==[]
 assert not page.evaluate('window.fail'),page.evaluate('window.fail')
 assert not err,err
 print('PASS: 2.2 scoped dynamic color pickers, persistence, reordering, filtering, reset, category-only, legacy fallback, dynamic colors, typography, title, measure legend, rounded bars, selection, and cross-highlight, v2 package, render, rich/native tooltip, selection, resize, scroll, 9 formatting cards, four modes, Top N, KPIs, toolbar, small multiples, classification only, null/zero handling, extra tooltip fields, manual limits, custom colors.')
 browser.close()
