// Ох · sap writing. Source is the approved amber anchor (not the pommel/end of the stick).
// These millimetre triplets are measured on the AUTHOR'S deployed wrist rig by sampling
// applyMotion at normalized phase .32 .. .72, every .005. Tip + grip in each sextet.
// The cached curves make a reverse seek / tab swap identical to real time without
// moving the live skeleton to past poses. The very front of the wake uses the live rig.
const keys={
sweep:new Int16Array([
 -1391,2746,-1016,-1113,1719,-213,-1413,2724,-1039,-1113,1718,-217,-1436,2700,-1060,-1113,1716,-222,-1462,2675,-1081,-1113,1714,-226,-1488,2649,-1100,-1113,1711,-230,-1517,2621,-1117,-1112,1709,-233,
 -1546,2592,-1133,-1112,1707,-236,-1576,2563,-1147,-1112,1704,-239,-1607,2532,-1158,-1111,1701,-242,-1639,2501,-1168,-1110,1699,-244,-1671,2469,-1175,-1109,1696,-246,-1703,2437,-1180,-1108,1693,-247,
 -1734,2405,-1183,-1107,1690,-248,-1765,2372,-1183,-1106,1687,-249,-1796,2339,-1182,-1105,1684,-250,-1825,2307,-1179,-1103,1681,-250,-1853,2275,-1175,-1101,1678,-250,-1880,2243,-1168,-1100,1675,-249,
 -1906,2213,-1161,-1098,1673,-249,-1930,2183,-1153,-1096,1670,-248,-1952,2154,-1143,-1094,1668,-246,-1972,2126,-1134,-1091,1666,-245,-1990,2100,-1124,-1089,1664,-243,-2006,2076,-1108,-1087,1663,-235,
 -2020,2054,-1081,-1084,1664,-215,-2032,2034,-1043,-1081,1667,-184,-2043,2015,-997,-1078,1672,-144,-2053,1997,-942,-1074,1678,-95,-2062,1981,-881,-1070,1685,-40,-2070,1967,-813,-1067,1693,21,
 -2078,1953,-741,-1063,1701,86,-2085,1939,-665,-1059,1709,153,-2093,1927,-586,-1054,1717,223,-2100,1915,-506,-1050,1724,293,-2109,1903,-424,-1046,1731,361,-2117,1892,-343,-1041,1736,428,
 -2127,1880,-263,-1036,1741,491,-2137,1868,-185,-1031,1743,549,-2148,1856,-110,-1026,1743,601,-2160,1843,-40,-1021,1741,645,-2185,1828,58,-1014,1734,688,-2227,1811,212,-1003,1718,733,
 -2268,1792,415,-989,1695,778,-2291,1771,659,-972,1668,819,-2280,1748,931,-954,1640,853,-2224,1725,1215,-939,1611,880,-2117,1701,1489,-928,1585,899,-1965,1677,1735,-922,1562,912,
 -1778,1653,1937,-922,1544,921,-1575,1630,2086,-924,1531,927,-1351,1607,2192,-926,1523,932,-1074,1581,2264,-923,1517,941,-762,1554,2282,-913,1517,958,-440,1526,2235,-892,1523,981,
 -138,1498,2126,-859,1533,1005,122,1472,1970,-816,1547,1025,324,1447,1791,-769,1561,1037,467,1425,1617,-725,1574,1039,554,1408,1474,-693,1585,1037,595,1394,1385,-676,1592,1034,
 613,1383,1331,-668,1599,1033,627,1372,1284,-661,1605,1034,637,1361,1242,-656,1610,1035,644,1351,1207,-651,1615,1036,649,1342,1179,-647,1620,1037,651,1336,1158,-645,1624,1038,
 652,1332,1146,-643,1627,1039,652,1332,1141,-643,1630,1040,652,1337,1144,-644,1632,1040,652,1348,1152,-645,1635,1041,651,1364,1164,-647,1638,1042,650,1386,1181,-650,1643,1043,
 649,1412,1202,-654,1647,1045,646,1442,1226,-658,1652,1046,642,1476,1253,-662,1657,1048,637,1514,1283,-667,1662,1050,629,1554,1315,-673,1667,1052,619,1598,1349,-679,1672,1053,
 606,1643,1384,-685,1677,1054,591,1690,1419,-691,1682,1055,573,1738,1454,-697,1687,1055,
]),
smash:new Int16Array([
 -1242,3391,-468,-1048,2191,77,-1252,3385,-485,-1046,2190,68,-1262,3379,-502,-1044,2189,59,-1273,3372,-519,-1042,2189,50,-1284,3365,-534,-1040,2188,41,-1296,3359,-549,-1039,2187,32,
 -1308,3352,-563,-1037,2186,24,-1320,3345,-577,-1035,2185,15,-1332,3338,-589,-1033,2184,7,-1345,3332,-601,-1031,2183,-1,-1357,3325,-612,-1029,2183,-8,-1368,3319,-621,-1027,2182,-15,
 -1380,3313,-630,-1026,2181,-22,-1391,3307,-638,-1024,2180,-28,-1401,3302,-645,-1023,2179,-33,-1410,3297,-651,-1021,2178,-39,-1419,3292,-656,-1020,2178,-43,-1426,3289,-660,-1019,2178,-47,
 -1433,3286,-664,-1018,2177,-50,-1438,3283,-666,-1017,2177,-53,-1442,3282,-668,-1017,2177,-55,-1444,3281,-669,-1016,2178,-56,-1445,3281,-670,-1016,2178,-56,-1442,3285,-664,-1016,2180,-52,
 -1433,3294,-649,-1017,2182,-42,-1420,3307,-624,-1019,2186,-25,-1402,3324,-591,-1021,2190,-3,-1381,3344,-550,-1023,2195,24,-1358,3365,-502,-1026,2201,55,-1333,3387,-449,-1029,2206,90,
 -1307,3408,-391,-1031,2211,127,-1282,3429,-329,-1034,2217,167,-1257,3448,-265,-1037,2222,208,-1233,3465,-200,-1039,2226,251,-1212,3480,-136,-1041,2230,293,-1193,3493,-74,-1042,2233,335,
 -1178,3502,-16,-1043,2236,376,-1167,3510,35,-1044,2238,415,-1159,3514,80,-1043,2239,451,-1157,3516,115,-1043,2240,484,-1184,3511,159,-1042,2235,516,-1254,3499,240,-1042,2220,551,
 -1336,3479,376,-1041,2197,588,-1385,3452,574,-1036,2167,627,-1359,3419,810,-1028,2136,666,-1238,3381,1033,-1018,2108,703,-1052,3337,1196,-1007,2086,737,-855,3288,1288,-995,2068,770,
 -705,3236,1342,-983,2051,800,-573,3163,1408,-967,2028,831,-403,3050,1486,-939,2000,864,-204,2895,1555,-901,1967,899,8,2699,1598,-857,1932,935,211,2470,1608,-807,1896,969,
 385,2222,1586,-756,1858,1000,515,1970,1541,-706,1821,1028,598,1732,1485,-661,1785,1051,638,1526,1431,-625,1752,1068,647,1365,1387,-600,1722,1080,638,1260,1361,-589,1699,1084,
 624,1186,1345,-588,1679,1086,607,1117,1329,-586,1660,1087,589,1053,1315,-585,1641,1088,571,994,1302,-585,1623,1089,553,942,1291,-585,1607,1089,536,897,1281,-585,1592,1090,
 522,861,1273,-585,1580,1090,510,834,1267,-586,1571,1091,502,817,1264,-587,1565,1091,498,811,1262,-589,1563,1091,500,818,1266,-590,1564,1091,508,839,1275,-593,1567,1091,
 520,872,1290,-597,1572,1090,535,916,1310,-601,1578,1090,551,972,1335,-606,1586,1090,567,1037,1364,-612,1595,1089,581,1112,1396,-619,1604,1088,591,1194,1430,-626,1614,1087,
 597,1283,1466,-634,1625,1085,596,1376,1502,-643,1636,1083,589,1473,1538,-652,1647,1081,
]),
};
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const ease=t=>1-(1-clamp(t))**3;
const profiles=[
 // outer / belly / edge / highlight / accent / shadow / sap midrib
 [0xa45220,0xeb8d36,0xffdb83,0xfff0b5,0xa69548,0x743c26,0xfab34c],
 [0x20613c,0x54a45e,0xbce67b,0xffedb5,0xe29d3d,0x15382e,0x8ddc86],
 [0x164941,0x17796b,0x69edb3,0xe6ffdb,0xfad181,0x253137,0x38d7a3],
];
function posAt(keys,u,dst,k=0){
 const f=clamp((u-.32)/.005,0,80),i=Math.min(79,Math.floor(f)),t=f-i,j=6*i+k;
 return dst.set((keys[j]+(keys[j+6]-keys[j])*t)*.001,(keys[j+1]+(keys[j+7]-keys[j+1])*t)*.001,(keys[j+2]+(keys[j+8]-keys[j+2])*t)*.001);
}
function noise(i){const v=Math.sin(81.723*i+33.17)*43137.258;return v-Math.floor(v)}
export function createOkhStrikeFx(T,scene,initialRig=null){
 const group=new T.Group();group.name='Ох · письмо живиці';group.visible=false;scene.add(group);
 const V=()=>new T.Vector3(),Y=new T.Vector3(0,1,0),tip=V(),hand=V(),live=V(),liveHand=V(),ray=V(),spine=V(),p0=V(),normal=V(),dir=V(),side=V(),moteDir=V(),center=V();
 const vector=(v,d)=>Array.isArray(v)?d.set(...v):v&&Number.isFinite(v.x)?d.copy(v):d.set(0,0,0);
 const clock={value:0}, inks=[];
 // Stable hand-inked contours in software; in WebGL a travelling filament adds light
 // *inside* the ribbon, not a billboard halo that would bleach the staff and handle.
 function inkMat(trail=false){
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
   if(trail){mat.onBeforeCompile=shader=>{
     shader.uniforms.uSapClock=clock;
     shader.vertexShader='varying vec2 vSap;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSap=uv;');
     shader.fragmentShader='varying vec2 vSap;\nuniform float uSapClock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat t=vSap.x, w=vSap.y;
float branch=sin(t*19.5-uSapClock*16.+3.*sin(t*7.+w*1.6));
float stem=.56+.09*branch;
float rib=exp(-19.*abs(w-stem));
float forks=pow(max(0.,cos(t*33.-uSapClock*22.+abs(w-stem)*13.)),13.);
float flow=smoothstep(.22,.96,.5+.5*branch);
float peel=exp(-20.*abs(w-stem-.17*(.62+branch*.38)))*forks;
diffuseColor.rgb=mix(diffuseColor.rgb*.76,vec3(.98,1.,.80),clamp(rib*(.36+.19*flow)+peel*.52,0.,.75));`);
   };mat.customProgramCacheKey=()=>'okh-sapline-v8-rework';}
   return mat;
 }
 // CPU painter retains original position buffers. All trail geometry is rewritten
 // in-place; contact elements use real 3-D folded surfaces. No sprites/point clouds.
 const plain=inkMat(),flow=inkMat(true),N=23;
 for(let rank=1;rank<=3;rank++){
   const palette=profiles[rank-1].map(hex=>new T.Color(hex)),layer=new T.Group();layer.name='Запис '+rank;group.add(layer);
   const triangles=(vertices,faces)=>{
     const points=[],colors=[];
     for(const [a,b,c,tint] of faces){const c0=palette[tint];for(const k of [a,b,c]){points.push(...vertices[k]);colors.push(c0.r,c0.g,c0.b);}}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
   };
   const mesh=(g,parent,name,material=plain)=>{const m=new T.Mesh(g,material);m.name=name;m.frustumCulled=false;parent.add(m);return m;};
   // Three narrow swept brush strokes: broad, split secondary, and a broken edge
   // of the gate. Ranks add explicit silhouette, not simply more brightness.
   const ribbons=[];
   for(let band=0;band<rank;band++){
     const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(N*3*3),3).setUsage(T.DynamicDrawUsage),uvs=[],cols=[],ii=[];
     for(let i=0;i<N;i++){const u=i/(N-1);
       for(let r=0;r<3;r++){uvs.push(u,r/2);const col=palette[(band===0?[0,1,3]:band===1?[5,6,2]:[0,4,3])[r]].clone().multiplyScalar(.55+.45*u);cols.push(col.r,col.g,col.b);}
       if(i<N-1){const j=i*3;ii.push(j,j+3,j+4,j,j+4,j+1,j+1,j+4,j+5,j+1,j+5,j+2);}
     }
     g.setAttribute('position',p);g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ii);
     const o=mesh(g,layer,['Вістря · смуга живиці','Роздвоєна жилка','Слід грані'][band],flow);
     ribbons.push({o,p,band});
   }
   // Droplet, creased aspen leaf with a real pale vein, or angular sliver broken
   // from an emerald gate. Distinct in silhouette even when desaturated.
   const droplet=triangles([[0,-.55,0],[-.17,.03,-.05],[-.10,.26,0],[.07,.31,.03],[.16,.09,-.01],[.015,.035,.092]],
      [[0,1,5,0],[1,2,5,1],[2,3,5,2],[3,4,5,3],[4,0,5,1],[0,2,1,5],[0,3,2,1],[0,4,3,0]]);
   const leaf=triangles([[0,-.51,0],[-.16,-.17,-.02],[-.22,.04,-.08],[-.12,.23,-.025],[.028,.45,.015],[.16,.20,-.06],[.20,-.04,-.09],[.11,-.23,-.02],[0,-.1,.035],[.015,.18,.075],[-.009,-.1,.042],[.020,.18,.078]],
      [[0,1,8,0],[1,2,8,1],[2,3,9,1],[2,9,8,0],[3,4,9,2],[4,5,9,2],[5,6,9,1],[6,8,9,6],[6,7,8,6],[7,0,8,0],[0,10,8,4],[8,10,11,3],[8,11,9,3],[9,11,4,3]]);
   const sliver=triangles([[-.10,-.38,-.045],[.075,-.48,.018],[.15,-.025,.01],[.045,.39,-.06],[-.10,.25,.065],[-.13,.01,.03],[.04,-.03,.095]],
      [[0,1,6,1],[1,2,6,2],[2,3,6,3],[3,4,6,2],[4,5,6,0],[5,0,6,5],[0,5,4,0],[0,4,3,0],[0,3,2,1],[0,2,1,5]]);
   const airborne=[];
   const drifting=new T.Group();drifting.name='Жилки на повітряному сліді';layer.add(drifting);
   for(let j=0;j<rank+2;j++)airborne.push(mesh([droplet,leaf,sliver][rank-1],drifting,'Летюча жилка '+j));
   const grain=triangles([[0,-.63,0],[-.063,.06,-.02],[0,.38,.01],[.080,.18,.015],[.015,.06,.045]],
      [[0,1,4,1],[1,2,4,2],[2,3,4,3],[3,0,4,2],[0,3,2,1],[0,2,1,2]]);
   const motes=[],moteCount=[11,15,19][rank-1];
   const cloud=new T.Group();cloud.name='Відкол у точці контакту';layer.add(cloud);
   for(let i=0;i<moteCount;i++){
     const isGrain=i%3===0,geo=isGrain?grain:[droplet,leaf,sliver][rank-1];
     const o=mesh(geo,cloud,(isGrain?'Іскра ':'Уламок ')+i);
     motes.push({o,i,lag:i===0?0:noise(i+4)*.060,life:.17+noise(i+20)*.30,
       w:noise(51+i),speed:.65+noise(72+i)*1.95,scale:(isGrain?.12:.17)+noise(84+i)*.12,spin:(noise(i+135)-.5)*12});
   }
   // A narrow seam of light follows the grain of the struck bark, then contracts.
   // No generic circular flash: the split is one irregular branching lightning cut.
   function slash(pts,wid){
     const vs=[],faces=[];
     for(let j=0;j<pts.length;j++){const [x,y,z]=pts[j],w=wid*Math.sin((j+.15)/(pts.length-.68)*Math.PI)**2+.002;
       vs.push([x-w,y,z],[x+.30*w,y,z+.004],[x+w,y,z]);if(j){const k=(j-1)*3;faces.push([k,k+3,k+4,0],[k,k+4,k+1,1],[k+1,k+4,k+5,3],[k+1,k+5,k+2,2]);}}
     return mesh(triangles(vs,faces),cloud,'Розлом кори');
   }
   const roots=[slash([[-.09,-.23,0],[-.028,-.135,.015],[-.04,-.058,0],[0,0,0],[.014,.06,.012],[.07,.125,.006],[.092,.218,0]],.045)];
   if(rank>1)roots.push(slash([[0,0,0],[-.11,.008,.015],[-.17,.056,0],[-.27,.048,0],[-.31,.102,.008]],.031));
   if(rank>2)roots.push(slash([[0,0,0],[.052,-.066,.018],[.17,-.067,0],[.184,-.14,.005],[.26,-.168,0]],.028));
   inks.push({layer,ribbons,cloud,motes,roots,airborne,drifting});
 }
 function update(_time,state={}){
   const u=Number(state.phase),hit=state.strike;
   const valid=state.clip==='attack'&&hit&&Number.isFinite(u)&&!state.hidden;
   group.visible=!!valid&&u>=.419&&u<.91;if(!group.visible)return;
   const rank=clamp(Math.trunc(state.rank)||1,1,3),v=state.variant||hit.variant||'sweep',key=keys[v]||keys.sweep,heavy=v==='smash',ink=inks[rank-1];
   for(let i=0;i<inks.length;i++)inks[i].layer.visible=i===rank-1;
   const contact=Number(hit.phase??state.impact??.615),age=(u-contact)*(state.duration||1.84),target=state.target;
   const rig=state.rig??initialRig;const hasRig=!!rig?.getAnchor;
   if(hasRig){rig.getAnchor('staffAmber',live);rig.getAnchor('staffGrip',liveHand);}
   const release=heavy?.692:.675, start=heavy?.497:.453, life=[.059,.073,.085][rank-1]+(heavy?.006:0);
   const remaining=1-smooth(release,release+.040,u),ribbonOn=u>start&&u<release+.040;
   clock.value=(u+(heavy?1:0))*1.84;
   for(const {o,p,band} of ink.ribbons){
     o.visible=ribbonOn;if(!o.visible)continue;
     const front=Math.min(u,release),back=Math.max(start,front-life)+Math.max(0,u-release)*1.28;
     if(back>=front){o.visible=false;continue;}
     for(let i=0;i<N;i++){
       const t=i/(N-1),phase=back+(front-back)*t;posAt(key,phase,tip);posAt(key,phase,hand,3);
       if(i===N-1&&hasRig&&front===u){tip.copy(live);hand.copy(liveHand);}
       ray.copy(tip).sub(hand).normalize();
       // Narrow dark margin, bright folded spine and an unbroken razor-thin edge.
       const born=smooth(start,start+.04,phase),speed=(1-smooth(contact+.002,release,phase)*.81),taper=Math.sin(Math.PI*(.005+t*.978))**.61;
       const gain=born*speed*remaining,tier=[.125,.167,.217][rank-1],rib=(band===0?tier:band===1?.036:.024)*taper*gain;
       let inset=band===0?0:band===1?.152:.266;
       if(band===1)inset+=.042*Math.sin(Math.PI*1.35*t);if(band===2)inset+=.028*(1-Math.abs(2*t-1));
       // Bring all paths back towards the grip's actual engraved jewel at the leading edge.
       inset*=Math.sin(Math.PI*(.10+.90*t))**.5;
       // Ragged branching behind the moving tip: the live tip stays on the staff.
       const nick=1+.22*Math.sin(t*25+band*1.8)*Math.sin(Math.PI*t);
       center.copy(tip).addScaledVector(ray,-inset);
       for(let r=0;r<3;r++){const shift=(r===0?-1:r===1?-.24:.08)*rib;
         spine.copy(center).addScaledVector(ray,shift*nick);spine.y+=rib*(r===0?-.47:r===1?.06:.17)*nick;p.setXYZ(i*3+r,spine.x,spine.y,spine.z);}
     }
     p.needsUpdate=true;
   }
   // The sweep is close to horizontal: the edge of a geometrically correct flat
   // fan would disappear in the default view. A few organic fragments lift off
   // the BACK of the wake, tethered to past positions, never ahead of the cane.
   ink.drifting.visible=ribbonOn&&u>start+.020;
   if(ink.drifting.visible)for(let j=0;j<ink.airborne.length;j++){
     const o=ink.airborne[j],delay=.021+j*.011+.004*(j%2),phase=u-delay,birth=smooth(start,start+.04,phase),gone=1-smooth(contact+.012,release+.02,phase),life=birth*gone*remaining;
     o.visible=life>.06;if(!o.visible)continue;
     posAt(key,phase,tip);posAt(key,phase+.0019,spine);ray.copy(spine).sub(tip).normalize();
     const lift=(.060+.025*j+.032*Math.sin(phase*27+j))*Math.sin((j+1)*1.44);
     o.position.copy(tip);o.position.y+=lift*life;o.position.z+=.029*(j-1)*life;
     normal.copy(ray);normal.y+=.16*(j-1);normal.normalize();o.quaternion.setFromUnitVectors(Y,normal);
     o.rotateY(j*1.72+phase*12);o.rotateZ(.18*(j-1));
     const s=([.105,.161,.143][rank-1]+j*.009)*life;
     o.scale.set(s*.8,s*(rank===3?1.38:1.04),s);
   }
   const eligible=target!=null&&target.hitValid!==false&&target.point;
   ink.cloud.visible=!!eligible&&age>=-1e-8&&age<.55;
   if(ink.cloud.visible){
     vector(target?.point??hit.point,p0);vector(target?.direction??hit.direction,dir);
     if(![...p0.toArray(),...dir.toArray()].every(Number.isFinite)){ink.cloud.visible=false;return;}
     if(dir.lengthSq()<.001)dir.set(.4,0,1);dir.normalize();side.set(dir.z,0,-dir.x);if(side.lengthSq()<.04)side.set(1,0,0);else side.normalize();
     const t0=Math.max(0,age); for(let j=0;j<ink.roots.length;j++){
       const o=ink.roots[j],fade=1-smooth(.056+j*.008,.188+j*.012,t0);o.visible=fade>.002;if(!o.visible)continue;
       o.position.copy(p0);o.position.z+=.033+j*.004;
       // Rending sweep slants with travel; smash scores a deeper, near-vertical seam.
       o.rotation.set(heavy?-.24:.12,heavy?.16:.37,heavy?-.13:.85);
       const b=(.26+.84*ease(t0/.041))*fade;o.scale.set(b*(1+j*.08),b,1);
     }
     for(const s of ink.motes){
       const {o,i}=s,t=t0-s.lag,k=t/s.life;o.visible=k>=0&&k<1;if(!o.visible)continue;
       const theta=(i%2?1:-1)*(.18+.88*s.w),up=.45+1.25*noise(i+214);
       // One motion fans horizontally from the cut; the other rebounds UP the stump.
       const drift=ease(k)*s.life*s.speed;
       moteDir.set(dir.x,0,dir.z);if(moteDir.lengthSq()<.035)moteDir.set(.50,0,.74);moteDir.normalize().multiplyScalar(heavy?.38:1).addScaledVector(side,theta*(heavy?1.06:.71));
       moteDir.y=heavy?up*.97:up*.29-.14;
       o.position.copy(p0).addScaledVector(moteDir,drift);o.position.y=Math.max(.035,o.position.y-(heavy?3.5:2.6)*t*t);
       const sz=s.scale*(.44+.56*smooth(0,.048,t))*(1-smooth(.25,1,k));
       normal.copy(moteDir);normal.y-=(heavy?5:3.2)*t;if(normal.lengthSq()<1e-8)normal.copy(Y);normal.normalize();
       o.quaternion.setFromUnitVectors(Y,normal);o.rotateY(i*1.43+s.spin*t);if(rank>1)o.rotateZ(t*s.spin*.28);
       const long=rank===3?1.35:1;o.scale.set(sz*(i%3===0?.85:1),sz*long,sz);
     }
   }
   group.visible=ribbonOn||ink.cloud.visible;
 }
 update.group=group;return update;
}
