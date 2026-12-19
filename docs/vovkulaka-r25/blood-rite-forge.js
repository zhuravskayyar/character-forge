/* Forge-only marks, derived from the first Blood Hunt cue. No new damage,
 * warning radius, debuff, target or animation. Ink follows the rough stone. */
const tau=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const dark=[.37,.034,.057],wet=[.67,.074,.119],edge=[.256,.029,.045];
export function drawBloodRiteInk({t,center,rank=1,impact=.937,low=false,emit}) {
  if(!center?.every(Number.isFinite)||t<.14||t>impact+.31)return;
  const phase=smooth((t-.14)/Math.max(.05,impact-.24)), snap=smooth((t-impact)/.065),
    tail=1-smooth((t-impact-.065)/.245), R=(.91+.045*(rank-1))*(1+.07*snap);
  function stroke(segments,paint,width,delay=.0) {
    for(let i=0;i<segments;i++){
      const u=i/segments,v=(i+1)/segments, onset=delay+u*(1-delay),
        mask=smooth((phase-onset)*11)*tail;
      if(mask<.012)continue;
      const at=(s,k)=>{
        const [x,z]=paint(s);
        const j=(.52+.25*Math.sin(31*s+.7)+.16*Math.sin(79*s))*width*(1+.26*snap);
        return [center[0]+R*(x+j*k),center[1]+.004+.004*Math.sin(31*s),center[2]+R*(z+j*k*(.47+.35*Math.sin(15*s)))];
      };
      const a=at(u,-1), b=at(u,0), c=at(u,1), d=at(v,-1), e=at(v,0), f=at(v,1);
      const tint=Math.sin(38*u)>.43?wet:dark,light=(.85+.14*Math.sin(66*u))*mask;
      emit(a,b,e,edge,[0,light,light],'dust'); emit(a,e,d,edge,[0,light,0],'dust');
      emit(b,c,f,tint,[light,0,0],'dust'); emit(b,f,e,tint,[light,0,light],'dust');
    }
  }
  for(const [k,start,end] of [[0,.10,2.43],[1,2.58,4.52],[2,4.65,6.20]]) {
    stroke(low?14:22,s=>{
      const a=start+(end-start)*s,r=1.05+.057*Math.sin(a*7)+.018*Math.sin(a*19);
      return [r*Math.cos(a),r*Math.sin(a)*.89];
    },.089,.024*k);
  }
  stroke(low?16:31,s=>{const a=tau*s+.6,r=.65-.20*s+.063*Math.sin(9*s);return [r*Math.cos(a),r*Math.sin(a)*.83];},.081,.29);
  for(let k=0;k<(low?6:9);k++){
    const a=k*tau/9+.14,b=.24*Math.sin(k*2.7),g=(k%3===0?.41:.28);
    stroke(low?4:7,s=>{const r=.93-s*g,dir=a+b*s+.11*Math.sin(Math.PI*s);
      return [r*Math.cos(dir),r*Math.sin(dir)*.91];},.065,.36+k*.041);
  }
}
