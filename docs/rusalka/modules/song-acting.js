// The siren sings three unequal lines in one 9.4 s breath score; zero extrapolation and smooth
// key interpolation let a paused/scrubbed take match real-time playback without secondary timers.
const clamp=x=>Math.max(0,Math.min(1,x)),S=x=>(x=clamp(x),x*x*(3-2*x));
const env=(t,a,b,c,d)=>S((t-a)/(b-a))*(1-S((t-c)/(d-c)));
const bell=(t,c,r)=>{const a=clamp(1-Math.abs(t-c)/r);return S(a)};
function path(t,keys){
 let k=1;while(k<keys.length-1&&t>keys[k][0])k++;
 const a=keys[k-1],b=keys[k],p=S((t-a[0])/(b[0]-a[0]));
 return a.slice(1).map((v,i)=>v+(b[i+1]-v)*p);
}
const vowels=[
 // time, vocal pressure, jaw opening, lip-rounding, lip-width. Breath and consonants are voiced differently.
 [0,0,.03,0,0],[.47,0,.13,.19,-.1],[.89,0,.035,.28,0],[.98,0,.015,.25,-.1],
 [1.19,.67,.67,.13,.27],[1.53,.81,.82,.16,.38],[1.74,.53,.42,.71,-.57],[1.93,.7,.53,.83,-.63],
 [2.18,.59,.56,.63,-.43],[2.43,.30,.34,.34,-.15],[2.60,0,.045,.12,0],
 [2.81,0,.19,.15,0],[2.95,0,.04,.12,.08],[3.22,.42,.39,.84,-.64],[3.62,.65,.51,.73,-.60],
 [3.83,.56,.30,.16,.74],[4.12,.80,.62,.18,.61],[4.40,.64,.50,.40,.19],[4.68,.37,.31,.52,-.30],[4.85,0,.04,.22,0],
 [5.02,0,.20,.23,-.12],[5.14,0,.05,.22,-.13],[5.43,.58,.68,.34,.15],[5.82,.81,.80,.27,.25],
 [6.11,.65,.44,.69,-.47],[6.36,.91,.77,.14,.43],[6.74,1,.96,.08,.51],[7.08,.96,.89,.16,.34],
 [7.47,.72,.69,.68,-.47],[7.78,.44,.43,.83,-.59],[8.05,0,.05,.30,-.11],
 [8.44,0,.08,0,0],[8.89,0,.035,0,0],[9.4,0,.03,0,0]
];
const gestures=[[0,.507,.036,.376,-.07,0],[.61,.425,.21,.484,-.34,.01],[1.23,.338,.36,.530,-.84,.17],[1.91,.460,.460,.516,-1.03,.37],
 [2.65,.480,.246,.510,-.43,.08],[3.28,.314,.238,.595,-.69,-.13],[3.97,.378,.305,.645,-.94,-.24],[4.70,.528,.367,.596,-.78,-.03],
 [5.19,.425,.274,.556,-.66,.08],[5.91,.324,.419,.519,-1.03,.28],[6.75,.499,.544,.500,-1.12,.65],[7.52,.604,.409,.459,-.77,.49],
 [8.24,.583,.219,.458,-.39,.18],[8.85,.524,.048,.383,-.09,.02],[9.40,.507,.036,.376,-.07,0]];
export function sampleSongActing(time){
 const t=((time%9.4)+9.4)%9.4,[voice,jaw,round,width]=path(t,vowels);
 const p1=env(t,.63,1.58,1.99,2.76),p2=env(t,2.67,3.54,4.14,5.08),p3=env(t,4.84,6.70,7.11,8.52);
 const inhale=.94*bell(t,.54,.51)+.64*bell(t,2.82,.24)+.84*bell(t,5.00,.24)+.37*bell(t,8.53,.43);
 const gesture=path(t,gestures), tremolo=.014*env(t,6.42,6.72,7.28,7.58)*Math.sin(31*(t-6.42));
 return {t,voice,open:clamp(jaw+tremolo),round,width,inhale,p1,p2,p3,gesture,
  phrase:t>=.98&&t<2.6?1:t>=2.95&&t<4.85?2:t>=5.14&&t<8.05?3:0,
  eyelids:clamp(.19*p1+.46*p2+.68*p3+.83*bell(t,2.72,.15)+.81*bell(t,8.19,.18))};
}
const bindLids=new WeakMap();
export function applySongActing(j,s,L,R,bp){
 // Always reset mouth and lids when switching from a sung vowel to another action.
 j.jaw.rotation.x=s?.open*.39||0;
 for(let k=1;k<=5;k++)j['cheekFlex'+k].rotation.x=j.jaw.rotation.x*(k/6);
 j.upperLip.scale.set(1+.22*(s?.width||0),1,1+.12*(s?.round||0));
 j.lowerLip.scale.set(1+.22*(s?.width||0),1,1+.19*(s?.round||0));
 for(const key of ['lidL','lidR']){
  const o=j[key];if(!bindLids.has(o))bindLids.set(o,o.position.y);
  o.position.y=bindLids.get(o)-.018*(s?.eyelids||0)*(key==='lidL'?1:.88);
 }
 if(!s)return;
 const {t,voice:v,inhale:b,p1:a,p2:d,p3:c,gesture:g}=s, body=j.pelvis;
 // Hips push into the puddle; the right hand carries the singer. The chest expands separately,
 // then ribs turn beneath a relatively still face. Nothing bobs to an unrelated sine clock.
 body.position.set(bp.x-.059-.047*(a+d+c),bp.y-.087+.016*b+.014*a-.012*d+.033*c,bp.z-.022+.028*d+.011*c);
 body.rotation.set(.49-.035*b-.038*a+.06*d-.077*c,.035*a-.078*d+.069*c,-.035-.022*a+.02*d-.028*c);
 j.chest.rotation.set(-.017-.067*b-.062*a+.025*d-.107*c,-.13*a+.163*d-.148*c,-.008+.06*a-.060*d+.071*c);
 j.neck.rotation.set(-.307-.022*b-.081*a+.031*d-.094*c,.043-.055*a+.055*d-.049*c,.013-.055*a+.055*d-.051*c);
 j.head.rotation.set(-.038+.041*b-.038*a+.034*d-.069*c,.013-.087*a+.132*d-.062*c,.031+.016*a-.085*d+.061*c);
 j.clavicleR.rotation.set(-.018*b,.038*c,-.028-.020*b,'YXZ');
 j.clavicleL.rotation.set(-.069*b-.012*v,-.14*a+.15*d-.11*c,.046*b+.082*a+.13*c,'YXZ');
 const h=env(t,.03,.69,8.31,9.34);
 L.goal=g.slice(0,3);L.lift=h;L.pressure=1-h;L.planted=h<.012;L.palmPitch=g[3];L.palmRoll=g[4];
 L.curl=.10+.22*b+.22*d-.06*c;L.phase=L.planted?'support':'phrase';
 // Planted right palm remains the locomotion solver's unmodified world-space target.
 for(let i=1;i<=3;i++){const lag=.078*i,x=t-lag;
  const sway=-bell(x,1.68,1.13)+bell(x,3.89,1.20)-bell(x,6.76,1.65);
  j['hair'+i].rotation.set(.009*i*(b+.38*c),.017*i*sway,-.011*i*sway);
 }
}
