import { elements } from './elements.js';
import { icon } from './icons.js';
import { escapeHtml as esc } from './details.js';
import { molecules, spatialDrawing } from './practice-molecules.js';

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
function labResult(s){
 if(s.lab==='flame'){const f=flames[s.sample==='X'?'K':s.sample];return '<div class="lx-visual"><svg viewBox="0 0 300 210" role="img" aria-label="Flammenfarbe '+f[1]+'"><rect width="300" height="210" rx="14" fill="#242036"/><path d="M150 172 C90 145 120 100 149 31 C146 90 207 115 173 166 Q160 180 150 172" fill="'+f[2]+'"/><path d="M150 171 Q125 140 151 93 Q178 142 150 171" fill="#f7eafd" opacity=".8"/><rect x="121" y="175" width="58" height="15" rx="4" fill="#9b93ab"/></svg><strong>'+f[1]+'</strong></div>';}
 if(s.lab==='ph'){const ph=s.acid==='water'?7:s.acid==='acid'?s.exp:14-s.exp;return '<div class="lx-visual"><svg viewBox="0 0 300 170" role="img" aria-label="Indikatorfarbe, pH '+ph+'"><rect x="113" y="20" width="74" height="125" rx="20" fill="#fff" stroke="#a9a0bb" stroke-width="2"/><path d="M115 69H185V125Q185 143 167 143H133Q115 143 115 125Z" fill="'+colors[ph]+'" opacity=".9"/></svg><h2>pH ≈ '+ph+'</h2><div class="lx-ph">'+colors.map((c,i)=>'<span style="background:'+c+';'+(i===ph?'outline:3px solid #302444;':'')+'">'+i+'</span>').join('')+'</div></div>';}
 if(s.lab==='rust'){const rust=s.days===0||!s.water||!s.oxygen?0:Math.min(5,Math.ceil(s.days*(s.salt?1:.5)));return '<div class="lx-visual"><svg viewBox="0 0 300 180" role="img" aria-label="'+['Keine erkennbare','Sehr geringe','Geringe','Mäßige','Deutliche','Starke'][rust]+' Rostbildung"><rect x="91" y="25" width="118" height="135" rx="14" fill="'+(s.water?'#e4f0fa':'#f9fafc')+'" stroke="#8d9cb2"/><path d="M139 45h28v12h-9v83l-5 9-5-9V57h-9z" fill="#9da8b2" stroke="#697581"/>'+Array.from({length:rust*3},(_,i)=>'<circle cx="'+(149+i%3*3)+'" cy="'+(64+(i*17)%74)+'" r="'+(2+i%3)+'" fill="#a95632" opacity=".85"/>').join('')+'</svg><strong>'+['Keine erkennbare','Sehr geringe','Geringe','Mäßige','Deutliche','Starke'][rust]+' Rostbildung</strong></div>';}
 const voltage=potentials[s.right]-potentials[s.left];const negative=voltage>0?s.left:voltage<0?s.right:'–';const positive=voltage>0?s.right:voltage<0?s.left:'–';
 return '<div class="lx-visual"><svg viewBox="0 0 320 180" role="img" aria-label="Galvanische Zelle mit '+num(voltage)+' Volt"><path d="M80 55V22H240V55M100 110Q160 45 220 110" fill="none" stroke="#6b518c" stroke-width="4"/><rect x="30" y="56" width="100" height="98" rx="8" fill="#dbeaf3" stroke="#8ba4b9"/><rect x="190" y="56" width="100" height="98" rx="8" fill="#e1e9fa" stroke="#8ba4b9"/><path d="M80 40v84M240 40v84" stroke="#777" stroke-width="13"/><rect x="120" y="7" width="80" height="35" rx="5" fill="#45325d"/><text x="160" y="29" text-anchor="middle" fill="#fff" font-size="15">'+num(voltage)+' V</text><text x="80" y="145" text-anchor="middle">'+s.left+'</text><text x="240" y="145" text-anchor="middle">'+s.right+'</text></svg><strong>U° (rechts − links) = '+num(voltage)+' V</strong><p>Minuspol: '+negative+' · Pluspol: '+positive+'</p></div>';
}
function lab(stage,s){
 const enabled=labs.filter(([id,,min])=>available(stage,min)&&(id!=='cell'||stage.redox));
 if(!enabled.some(([id])=>id===s.lab))s.lab=enabled[0][0];
 let controls='',task='',explanation='';
 if(s.lab==='flame'){
 controls=select('sample','Salzprobe',[...Object.entries(flames).filter(([k])=>stage.symbols.has(k)).map(([k,v])=>[k,v[0]]),['X','Unbekannte Probe X']],s.sample);
 task='Vergleiche die Flammenfarben bekannter Salze. Untersuche anschließend Probe X und begründe, welches Salz zu ihr passt.';
 explanation='Probe X zeigt die blassviolette Flammenfarbe eines Kaliumsalzes. Flammenfarben sind Hinweise auf bestimmte Elemente; Mischungen oder ähnliche Farben können die Zuordnung erschweren.';
 }else if(s.lab==='ph'){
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
 panel('2. Virtuell untersuchen','<div class="lx-split"><div>'+controls+'<div class="lx-actions">'+btn('Versuch auswerten','run-lab')+'</div>'+note('Nur Simulation: keine Anleitung zur eigenständigen Durchführung realer Versuche.')+'</div>'+(s.run?labResult(s):'<div class="lx-empty">Wähle die Versuchsbedingungen und starte die Auswertung.</div>')+'</div>')+
 panel('3. Beobachtung und Auswertung',reflection(s,'observation','Was beobachtest du? Was schließt du daraus?')+btn('Erklärung vergleichen','lab-explain')+(s.explain?'<div class="lx-feedback">'+explanation+'</div>':'')+(s.lab==='cell'?link('redox','Zur ausführlichen Redoxanimation',stage.key):'')+note('Modelle: '+(s.lab==='flame'?'<a href="https://www.leifichemie.de/analytische-methoden/einfuehrung-die-analytischen-methoden/grundwissen/flammenfaerbung" target="_blank" rel="noopener">LEIFIchemie · Flammenfärbung</a>':s.lab==='cell'?'<a href="https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials" target="_blank" rel="noopener">OpenStax · Standardpotenziale</a>':'qualitative bzw. idealisierte Schulmodelle; keine experimentell erhobenen Daten.') ));
}
const targets=[...molecules.map(m=>({...m,outerPairs:m.outer.map(()=>0),polar:m.id!=='CH4'})),{id:'CO2',name:'Kohlenstoffdioxid',center:'C',outer:['O','O'],orders:[2,2],pairs:0,outerPairs:[2,2],geometry:'linear',angle:180,polar:false}];
const atomOpts=[['','–'],['H','H'],['C','C'],['N','N'],['O','O']];
function moleculeDraft(id='H2O'){return {id,center:'',outer:[],pairs:0,checked:false,yaw:15,pitch:-17,note:''};}
function structureOK(s,m){return s.center===m.center&&s.pairs===m.pairs&&s.outer.length===m.outer.length&&s.outer.every((a,i)=>a.symbol===m.outer[i]&&a.order===m.orders[i]&&a.pairs===m.outerPairs[i]);}
function moleculeSketch(s){
 const xy=s.outer.map((_,i)=>{const a=(i*2*Math.PI/Math.max(1,s.outer.length))-Math.PI/2;return [150+85*Math.cos(a),118+85*Math.sin(a)]});
 let out='<text x="150" y="123" text-anchor="middle" font-size="27" font-weight="700" fill="#45325d">'+(s.center||'?')+'</text>';
 xy.forEach(([x,y],i)=>{const a=s.outer[i],dx=x-150,dy=y-118,L=Math.hypot(dx,dy);for(let n=0;n<a.order;n++){const q=(n-(a.order-1)/2)*5;out+='<line x1="'+(150+dx*.23-dy/L*q)+'" y1="'+(118+dy*.23+dx/L*q)+'" x2="'+(150+dx*.77-dy/L*q)+'" y2="'+(118+dy*.77+dx/L*q)+'" stroke="#63566f" stroke-width="2.8"/>';}out+='<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="21" font-weight="700" fill="#45325d">'+a.symbol+'</text>';for(let j=0;j<a.pairs;j++){const v=j*2*Math.PI/Math.max(1,a.pairs)+Math.atan2(dy,dx);out+='<circle cx="'+(x+20*Math.cos(v)-3*Math.sin(v))+'" cy="'+(y+20*Math.sin(v)+3*Math.cos(v))+'" r="2" fill="#7455a4"/><circle cx="'+(x+20*Math.cos(v)+3*Math.sin(v))+'" cy="'+(y+20*Math.sin(v)-3*Math.cos(v))+'" r="2" fill="#7455a4"/>';}});
 for(let j=0;j<s.pairs;j++){const a=Math.PI/4+j*Math.PI/2;out+='<circle cx="'+(150+24*Math.cos(a)-3*Math.sin(a))+'" cy="'+(118+24*Math.sin(a)+3*Math.cos(a))+'" r="2" fill="#7455a4"/><circle cx="'+(150+24*Math.cos(a)+3*Math.sin(a))+'" cy="'+(118+24*Math.sin(a)-3*Math.cos(a))+'" r="2" fill="#7455a4"/>';}
 return '<svg viewBox="0 0 300 236" role="img" aria-label="Lewis-Entwurf mit Zentralatom '+(s.center||'nicht gewählt')+', '+s.outer.length+' Außenatomen und '+s.pairs+' freien Paaren am Zentrum">'+out+'</svg>';
}
function co2Spatial(s){const a=s.yaw*Math.PI/180,b=s.pitch*Math.PI/180,dx=83*Math.cos(a),dy=83*Math.sin(a)*Math.sin(b);return '<svg viewBox="0 0 300 210" role="img" aria-label="Lineares Kohlenstoffdioxid-Molekül"><line x1="'+(150-dx)+'" y1="'+(105-dy)+'" x2="'+(150+dx)+'" y2="'+(105+dy)+'" stroke="#84778e" stroke-width="8"/>'+[[150-dx,105-dy,'O','#ba414c'],[150,105,'C','#484254'],[150+dx,105+dy,'O','#ba414c']].sort((a,b)=>a[2]==='C'?0:0).map(([x,y,t,c])=>'<circle cx="'+x+'" cy="'+y+'" r="20" fill="'+c+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-weight="700" fill="#fff">'+t+'</text>').join('')+'</svg>';}
function molecule(stage,s){
 if(!available(stage,10))return restricted(stage,10,'Molekülbaukasten');
 const m=targets.find(m=>m.id===s.id),ok=structureOK(s,m);
 return panel('Konstruiere eine Lewis-Struktur',select('id','Molekül auswählen',targets.map(m=>[m.id,m.name+' ('+m.id+')']),s.id)+'<p>Wähle das Zentralatom, ergänze die Außenatome und lege die Zahl der Bindungsstriche und freien Elektronenpaare fest.</p><div class="lx-split"><div class="lx-visual">'+moleculeSketch(s)+note('Lewis-Entwurf · keine räumliche Geometrie')+'</div><div>'+select('center','Zentralatom',atomOpts,s.center)+select('pairs','Freie Elektronenpaare am Zentralatom',[0,1,2,3,4].map(n=>[n,String(n)]),s.pairs)+'<div class="lx-actions">'+['H','C','N','O'].map(a=>btn('+ '+a,'add-atom',a,s.outer.length>=4)).join('')+'</div>'+s.outer.map((a,i)=>'<div class="lx-bond"><strong>'+a.symbol+' · '+(i+1)+'</strong>'+select('order-'+i,'Bindungsstriche',[0,1,2,3].map(n=>[n,String(n)]),a.order)+select('pair-'+i,'Freie Paare',[0,1,2,3].map(n=>[n,String(n)]),a.pairs)+btn('Entfernen','remove-atom',i)+'</div>').join('')+'<div class="lx-actions">'+btn('Struktur überprüfen','check-molecule')+btn('Neu beginnen','reset-molecule')+'</div></div></div>'+(s.checked?'<div class="lx-feedback">'+(ok?'Richtig! Deine Lewis-Struktur stimmt.':'Noch nicht passend. Prüfe Summenformel, Bindungsordnungen und freie Elektronenpaare. Für H gilt die Duettregel, für die hier gewählten anderen Atome die Oktettregel.')+'</div>':''))
 +(s.checked&&ok?panel('Räumliches Modell & Polarität','<div class="lx-split"><div class="lx-visual">'+(m.id==='CO2'?co2Spatial(s):spatialDrawing(m,s.yaw,s.pitch))+'</div><div><p><strong>'+m.geometry+'</strong> · Bindungswinkel ca. '+num(m.angle)+'°</p><p>'+ (m.polar?'Das Molekül ist ein Dipol. Die Bindungsdipole heben sich räumlich nicht auf.':'Das Molekül ist kein permanenter Dipol. Die Bindungsdipole heben sich durch die symmetrische Geometrie auf.')+'</p><p><strong>Partialladungen:</strong> '+({H2O:'O: δ− · H: δ+',NH3:'N: δ− · H: δ+',CO2:'O: δ− · C: δ+',CH4:'C–H-Bindungen sind schwach polar (C δ−, H δ+); im einfachen Schulmodell oft näherungsweise unpolar.'}[m.id])+'</p><div class="lx-actions">'+btn('↶ Drehen','rotate',-30)+btn('Drehen ↷','rotate',30)+btn('Neigen','tilt',20)+'</div>'+note('Kugel-Stab-Modell, nicht maßstabsgetreu. Bindungswinkel sind gerundete Modell-/Gasphasenwerte.')+'</div></div>'):'')+panel('Forscherfrage','<p>Warum können Moleküle mit polaren Bindungen insgesamt unpolar sein? Vergleiche Wasser und Kohlenstoffdioxid.</p>'+reflection(s,'note','Deine Erklärung')+note('Weitere Lewis-Aufgaben: '+link('ueben','Lewis-Werkstatt öffnen',stage.all?'10':stage.key,'lewis')));
}
function initial(page){if(page==='atombau')return {p:11,n:12,e:11,reveal:false,atomNote:''};if(page==='labor')return {lab:'flame',sample:'Li',acid:'acid',exp:2,water:true,oxygen:true,salt:false,days:2,left:'Zn',right:'Cu',run:false,explain:false,hypothesis:'',observation:'',labDrafts:{}};if(page==='molekuelbau')return moleculeDraft();return {};}
export function showLearning(root,page,stage){
 const key=page+'/'+stage.key;
 if(!drafts.has(key))drafts.set(key,initial(page));
 let s=drafts.get(key);
 const paint=()=>{root.innerHTML=page==='start'?home(stage):page==='atombau'?atom(stage,s):page==='labor'?lab(stage,s):molecule(stage,s);};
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
 else if(a==='run-lab')s.run=true;
 else if(a==='lab-explain')s.explain=true;
 else if(a==='add-atom'){if(s.outer.length<4)s.outer.push({symbol:v,order:1,pairs:0});s.checked=false;}
 else if(a==='remove-atom'){s.outer.splice(Number(v),1);s.checked=false;}
 else if(a==='check-molecule')s.checked=true;
 else if(a==='reset-molecule'){s=moleculeDraft(s.id);drafts.set(key,s);}
 else if(a==='rotate')s.yaw+=Number(v);
 else if(a==='tilt')s.pitch=(s.pitch+Number(v))%360;
 paint();focus(a,v,'');
 };
}
