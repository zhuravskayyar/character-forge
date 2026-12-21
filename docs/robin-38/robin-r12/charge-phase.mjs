/*
 * R12 immutable Powershot stage clock. Consumes the actual R10 string latch
 * and projectile event. It does not author motion, geometry, release timing,
 * training contact, game damage, or AA state. All times are elapsed cast time.
 */
import {RELOAD} from '../robin-r10/retrieve.mjs?forgeRev=4f7bb985223c22c1c04b';
import {stats,windrun} from '../robin-r5/rules.mjs?forgeRev=138adc14272af0064def';

export const Q_PHASE=Object.freeze({
 nock:RELOAD.power.nock,
 pullStart:RELOAD.power.set,
 set:RELOAD.power.set,
 release:RELOAD.power.release,
 period:RELOAD.power.period,
 protection:stats.star3.duration,
 releaseAccent:.112,
 range:6.75,
 stages:Object.freeze({quiet:.16,gather:.52,crest:.88})
});
const zero=[0,0,0],X=[1,0,0];
const valid=v=>v?.length===3&&v.every(Number.isFinite);
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const norm=(a,b=X)=>{let l=valid(a)?Math.hypot(...a):0;return l>1e-8?a.map(x=>x/l):b;};
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const d=(a,b)=>valid(a)&&valid(b)?Math.hypot(...diff(a,b)):Infinity;

export function chargePhase(rank,pose,t,motion,{reducedMotion=false,elapsedSinceQ}={}){
 const q=motion??{},b=q.bow??{},s=q.shot??{},r=q.retrieval??{},cast=pose==='cast'&&Number.isFinite(t);
 // A separate real cast clock owns 3★. "Arrow ready" has no bearing on it.
 const protectionAge=Number.isFinite(elapsedSinceQ)?elapsedSinceQ:cast?t:Infinity;
 const protection=windrun(rank,protectionAge);
 const detailWeight=reducedMotion?.56:1;
 const rest=valid(b.front)?b.front:valid(b.grip)?b.grip:zero;
 const arrow=valid(b.shaftTip)&&valid(b.shaftTail);
 const latched=cast&&t>=Q_PHASE.nock&&t<Q_PHASE.release&&!s.released&&s.visible===true
   &&r.held===true&&r.owner==='nock'&&arrow&&d(r.tail,b.nock)<.009;
 const released=cast&&t>=Q_PHASE.release&&s.released===true&&Number.isFinite(s.secondsSinceRelease)
   &&s.secondsSinceRelease>=0&&valid(s.origin)&&valid(s.direction);
 const active=latched&&!released;
 const progress=active?clamp((t-Q_PHASE.nock)/(Q_PHASE.release-Q_PHASE.nock)):released?1:0;
 const pull=active?clamp(finite(q.pull,finite(b.stringTension))):0;
 const seated=active?ease((t-Q_PHASE.nock)/(Q_PHASE.pullStart-Q_PHASE.nock)):0;
 const pullClock=active?clamp((t-Q_PHASE.pullStart)/(Q_PHASE.release-Q_PHASE.pullStart)):0;
 // .075 marks seating the shaft, then the pull accumulates slowly and
 // steepens toward release. Actual string pull modulates, not delays, art.
 const intensity=active?clamp(seated*.075+.925*Math.pow(pullClock,1.53)*(.86+.14*Math.sqrt(pull))):0;
 const releaseAge=released?s.secondsSinceRelease:-1;
 const releaseActive=released&&releaseAge<Q_PHASE.releaseAccent;
 const launchSpeed=finite(s.speed,12)>0?finite(s.speed,12):12;
 const travel=released?releaseAge*launchSpeed:0,airborne=released&&travel<Q_PHASE.range;
 const releaseGain=releaseActive?(1-ease(releaseAge/Q_PHASE.releaseAccent))*(.82+.18*ease(releaseAge/.031)):0;
 const trailGain=airborne?ease(releaseAge/.056)*(1-ease((travel-Q_PHASE.range*.77)/(Q_PHASE.range*.23))):0;
 const phase=active?progress<Q_PHASE.stages.quiet?'latch':progress<Q_PHASE.stages.gather?'quiet':progress<Q_PHASE.stages.crest?'gather':'crest'
   :releaseActive?'release':airborne?'flight':cast&&t>Q_PHASE.release?'settled':cast?'quiver':'inactive';
 const anchor=released?s.origin:active?b.shaftTip:rest;
 const axis=released?norm(s.direction):active?norm(diff(b.shaftTip,b.shaftTail)):norm(b.direction);
 return {phase,progress,intensity,active,latched,pull,released,releaseAge,releaseActive,releaseGain,trailGain,airborne,anchor,rest,axis,protection,protectionAge,detailWeight};
}
