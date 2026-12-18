/* A single preview cue for both VFX and opponents. Time is scrub-safe. */
export const CAST_EXIT_PHASE=.616;
export const CAST_RADIUS=2.25;
export const CAST_WAVE_LIFE=.32;
const NONE=Object.freeze({age:-Infinity,contact:false,eventId:null,center:null,radius:CAST_RADIUS,affected:Object.freeze([])});
export function castImpact(state) {
  const phase=Number(state?.phase);
  const c=state?.portalCenters?.[state.exitIndex];
  if(state?.clip!=='cast'||!Number.isFinite(phase)||!Array.isArray(c)||c.length<2)return NONE;
  const d=Number(state.duration);
  const age=(phase-CAST_EXIT_PHASE)*(d>0&&Number.isFinite(d)?d:3.40);
  if(age<0 || age>=CAST_WAVE_LIFE)return {...NONE,age,center:c};
  const affected=(state.enemies||[]).filter(f=>Math.hypot(f.x-c[0],f.z-c[1])<=CAST_RADIUS);
  return {age,contact:true,eventId:(state.cycle??0)+':'+state.exitIndex,center:c,radius:CAST_RADIUS,affected};
}
