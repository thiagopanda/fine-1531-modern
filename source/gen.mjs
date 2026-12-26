import fs from 'fs';import * as d3 from 'd3-geo';import * as topo from 'topojson-client';
const OUT=process.argv[2];const J=f=>JSON.parse(fs.readFileSync(f));
const w=J('node_modules/world-atlas/countries-50m.json');
const land=topo.feature(w,w.objects.land),borders=topo.mesh(w,w.objects.countries,(a,b)=>a!==b);
const countries=topo.feature(w,w.objects.countries).features;
const lakes=J('data/ne_50m_lakes.json');lakes.features=lakes.features.filter(f=>f.properties.scalerank<=2);
const rivers=J('data/ne_50m_rivers_lake_centerlines.json');rivers.features=rivers.features.filter(f=>f.properties.scalerank<=4);
const shelves=J('data/ne_50m_antarctic_ice_shelves_polys.json');
const ant=countries.find(f=>f.properties.name==='Antarctica'),grl=countries.find(f=>f.properties.name==='Greenland');
const PI=Math.PI,L0=48;
const INK='#2a2015',SEA='#d3c7a3',LAND='#cf9b3c',ICE='#f3ecd8';
const raw=s=>(l,p)=>{const r=PI/2-s*p,t=r<1e-9?0:l*Math.cos(p)/r;return[s*r*Math.cos(t),r*Math.sin(t)]};
const heart=(s,cx,cy,R)=>d3.geoProjection(raw(s)).rotate([-L0,0]).center([0,s*90]).scale(R/(PI/2)).translate([cx,cy]).precision(.15);
const esc=t=>t.replace(/&/g,'&amp;');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ranges=[
 [[-150,63],[-138,60],[-126,55],[-118,51],[-113,46],[-109,42],[-106,38],[-105,34]],[[-104,26],[-101,22]],[[-83,36],[-78,40]],
 [[-74,7],[-77,1],[-78,-5],[-75,-11],[-70,-16],[-67,-22],[-69,-29],[-70,-35],[-72,-43]],
 [[6.5,45],[10,46.6],[14,47]],[[-1,42.7],[1.5,42.6]],[[60,66],[59,60],[58,54]],[[8,61],[14,66]],[[-7,32],[0,34],[6,35.5]],[[42,43],[47,41.5]],
 [[72,36],[77,34],[81,30.5],[86,28.5],[91,28.5]],[[76,42],[82,43],[87,43.5]],[[86,50],[92,49]],[[36,36.5],[42,37.5]],[[47,34],[52,30]],
 [[37,12],[39,8]],[[29,-29],[26,-32]],[[36,0],[36,-4]],[[128,65],[138,66],[146,63]],[[147,-36.5],[150,-31],[147,-22]],[[138,-4.5],[145,-6]],[[-160,-85],[172,-83],[163,-77]],[[-65,-70],[-72,-74]],[[169,-44.5],[172,-42.5]],[[80,36],[90,36.5],[98,36]]];
function peaks(P,sz,gap,inside){let o='';for(const r of ranges){const line={type:'LineString',coordinates:r};
  const n=Math.max(1,Math.round(d3.geoLength(line)*180/PI/gap));let segs=[],tot=0;
  for(let i=1;i<r.length;i++){const d=d3.geoDistance(r[i-1],r[i]);segs.push([tot,d,i]);tot+=d}
  for(let k=0;k<=n;k++){const t=tot*k/n;const s=[...segs].reverse().find(s=>s[0]<=t+1e-9);const ll=d3.geoInterpolate(r[s[2]-1],r[s[2]])(Math.min(1,(t-s[0])/s[1]));
   if(!inside(ll))continue;const p=P(ll);const z=sz*(.8+rnd()*.5),x=p[0]+(rnd()-.5)*sz*.7,y=p[1]+(rnd()-.5)*sz*.7;
   o+=`M${(x-z).toFixed(1)} ${(y+z*.5).toFixed(1)}Q${(x-z*.3).toFixed(1)} ${(y).toFixed(1)} ${x.toFixed(1)} ${(y-z*.8).toFixed(1)}Q${(x+z*.4).toFixed(1)} ${y.toFixed(1)} ${(x+z).toFixed(1)} ${(y+z*.5).toFixed(1)}`;
   for(let h=1;h<4;h++)o+=`M${(x+z*.22*h).toFixed(1)} ${(y-z*.8+z*.33*h).toFixed(1)}l${(-z*.12).toFixed(1)} ${(z*.38).toFixed(1)}`;
  }}return `<path d="${o}" fill="none" stroke="${INK}" stroke-width="${sz*.13}" stroke-linecap="round" opacity=".75"/>`}
function hatch(x0,y0,x1,y1){let o='';for(let y=y0;y<y1;y+=2.7){let x=x0-rnd()*30;while(x<x1){const l=14+rnd()*42,g=2+rnd()*9,a=(rnd()-.5)*1.8;o+=`M${x.toFixed(0)} ${(y+rnd()*.6).toFixed(1)}q${(l/2).toFixed(0)} ${a.toFixed(1)} ${l.toFixed(0)} 0`;x+=l+g}}
 return `<path d="${o}" fill="none" stroke="${INK}" stroke-width=".42" opacity=".5"/>`}
const style=`<style>text{font-family:"Hoefler Text","Iowan Old Style",Palatino,"Palatino Linotype",Georgia,serif;fill:${INK};text-anchor:middle;paint-order:stroke;stroke-linejoin:round}.l{stroke:${LAND};stroke-opacity:.85}.s{stroke:${SEA};stroke-opacity:.95;font-style:italic}.i{stroke:${ICE};stroke-opacity:.9}</style>`;
// kind: C continent, O ocean, n country, s sea, i ice
const SZ={C:17,O:15,n:7.6,s:7.6,i:8,I:15};
function label(P,[t,lon,lat,k,sz,rot],m=1){const p=P([lon,lat]),f=(sz||SZ[k])*m,cls={C:'l',n:'l',O:'s',s:'s',i:'i',I:'i'}[k];
 const lines=t.split('|');const big='COI'.includes(k);
 return `<text class="${cls}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})${rot?` rotate(${rot})`:''}" font-size="${f}" stroke-width="${(f*.3).toFixed(1)}"${big?` letter-spacing="${f*.12}"`:''}>`+lines.map((s,i)=>`<tspan x="0" y="${((i-(lines.length-1)/2)*f*1.05+f*.33).toFixed(1)}">${esc(s)}</tspan>`).join('')+`</text>`}
const circ=lat=>({type:'LineString',coordinates:d3.range?[]:Array.from({length:181},(_,i)=>[-131.99+i*359.98/180,lat])});
function body(P,m=1){const g=d3.geoPath(P).digits(1);const p=(o,a)=>{const d=g(o);return d?`<path d="${d}" ${a}/>`:''};
 return p(land,`fill="none" stroke="${INK}" stroke-width="${3.4*m}" stroke-opacity=".22" stroke-linejoin="round"`)+p(land,`fill="none" stroke="${INK}" stroke-width="${1.8*m}" stroke-opacity=".3" stroke-linejoin="round"`)
 +p(land,`fill="${LAND}" stroke="${INK}" stroke-width="${.7*m}" stroke-linejoin="round"`)
 +p(ant,`fill="${ICE}" stroke="${INK}" stroke-width="${.7*m}"`)+p(shelves,`fill="#fffaf0" stroke="${INK}" stroke-width="${.3*m}"`)+p(grl,`fill="${ICE}" stroke="${INK}" stroke-width="${.7*m}"`)
 +p(rivers,`fill="none" stroke="#3f4a45" stroke-width="${.5*m}" opacity=".8"`)+p(lakes,`fill="${SEA}" stroke="${INK}" stroke-width="${.4*m}"`)
 +p(borders,`fill="none" stroke="#7d2415" stroke-width="${.6*m}" stroke-dasharray="${2.2*m} ${1.2*m}" opacity=".85"`)
 +p(d3.geoGraticule().step([10,10]).extentMajor([[-180,-90],[180,90]])(),`fill="none" stroke="${INK}" stroke-width="${.42*m}" opacity=".5"`)
 +[23.44,-23.44,66.56,-66.56].map(l=>p(circ(l),`fill="none" stroke="${INK}" stroke-width="${.9*m}" opacity=".7"`)).join('')}
const outline=(s,cx,cy,R)=>{const q=[];const r0=raw(s);const f=(l,p)=>{const a=r0(l,p),k=R/(PI/2);q.push([(cx+a[0]*k).toFixed(1),(cy-a[1]*k).toFixed(1)])};
 for(let i=0;i<=90;i++)f(PI,s*(PI/2-i*PI/180));for(let i=0;i<=180;i++)f(PI-i*2*PI/180,0);for(let i=0;i<=90;i++)f(-PI,s*i*PI/180);return'M'+q.map(a=>a.join(' ')).join('L')+'Z'};
const N=[['ASIA',98,57,'C',22],['EUROPE',33,55.5,'C',11],['AFRICA',10,22.6,'C',17],['NORTH|AMERICA',-101,47,'C',15],
['Russia',62,61,'n',11],['China',104,34,'n',11],['India',78.5,22,'n',10],['Mongolia',103,46.5,'n'],['Kazakhstan',67,48,'n'],['Iran',54,32.5,'n'],['Saudi|Arabia',45,23.5,'n'],['Türkiye',34,39,'n',6.5],['Japan',143.5,37.5,'s'],['Korea',127.5,32.5,'s',6.5],['Indonesia',113,1.4,'n',6.5],['Philippines',127.5,12,'s'],['Vietnam',110.5,14,'s',6.5],['Thailand',101,15.5,'n',5.5],['Myanmar',95.5,21.5,'n',5.5],['Pakistan',68.5,28.5,'n',6],['Afghanistan',66,33.7,'n',5.5],['Sri Lanka',84.5,7.3,'s',6],
['Egypt',29.5,26.5,'n'],['Libya',18.5,28,'n'],['Algeria',2.5,28,'n'],['Mali',-2,18,'n',6.5],['Chad',19,14,'n',6.5],['Sudan',30,15.5,'n'],['Ethiopia',39.5,8.2,'n',7],['Somalia',49.5,4.2,'s',6.5],['Nigeria',8,9.7,'n',6.5],
['France',2.5,46.8,'n',6],['Spain',-4,40,'n',6],['Germany',10.2,51.2,'n',5.5],['Italy',12.4,43.2,'n',5],['Poland',19.3,52,'n',5.5],['Ukraine',31.5,49,'n',6.5],['United|Kingdom',-7.5,56.5,'s',6],['Norway',4,63.5,'s',6.5],['Sweden',15.5,61.5,'n',5.5],['Iceland',-19,64.8,'n',5.5],
['Greenland',-41,72.5,'i',11],['Canada',-108,58.5,'n',11],['United States',-98,39,'n',10.5],['Alaska',-152,65,'n',8],['Mexico',-102.5,23.8,'n',8],['Cuba',-78,24,'s',6],['Venezuela',-66,7,'n',6.5],
['NORTH|ATLANTIC OCEAN',-41,34,'O',15],['PACIFIC|OCEAN',168,31,'O',16],['ARCTIC OCEAN',-170,83,'s',7.5],['Bering|Strait',-176,60,'s',7.5],['Bay of|Bengal',89,14,'s'],['Arabian|Sea',63.5,15,'s',9],['Mediterranean',18.5,35,'s',5.5],['Caribbean Sea',-75,15,'s',7],['Hawaii',-157,23,'s',7]];
const S=[['ANTARCTICA',103,-78.5,'I',12],['Ross Ice|Shelf',-176,-81,'i',6],['South Pole',10,-86.5,'i',6],['West|Antarctica',-110,-79,'i',7],['Antarctic|Peninsula',-50,-65,'s',6.5],['AUSTRALIA',134,-25,'C',15],['SOUTH|AMERICA',-59,-13,'C',15],['AFRICA',26.5,-19,'C',11.5],
['Brazil',-45,-8,'n',9],['Argentina',-65.5,-35,'n',8],['Chile',-77,-34,'s',7.5],['Peru',-75.5,-8,'n',7],['Bolivia',-64.5,-17,'n',6.5],['South|Africa',22.5,-31,'n',6],['Madagascar',52,-20,'s',7.5],['Angola',17.5,-13,'n',7],['DR Congo',23,-4,'n',7],['Tanzania',34.5,-6,'n',6],['Namibia',16.5,-19.5,'n',5.5],['Mozambique',37,-14.5,'n',5.2],
['New|Zealand',179,-43.5,'s',8],['Tasmania',146.5,-45,'s',6.5],['Papua|New Guinea',151,-8.5,'s',7],['Indonesia',113,-4.5,'s',7],['Fiji',178,-15.5,'s',7],
['INDIAN OCEAN',80,-28,'O',17],['SOUTH|ATLANTIC OCEAN',-13,-30,'O',14],['SOUTH|PACIFIC OCEAN',-111,-41,'O',13],['SOUTHERN OCEAN',88,-54,'O',11]];
const [NX,NY,SX,SY,R]=[325,510,1175,510,427];
const nP=heart(1,NX,NY,R),sP=heart(-1,SX,SY,R);
const nO=outline(1,NX,NY,R),sO=outline(-1,SX,SY,R);
const ln=(P,t,lon,lat,rot)=>label(P,[t,lon,lat,'s',6.5,rot]);
const parts=[[nO,nP,N,l=>l[1]>=0,NX,NY,'n'],[sO,sP,S,l=>l[1]<0,SX,SY,'s']];
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1038">${style}<defs>`+parts.map(p=>`<clipPath id="h${p[6]}"><path d="${p[0]}"/></clipPath>`).join('')+`</defs>`;
for(const [o,P,Lb,ins,cx,cy,id] of parts)svg+=`<g clip-path="url(#h${id})"><path d="${o}" fill="${SEA}"/>${hatch(cx-R,cy-R-5,cx+R,cy+R+5)}${body(P)}${peaks(P,4.4,1.7,ins)}</g><path d="${o}" fill="none" stroke="${INK}" stroke-width="2"/>${Lb.map(l=>label(P,l)).join('')}`;
const ct=[['TERRA HODIERNA',12,0,18],['the Earth as known today',9.5,1,33]];
const para=['This is Orontius Fineus’ own','heart-shaped projection of 1531,','redrawn with surveyed coastlines.','America stands apart from Asia;','Australia and New Zealand appear;','the great Southern Land shrinks','to Antarctica, under its ice.','Dashed red lines: today’s borders.'];
svg+=`<g><rect x="646" y="803" width="207" height="195" fill="#dccfa9" stroke="${INK}" stroke-width="1.5"/>`+ct.map(c=>`<text x="749.5" y="${806+c[3]}" font-size="${c[1]}"${c[2]?' font-style="italic"':' letter-spacing="1.2"'}>${c[0]}</text>`).join('')+para.map((t,i)=>`<text x="749.5" y="${860+i*14.6}" font-size="11">${t}</text>`).join('')+`<text x="749.5" y="987" font-size="11" letter-spacing="1">Anno 2026</text></g></svg>`;
fs.writeFileSync(OUT+'/hearts-today.svg',svg);
// familiar view
const eP=d3.geoEqualEarth().rotate([-11,0]).precision(.15).fitExtent([[12,12],[1488,728]],{type:'Sphere'});
const eO=d3.geoPath(eP).digits(1)({type:'Sphere'});
const E=[['ASIA',88,57,'C',22],['EUROPE',24,52.5,'C',13],['AFRICA',19,12,'C',22],['NORTH AMERICA',-101,46.5,'C',18],['SOUTH|AMERICA',-60,-12,'C',18],['AUSTRALIA',134,-25,'C',17],['ANTARCTICA',75,-76,'I',17],
['Russia',100,64,'n',13],['China',103,33.5,'n',12],['India',78.5,22,'n',11],['Kazakhstan',67,48,'n',9],['Mongolia',103,46.5,'n',8],['Iran',54,32.5,'n',8],['Saudi|Arabia',45,24,'n',8],['Türkiye',34,39,'n',7],['Japan',147,36,'s',9],['Indonesia',118,-12,'s',9],['Philippines',133,12,'s',8],['Egypt',29.5,26.5,'n',8],['Libya',17.5,27,'n',8],['Algeria',2.5,28,'n',9],['Sudan',30,15.5,'n',8],['Ethiopia',39.5,8.2,'n',7.5],['Nigeria',8,9.7,'n',7],['DR Congo',23,-3,'n',8],['Angola',17.5,-12.5,'n',8],['South|Africa',23,-30.5,'n',8],['Madagascar',55,-19,'s',8],['France',2.5,46.8,'n',7],['Spain',-4,40,'n',7],['Germany',10.2,51.2,'n',6],['Ukraine',31.5,49,'n',7],['UK',-8,54.5,'s',8],['Norway',3,65,'s',8],['Iceland',-19,62,'s',8],
['Greenland',-41,73,'i',12],['Canada',-105,58,'n',13],['United States',-98,39,'n',12],['Alaska',-152,65,'n',9],['Mexico',-102.5,23.8,'n',9],['Brazil',-50,-7,'n',12],['Argentina',-65.5,-35,'n',9],['Chile',-79,-36,'s',9],['Peru',-75.5,-9,'n',8],['New Zealand',164,-46,'s',9],['Papua|New Guinea',155,-8,'s',8],
['NORTH|ATLANTIC OCEAN',-40,32,'O',15],['SOUTH|ATLANTIC OCEAN',-14,-27,'O',15],['PACIFIC|OCEAN',-140,8,'O',18],['PACIFIC|OCEAN',160,18,'O',14],['INDIAN|OCEAN',80,-24,'O',18],['SOUTHERN OCEAN',40,-60,'O',13],['ARCTIC OCEAN',0,85.5,'O',9]];
fs.writeFileSync(OUT+'/familiar-today.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 740">${style}<defs><clipPath id="e"><path d="${eO}"/></clipPath></defs><g clip-path="url(#e)"><path d="${eO}" fill="${SEA}"/>${hatch(0,8,1500,735)}${body(eP)}${peaks(eP,4.8,1.9,()=>true)}</g><path d="${eO}" fill="none" stroke="${INK}" stroke-width="2.5"/>${E.map(l=>label(eP,l)).join('')}</svg>`);
// area check: Terra Australis traced off the 1531 sheet
const T=[[903,440],[912,395],[935,350],[985,295],[1040,268],[1095,262],[1150,285],[1172,310],[1200,340],[1215,368],[1236,335],[1226,262],[1250,235],[1300,240],[1335,280],[1358,325],[1355,385],[1330,470],[1310,450],[1285,430],[1300,500],[1315,535],[1300,590],[1270,640],[1230,655],[1180,672],[1152,690],[1120,672],[1080,640],[1040,595],[990,545],[950,490]];
let a=0;T.forEach((p,i)=>{const q=T[(i+1)%T.length];a+=p[0]*q[1]-q[0]*p[1]});a=Math.abs(a/2);const k=(6371*PI/2/R)**2;
console.log('Fine Terra Australis Mkm2',(a*k/1e6).toFixed(1),'today Antarctica',(d3.geoArea(ant)*6371**2/1e6).toFixed(1));
let ha=0;const pts=sO.slice(1,-1).split('L').map(s=>s.split(' ').map(Number));pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];ha+=p[0]*q[1]-q[0]*p[1]});console.log('heart area check /hemisphere',Math.abs(ha/2)*k/(2*PI*6371**2));
// label-free hearts for the globe: north-pointing mountains, sea hatching along the parallels
{const G=l=>l*180/PI,K=R/(PI/2);let g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1038"><defs>`+parts.map(p=>`<clipPath id="g${p[6]}"><path d="${p[0]}"/></clipPath>`).join('')+`</defs><rect width="1500" height="1038" fill="${SEA}"/>`;
for(const [o,P,,ins,cx,cy,id] of parts){const s=id==='n'?1:-1;let h='';
 for(let a=.6;a<89;a+=.57){const px=K*Math.cos(a*PI/180);let x=-180;while(x<180){const l=G((14+rnd()*42)/px),e=Math.min(179.9,x+l),n=Math.max(2,Math.ceil((e-x)/4));
  for(let i=0;i<=n;i++){const q=P([L0+x+.05+(e-x-.05)*i/n,s*a]);h+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}x+=l+G((2+rnd()*9)/px)}}
 let m='';for(const r of ranges){const line={type:'LineString',coordinates:r},n=Math.max(1,Math.round(G(d3.geoLength(line))/1.7));
  for(let i=0;i<r.length-1;i++){const f=d3.geoInterpolate(r[i],r[i+1]),c=Math.max(1,Math.round(n*d3.geoDistance(r[i],r[i+1])/d3.geoLength(line)));
   for(let j=0;j<c;j++){const ll=f((j+.5)/c);if(!ins(ll))continue;const p=P(ll),q=P([ll[0],ll[1]+.3]),z=3.6+rnd()*2,t=G(Math.atan2(q[1]-p[1],q[0]-p[0]))+90;
    m+=`<path transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${t.toFixed(0)}) scale(${z.toFixed(2)})" d="M-1 .5Q-.3 0 0 -.8Q.4 0 1 .5M.22 -.47l-.12 .38M.44 -.14l-.12 .38"/>`}}}
 g+=`<g clip-path="url(#g${id})"><path d="${h}" fill="none" stroke="${INK}" stroke-width=".42" opacity=".5"/>${body(P)}<g fill="none" stroke="${INK}" stroke-width=".13" stroke-linecap="round" opacity=".75">${m}</g></g>`}
fs.writeFileSync(OUT+'/globe-today.svg',g+'</svg>')}
