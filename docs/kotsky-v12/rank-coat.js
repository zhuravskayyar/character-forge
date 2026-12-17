// Rank colors are the fur itself: warm tabby bib, then ash smoke and small
// ember-edged broken stripes. No body scaling, new FX emitters or props.
export function coatTint(rank,x,y,z,r,neck=false){
 const px=Math.abs(x),front=z>(neck?.14:.30)-.110*Math.min(px/.6,1),v=y+(neck?.23:0);
 const stripe=Math.sin(23*v+4.15*z+2.55*px+2.7*px*px);
 const chest=front&&v<.48&&v>-.61&&px<.405+.070*Math.cos((v+.19)*4.3);
 if(rank===2){
  if(chest){
   const blazeLimit=.187+.083*Math.cos((v+.27)*4.8);
   if(px<blazeLimit+.041*r&&v<.265)return r>.56?'#a7856e':'#8c705f';
   return stripe>.28?'#594137':'#775548';
  }
  if(stripe>.43&&(px>.33||z<-.16))return '#302831';
  if(v>.17&&z>-.15)return r>.75?'#776260':'#625150';
  return r>.87?'#665659':'#4c3e42';
 }
 if(chest){
  // Discontinuous bent stripes look like embers caught in a smoky ruff,
  // not text, an emblem or a second outfit.
  const ridge=.078+px*.57+.024*Math.sin(16*px+3*r);
  const lower=-.24-px*.30+.021*Math.sin(18*px+3*r);
  if(px>.079&&r>.22&&(Math.abs(v-ridge)<.046||px<.24&&Math.abs(v-lower)<.039))return r>.60?'#b98158':'#845545';
  if(v>.03||px<.19)return r>.71?'#817a82':'#68626e';
  return stripe>.50?'#3b3a43':'#514e59';
 }
 if(v>.19||z<-.16&&v>.04)return stripe>.40?'#4b4a57':r>.65?'#777482':'#636170';
 if(stripe>.41&&(px>.26||z<-.12))return '#22232c';
 return r>.87?'#4a4854':'#34343d';
}
export function tailTint(rank,i,x,y,z,r){
 if(rank===2){
  if(i>=5)return i===6?'#654b45':'#795b51';
  if(z>.034&&i>0)return i%2?'#302a31':'#70574e';
  return r>.78?'#69535a':'#4b4146';
 }
 if(i>=5)return (i===6&&z<-.010)?'#6a6576':r>.59?'#706d7e':'#514e5d';
 if(z>.054&&i>0)return i%2?'#292931':'#5a5668';
 return r>.79?'#545468':'#373640';
}

export function faceTint(rank,region,x,y,z,r,side=1){
 const a=Math.abs(x);
 if(rank===2){
  if(region==='nose')return y<-.053?'#624d4b':z>.051?'#ae8b74':'#907165';
  if(region==='cheek')return z>.03&&Math.sin((y+side*x*.35-z*.27)*39)>.37?'#48383d':r>.65?'#78605e':'#625158';
  if(z>.20&&y>.11&&(a<.084||Math.abs(y-(.179+.42*a))<.055))return '#4d3332';
  return z>.15&&y<-.045?'#80655c':r>.84?'#60515a':'#484047';
 }
 // A continuous silver tabby mask over both eyes and down the outer cheeks.
 // Deep vertical seams retain the feline markings, not a helmet outline.
 if(region==='nose')return y<-.057?'#6c6470':z>.052?'#a29ba8':'#8f8795';
 if(region==='cheek'){
  const line=y+side*x*.33-z*.21;
  if(z>.025&&Math.cos(line*39)>.62)return '#4a4555';
  if(z>.012&&y>-.090)return r>.62?'#a3a0af':'#898697';
  return y<-.078?'#575360':'#797587';
 }
 const seam=Math.abs(y-(.190+.45*a));
 if(z>.18&&y>.13&&(a<.072||(a<.33&&seam<.036)))return '#302c39';
 if(z>.12&&y>-.10&&a<.49&&(y>.038||a>.23))return y>.128?(r>.55?'#a5a2ad':'#8e899b'):'#79758b';
 if(z>.19&&y<-.050)return '#83808c';
 return r>.84?'#6c6879':'#4b4857';
}
