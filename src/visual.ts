import powerbi from "powerbi-visuals-api";
import "../style/visual.less";
import { GROUPS, Spec } from "./settings";
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;
import FormattingModel = powerbi.visuals.FormattingModel;
const NS="http://www.w3.org/2000/svg";
const ORIGINAL_NAMES=["UK/USA/RIK","EU/COA","EU (-)/CRZ","GEN/RX"];
const COLORKEYS=["uk","eu","crz","gen"];
type Val=number|null;
type Pair={actual:Val;forecast:Val};
type Point=Pair&{id:ISelectionId;productId:ISelectionId;product:string;category:number;highlight:Pair|null;extra:{displayName:string;value:string}[]};
type Product={name:string;id:ISelectionId;points:(Point|undefined)[];index:number};
type Config=Record<string,Record<string,string|number|boolean>>;
type CategoryFormat={id:ISelectionId|null;objects?:powerbi.DataViewObjects;name:string};
function categoryFill(objects?:powerbi.DataViewObjects):string|undefined{
 const val=objects?.cores?.categoria as {solid?:{color?:string}}|undefined;
 return typeof val?.solid?.color==="string"?val.solid.color:undefined;
}
let counter=0;
function num(v:unknown):Val{return typeof v==="number"&&Number.isFinite(v)?v:null;}
function clamp(n:number,a:number,b:number):number{return Math.max(a,Math.min(b,n));}
function sum(values:Val[]):Val{const v=values.filter(x=>x!==null);return v.length?v.reduce((a,b)=>a+b,0):null;}
function total(points:(Point|undefined)[]):Pair{return {actual:sum(points.map(p=>p?.actual??null)),forecast:sum(points.map(p=>p?.forecast??null))};}
function metric(p:Pair,k:string):Val{
 if(k==="previsao")return p.forecast;
 if(k==="volume"||k==="realizado")return p.actual;
 if(p.actual===null||p.forecast===null)return null;
 if(k==="desvioKg")return p.actual-p.forecast;
 if(p.forecast===0)return null;
 return k==="atingimento"?100*p.actual/p.forecast:100*(p.actual-p.forecast)/p.forecast;
}
function percent(k:string):boolean{return k==="atingimento"||k==="desvioPct";}
function fmt(v:Val,k="realizado",unit="kg",dec=1,withUnit=true):string{
 if(v===null||!Number.isFinite(v))return "—";
 const u=percent(k)?"pct":unit==="auto"?(Math.abs(v)>=1e6?"mi":Math.abs(v)>=1e3?"mil":"kg"):unit;
 const q=u==="mi"?1e6:u==="mil"?1e3:1;
 const value=new Intl.NumberFormat("pt-BR",{maximumFractionDigits:dec}).format(v/q);
 return (k.startsWith("desvio")&&v>0?"+":"")+value+(u==="pct"?"%":withUnit?u==="mi"?" mi Kg":u==="mil"?" mil Kg":" Kg":u==="mi"?" mi":u==="mil"?" mil":"");
}
function svg<K extends keyof SVGElementTagNameMap>(p:SVGElement,t:K,a:Record<string,string|number>={},s?:string):SVGElementTagNameMap[K]{
 const e=document.createElementNS(NS,t);for(const [k,v] of Object.entries(a))e.setAttribute(k,String(v));if(s!==undefined)e.textContent=s;p.appendChild(e);return e;
}
function html<K extends keyof HTMLElementTagNameMap>(p:HTMLElement,t:K,cls="",s?:string):HTMLElementTagNameMap[K]{const e=document.createElement(t);e.className=cls;if(s!==undefined)e.textContent=s;p.appendChild(e);return e;}
function niceStep(r:number,t:number){const q=Math.max(r,1e-10)/Math.max(t,1),b=10**Math.floor(Math.log10(q));return ([1,2,2.5,5,10].find(k=>k*b>=q)||10)*b;}
function defaults():Config{return Object.fromEntries(GROUPS.map(g=>[g.name,Object.fromEntries(g.items.map(i=>[i.key,i.default]))]));}
function setting(i:Spec,v:unknown):string|number|boolean {
 if(i.kind==="color"){const c=(v as {solid?:{color?:string}})?.solid?.color;return typeof c==="string"?c:i.default;}
 if(i.kind==="number")return typeof v==="number"&&Number.isFinite(v)?clamp(v,i.min??-Infinity,i.max??Infinity):i.default;
 if(i.kind==="text")return typeof v==="string"?v:i.default;
 if(i.kind==="enum")return i.items?.some(a=>a.value===v)?String(v):i.default;
 return typeof v==="boolean"?v:i.default;
}
export class Visual implements IVisual {
 private host:IVisualHost;private selection:ISelectionManager;private root:HTMLDivElement;
 private config:Config=defaults();private prefix:string;private current?:VisualUpdateOptions;
 private points:{el:SVGGElement;point:Point}[]=[];private labels:{el:SVGTextElement;id:ISelectionId}[]=[];
 private fg="#172B4D";private sub="#52647B";private bg="#FFFFFF";private high=false;private mode="volume";private pattern=0;private tip?:HTMLDivElement;private only=false;
 private categories:string[]=[];private colors:string[]=[];private categoryFormats:CategoryFormat[]=[];private actualName="Produzido";private forecastName="Meta";private xName="Eixo X";private legendName="Legenda";private hasLegend=true;
 private override:Record<string,string|number>={};private incoming=false;
 constructor(o:VisualConstructorOptions){
  this.host=o.host;this.selection=this.host.createSelectionManager();this.prefix="vpp"+(++counter);
  this.root=html(o.element,"div","vpp-root");this.root.addEventListener("click",()=>{if(this.allowed())this.selection.clear().then(()=>this.applySelection());});
  this.selection.registerOnSelectCallback(()=>this.applySelection());
 }
 private b(g:string,k:string){return Boolean(this.config[g][k]);}
 private n(g:string,k:string){return Number(this.config[g][k]);}
 private s(g:string,k:string){return String(this.config[g][k]);}
 private allowed(){return this.b("interacao","selecao")&&this.host.hostCapabilities?.allowInteractions!==false;}
 private color(c:number){return this.high?this.fg:this.colors[c]||"#4D5A6C";}
 private textStyle(g:string,suffix=""):Record<string,string>{
  return {fill:this.high?this.fg:this.s(g,"corFonte"+suffix),"font-weight":this.b(g,"negrito"+suffix)?"700":"400","font-style":this.b(g,"italico"+suffix)?"italic":"normal","text-decoration":this.b(g,"sublinhado"+suffix)?"underline":"none"};
 }
 private categoryColors(){
  const used=new Set<number>();
  this.colors=this.categories.map((name,i)=>{
   if(this.categories.length>4)return this.host.colorPalette.getColor?.(name).value||["#118DFF","#12239E","#E66C37","#6B007B","#E044A7","#744EC2","#D9B300","#D64550"][i%8];
   const match=ORIGINAL_NAMES.indexOf(name.trim().toUpperCase());if(match>=0){used.add(match);return this.s("cores",COLORKEYS[match]);}return "";
  });
  this.colors=this.colors.map(col=>{if(col)return col;const i=COLORKEYS.findIndex((_,j)=>!used.has(j));used.add(i);return this.s("cores",COLORKEYS[Math.max(0,i)]);});
  // Scoped values come from the DataView on every update. No index-based storage:
  // a category retains its override even when the order or filter changes.
  this.colors=this.colors.map((color,i)=>categoryFill(this.categoryFormats[i]?.objects)??color);
 }
 private sign(v:Val){return this.high?this.fg:this.s("cores",v!==null&&v<0?"negativo":"positivo");}
 private applySelection(){
  const ids=this.allowed()?this.selection.getSelectionIds() as ISelectionId[]:[];
  const bold=this.b("interacao","negritoSelecao");
  for(const {el,point} of this.points){
   const chosen=ids.some(id=>id.equals(point.id)||id.equals(point.productId)||id.includes(point.id));
   el.setAttribute("opacity",String(!ids.length||chosen?1:this.n("interacao","dim")/100));el.setAttribute("aria-pressed",String(chosen));
   el.classList.toggle("vpp-selected",bold&&chosen);
   for(const t of Array.from(el.querySelectorAll("text")))t.setAttribute("font-weight",bold&&chosen?"700":this.b("rotulagem","negrito")?"700":"400");
  }
  for(const {el,id} of this.labels){const chosen=ids.some(x=>x.equals(id)||id.includes(x));el.setAttribute("opacity",String(!ids.length||chosen?1:this.n("interacao","dim")/100));el.setAttribute("font-weight",bold&&chosen||this.b("eixos","negritoX")?"700":"400");}

 }
 private select(id:ISelectionId,e:MouseEvent|KeyboardEvent){e.stopPropagation();if(this.allowed())this.selection.select(id,e.ctrlKey||e.metaKey).then(()=>this.applySelection());}
 private empty(s:string){html(this.root,"div","vpp-empty",s);}
 public update(o:VisualUpdateOptions){
  this.current=o;this.host.eventService.renderingStarted(o);
  try{this.draw(o);this.host.eventService.renderingFinished(o);}catch(e){this.root.replaceChildren();this.empty("Não foi possível desenhar o gráfico. Confira os campos e as medidas.");this.host.eventService.renderingFailed(o,String(e));}
 }
 private read(o:VisualUpdateOptions){
  this.config=defaults();const props=o.dataViews?.[0]?.metadata?.objects;
  for(const g of GROUPS)for(const i of g.items)this.config[g.name][i.key]=setting(i,props?.[g.name]?.[i.key]);
  for(const [k,v] of Object.entries(this.override)){const [g,p]=k.split(".");this.config[g][p]=v;}
  this.mode=this.s("aparencia","modo");
 }
 private control(g:string,k:string,v:string|number){
  if(this.host.persistProperties){this.host.persistProperties({merge:[{objectName:g,selector:null,properties:{[k]:v}}]});}
  // Local feedback; persisted values are read from metadata on subsequent host updates.
  this.override[g+"."+k]=v;
  if(this.current){this.draw(this.current);delete this.override[g+"."+k];}
 }
 private data(o:VisualUpdateOptions):{products:Product[];only:boolean;unknown:number;valid:boolean}{
  this.categories=[];this.colors=[];this.categoryFormats=[];
  const cat=o.dataViews?.[0]?.categorical?.categories?.[0],vals=o.dataViews?.[0]?.categorical?.values;
  if(!cat||!vals||!cat.values.length)return {products:[],only:false,unknown:0,valid:false};
  const only=!!cat.source.roles?.classificacao&&!cat.source.roles?.variedade;
  const products:Product[]=cat.values.map((v,i)=>({name:v==null?"(Em branco)":String(v),id:this.host.createSelectionIdBuilder().withCategory(cat,i).createSelectionId(),points:[],index:i}));
  let unknown=0,actual=false,forecast=false;this.incoming=false;
  const grouped=!only&&!!vals.source;
  this.hasLegend=only||grouped;this.xName=cat.source.displayName||(only?"Legenda":"Eixo X");this.legendName=only?this.xName:vals.source?.displayName||"Legenda";
  const groups:powerbi.DataViewValueColumnGroup[]=grouped?vals.grouped():[{name:"",values:Array.from(vals)}];
  const display=(v:unknown)=>v===null||v===undefined?"(Em branco)":String(v);
  this.categories=Array.from(new Set(only?products.map(p=>p.name):grouped?groups.map(g=>display(g.name)):[""]));
  if(this.categories.every(c=>ORIGINAL_NAMES.includes(c.trim().toUpperCase())))this.categories.sort((a,b)=>ORIGINAL_NAMES.indexOf(a.trim().toUpperCase())-ORIGINAL_NAMES.indexOf(b.trim().toUpperCase()));
  this.categoryFormats=this.categories.map(name=>{
   if(only){
    const index=products.findIndex(p=>p.name===name);
    return {name,id:products[index].id,objects:cat.objects?.[index]};
   }
   if(grouped){
    const group=groups.find(g=>display(g.name)===name);
    // Use the series identity alone, never the X-axis + series combination.
    return {name,id:this.host.createSelectionIdBuilder().withSeries(vals,group).createSelectionId(),objects:group.objects};
   }
   return {name:"Cor das colunas",id:null,objects:o.dataViews?.[0]?.metadata?.objects};
  });
  this.categoryColors();this.actualName="Produzido";this.forecastName="Meta";
  for(const gr of groups){
   const ac=gr.values.find(v=>v.source.roles?.realizado),fc=gr.values.find(v=>v.source.roles?.previsao);
   if(ac?.source.displayName)this.actualName=ac.source.displayName;if(fc?.source.displayName)this.forecastName=fc.source.displayName;
   actual=actual||!!ac;forecast=forecast||!!fc;
   this.incoming=this.incoming||!!ac?.highlights||!!fc?.highlights;
   const gi=grouped?this.categories.indexOf(display(gr.name)):0;
   for(const p of products){
    const i=p.index,c=only?this.categories.indexOf(p.name):gi;
    const a=num(ac?.values[i]),f=num(fc?.values[i]);if(a===null&&f===null)continue;
    const builder=this.host.createSelectionIdBuilder().withCategory(cat,i);
    const id=grouped?builder.withSeries(vals,gr).createSelectionId():p.id;
    p.points[c]={actual:a,forecast:f,category:c,product:p.name,productId:p.id,id,
      highlight:ac?.highlights||fc?.highlights?{actual:num(ac?.highlights?.[i]),forecast:num(fc?.highlights?.[i])}:null,
      extra:gr.values.filter(v=>v.source.roles?.tooltip).map(v=>({displayName:v.source.displayName||"Detalhe",value:v.values[i]==null?"—":typeof v.values[i]==="number"?new Intl.NumberFormat("pt-BR",{maximumFractionDigits:3}).format(Number(v.values[i])):String(v.values[i])}))};
   }
  }
  return {products:products.filter(p=>p.points.some(Boolean)),only,unknown,valid:actual&&forecast};
 }
 private sort(products:Product[],only:boolean){
  const d=products.slice(),criterion=this.s("analise","criterio"),asc=this.b("analise","ascendente")?1:-1;
  if(this.b("aparencia","ordenar")){
   if(criterion==="auto"&&only)d.sort((a,b)=>this.categories.indexOf(a.name)-this.categories.indexOf(b.name));
   else if(criterion==="nome")d.sort((a,b)=>asc*a.name.localeCompare(b.name,"pt-BR"));
   else if(criterion!=="original")d.sort((a,b)=>{const x=metric(total(a.points),criterion==="auto"?"realizado":criterion),y=metric(total(b.points),criterion==="auto"?"realizado":criterion);return x===null?y===null?a.index-b.index:1:y===null?-1:asc*(x-y)||a.index-b.index;});
  }
  const limit=Math.floor(this.n("analise","topN"));return limit>0?d.slice(0,limit):d;
 }
 private kpis(all:Product[]){
  if(!this.b("kpis","mostrar"))return;
  const p=total(all.flatMap(x=>x.points)),k=html(this.root,"div","vpp-kpis");k.title="Consolidado de todos os dados recebidos; Top N não altera os totais.";
  const fields=[["realizado",this.actualName,"realizado"],["previsao",this.forecastName,"previsao"],["atingimento","Atingimento","atingimento"],["desvio","Desvio","desvioKg"],["desvioPct","Desvio %","desvioPct"]];
  for(const [key,label,kind] of fields)if(this.b("kpis",key)){
   const box=html(k,"div","vpp-kpi");html(box,"div","vpp-kpi-label",label);
   const v=metric(p,kind),txt=html(box,"div","vpp-kpi-value",fmt(v,kind,"auto",1));if(kind.startsWith("desvio"))txt.style.color=this.sign(v);
   if(kind==="atingimento"&&this.b("kpis","progresso")&&v!==null){const track=html(box,"div","vpp-track");const fill=html(track,"div","vpp-fill");fill.style.width=clamp(v,0,100)+"%";fill.style.background=this.sign(v-100);}
  }
 }
 private toolbar(){
  if(!this.b("aparencia","controles"))return;
  const t=html(this.root,"div","vpp-toolbar");t.addEventListener("click",e=>e.stopPropagation());
  const label=html(t,"label","","Modo ");const select=html(label,"select");select.setAttribute("aria-label","Modo de análise");
  for(const i of GROUPS[0].items[0].items||[]){const o=html(select,"option","",i.displayName);o.value=i.value;o.selected=i.value===this.mode;}
  select.addEventListener("change",()=>this.control("aparencia","modo",select.value));
  const z=html(t,"label","","Zoom ");const range=html(z,"input");range.type="range";range.min="50";range.max="300";range.step="10";range.value=this.s("analise","zoom");range.setAttribute("aria-label","Zoom horizontal");const value=html(z,"span","",range.value+"%");
  range.addEventListener("input",()=>value.textContent=range.value+"%");range.addEventListener("change",()=>this.control("analise","zoom",Number(range.value)));
 }
 private legend(p:HTMLElement){
  if(!this.b("aparencia","legenda"))return;
  const l=html(p,"div","vpp-legend");l.style.fontSize=this.n("legenda","fonte")+"px";l.style.fontFamily=this.s("legenda","familia")+", Arial, sans-serif";
  const st=this.textStyle("legenda");l.style.color=st.fill;l.style.fontWeight=st["font-weight"];l.style.fontStyle=st["font-style"];l.style.textDecoration=st["text-decoration"];
  const key=(target:HTMLElement,name:string,color:string,meta=false)=>{
   const item=html(target,"span","vpp-key");const sw=html(item,"i","vpp-swatch");sw.style.width=sw.style.height=Math.max(10,this.n("legenda","fonte"))+"px";sw.style.borderRadius=this.n("barras","arredondamento")+"px";
   sw.style.background=color;
   if(meta){const ink=this.high?this.fg:"#4D5A6C",paper=this.high?this.bg:"#EEF2F6";sw.style.background="repeating-linear-gradient(135deg,"+paper+" 0px,"+paper+" 4px,"+ink+" 4px,"+ink+" 5px)";sw.style.border="1px solid "+ink;}
   html(item,"span","",name);
  };
  if(this.mode==="volume"){
   const measures=html(l,"div","vpp-measure-keys");key(measures,this.forecastName,this.high?this.bg:"#EEF2F6",true);key(measures,this.actualName,this.high?this.fg:"#4D5A6C");
  }
  if(this.hasLegend){const cats=html(l,"div","vpp-category-keys");for(let c=0;c<this.categories.length;c++)key(cats,this.categories[c],this.color(c));}
  if(this.mode!=="volume")html(l,"span","vpp-explainer",this.mode==="atingimento"?"Linha: 100% da meta":"Acima/abaixo de zero: desvio positivo/negativo");
 }
 private draw(o:VisualUpdateOptions){
  const old=this.root.querySelector(".vpp-scroll"),oldX=old?.scrollLeft||0,oldY=old?.scrollTop||0;
  this.hideTip();this.root.replaceChildren();this.points=[];this.labels=[];this.pattern=0;this.read(o);
  this.high=!!this.host.colorPalette.isHighContrast;this.fg=this.high?this.host.colorPalette.foreground.value:"#172B4D";this.sub=this.high?this.fg:"#52647B";this.bg=this.high?this.host.colorPalette.background.value:"#fff";
  const W=Math.max(0,Math.floor(o.viewport.width)),H=Math.max(0,Math.floor(o.viewport.height));this.root.style.width=W+"px";this.root.style.height=H+"px";this.root.style.color=this.fg;this.root.style.background=this.high?this.bg:"transparent";
  const {products,only,unknown,valid}=this.data(o);this.only=only;
  if(!valid){this.empty("Adicione Produzido, Meta e Eixo X ou Legenda.");return;}
  if(!products.length){this.empty("Sem dados para exibir.");return;}
  const data=this.sort(products,only);this.kpis(products);this.toolbar();
  const pos=this.s("legenda","posicao"),side=pos==="left"||pos==="right";
  if(pos==="top")this.legend(this.root);
  if(unknown||data.length!==products.length){const notes=html(this.root,"div","vpp-note",(unknown?"Classificações não reconhecidas omitidas. ":"")+(data.length!==products.length?"Top "+data.length+" de "+products.length+" itens.":""));notes.style.color=this.sub;}
  const frame=html(this.root,"div","vpp-frame");if(side)frame.classList.add("vpp-side",pos==="right"?"vpp-right":"vpp-left");
  if(side)this.legend(frame);
  const scroll=html(frame,"div","vpp-scroll");
  if(pos==="bottom")this.legend(this.root);
  const width=Math.max(140,scroll.clientWidth||W),height=Math.max(150,scroll.clientHeight||H);
  const scale=this.scale(data);
  if(scale.note)html(this.root,"div","vpp-note",scale.note);
  if(!only&&this.s("aparencia","layout")==="multiples"){
   const grid=html(scroll,"div","vpp-multiples");const cols=width>=550?2:1;grid.style.gridTemplateColumns="repeat("+cols+", minmax(0,1fr))";
   for(let c=0;c<this.categories.length;c++){const panel=html(grid,"div","vpp-panel");const title=html(panel,"div","vpp-panel-title",this.categories[c]);title.style.color=this.color(c);const pane=html(panel,"div","vpp-pane");this.chart(pane,data,false,c,Math.max(140,Math.floor((width-8*(cols-1))/cols)),Math.max(180,Math.floor(height/Math.ceil(this.categories.length/cols))-27),scale);}
  }else this.chart(scroll,data,only,null,width,height,scale);
  scroll.scrollLeft=oldX;scroll.scrollTop=oldY;this.applySelection();
 }
 private scale(data:Product[]){
  const values:number[]=[0];if(this.mode==="atingimento")values.push(100);
  for(const p of data)for(const point of p.points)if(point){
   const v=metric(point,this.mode);if(v!==null)values.push(v);if(this.mode==="volume"&&point.forecast!==null)values.push(point.forecast);
  }
  const lo=values.reduce((a,b)=>Math.min(a,b),0),hi=values.reduce((a,b)=>Math.max(a,b),0),step=niceStep((hi-lo)||1,5);
  let min=Math.floor(lo/step)*step,max=Math.ceil(hi/step)*step;if(max<=min)max=min+step;
  let note="";
  if(!this.b("eixos","automatico")){
   const l=this.n("eixos","minimo"),h=this.n("eixos","maximo");
   if(l<h&&l<=0&&h>=0){min=l;max=h;if(lo<min||hi>max)note="Escala manual: valores fora dos limites são recortados.";}
   else note="Escala manual inválida (inclua zero). Escala automática aplicada.";
  }
  return {min,max,note};
 }
 private chart(parent:HTMLElement,data:Product[],only:boolean,category:number|null,width:number,height:number,scale:{min:number;max:number}){
  const showY=this.b("aparencia","eixoY"),showX=this.b("eixos","eixoX"),rotation=Number(this.s("eixos","rotacao")),xf=this.n("eixos","fonteX"),yf=this.n("eixos","fonteY");
  const titleY=showY&&this.b("eixos","tituloY"),titleX=showX&&this.b("eixos","tituloX"),txf=this.n("eixos","tamanhoTituloX"),tyf=this.n("eixos","tamanhoTituloY");
  const left=showY?Math.max(55,yf*4.9)+(titleY?tyf+10:0):9,right=14;
  const extra=(this.b("rotulagem","atingimento")?1:0)+(this.b("rotulagem","deltaKg")?1:0)+(this.b("rotulagem","deltaPct")?1:0);
  const top=(this.b("aparencia","rotulos")&&this.s("rotulagem","posicao")==="outside"?this.n("rotulagem","fonte")*1.5:8)+extra*(this.n("rotulagem","fonte")+2);
  const bottomExtra=scale.min<0?(extra+(this.b("aparencia","rotulos")?1:0))*(this.n("rotulagem","fonte")+2):0;
  const titleXSpace=titleX?txf+12:0;
  const bottom=bottomExtra+titleXSpace+(showX?rotation===-90?100:rotation===-45?77:this.b("eixos","quebra")?xf*3.2:xf*2.2:8);
  const slots=only||category!==null?1:Math.max(1,this.categories.length),spacing=this.n("barras","espaco")/100,
   groupMin=this.n("barras","densidade")*slots/(1-spacing)*this.n("analise","zoom")/100;
  const w=Math.max(width,Math.ceil(left+right+data.length*groupMin),Math.ceil(left+right+(width-left-right)*this.n("analise","zoom")/100)),h=Math.max(height,top+bottom+70);
  const plotW=w-left-right,plotH=h-top-bottom,groupW=plotW/data.length,slot=groupW*(1-spacing)/slots;
  const y=(v:number)=>top+plotH*(scale.max-clamp(v,scale.min,scale.max))/(scale.max-scale.min),zero=y(0);
  const s=document.createElementNS(NS,"svg");s.setAttribute("width",String(w));s.setAttribute("height",String(h));s.setAttribute("viewBox","0 0 "+w+" "+h);s.setAttribute("class","vpp-svg");s.setAttribute("role","img");s.setAttribute("aria-label","Volume por "+(only?"classificação":"produto")+" — "+this.mode);parent.appendChild(s);
  const defs=svg(s,"defs"),pid=this.prefix+"-"+(++this.pattern);
  for(let c=0;c<this.categories.length;c++){const pat=svg(defs,"pattern",{id:pid+"h"+c,width:5,height:5,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});svg(pat,"rect",{width:5,height:5,fill:this.color(c),"fill-opacity":this.n("barras","opacidade")/100});svg(pat,"line",{x1:0,y1:0,x2:0,y2:5,stroke:this.color(c),"stroke-width":1,"stroke-opacity":.7});}
  const grid=this.high?this.fg:"#E2E8F0",step=niceStep(scale.max-scale.min,Math.min(6,Math.max(2,Math.floor(plotH/36))));
  let tick=Math.ceil(scale.min/step)*step;
  for(let j=0;j<30&&tick<=scale.max+step*1e-6;j++,tick+=step){
   const yy=y(tick),v=Math.abs(tick)<step*1e-8?0:tick;
   if(this.b("eixos","grade"))svg(s,"line",{x1:left,x2:w-right,y1:yy,y2:yy,stroke:grid,"stroke-width":1});
   if(showY)svg(s,"text",{x:left-7,y:yy+3,"text-anchor":"end","font-size":yf,"font-family":(this.s("eixos","familiaY")+", Arial, sans-serif"),...this.textStyle("eixos","Y")},fmt(v,percent(this.mode)?this.mode:"realizado",this.s("eixos","unidadeY")==="auto"?(Math.max(Math.abs(scale.min),Math.abs(scale.max))>=1e6?"mi":Math.max(Math.abs(scale.min),Math.abs(scale.max))>=1e3?"mil":"kg"):this.s("eixos","unidadeY"),this.n("eixos","decimaisY"),false));
  }
  svg(s,"line",{x1:left,x2:w-right,y1:zero,y2:zero,stroke:this.sub,"stroke-width":1});
  if(titleY){const text=this.s("eixos","textoTituloY").trim()||(this.mode==="volume"?"Volume (Kg)":this.mode==="atingimento"?"Atingimento (%)":this.mode==="desvioKg"?"Desvio (Kg)":"Desvio (%)");const cy=top+plotH/2,xx=tyf+2;const t=svg(s,"text",{class:"vpp-ytitle",x:xx,y:cy,transform:"rotate(-90 "+xx+" "+cy+")","text-anchor":"middle","font-size":tyf,"font-family":this.s("eixos","familiaTituloY")+", Arial, sans-serif",...this.textStyle("eixos","TituloY")},text);this.fitTitle(t,text,plotH,tyf);}
  if(titleX){const text=this.s("eixos","textoTituloX").trim()||this.xName;const t=svg(s,"text",{class:"vpp-xtitle",x:left+plotW/2,y:h-4,"text-anchor":"middle","font-size":txf,"font-family":this.s("eixos","familiaTituloX")+", Arial, sans-serif",...this.textStyle("eixos","TituloX")},text);this.fitTitle(t,text,plotW,txf);}
  if(this.mode==="atingimento"&&scale.max>=100&&scale.min<=100)svg(s,"line",{x1:left,x2:w-right,y1:y(100),y2:y(100),stroke:this.sub,"stroke-dasharray":"5 3","stroke-width":1.4});
  data.forEach((p,i)=>{
   const center=left+groupW*(i+.5);
   const categories=only?p.points.filter((x):x is Point=>!!x).map(x=>x.category):category===null?this.categories.map((_,j)=>j):[category];
   categories.forEach((c,j)=>{
    const point=p.points[c];if(!point)return;
    const x=center+(j-(slots-1)/2)*slot,fw=slot*this.n("barras","larguraPrev")/100,aw=slot*this.n("barras","larguraReal")/100,col=this.color(c),v=metric(point,this.mode);
    const g=svg(s,"g",{class:"vpp-point",role:"button",tabindex:this.allowed()?0:-1,"aria-label":p.name+" "+this.categories[c]+" "+fmt(point.actual)+" / "+fmt(point.forecast)});
    const dim=this.incoming&&this.b("interacao","highlight");
    const rect=(n:Val,bw:number,fill:string,opacity:number,stroke="none",sw=0,cls="")=>{
     if(n===null)return;const yy=y(n),xx=x-bw/2,hh=Math.abs(zero-yy),r=Math.min(this.n("barras","arredondamento"),bw/2,hh);
     const attrs={class:cls+" vpp-bar",fill,"fill-opacity":opacity,stroke,"stroke-width":sw};
     if(r>0&&hh>0){const x2=xx+bw,outer=yy;const direction=n>=0?1:-1;const curve="M "+xx+" "+zero+" L "+xx+" "+(outer+direction*r)+" Q "+xx+" "+outer+" "+(xx+r)+" "+outer+" L "+(x2-r)+" "+outer+" Q "+x2+" "+outer+" "+x2+" "+(outer+direction*r)+" L "+x2+" "+zero+" Z";svg(g,"path",{...attrs,d:curve});}
     else svg(g,"rect",{...attrs,x:xx,y:Math.min(zero,yy),width:bw,height:hh});
    };
    if(this.mode==="volume"){
     rect(point.forecast,fw,this.b("barras","hachura")?"url(#"+pid+"h"+c+")":col,this.b("barras","hachura")?1:this.n("barras","opacidade")/100,this.b("barras","borda")?col:"none",.8,"vpp-forecast");
     rect(point.actual,aw,col,dim?.25:1,"none",0,"vpp-actual");
     if(dim){rect(point.highlight?.forecast??null,fw,col,.55,col,.8);rect(point.highlight?.actual??null,aw,col,1);}
     if(this.b("barras","linhaMeta")&&point.forecast!==null)svg(g,"line",{x1:x-fw/2,x2:x+fw/2,y1:y(point.forecast),y2:y(point.forecast),stroke:col,"stroke-width":1.5,"stroke-dasharray":"3 2"});
    }else{
     const fill=this.mode==="atingimento"?col:this.sign(v);
     rect(v,aw,fill,dim?.25:1,col,this.mode==="atingimento"?0:1,"vpp-actual");
     if(dim&&point.highlight)rect(metric(point.highlight,this.mode),aw,fill,1);
     if(this.mode.startsWith("desvio"))svg(g,"line",{x1:x-aw/2,x2:x+aw/2,y1:zero,y2:zero,stroke:col,"stroke-width":2});
     if(v===null)svg(g,"text",{x,y:zero-3,fill:this.sub,"font-size":10,"text-anchor":"middle"},"—");
    }
    const f=this.n("rotulagem","fonte"),inside=this.s("rotulagem","posicao")==="inside",unit=this.s("rotulagem","unidade"),dec=this.n("rotulagem","decimais");
    const kinds:string[]=[];if(this.b("aparencia","rotulos"))kinds.push(this.s("rotulagem","metrica")==="modo"?this.mode:this.s("rotulagem","metrica"));
    for(const [flag,k] of [["atingimento","atingimento"],["deltaKg","desvioKg"],["deltaPct","desvioPct"]])if(this.b("rotulagem",flag)&&!kinds.includes(k))kinds.push(k);
    const anchor=y(v??0);kinds.forEach((k,z)=>{
      const val=metric(point,k),txt=fmt(val,k,unit,dec,false);
      // Text is omitted if the allocated slot is too narrow; full values are always in the tooltip.
      if(txt.length*f*.54>slot-2)return;
      const fitting=inside&&z===0&&Math.abs(anchor-zero)>f+5;
      const yy=fitting?anchor+(v!==null&&v<0?-4:f+2):v!==null&&v<0?anchor+(z+1)*(f+2):anchor-(z+1)*(f+2)+f-1;
      svg(g,"text",{x,y:clamp(yy,f+1,h-bottom+bottomExtra-1),...this.textStyle("rotulagem"),"text-anchor":"middle","font-size":f,"font-family":(this.s("rotulagem","familia")+", Arial, sans-serif"),"pointer-events":"none"},txt);
    });
    svg(g,"rect",{class:"vpp-focus",x:x-slot/2+1,y:top,width:Math.max(1,slot-2),height:plotH,fill:"transparent"});
    g.addEventListener("click",e=>this.select(point.id,e));g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();this.select(point.id,e);}});
    g.addEventListener("mouseenter",e=>this.showTip(e,point,only));g.addEventListener("mousemove",e=>this.moveTip(e,point));g.addEventListener("mouseleave",()=>this.hideTip());
    g.addEventListener("contextmenu",e=>{if(this.allowed()){e.preventDefault();e.stopPropagation();this.selection.showContextMenu(point.id,{x:e.clientX,y:e.clientY});}});
    this.points.push({el:g,point});
   });
   if(showX){
    const yy=h-bottom+bottomExtra+xf+4,t=svg(s,"text",{x:center,y:yy,"text-anchor":rotation?"end":"middle","font-size":xf,"font-family":(this.s("eixos","familiaX")+", Arial, sans-serif"),...this.textStyle("eixos","X"),tabindex:this.allowed()?0:-1,class:"vpp-xlabel"});
    const name=p.name;const limit=Math.max(3,Math.floor((rotation?90:groupW-5)/(xf*.56)));
    if(rotation){t.setAttribute("transform","rotate("+rotation+" "+center+" "+yy+")");t.textContent=name.length>limit?name.slice(0,limit-1)+"…":name;}
    else if(this.b("eixos","quebra")&&name.length>limit){let cut=name.lastIndexOf(" ",limit);if(cut<1)cut=limit;svg(t,"tspan",{x:center,dy:0},name.slice(0,cut));const second=name.slice(cut).trim();svg(t,"tspan",{x:center,dy:xf+2},second.length>limit?second.slice(0,limit-1)+"…":second);}
    else t.textContent=name.length>limit?name.slice(0,limit-1)+"…":name;
    svg(t,"title",{},name);t.addEventListener("click",e=>this.select(p.id,e));t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();this.select(p.id,e);}});this.labels.push({el:t,id:p.id});
   }
  });
 }
 private fitTitle(t:SVGTextElement,text:string,width:number,font:number){
  const max=Math.max(1,Math.floor(width/(font*.58)));if(text.length>max){t.textContent=text.slice(0,Math.max(0,max-1))+"…";svg(t,"title",{},text);}
 }
 private tipItems(p:Point,only:boolean){
  return [...(!only?[{displayName:this.xName,value:p.product}]:[]),...(this.hasLegend?[{displayName:this.legendName,value:this.categories[p.category]}]:[]),{displayName:this.actualName,value:fmt(p.actual,"realizado","kg",2)},{displayName:this.forecastName,value:fmt(p.forecast,"realizado","kg",2)},{displayName:"Desvio (Kg)",value:fmt(metric(p,"desvioKg"),"desvioKg","kg",2)},{displayName:"Desvio (%)",value:fmt(metric(p,"desvioPct"),"desvioPct","kg",2)},...p.extra];
 }
 private showTip(e:MouseEvent,p:Point,only:boolean){
  const items=this.tipItems(p,only);
  if(this.b("interacao","tooltip")&&this.root.clientHeight>=145&&this.root.clientWidth>=185){
   this.tip=html(this.root,"div","vpp-tooltip");this.tip.style.color=this.fg;this.tip.style.background=this.bg;html(this.tip,"strong","",only?this.categories[p.category]:p.product);
   for(const i of items){const row=html(this.tip,"div","vpp-tip-row");html(row,"span","",i.displayName);html(row,"b","",i.value);}
   this.moveTip(e,p);
  }else if(this.host.tooltipService.enabled())this.host.tooltipService.show({coordinates:[e.clientX,e.clientY],isTouchEvent:false,dataItems:items,identities:[p.id]});
 }
 private moveTip(e:MouseEvent,p:Point){
  if(this.tip){const b=this.root.getBoundingClientRect();this.tip.style.left=clamp(e.clientX-b.left+12,0,Math.max(0,b.width-this.tip.offsetWidth-3))+"px";this.tip.style.top=clamp(e.clientY-b.top+12,0,Math.max(0,b.height-this.tip.offsetHeight-3))+"px";}
  else if(this.host.tooltipService.enabled())this.host.tooltipService.move({coordinates:[e.clientX,e.clientY],isTouchEvent:false,dataItems:this.tipItems(p,this.only),identities:[p.id]});
 }
 private hideTip(){this.tip?.remove();this.tip=undefined;this.host.tooltipService.hide({isTouchEvent:false,immediately:true});}
 public getFormattingModel():FormattingModel{
  return {cards:GROUPS.map(g=>{
   // Keep legacy declarations readable for old PBIX files, but hide their fixed controls.
   const items=g.items.filter(i=>g.name!=="cores"||!COLORKEYS.includes(i.key));
   const slices=items.map(i=>{
    const v=this.config[g.name][i.key],descriptor={objectName:g.name,propertyName:i.key};
    const type=i.kind==="bool"?"ToggleSwitch":i.kind==="number"?"NumUpDown":i.kind==="color"?"ColorPicker":i.kind==="text"?"TextInput":"Dropdown";
    const value=i.kind==="color"?{value:v}:i.kind==="enum"?i.items?.find(a=>a.value===v):v;
    return {uid:g.name+"_"+i.key,displayName:i.label,control:{type,properties:{descriptor,value,...(i.kind==="enum"?{items:i.items}:{}),...(i.kind==="text"?{placeholder:"Automático"}:{}),...(i.kind==="number"?{options:{minValue:{type:0,value:i.min},maxValue:{type:1,value:i.max}}}:{})}}};
   });
   const descriptors=g.items.map(i=>({objectName:g.name,propertyName:i.key}));
   const dynamic=g.name==="cores"?this.categoryFormats.map((c,i)=>{
    const descriptor={objectName:"cores",propertyName:"categoria",selector:c.id?c.id.getSelector():null};
    return {uid:"cores_categoria_"+(c.id?c.id.getKey():"global"),displayName:c.name,control:{type:"ColorPicker",properties:{descriptor,value:{value:this.colors[i]}}}};
   }):[];
   return {uid:g.name,displayName:g.label,groups:[{uid:g.name+"_group",displayName:g.label,slices:[...dynamic,...slices]}],revertToDefaultDescriptors:[...descriptors,...dynamic.map(x=>x.control.properties.descriptor)]};
  })} as unknown as FormattingModel;
 }
}
