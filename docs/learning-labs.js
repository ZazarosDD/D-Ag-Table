import { elements } from './elements.js';
import { icon } from './icons.js';
import { escapeHtml as esc } from './details.js';
import { molecules, spatialDrawing } from './practice-molecules.js?v=2';

const drafts=new Map();
const available=(stage,min)=>stage.all||stage.year>=min;
const btn=(label,action,value='',disabled=false,extra='')=>'<button type="button" class="lx-button" data-lx="'+action+'" data-value="'+esc(String(value))+'" '+(disabled?'disabled ':'')+extra+'>'+esc(label)+'</button>';
const select=(key,label,options,value)=>'<label class="lx-field">'+esc(label)+'<select data-lx-field="'+key+'">'+options.map(([v,t])=>'<option value="'+esc(String(v))+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
const num=(n,d=2)=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:d});
const panel=(title,body)=>'<section class="lx-panel"><h3>'+title+'</h3>'+body+'</section>';
const link=(page,label,key,tool='')=>'<a class="lx-link" href="#'+page+'?stufe='+key+(tool?'&werkzeug='+tool:'')+'">'+esc(label)+' →</a>';
const note=t=>'<p class="lx-note">'+t+'</p>';
function restricted(stage,min,title){return panel(title,'<p>Diese Werkstatt ist ab Klasse '+min+' vorgesehen.</p>'+link(title==='Atombaukasten'?'atombau':title==='Molekülbaukasten'?'molekuelbau':'labor','Zur passenden Jahrgangsstufe',String(min)));}
const cards=[
 ['periodensystem','table','Periodensystem','Elemente, Familien und Eigenschaften erkunden','blue',7],
 ['verbindungen','molecule','Verbindungen','Chemische Stoffe aus Alltag, Natur und Technik','mint',7],
 ['atombau','atom','Atombaukasten','Atome, Isotope und Ionen selbst aufbauen','violet',8],
 ['labor','flask','Virtuelles Labor','Hypothesen prüfen und Experimente simulieren','mint',7],
 ['molekuelbau','molecule','Molekülbaukasten','Lewis-Strukturen bauen und räumlich untersuchen','blue',10],
 ['detektive','search','Chemiedetektive','Unbekannte Proben anhand von Indizien identifizieren','amber',8],
 ['redox','battery','Redox & Batterien','Elektronenübertragung und galvanische Zellen','rose',9],
 ['ueben','book-open','Üben','Aufgaben, Werkstätten und Unterrichtsmaterial','violet',7],
 ['forschung','flask','Chemie aktuell','Neue Publikationen aus der Forschung','mint',7]
];
function home(stage){
 return '<div class="lx-home-intro"><h2>Entdecken. Untersuchen. Verstehen.</h2><p>Wähle oben deine Jahrgangsstufe und anschließend eine Lernumgebung. Die Modelle ergänzen den Chemieunterricht.</p></div><div class="lx-home-grid">'+cards.map(([id,glyph,title,desc,tone,min])=>{
 const enabled=id==='redox'?stage.redox:available(stage,min);
 const target=id==='detektive'?'8':enabled?stage.key:String(min);
 return '<a class="lx-home-card lx-'+tone+'" href="#'+id+'?stufe='+target+'"><span class="lx-card-icon">'+icon(glyph)+'</span><span class="lx-card-copy"><strong>'+title+'</strong><span>'+desc+'</span><small>'+(!enabled?'Ab Klasse '+min:id==='detektive'?'Klasse 8 · 2 Fälle':id==='labor'?'Virtuelle Versuche':stage.label)+'</small></span><span aria-hidden="true" class="lx-arrow">→</span></a>';
 }).join('')+'</div>';
}
const isotopeMass=[0,1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40];
const shellCount=e=>[Math.min(e,2),Math.min(Math.max(0,e-2),8),Math.min(Math.max(0,e-10),8),Math.max(0,e-18)];
function atomDiagram(s){
 const shells=shellCount(s.e),valid=s.p===s.e||([2,10,18].includes(s.e)&&Math.abs(s.p-s.e)<=3)||s.e===0;
 let draw='<circle cx="170" cy="145" r="29" fill="#7760a6"/><text x="170" y="141" text-anchor="middle" fill="#fff" font-size="12">'+s.p+' p⁺</text><text x="170" y="155" text-anchor="middle" fill="#fff" font-size="12">'+s.n+' n</text>';
 if(valid){shells.forEach((count,i)=>{if(!count)return;const r=48+26*i;draw+='<circle cx="170" cy="145" r="'+r+'" fill="none" stroke="#b8afc7"/>';for(let k=0;k<count;k++){const a=2*Math.PI*k/count-Math.PI/2;draw+='<circle cx="'+(170+r*Math.cos(a)).toFixed(2)+'" cy="'+(145+r*Math.sin(a)).toFixed(2)+'" r="6" fill="#427eae" stroke="#fff"/>';}});}
 else draw+='<text x="170" y="215" text-anchor="middle" font-size="13" fill="#655b70">Schalenbelegung hier nicht modelliert</text>';
 return '<svg viewBox="0 0 340 290" role="img" aria-label="Atomkern mit '+s.p+' Protonen, '+s.n+' Neutronen und '+s.e+' Elektronen'+(valid?', Schalen: '+shells.filter(Boolean).join(', '):'')+'">'+draw+'</svg>';
}
function atom(stage,s){
 if(!available(stage,8))return restricted(stage,8,'Atombaukasten');
 const el=elements[s.p-1],charge=s.p-s.e,A=s.p+s.n;
 const q=charge===0?'0':(Math.abs(charge)===1?'':Math.abs(charge))+(charge>0?'+':'−');
 const counts=[['p','Protonen',s.p,1,20],['n','Neutronen',s.n,0,40],['e','Elektronen',s.e,0,20]];
 return panel('Baue ein Teilchen','<div class="lx-split"><div class="lx-visual">'+atomDiagram(s)+'<p class="lx-note">Schalenmodell · nicht maßstabsgetreu</p></div><div><div class="lx-identity"><span class="lx-nuclide"><sup>'+A+'</sup><sub>'+s.p+'</sub><b>'+el.symbol+'</b><i>'+(charge?q:'')+'</i></span><div><h2>'+esc(el.name)+'</h2><p>'+(charge===0?'Neutrales Atom':charge>0?'Kation (positiv geladen)':'Anion (negativ geladen)')+'</p></div></div>'+counts.map(([k,t,v,lo,hi])=>'<div class="lx-counter"><span>'+t+'</span>'+btn('−','atom-delta',k+'-1',v<=lo,'aria-label="'+t+' entfernen"')+'<strong>'+v+'</strong>'+btn('+','atom-delta',k+'+1',v>=hi,'aria-label="'+t+' hinzufügen"')+'</div>').join('')+'<div class="lx-metrics"><span>Massenzahl <b>'+A+'</b></span><span>Ladungszahl <b>'+q+'</b></span></div><div class="lx-actions">'+btn('Neutrales Atom','neutral')+btn('Häufiges Isotop','isotope')+btn('Zurücksetzen','reset-atom')+'</div><button class="lx-link" type="button" data-element="'+el.symbol+'">Elementsteckbrief öffnen →</button></div></div>'+note('Modellbereich: H bis Ca. Protonenzahl bestimmt das Element, Neutronenzahl das Isotop, Elektronenzahl die Ladung. Beliebige Teilchenzahlen bedeuten nicht, dass der Kern stabil oder das Ion realisierbar ist. Schalen werden für neutrale Atome und einfache abgeschlossene Schalenkonfigurationen angezeigt.'))+
 panel('Forscherauftrag','<p>Baue ein neutrales Natriumatom (11 Protonen). Entferne ein Elektron. Welche Ladung entsteht? Füge danach ein Neutron hinzu. Ändert sich das Element?</p>'+reflection(s,'atomNote','Notiere deine Beobachtung.')+btn('Ergebnis vergleichen','reveal-atom')+(s.reveal?'<div class="lx-feedback">Na⁺ entsteht bei 11 Protonen und 10 Elektronen. Ein zusätzliches Neutron ändert die Massenzahl, nicht das Element oder die Ladung.</div>':''));
}
function reflection(s,key,label){return '<label class="lx-field">'+esc(label)+'<textarea rows="3" data-lx-note="'+key+'" placeholder="Meine Vermutung / Beobachtung …">'+esc(s[key]||'')+'</textarea></label>';}
const labs=[['flame','Flammenfärbung',8],['ph','Säuren & Basen',10],['rust','Korrosion',7],['cell','Elektrochemie',9]];
const flames={Li:['Lithiumsalz','Karminrot','#e82750'],Na:['Natriumsalz','Intensiv gelb','#ffcd18'],K:['Kaliumsalz','Blassviolett','#b491e8'],Ca:['Calciumsalz','Ziegelrot bis orangerot','#f36c40'],Sr:['Strontiumsalz','Kräftiges Rot','#ed393c'],Ba:['Bariumsalz','Apfelgrün','#8bd44e']};
const potentials={Zn:-0.76,Fe:-0.44,Cu:0.34,Ag:0.80};
const metals={Zn:'Zink',Fe:'Eisen',Cu:'Kupfer',Ag:'Silber'};
const colors=['#d82d35','#e54b37','#ef8036','#f6a63f','#e8c641','#cbd54e','#8fc74d','#48ae67','#31a191','#3192bd','#3473b8','#4d5ba7','#7350a3','#873e9c','#67338b'];
function flameScene(s,sprinkle=false){
 const f=flames[s.sample==='X'?'K':s.sample]||flames.Na;
 const sample=s.sample==='X'?'Unbekannte Probe X':f[0];
 const grains=Array.from({length:24},(_,i)=>{const x=141+i%6*4,y=89+Math.floor(i/6)*3;return '<circle class="lx-salt-grain" cx="'+x+'" cy="'+y+'" r="'+(1.2+i%4*.35)+'" style="--dx:'+(211-x+(i%7-3)*3)+'px;--dy:'+(158-y+i%5*7)+'px;--delay:'+(i*.027).toFixed(2)+'s"/>';}).join('');
 return '<div class="lx-flame-visual"><div class="lx-flame-display-head"><span class="lx-live-dot"></span><span>VIRTUELLES LABOR</span><span class="lx-flame-sample">'+esc(sample)+'</span></div><svg class="lx-flame-scene '+(sprinkle?'lx-sprinkling':'')+'" viewBox="0 0 420 340" role="img" aria-label="'+esc(s.run?'Brennerflamme; letzte gemessene Farbe: '+f[1]:'Brenner mit blauer Flamme; Salzprobe bereit')+'" style="--salt-color:'+f[2]+'"><defs>'+
 '<linearGradient id="lx-flame-back" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#101829"/><stop offset="1" stop-color="#080c16"/></linearGradient>'+
 '<linearGradient id="lx-burner-metal" x1="0" x2="1"><stop stop-color="#273649"/><stop offset=".18" stop-color="#70869b"/><stop offset=".40" stop-color="#c5d3df"/><stop offset=".57" stop-color="#788fa5"/><stop offset=".83" stop-color="#46566c"/><stop offset="1" stop-color="#243245"/></linearGradient>'+
 '<linearGradient id="lx-burner-base" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#607389"/><stop offset="1" stop-color="#202b3c"/></linearGradient>'+
 '<radialGradient id="lx-blue-glow"><stop stop-color="#3787ff" stop-opacity=".36"/><stop offset="1" stop-color="#3787ff" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="lx-color-glow"><stop stop-color="'+f[2]+'" stop-opacity=".46"/><stop offset="1" stop-color="'+f[2]+'" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="lx-blue-flame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#659cff" stop-opacity=".18"/><stop offset=".32" stop-color="#397bf3" stop-opacity=".84"/><stop offset=".72" stop-color="#31a5ff"/><stop offset="1" stop-color="#73ccff"/></linearGradient>'+
 '<linearGradient id="lx-blue-core" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8fbff" stop-opacity=".42"/><stop offset=".7" stop-color="#acf2ff"/><stop offset="1" stop-color="#f2fcff"/></linearGradient>'+
 '<linearGradient id="lx-color-flame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+f[2]+'" stop-opacity=".15"/><stop offset=".35" stop-color="'+f[2]+'" stop-opacity=".88"/><stop offset=".78" stop-color="'+f[2]+'"/><stop offset="1" stop-color="#e7edff"/></linearGradient>'+
 '<filter id="lx-soft-glow" x="-80%" y="-70%" width="260%" height="240%"><feGaussianBlur stdDeviation="9"/></filter><pattern id="lx-lab-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#748bad" stroke-opacity=".065"/></pattern></defs>'+
 '<rect width="420" height="340" rx="16" fill="url(#lx-flame-back)"/><rect width="420" height="340" rx="16" fill="url(#lx-lab-grid)"/>'+
 '<path d="M20 287H400" stroke="#566984" stroke-opacity=".6"/><ellipse cx="210" cy="291" rx="108" ry="15" fill="#03060d" opacity=".8"/>'+
 '<path d="M228 266C288 266 290 288 330 288H397" fill="none" stroke="#465b69" stroke-width="9" stroke-linecap="round"/><path d="M232 264C288 264 290 285 330 285H397" fill="none" stroke="#78909b" stroke-opacity=".45" stroke-width="2"/>'+
 '<rect x="151" y="278" width="118" height="14" rx="6" fill="url(#lx-burner-base)" stroke="#6b819a" stroke-opacity=".45"/><ellipse cx="210" cy="279" rx="59" ry="9" fill="#536579"/><rect x="195" y="205" width="30" height="75" rx="5" fill="url(#lx-burner-metal)"/><rect x="190" y="248" width="40" height="19" rx="5" fill="url(#lx-burner-metal)" stroke="#34465a"/><rect x="200" y="253" width="8" height="9" rx="3" fill="#141e2e"/><rect x="215" y="253" width="8" height="9" rx="3" fill="#141e2e"/><ellipse cx="210" cy="205" rx="15" ry="5" fill="#192737" stroke="#8ba4ba" stroke-width="2"/>'+
 '<ellipse cx="210" cy="150" rx="100" ry="114" fill="url(#lx-blue-glow)"/><ellipse class="lx-flame-color" cx="210" cy="145" rx="112" ry="125" fill="url(#lx-color-glow)"/>'+
 '<g class="lx-flame-live"><path d="M210 206C176 207 163 181 176 151C187 126 197 108 208 47C215 96 231 127 242 154C256 185 239 206 210 206Z" fill="#3987ff" opacity=".32" filter="url(#lx-soft-glow)"/>'+
 '<path d="M210 206C178 207 165 181 177 152C189 127 201 95 208 46C218 104 231 129 243 154C256 184 238 206 210 206Z" fill="url(#lx-blue-flame)"/><path class="lx-flame-inner" d="M210 204C193 204 187 188 194 171C201 155 206 143 210 119C215 145 220 157 226 172C233 191 225 204 210 204Z" fill="url(#lx-blue-core)"/>'+
 '<path class="lx-flame-color" d="M210 207C174 207 161 179 176 146C190 116 198 88 209 39C218 90 233 119 245 150C259 181 243 207 210 207Z" fill="'+f[2]+'" filter="url(#lx-soft-glow)"/><path class="lx-flame-color" d="M210 206C178 207 165 181 177 152C189 127 201 95 208 43C218 102 231 129 243 154C256 184 238 206 210 206Z" fill="url(#lx-color-flame)"/><path class="lx-flame-color lx-flame-inner" d="M210 204C194 204 190 190 196 174C202 157 207 146 210 125C215 146 219 158 225 174C231 191 225 204 210 204Z" fill="#f3f6ff" fill-opacity=".72"/></g>'+
 '<g class="lx-salt-scoop"><path d="M24 50L137 86" stroke="#273448" stroke-width="13" stroke-linecap="round"/><path d="M24 47L137 83" stroke="#b3c6d9" stroke-width="7" stroke-linecap="round"/><ellipse cx="151" cy="87" rx="24" ry="10" transform="rotate(15 151 87)" fill="#b9c9d8" stroke="#e1e9f2"/><path d="M132 84Q147 68 170 90Q150 96 132 84" fill="#eef2f6"/><path d="M140 80l4 -3 4 4 5 -4 5 5 5 1" stroke="#fff" stroke-width="2" fill="none"/></g><g fill="#f8f6e8">'+grains+'</g>'+
 '<text x="20" y="320" fill="#7f94ad" font-size="10" letter-spacing="1.5">FLAMMENPROBE</text><text x="400" y="320" fill="#7f94ad" font-size="10" text-anchor="end">MODELL · NICHT MASSSTABSGETREU</text></svg>'+
 '<div class="lx-flame-readout" role="status"><span class="lx-readout-color" style="--readout:'+(s.run?f[2]:'#4198ff')+'"></span><div><small>'+(s.run?'LETZTE FLAMMENFARBE':'BRENNER BEREIT')+'</small><strong>'+(s.run?f[1]:'Blaue Grundflamme')+'</strong></div></div></div>';
}
function labResult(s){
 if(s.lab==='flame')return flameScene(s);
 if(s.lab==='ph'){const ph=s.acid==='water'?7:s.acid==='acid'?s.exp:14-s.exp;return '<div class="lx-visual"><svg viewBox="0 0 300 170" role="img" aria-label="Indikatorfarbe, pH '+ph+'"><rect x="113" y="20" width="74" height="125" rx="20" fill="#fff" stroke="#a9a0bb" stroke-width="2"/><path d="M115 69H185V125Q185 143 167 143H133Q115 143 115 125Z" fill="'+colors[ph]+'" opacity=".9"/></svg><h2>pH ≈ '+ph+'</h2><div class="lx-ph">'+colors.map((c,i)=>'<span style="background:'+c+';'+(i===ph?'outline:3px solid #302444;':'')+'">'+i+'</span>').join('')+'</div></div>';}
 if(s.lab==='rust'){const rust=s.days===0||!s.water||!s.oxygen?0:Math.min(5,Math.ceil(s.days*(s.salt?1:.5)));return '<div class="lx-visual"><svg viewBox="0 0 300 180" role="img" aria-label="'+['Keine erkennbare','Sehr geringe','Geringe','Mäßige','Deutliche','Starke'][rust]+' Rostbildung"><rect x="91" y="25" width="118" height="135" rx="14" fill="'+(s.water?'#e4f0fa':'#f9fafc')+'" stroke="#8d9cb2"/><path d="M139 45h28v12h-9v83l-5 9-5-9V57h-9z" fill="#9da8b2" stroke="#697581"/>'+Array.from({length:rust*3},(_,i)=>'<circle cx="'+(149+i%3*3)+'" cy="'+(64+(i*17)%74)+'" r="'+(2+i%3)+'" fill="#a95632" opacity=".85"/>').join('')+'</svg><strong>'+['Keine erkennbare','Sehr geringe','Geringe','Mäßige','Deutliche','Starke'][rust]+' Rostbildung</strong></div>';}
 const voltage=potentials[s.right]-potentials[s.left];const negative=voltage>0?s.left:voltage<0?s.right:'–';const positive=voltage>0?s.right:voltage<0?s.left:'–';
 return '<div class="lx-visual"><svg viewBox="0 0 320 180" role="img" aria-label="Galvanische Zelle mit '+num(voltage)+' Volt"><path d="M80 55V22H240V55M100 110Q160 45 220 110" fill="none" stroke="#6b518c" stroke-width="4"/><rect x="30" y="56" width="100" height="98" rx="8" fill="#dbeaf3" stroke="#8ba4b9"/><rect x="190" y="56" width="100" height="98" rx="8" fill="#e1e9fa" stroke="#8ba4b9"/><path d="M80 40v84M240 40v84" stroke="#777" stroke-width="13"/><rect x="120" y="7" width="80" height="35" rx="5" fill="#45325d"/><text x="160" y="29" text-anchor="middle" fill="#fff" font-size="15">'+num(voltage)+' V</text><text x="80" y="145" text-anchor="middle">'+s.left+'</text><text x="240" y="145" text-anchor="middle">'+s.right+'</text></svg><strong>U° (rechts − links) = '+num(voltage)+' V</strong><p>Minuspol: '+negative+' · Pluspol: '+positive+'</p></div>';
}
function lab(stage,s,sprinkle=false){
 const enabled=labs.filter(([id,,min])=>available(stage,min)&&(id!=='cell'||stage.redox));
 if(!enabled.some(([id])=>id===s.lab))s.lab=enabled[0][0];
 const tabs='<div class="lx-tabs" role="group" aria-label="Versuch auswählen">'+labs.map(([id,t,min])=>btn(t+(enabled.some(x=>x[0]===id)?'':' · ab '+min),'lab',id,!enabled.some(x=>x[0]===id),'aria-pressed="'+(s.lab===id)+'"')).join('')+'</div>';
 if(s.lab==='flame'){
   const choices=[...Object.entries(flames).filter(([k])=>stage.symbols.has(k)).map(([k,v])=>[k,v[0]]),['X','Unbekannte Probe X']];
   if(!choices.some(([k])=>k===s.sample)){s.sample=choices[0][0];s.run=false;}
   const samples=choices.map(([k,label])=>'<button type="button" class="lx-sample-card" data-lx="flame-sample" data-value="'+k+'" aria-pressed="'+(s.sample===k)+'"><span class="lx-sample-symbol">'+(k==='X'?'?':k)+'</span><span>'+esc(label)+'</span></button>').join('');
   return tabs+'<section class="lx-flame-lab" aria-label="Flammenfärbung"><div class="lx-flame-controls"><p class="lx-flame-eyebrow">01 / FLAMMENPROBE</p><h2>Flammenfärbung</h2><p>Wähle eine Salzprobe und streue sie virtuell in die blaue Brennerflamme.</p><div class="lx-sample-grid" role="group" aria-label="Salzprobe auswählen">'+samples+'</div><button type="button" class="lx-sprinkle-button" data-lx="run-lab" data-value=""><span aria-hidden="true">✦</span> '+(s.run?'Salz erneut einstreuen':'Salz in die Flamme streuen')+'</button><p class="lx-flame-foot">Virtuelle Simulation · keine reale Versuchsanleitung</p></div>'+flameScene(s,sprinkle)+'</section><p class="lx-note lx-flame-source">Flammenfarben sind schematisch dargestellt. <a href="https://www.leifichemie.de/analytische-methoden/einfuehrung-die-analytischen-methoden/grundwissen/flammenfaerbung" target="_blank" rel="noopener">Fachliche Grundlage: LEIFIchemie</a>.</p>';
 }
 let controls='',task='',explanation='';
 if(s.lab==='ph'){
 controls=select('acid','Modelllösung',[['acid','Starke einprotonige Säure (HCl)'],['water','Reines Wasser'],['base','Starke Base (NaOH)']],s.acid)+select('exp','Konzentration (mol/L)',[1,2,3,4,5,6].map(n=>[n,'10⁻'+['','¹','²','³','⁴','⁵','⁶'][n].replace('⁻','')]),s.exp);
 task='Sage voraus, wie sich der pH-Wert bei zehnfacher Verdünnung einer Säure oder Base verändert. Vergleiche anschließend zwei Konzentrationen.';
 explanation='Im idealisierten Modell bei 25 °C gilt für starke Säuren pH ≈ −log c(H₃O⁺), für starke Basen pH ≈ 14 + log c(OH⁻). Bei den gewählten Konzentrationen ist die Wasserautoprotolyse weitgehend vernachlässigbar. Reines Wasser hat pH 7; die Konzentrationswahl wirkt darauf nicht.';
 }else if(s.lab==='rust'){
 controls=select('water','Wasser',[['yes','Vorhanden'],['no','Nicht vorhanden']],s.water?'yes':'no')+select('oxygen','Sauerstoff',[['yes','Vorhanden'],['no','Nicht vorhanden']],s.oxygen?'yes':'no')+select('salt','Gelöstes Salz',[['yes','Vorhanden'],['no','Nicht vorhanden']],s.salt?'yes':'no')+select('days','Modellzeit',[0,1,2,3,5].map(n=>[n,n+' Tage']),s.days);
 task='Untersuche einen Eisennagel unter verschiedenen Bedingungen. Ändere immer nur eine Bedingung. Welche Voraussetzungen sind für die typische Rostbildung nötig?';
 explanation='Wasser und Sauerstoff sind für die typische Rostbildung nötig. Gelöstes Salz kann sie beschleunigen, weil es die Leitfähigkeit der wässrigen Phase erhöht. Die dargestellte Rostmenge ist qualitativ, keine gemessene Reaktionsgeschwindigkeit.';
 }else{
 const opts=Object.entries(metals).filter(([k])=>stage.symbols.has(k));
 controls=select('left','Linke Halbzelle',opts,s.left)+select('right','Rechte Halbzelle',opts,s.right);
 task='Sage voraus, welche Elektrode der Minuspol ist. Vergleiche die Spannung zweier Kombinationen. Was geschieht beim Vertauschen der Halbzellen?';
 explanation='Die Standardzellspannung ist die Differenz der Reduktionspotenziale. Bei Vertauschen der Messanschlüsse ändert sich das Vorzeichen. Das Modell nimmt Standardbedingungen an; reale Spannungen hängen unter anderem von Konzentrationen ab.';
 }
 return '<div class="lx-tabs" role="group" aria-label="Versuch auswählen">'+labs.map(([id,t,min])=>btn(t+(enabled.some(x=>x[0]===id)?'':' · ab '+min),'lab',id,!enabled.some(x=>x[0]===id),'aria-pressed="'+(s.lab===id)+'"')).join('')+'</div>'+panel('Versuchsauftrag','<p>'+task+'</p>'+reflection(s,'hypothesis','1. Vermutung formulieren'))+
 panel('2. Virtuell untersuchen','<div class="lx-split"><div>'+controls+'<div class="lx-actions">'+btn(s.lab==='flame'?(s.run?'Salz erneut einstreuen':'Salz in die Flamme streuen'):'Versuch auswerten','run-lab')+'</div>'+note('Nur Simulation: keine Anleitung zur eigenständigen Durchführung realer Versuche.')+'</div>'+(s.lab==='flame'?flameScene(s,sprinkle):s.run?labResult(s):'<div class="lx-empty">Wähle die Versuchsbedingungen und starte die Auswertung.</div>')+'</div>')+
 panel('3. Beobachtung und Auswertung',reflection(s,'observation','Was beobachtest du? Was schließt du daraus?')+btn('Erklärung vergleichen','lab-explain')+(s.explain?'<div class="lx-feedback">'+explanation+'</div>':'')+(s.lab==='cell'?link('redox','Zur ausführlichen Redoxanimation',stage.key):'')+note('Modelle: '+(s.lab==='flame'?'<a href="https://www.leifichemie.de/analytische-methoden/einfuehrung-die-analytischen-methoden/grundwissen/flammenfaerbung" target="_blank" rel="noopener">LEIFIchemie · Flammenfärbung</a>':s.lab==='cell'?'<a href="https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials" target="_blank" rel="noopener">OpenStax · Standardpotenziale</a>':'qualitative bzw. idealisierte Schulmodelle; keine experimentell erhobenen Daten.') ));
}
const targets=[...molecules.map(m=>({...m,outerPairs:m.outer.map(()=>0),polar:m.id!=='CH4'})),{id:'CO2',name:'Kohlenstoffdioxid',center:'C',outer:['O','O'],orders:[2,2],pairs:0,outerPairs:[2,2],geometry:'linear',angle:180,polar:false}];
const atomOpts=[['','–'],['H','H'],['C','C'],['N','N'],['O','O']];
function moleculeDraft(id='H2O'){return {id,center:'',outer:[],pairs:0,checked:false,yaw:15,pitch:-17,note:''};}
function structureOK(s,m){return s.center===m.center&&s.pairs===m.pairs&&s.outer.length===m.outer.length&&s.outer.every((a,i)=>a.symbol===m.outer[i]&&a.order===m.orders[i]&&a.pairs===m.outerPairs[i]);}
// Lewis notation: reserve the directions of bonds; never place lone pairs along them.
const angleDistance=(a,b)=>Math.acos(Math.max(-1,Math.min(1,Math.cos(a-b))));
function lonePairAngles(count,blocked){
 const angles=[],slots=Array.from({length:16},(_,i)=>i*Math.PI/8);
 for(let i=0;i<count;i++){
   const occupied=[...blocked,...angles];
   const score=a=>occupied.length?Math.min(...occupied.map(b=>angleDistance(a,b))):Math.cos(a-Math.PI/2);
   const next=slots.filter(a=>!angles.includes(a)).sort((a,b)=>score(b)-score(a))[0];
   angles.push(next);
 }
 return angles;
}
function moleculeSketch(s){
 const cx=150,cy=118;
 const target=targets.find(m=>m.id===s.id);
 const confirmed=s.checked&&target&&structureOK(s,target);
 const arms=s.outer.map((_,i)=>confirmed&&target.id==='H2O'?(90+(i===0?1:-1)*target.angle/2)*Math.PI/180:s.outer.length===1?0:s.outer.length===2?i*Math.PI:(i*2*Math.PI/s.outer.length)-Math.PI/2);
 const xy=arms.map(a=>[cx+85*Math.cos(a),cy+85*Math.sin(a)]);
 let out='<text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" font-size="27" font-weight="700" fill="#45325d">'+(s.center||'?')+'</text>';
 function pair(x,y,a,r){
   const dx=Math.cos(a),dy=Math.sin(a);
   return [-3.6,3.6].map(t=>'<circle class="lx-lewis-pair" cx="'+(x+r*dx-t*dy).toFixed(2)+'" cy="'+(y+r*dy+t*dx).toFixed(2)+'" r="2.4" fill="#7455a4"/>').join('');
 }
 xy.forEach(([x,y],i)=>{
   const a=s.outer[i],dx=x-cx,dy=y-cy,L=Math.hypot(dx,dy);
   for(let n=0;n<a.order;n++){const q=(n-(a.order-1)/2)*5;out+='<line x1="'+(cx+dx*.27-dy/L*q)+'" y1="'+(cy+dy*.27+dx/L*q)+'" x2="'+(cx+dx*.73-dy/L*q)+'" y2="'+(cy+dy*.73+dx/L*q)+'" stroke="#63566f" stroke-width="2.8"/>';}
   out+='<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="21" font-weight="700" fill="#45325d">'+a.symbol+'</text>';
   // Two lone pairs flank the atom perpendicular to the bond; a third sits outward.
   const outward=arms[i],positions=a.pairs===1?[outward]:a.pairs===2?[outward-Math.PI/2,outward+Math.PI/2]:[outward-Math.PI/2,outward,outward+Math.PI/2];
   positions.slice(0,a.pairs).forEach(angle=>{out+=pair(x,y,angle,22);});
 });
 const blocked=arms.filter((_,i)=>s.outer[i].order>0);
 lonePairAngles(s.pairs,blocked).forEach(a=>{out+=pair(cx,cy,a,24);});
 return '<svg viewBox="0 0 300 236" role="img" aria-label="Lewis-Entwurf mit Zentralatom '+(s.center||'nicht gewählt')+', '+s.outer.length+' Außenatomen und '+s.pairs+' freien Paaren am Zentrum">'+out+'</svg>';
}
// An exact section through two bonds; not a projected angle of the rotated model.
function bondAngleDrawing(m){
 const rad=d=>d*Math.PI/180,cx=150,cy=85,length=82,radius=42;
 const left=90+m.angle/2,right=90-m.angle/2;
 const point=(a,r)=>[cx+r*Math.cos(rad(a)),cy+r*Math.sin(rad(a))];
 const [x1,y1]=point(left,length),[x2,y2]=point(right,length);
 const [ax,ay]=point(right,radius),[bx,by]=point(left,radius);
 const angle=num(m.angle)+'°',labels=m.outer.slice(0,2);
 const notation=labels[0]+'–'+m.center+'–'+labels[1];
 const atom=(x,y,symbol)=>'<g><circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(symbol==='H'?13:17)+'" fill="'+({H:'#f5f4fa',O:'#ba414c',N:'#4467a2',C:'#484254'}[symbol])+'" stroke="#8b8299"/><text x="'+x.toFixed(2)+'" y="'+(y+5).toFixed(2)+'" text-anchor="middle" font-size="15" font-weight="700" fill="'+(symbol==='H'?'#40354f':'#fff')+'">'+symbol+'</text></g>';
 return '<svg viewBox="0 0 300 190" role="img" aria-label="'+esc(notation+' Bindungswinkel '+angle+' in der Ebene zweier Bindungen')+'"><g stroke="#82768f" stroke-width="5" stroke-linecap="round"><line x1="'+cx+'" y1="'+cy+'" x2="'+x1+'" y2="'+y1+'"/><line x1="'+cx+'" y1="'+cy+'" x2="'+x2+'" y2="'+y2+'"/></g><path d="M'+ax.toFixed(2)+' '+ay.toFixed(2)+' A'+radius+' '+radius+' 0 0 1 '+bx.toFixed(2)+' '+by.toFixed(2)+'" fill="none" stroke="#ad80dd" stroke-width="3"/>'+atom(cx,cy,m.center)+atom(x1,y1,labels[0])+atom(x2,y2,labels[1])+'<rect x="109" y="139" width="82" height="27" rx="8" fill="#eee8f8"/><text x="150" y="158" text-anchor="middle" font-weight="700" font-size="16" fill="#45325d">'+angle+'</text><text x="150" y="24" text-anchor="middle" font-size="13" fill="currentColor">'+notation+'</text></svg>';
}
function molecule(stage,s){
 if(!available(stage,10))return restricted(stage,10,'Molekülbaukasten');
 const m=targets.find(m=>m.id===s.id),ok=structureOK(s,m);
 return panel('Konstruiere eine Lewis-Struktur',select('id','Molekül auswählen',targets.map(m=>[m.id,m.name+' ('+m.id+')']),s.id)+'<p>Wähle das Zentralatom, ergänze die Außenatome und lege die Zahl der Bindungsstriche und freien Elektronenpaare fest.</p><div class="lx-split"><div class="lx-visual">'+moleculeSketch(s)+note('Lewis-Entwurf · zweidimensionale Schreibweise, kein vollständiges Raummodell')+'</div><div>'+select('center','Zentralatom',atomOpts,s.center)+select('pairs','Freie Elektronenpaare am Zentralatom',[0,1,2,3,4].map(n=>[n,String(n)]),s.pairs)+'<div class="lx-actions">'+['H','C','N','O'].map(a=>btn('+ '+a,'add-atom',a,s.outer.length>=4)).join('')+'</div>'+s.outer.map((a,i)=>'<div class="lx-bond"><strong>'+a.symbol+' · '+(i+1)+'</strong>'+select('order-'+i,'Bindungsstriche',[0,1,2,3].map(n=>[n,String(n)]),a.order)+select('pair-'+i,'Freie Paare',[0,1,2,3].map(n=>[n,String(n)]),a.pairs)+btn('Entfernen','remove-atom',i)+'</div>').join('')+'<div class="lx-actions">'+btn('Struktur überprüfen','check-molecule')+btn('Neu beginnen','reset-molecule')+'</div></div></div>'+(s.checked?'<div class="lx-feedback">'+(ok?'Richtig! Deine Lewis-Struktur stimmt.':'Noch nicht passend. Prüfe Summenformel, Bindungsordnungen und freie Elektronenpaare. Für H gilt die Duettregel, für die hier gewählten anderen Atome die Oktettregel.')+'</div>':''))
 +(s.checked&&ok?panel('Räumliches Modell & Polarität','<div class="lx-split"><div class="lx-visual">'+spatialDrawing(m,s.yaw,s.pitch)+'</div><div><p><strong>'+m.geometry+'</strong> · Bindungswinkel ca. '+num(m.angle)+'°</p><p>'+ (m.polar?'Das Molekül ist ein Dipol. Die Bindungsdipole heben sich räumlich nicht auf.':'Das Molekül ist kein permanenter Dipol. Die Bindungsdipole heben sich durch die symmetrische Geometrie auf.')+'</p><p><strong>Partialladungen:</strong> '+({H2O:'O: δ− · H: δ+',NH3:'N: δ− · H: δ+',CO2:'O: δ− · C: δ+',CH4:'C–H-Bindungen sind schwach polar (C δ−, H δ+); im einfachen Schulmodell oft näherungsweise unpolar.'}[m.id])+'</p><div class="lx-actions">'+btn('↶ Drehen','rotate',-30)+btn('Drehen ↷','rotate',30)+btn('Neigen','tilt',20)+btn('Ansicht zurücksetzen','reset-view')+'</div>'+note('Kugel-Stab-Modell, nicht maßstabsgetreu. Beim Drehen können projizierte Winkel anders aussehen.')+'</div></div><div class="lx-angle-block"><div class="lx-visual">'+bondAngleDrawing(m)+'</div><div><h3>Bindungswinkel: '+num(m.angle)+'°</h3><p>Die markierte Ebene zeigt den tatsächlichen Winkel zwischen zwei Bindungen am Zentralatom, unabhängig von der Drehung des 3D-Modells.</p><p>'+ (m.outer.length>2?'Die übrigen Bindungen sind in dieser Winkelansicht bewusst ausgeblendet.':'Beide Bindungen liegen in der dargestellten Ebene.')+'</p>'+note('Gerundete Gasphasen- bzw. ideale Modellwerte.')+'</div></div>'):'')+panel('Forscherfrage','<p>Warum können Moleküle mit polaren Bindungen insgesamt unpolar sein? Vergleiche Wasser und Kohlenstoffdioxid.</p>'+reflection(s,'note','Deine Erklärung')+note('Weitere Lewis-Aufgaben: '+link('ueben','Lewis-Werkstatt öffnen',stage.all?'10':stage.key,'lewis')));
}
function initial(page){if(page==='atombau')return {p:11,n:12,e:11,reveal:false,atomNote:''};if(page==='labor')return {lab:'flame',sample:'Li',acid:'acid',exp:2,water:true,oxygen:true,salt:false,days:2,left:'Zn',right:'Cu',run:false,explain:false,hypothesis:'',observation:'',labDrafts:{}};if(page==='molekuelbau')return moleculeDraft();return {};}
export function showLearning(root,page,stage){
 const key=page+'/'+stage.key;
 if(!drafts.has(key))drafts.set(key,initial(page));
 let s=drafts.get(key);
 const paint=(sprinkle=false)=>{root.innerHTML=page==='start'?home(stage):page==='atombau'?atom(stage,s):page==='labor'?lab(stage,s,sprinkle):molecule(stage,s);};
 function focus(action,value,field){const nodes=root.querySelectorAll(field?'[data-lx-field]':'[data-lx]');[...nodes].find(n=>field?n.dataset.lxField===field:n.dataset.lx===action&&n.dataset.value===value&&!n.disabled)?.focus({preventScroll:true});}
 paint();
 root.oninput=e=>{const k=e.target.dataset.lxNote;if(k)s[k]=e.target.value;};
 root.onchange=e=>{const k=e.target.dataset.lxField;if(!k)return;const v=e.target.value;
 if(page==='labor'){s[k]=['exp','days'].includes(k)?Number(v):['water','oxygen','salt'].includes(k)?v==='yes':v;s.run=false;s.explain=false;}
 if(page==='molekuelbau'){
 if(k==='id'){s=moleculeDraft(v);drafts.set(key,s);}else if(k==='center')s.center=v;else if(k==='pairs')s.pairs=Number(v);else if(k.startsWith('order-'))s.outer[Number(k.slice(6))].order=Number(v);else if(k.startsWith('pair-'))s.outer[Number(k.slice(5))].pairs=Number(v);s.checked=false;}
 paint();focus('', '',k);
 };
 root.onclick=e=>{const b=e.target.closest('button[data-lx]');if(!b||b.disabled)return;const a=b.dataset.lx,v=b.dataset.value;
 if(a==='atom-delta'){const k=v[0];s[k]=Math.max(k==='p'?1:0,Math.min(k==='n'?40:20,s[k]+Number(v.slice(1))));s.reveal=false;}
 else if(a==='neutral')s.e=s.p;
 else if(a==='isotope')s.n=isotopeMass[s.p]-s.p;
 else if(a==='reset-atom'){s=initial(page);drafts.set(key,s);}
 else if(a==='reveal-atom')s.reveal=true;
 else if(a==='lab'){
   if(v===s.lab)return;
   s.labDrafts[s.lab]={run:s.run,explain:s.explain,hypothesis:s.hypothesis,observation:s.observation};
   s.lab=v;
   Object.assign(s,s.labDrafts[v]||{run:false,explain:false,hypothesis:'',observation:''});
   if(!stage.symbols.has(s.sample)&&s.sample!=='X')s.sample='Na';
 }
 else if(a==='flame-sample'){if(s.sample===v)return;s.sample=v;s.run=false;s.explain=false;}
 else if(a==='run-lab')s.run=true;
 else if(a==='lab-explain')s.explain=true;
 else if(a==='add-atom'){if(s.outer.length<4)s.outer.push({symbol:v,order:1,pairs:0});s.checked=false;}
 else if(a==='remove-atom'){s.outer.splice(Number(v),1);s.checked=false;}
 else if(a==='check-molecule')s.checked=true;
 else if(a==='reset-molecule'){s=moleculeDraft(s.id);drafts.set(key,s);}
 else if(a==='rotate')s.yaw+=Number(v);
 else if(a==='tilt')s.pitch=(s.pitch+Number(v))%360;
 else if(a==='reset-view'){s.yaw=15;s.pitch=-17;}
 paint(a==='run-lab'&&s.lab==='flame');focus(a,v,'');
 };
}
