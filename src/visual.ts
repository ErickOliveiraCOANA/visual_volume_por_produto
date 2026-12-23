import powerbi from "powerbi-visuals-api";
import "../style/visual.less";

import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;
import FormattingModel = powerbi.visuals.FormattingModel;

const NS = "http://www.w3.org/2000/svg";
const COLORS = [
    {name:"UK/USA/RIK", solid:"#CF3D51", pale:"#F2B8C1", edge:"#E38997"},
    {name:"EU/COA", solid:"#16864E", pale:"#BEEBC9", edge:"#84D39B"},
    {name:"EU (-)/CRZ", solid:"#1475D3", pale:"#BBDDFB", edge:"#85BDF0"},
    {name:"GEN/RX", solid:"#801B91", pale:"#E2BBE9", edge:"#C78BD4"},
];
type Settings = {legenda:boolean;eixoY:boolean;rotulos:boolean;ordenar:boolean};
let instanceCounter=0;
const DEFAULTS:Settings = {legenda:true,eixoY:true,rotulos:false,ordenar:true};
type Point = {actual:number|null; forecast:number|null; id:ISelectionId; category:number; product:string; productId:ISelectionId};
type Product = {name:string; id:ISelectionId; points:(Point|undefined)[]; total:number; index:number};
const nfmt = new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2});
const afmt = new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1});
function numeric(v:unknown):number|null {return typeof v==="number" && Number.isFinite(v)?v:null;}
function full(v:number|null):string {return v===null?"Sem valor":nfmt.format(v)+" Kg";}
function axis(v:number,max:number):string {
    if(max>=1e6)return afmt.format(v/1e6)+" mi";
    if(max>=1e3)return afmt.format(v/1e3)+" mil";
    return nfmt.format(v);
}
function node<K extends keyof SVGElementTagNameMap>(parent:SVGElement,tag:K, attrs:Record<string,string|number>={},text?:string):SVGElementTagNameMap[K] {
    const el=document.createElementNS(NS,tag);
    for(const [key,val] of Object.entries(attrs)) el.setAttribute(key,String(val));
    if(text!==undefined) el.textContent=text;
    parent.appendChild(el);return el;
}
function niceStep(range:number,ticks:number):number {
    const raw=Math.max(range,1)/Math.max(ticks,1),base=Math.pow(10,Math.floor(Math.log10(raw)));
    return ([1,2,2.5,5,10].find(k=>k*base>=raw)||10)*base;
}

export class Visual implements IVisual {
    private host:IVisualHost;
    private selection:ISelectionManager;
    private root:HTMLDivElement;
    private settings:Settings={...DEFAULTS};
    private active:{el:SVGGElement;point:Point}[]=[];
    private labels:{el:SVGTextElement;id:ISelectionId}[]=[];
    private prefix:string;
    constructor(options:VisualConstructorOptions){
        this.host=options.host;this.selection=this.host.createSelectionManager();
        this.prefix="vpp"+String(this.host.instanceId||++instanceCounter).replace(/[^a-zA-Z0-9]/g,"");
        this.root=document.createElement("div");this.root.className="vpp-root";options.element.appendChild(this.root);
        this.root.addEventListener("click",()=>{if(this.host.hostCapabilities?.allowInteractions!==false)this.selection.clear().then(()=>this.applySelection());});
        this.selection.registerOnSelectCallback(()=>this.applySelection());
    }
    private applySelection():void{
        const ids=this.selection.getSelectionIds() as ISelectionId[];
        for(const {el,point} of this.active){
            const selected=ids.length===0||ids.some(id=>id.equals(point.id)||id.equals(point.productId)||id.includes(point.id));
            el.setAttribute("opacity",selected?"1":"0.24");
            el.setAttribute("aria-pressed",ids.length>0&&selected?"true":"false");
        }
        for(const {el,id} of this.labels){
            const selected=ids.length===0||ids.some(s=>s.equals(id)||id.includes(s));
            el.setAttribute("opacity",selected?"1":"0.55");
        }
    }
    private select(id:ISelectionId,event:MouseEvent|KeyboardEvent):void{
        event.stopPropagation();if(this.host.hostCapabilities?.allowInteractions!==false)this.selection.select(id,event.ctrlKey||event.metaKey).then(()=>this.applySelection());
    }
    private empty(message:string,color:string):void{
        const empty=document.createElement("div");empty.className="vpp-empty";empty.style.color=color;empty.textContent=message;this.root.appendChild(empty);
    }
    public update(options:VisualUpdateOptions):void{
        this.host.eventService.renderingStarted(options);
        try {this.draw(options);this.host.eventService.renderingFinished(options);}
        catch(error){this.root.replaceChildren();this.empty("Não foi possível desenhar o gráfico. Confira os campos e as medidas.","#52647B");this.host.eventService.renderingFailed(options,String(error));}
    }
    private draw(options:VisualUpdateOptions):void {
        const oldScroll=this.root.querySelector(".vpp-scroll")?.scrollLeft||0;
        this.root.replaceChildren();this.active=[];this.labels=[];
        const view=options.dataViews?.[0], cat=view?.categorical?.categories?.[0], vals=view?.categorical?.values;
        const props=view?.metadata?.objects?.aparencia;
        this.settings={...DEFAULTS};
        for(const k of Object.keys(DEFAULTS) as (keyof Settings)[]) if(typeof props?.[k]==="boolean")this.settings[k]=props[k] as boolean;
        const high=this.host.colorPalette.isHighContrast;
        const fg=high?this.host.colorPalette.foreground.value:"#172B4D";
        const sub=high?fg:"#52647B",grid=high?fg:"#E7EBF0",base=high?fg:"#BFC9D6";
        const palette=COLORS.map(c=>high?{...c,solid:fg,pale:this.host.colorPalette.background.value,edge:fg}:c);
        const W=Math.max(0,Math.floor(options.viewport.width)),H=Math.max(0,Math.floor(options.viewport.height));
        this.root.style.width=W+"px";this.root.style.height=H+"px";this.root.style.color=fg;
        if(!cat||!vals||!vals.source||!vals.length||!cat.values.length){
            this.empty("Adicione Variedade, Classificação, Realizado (Kg) e Prev. Rev. (Kg).",sub);return;
        }
        const groups=vals.grouped();
        const products:Product[]=cat.values.map((v,i)=>({
            name:v===null||v===undefined?"(Em branco)":String(v),
            id:this.host.createSelectionIdBuilder().withCategory(cat,i).createSelectionId(),
            points:[undefined,undefined,undefined,undefined],total:0,index:i
        }));
        let unknown=0,hasActual=false,hasForecast=false;
        for(const group of groups){
            const ix=COLORS.findIndex(c=>c.name===String(group.name??"").trim().toUpperCase());
            if(ix<0){unknown++;continue;}
            const ac=group.values.find(v=>v.source.roles?.realizado);
            const fc=group.values.find(v=>v.source.roles?.previsao);
            hasActual=hasActual||!!ac;hasForecast=hasForecast||!!fc;
            for(const p of products){
                const actual=numeric(ac?.values[p.index]),forecast=numeric(fc?.values[p.index]);
                if(actual===null&&forecast===null)continue;
                const id=this.host.createSelectionIdBuilder().withCategory(cat,p.index).withSeries(vals,group).createSelectionId();
                p.points[ix]={actual,forecast,id,category:ix,product:p.name,productId:p.id};
                p.total+=actual??0;
            }
        }
        if(!hasActual||!hasForecast){this.empty("Adicione as medidas de Realizado e Prev. Rev. e confira os nomes das classificações.",sub);return;}
        const data=products.filter(p=>p.points.some(x=>!!x));
        if(!data.length){this.empty("Sem volumes para as quatro classificações no filtro atual.",sub);return;}
        if(this.settings.ordenar)data.sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,"pt-BR"));
        let min=0,max=0;
        for(const p of data)for(const q of p.points)if(q){min=Math.min(min,q.actual??0,q.forecast??0);max=Math.max(max,q.actual??0,q.forecast??0);}
        if(this.settings.legenda){
            const legend=document.createElement("div");legend.className="vpp-legend";legend.style.color=sub;
            const item=(name:string,fill:string,outline?:string)=>{const e=document.createElement("span");e.className="vpp-legend-item";const sw=document.createElement("span");sw.className="vpp-swatch";sw.style.background=fill;if(outline)sw.style.border="1px solid "+outline;e.append(sw,document.createTextNode(name));legend.appendChild(e);};
            for(const c of palette)item(c.name,c.solid);
            item("Prev. Rev.","repeating-linear-gradient(135deg, transparent 0px, transparent 3px, "+sub+" 3px, "+sub+" 4px)",sub);
            item("Realizado",sub);
            this.root.appendChild(legend);
        }
        const scroll=document.createElement("div");scroll.className="vpp-scroll";this.root.appendChild(scroll);
        if(unknown||view?.metadata?.segment){
            const note=document.createElement("div");note.className="vpp-note";note.style.color=sub;
            note.textContent=[unknown?"Classificações fora do padrão não exibidas.":"",view?.metadata?.segment?"Dados limitados pelo Power BI.":""].filter(Boolean).join(" ");this.root.appendChild(note);
        }
        const available=Math.max(60,H-(this.root.querySelector(".vpp-legend")?.getBoundingClientRect().height??0));
        const drawH=Math.max(78,scroll.clientHeight||available);
        const left=this.settings.eixoY?68:12,right=18,top=this.settings.rotulos?45:12,bottom=42;
        const drawW=Math.max(W,left+right+data.length*76);
        const plotH=Math.max(20,drawH-top-bottom),plotW=Math.max(1,drawW-left-right);
        const step=niceStep(max-min,Math.max(2,Math.min(7,Math.floor(plotH/32))));
        const lo=Math.floor(min/step)*step,hi=Math.max(step,Math.ceil(max/step)*step);
        const y=(v:number)=>top+(hi-v)/(hi-lo)*plotH;
        const svg=document.createElementNS(NS,"svg");svg.setAttribute("class","vpp-svg");svg.setAttribute("width",String(drawW));svg.setAttribute("height",String(drawH));svg.setAttribute("viewBox","0 0 "+drawW+" "+drawH);svg.setAttribute("role","group");svg.setAttribute("aria-label","Volume por produto, em quilogramas");scroll.appendChild(svg);
        const defs=node(svg,"defs");
        palette.forEach((c,i)=>{const pattern=node(defs,"pattern",{id:this.prefix+"p"+i,width:6,height:6,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});node(pattern,"rect",{width:6,height:6,fill:c.pale});node(pattern,"line",{x1:0,y1:0,x2:0,y2:6,stroke:c.edge,"stroke-width":1});});
        const abs=Math.max(Math.abs(lo),Math.abs(hi));
        for(let i=0,ct=Math.round((hi-lo)/step);i<=ct&&i<20;i++){
            const v=lo+i*step,yy=y(v);
            node(svg,"line",{x1:left,x2:drawW-right,y1:yy,y2:yy,stroke:Math.abs(v)<step/100?base:grid,"stroke-width":1});
            if(this.settings.eixoY)node(svg,"text",{x:left-9,y:yy+3.5,"text-anchor":"end","font-size":10,fill:sub},Math.abs(v)<step/100?"0":axis(v,abs));
        }
        if(this.settings.eixoY)node(svg,"text",{x:15,y:top+plotH/2,transform:"rotate(-90 15 "+(top+plotH/2)+")","text-anchor":"middle","font-size":11,fill:fg},"Volume (Kg)");
        const groupW=plotW/data.length,slotW=groupW*0.19,planW=slotW*.83,actualW=slotW*.44;
        const zero=y(0);
        for(let i=0;i<data.length;i++){
            const p=data[i],cx=left+(i+.5)*groupW;
            const label=node(svg,"text",{x:cx,y:top+plotH+19,"text-anchor":"middle","font-size":11,fill:fg,tabindex:0,role:"button",cursor:"pointer","aria-label":"Selecionar variedade "+p.name},p.name);
            // Truncation by width; preserve the full value in tooltip/title.
            const maxChars=Math.max(5,Math.floor((groupW-6)/6.1));
            if(p.name.length>maxChars){label.textContent=p.name.slice(0,maxChars-1)+"…";node(label,"title",{},p.name);}
            label.addEventListener("click",e=>this.select(p.id,e));
            label.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();this.select(p.id,e);}});
            label.addEventListener("contextmenu",e=>{if(this.host.hostCapabilities?.allowInteractions===false)return;e.preventDefault();e.stopPropagation();this.selection.showContextMenu(p.id,{x:e.clientX,y:e.clientY});});
            this.labels.push({el:label,id:p.id});
            for(let j=0;j<4;j++){
                const q=p.points[j];if(!q)continue;
                const c=palette[j],x=cx+(j-1.5)*slotW;
                const a=q.actual??0,f=q.forecast??0;
                const g=node(svg,"g",{class:"vpp-point",role:"button",tabindex:0,"aria-label":p.name+", "+c.name+", realizado "+full(q.actual)+", previsão "+full(q.forecast),"aria-pressed":"false"});
                const mark=(v:number,w:number,fill:string,stroke?:string)=>{const yy=y(v);node(g,"rect",{x:x-w/2,y:Math.min(yy,zero),width:w,height:Math.max(0,Math.abs(yy-zero)),fill,...(stroke?{stroke,"stroke-width":.7}:{})});};
                if(q.forecast!==null&&f!==0)mark(f,planW,"url(#"+this.prefix+"p"+j+")",c.edge);
                if(q.actual!==null&&a!==0)mark(a,actualW,c.solid);
                const hitTop=Math.min(y(a),y(f),zero),hitBottom=Math.max(y(a),y(f),zero);
                node(g,"rect",{class:"vpp-focus",x:x-slotW/2,y:hitTop-2,width:slotW,height:Math.max(5,hitBottom-hitTop+4),fill:"transparent",stroke:"none"});
                if(this.settings.rotulos&&q.actual!==null&&slotW>=13){
                    const ly=y(a)+(a<0?-3:-4);
                    if(slotW>=42)node(g,"text",{x,y:ly,"text-anchor":"middle","font-size":9,fill:fg,"pointer-events":"none"},axis(a,abs));
                    else node(g,"text",{x:x+3,y:ly,transform:"rotate(-90 "+(x+3)+" "+ly+")","text-anchor":"start","font-size":9,fill:fg,"pointer-events":"none"},axis(a,abs));
                }
                const tips:powerbi.extensibility.VisualTooltipDataItem[]=[
                    {displayName:"Variedade",value:p.name},{displayName:"Classificação",value:c.name,color:c.solid},
                    {displayName:"Realizado",value:full(q.actual)},{displayName:"Prev. Rev.",value:full(q.forecast)},
                ];
                if(q.actual!==null&&q.forecast!==null) {
                    tips.push({displayName:"Diferença (realizado − previsão)",value:full(a-f)});
                    if(f!==0)tips.push({displayName:"Realizado / Prev. Rev.",value:afmt.format(100*a/f)+"%"});
                }
                const tooltip=this.host.tooltipService;
                g.addEventListener("pointerenter",e=>{if(tooltip.enabled())tooltip.show({coordinates:[e.clientX,e.clientY],isTouchEvent:e.pointerType==="touch",dataItems:tips,identities:[q.id]});});
                g.addEventListener("pointermove",e=>{if(tooltip.enabled())tooltip.move({coordinates:[e.clientX,e.clientY],isTouchEvent:e.pointerType==="touch",dataItems:tips,identities:[q.id]});});
                g.addEventListener("pointerleave",()=>tooltip.hide({isTouchEvent:false,immediately:true}));
                g.addEventListener("click",e=>this.select(q.id,e));
                g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();this.select(q.id,e);}});
                g.addEventListener("contextmenu",e=>{if(this.host.hostCapabilities?.allowInteractions===false)return;e.preventDefault();e.stopPropagation();this.selection.showContextMenu(q.id,{x:e.clientX,y:e.clientY});});
                this.active.push({el:g,point:q});
            }
        }
        scroll.scrollLeft=oldScroll;this.applySelection();
    }
    public getFormattingModel():FormattingModel{
        const items:[keyof Settings,string][]=[["legenda","Mostrar legenda"],["eixoY","Mostrar eixo Y"],["rotulos","Mostrar valores realizados"],["ordenar","Ordenar por realizado (decrescente)"]];
        const descriptors=items.map(([k])=>({objectName:"aparencia",propertyName:k}));
        return {cards:[{uid:"aparencia-card",displayName:"Gráfico",groups:[{uid:"aparencia-group",displayName:"Exibição",slices:items.map(([k,d])=>({uid:k+"-slice",displayName:d,control:{type:powerbi.visuals.FormattingComponent.ToggleSwitch,properties:{descriptor:{objectName:"aparencia",propertyName:k},value:this.settings[k]}}}))}],revertToDefaultDescriptors:descriptors}]};
    }
    public destroy():void{this.host.tooltipService.hide({isTouchEvent:false,immediately:true});this.root.remove();}
}
