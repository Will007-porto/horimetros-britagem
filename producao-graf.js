/* ---------- PRODUÇÃO: gráfico do mês do PRIMÁRIO (BM10) em PNG, para mandar no WhatsApp ----------
   Usa o mês aberto na aba Produção (PR.c): calendário X/XX/A, pesos e o rachão do BM10 lançado em cada dia.
   Meta do primário: 110.000 t no mês, distribuída só pelos dias programados com o mesmo peso da aba (sábado 73,69%).
   Atendimento = BM10 acumulado ÷ meta acumulada até o último dia lançado. Tendência = meta do mês × atendimento.
   A imagem é sempre no visual escuro (é a que vai para o grupo), independente do tema do painel. */
const META_PRIM=110000;

function grafPrimDados(c){
  const rows=c.days.filter(o=>o.w>0);
  const W=rows.reduce((a,o)=>a+o.w,0)||1;
  const rs=rows.map(o=>({d:o.d,dm:ddmm(o.d),ds:WDN[wd(o.d)].replace(/^./,s=>s.toUpperCase()),meta:META_PRIM*o.w/W,bm:o.eq.BM10,tem:o.tem}));
  let iu=-1;rs.forEach((r,i)=>{if(r.tem)iu=i});
  const feitos=rs.filter(r=>r.tem),real=feitos.reduce((a,r)=>a+r.bm,0),prev=rs.slice(0,iu+1).reduce((a,r)=>a+r.meta,0);
  return {rows:rs,iu,feitos,real,prev,at:prev?real/prev:0,ult:iu>=0?rs[iu].dm:'—',peso:c.peso};
}

function grafPrimDesenhar(cv,R,mes){
  const g=cv.getContext('2d'),Wd=cv.width,Hd=cv.height,S=Wd/2000;
  const C={PAGE:'#0F1117',CARD:'#191C26',EDGE:'#2A2F3D',TXT:'#ECEEF4',SUB:'#8B91A3',GRID:'#272B38',LAV:'#8F96E3',LAV2:'#B7BCF2',META:'#E39A57',HL:'#242838',GOOD:'#4ADE80',WARN:'#FBBF24',BAD:'#F87171'};
  const stc=p=>p>=1?C.GOOD:p>=.8?C.WARN:C.BAD,f0=v=>Math.round(v).toLocaleString('pt-BR');
  const X=f=>f*Wd,Y=f=>Hd*(1-f),pt=p=>p*1.736*S;
  const font=(p,b)=>`${b?'bold ':''}${pt(p)}px Inter, "Segoe UI", Arial, sans-serif`;
  const text=(s,x,y,p,c,o={})=>{g.font=font(p,o.b);g.fillStyle=c;g.textAlign=o.ha||'left';g.textBaseline=o.va||'alphabetic';g.fillText(s,x,y)};
  const card=(x,y,w,h)=>{g.beginPath();g.roundRect(X(x),Y(y+h),X(w),Hd*h,.012*Wd);g.fillStyle=C.CARD;g.fill();g.lineWidth=1.5*S;g.strokeStyle=C.EDGE;g.stroke()};
  const linha=(pts,cor,lw,dash)=>{g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=cor;g.lineWidth=lw*S*1.7;
    g.setLineDash(dash?dash.map(d=>d*S*1.7*lw):[]);g.lineJoin='round';g.stroke();g.setLineDash([])};
  const hl=(y,c)=>{g.strokeStyle=c;g.lineWidth=1.2*S;g.beginPath();g.moveTo(X(.025),Y(y));g.lineTo(X(.975),Y(y));g.stroke()};
  const {rows,iu,real,prev,at,ult}=R,n=rows.length;
  g.fillStyle=C.PAGE;g.fillRect(0,0,Wd,Hd);

  /* Cartão 1: curva acumulada */
  card(.012,.395,.976,.59);
  text('Produção do PRIMÁRIO (BM10) - BRITAGEM IRATI',X(.03),Y(.935),20,C.TXT,{b:1});
  text(mesTxt(mes).toUpperCase().replace(' / ','/'),X(.03),Y(.902),11,C.SUB);
  [['Meta do mês',f0(META_PRIM)+' t',C.TXT],[`Realizado até ${ult}`,f0(real)+' t',C.TXT],[`Meta até ${ult}`,f0(prev)+' t',C.TXT],['Atendimento',Math.round(at*100)+'%',stc(at)]]
    .forEach(([t,v,c],i)=>{const x=X([.585,.69,.81,.915][i]);text(t,x,Y(.952),10,C.SUB);text(v,x,Y(.915),17,c,{b:1})});
  const L=X(.115),Rt=X(.83),T=Y(.865),B=Y(.445);
  const mac=[];let a=0;rows.forEach(r=>{a+=r.meta;mac.push(a)});
  const ac=[];let s=0;rows.slice(0,iu+1).forEach(r=>{s+=r.bm;ac.push(s)});
  const proj=mac.map(m=>at*m),ymax=Math.max(mac[n-1],proj[n-1])*1.08;
  const px=i=>L+(Rt-L)*(i+.5)/n,py=v=>B-(B-T)*v/ymax;
  const passo=[5000,10000,20000,25000,50000].find(p=>ymax/p<=7)||50000;
  g.lineWidth=1.2*S;
  for(let v=0;v<=ymax;v+=passo){g.strokeStyle=C.GRID;g.beginPath();g.moveTo(L,py(v));g.lineTo(Rt,py(v));g.stroke();text(f0(v),L-10*S,py(v),9.5,C.SUB,{ha:'right',va:'middle'})}
  g.strokeStyle='#3A3F50';g.beginPath();g.moveTo(L,B);g.lineTo(Rt,B);g.stroke();
  rows.forEach((r,i)=>{text(r.ds,px(i),B+22*S,8.6,C.SUB,{ha:'center'});text(r.dm,px(i),B+42*S,8.6,C.SUB,{ha:'center'})});
  linha(mac.map((v,i)=>[px(i),py(v)]),C.META,2.4);
  if(iu>=0)linha(proj.slice(iu).map((v,k)=>[px(iu+k),py(v)]),C.LAV2,2.2,[5,4]);
  if(ac.length){linha(ac.map((v,i)=>[px(i),py(v)]),C.LAV,3.2);
    ac.forEach((v,i)=>{g.beginPath();g.arc(px(i),py(v),7.5*S,0,2*Math.PI);g.fillStyle=C.LAV;g.fill();g.lineWidth=3.5*S;g.strokeStyle=C.CARD;g.stroke();
      text(f0(v),px(i),py(v)-18*S,10.5,C.TXT,{b:1,ha:'center'})})}
  const sep=Math.abs(mac[n-1]-proj[n-1])<META_PRIM*.06?16*S:0,cima=mac[n-1]>=proj[n-1];
  text(`${f0(META_PRIM)} t`,px(n-1)+14*S,py(mac[n-1])-(cima?sep:-sep),11,C.META,{b:1,va:'middle'});
  text(`≈ ${f0(proj[n-1])} t (${Math.round(at*100)}%)`,px(n-1)+14*S,py(proj[n-1])+(cima?sep:-sep),11,C.LAV2,{b:1,va:'middle'});
  let lx=L;const ly=Y(.875);
  [['Realizado acumulado',C.LAV,0],['Meta acumulada',C.META,0],['Tendência',C.LAV2,1]].forEach(([t,c,d])=>{
    linha([[lx,ly],[lx+40*S,ly]],c,2.4,d?[3,2]:null);text(t,lx+50*S,ly,10.5,C.SUB,{va:'middle'});g.font=font(10.5);lx+=50*S+g.measureText(t).width+36*S});
  text('(fechamento do mês no ritmo atual)',lx-20*S,ly,9,C.SUB,{va:'middle'});

  /* Cartão 2: detalhe por dia */
  card(.012,.015,.976,.365);
  text('Detalhe por dia',X(.03),Y(.335),19,C.TXT,{b:1});
  const TL=.135,TR=.8,tw=(TR-TL)/n,yh=.27,rh=.06;
  g.fillStyle=C.HL;g.fillRect(X(.812),Y(yh+.03),X(.056),Hd*(yh+.03-.062));
  text('Indicador',X(.03),Y(yh),10.5,C.TXT,{b:1,va:'middle'});
  rows.forEach((r,i)=>{const cx=X(TL+tw*(i+.5));text(r.ds,cx,Y(yh+.012),8.8,C.TXT,{b:1,ha:'center',va:'middle'});text(r.dm,cx,Y(yh-.014),7.8,C.SUB,{ha:'center',va:'middle'})});
  const cols=[['Total',.84,'center'],['Dias prod.',.912,'right'],['Média/dia',.972,'right']];
  cols.forEach(([t,x,ha])=>text(t,X(x),Y(yh),10,C.TXT,{b:1,ha,va:'middle'}));
  hl(yh-.033,C.EDGE);
  const dp=R.feitos.filter(r=>r.bm>0).length;
  [['Rachão BM10','bm'],['Meta do dia','meta'],['Atendimento','pct']].forEach(([nome,k],j)=>{
    const y=yh-.065-j*rh;text(nome,X(.03),Y(y),11.5,C.TXT,{b:1,va:'middle'});
    rows.forEach((r,i)=>{const cx=X(TL+tw*(i+.5));
      if(k==='bm'){if(r.tem)text(f0(r.bm),cx,Y(y),8.7,C.TXT,{ha:'center',va:'middle'})}
      else if(k==='meta')text(f0(r.meta),cx,Y(y),8.7,C.SUB,{ha:'center',va:'middle'});
      else if(r.tem&&r.meta){const p=r.bm/r.meta;text(Math.round(p*100)+'%',cx,Y(y),8.7,stc(p),{b:1,ha:'center',va:'middle'})}});
    const vals=k==='bm'?[f0(real),String(dp),dp?f0(real/dp):'—']:k==='meta'?[f0(prev),'','']:[Math.round(at*100)+'%','',''];
    const cc=k==='bm'?C.TXT:k==='meta'?C.SUB:stc(at);
    cols.forEach(([t,x,ha],q)=>text(vals[q],X(x),Y(y),t==='Total'?11.5:11,cc,{b:t==='Total',ha,va:'middle'}));
    if(j<2)hl(y-rh/2,C.GRID)});
  text(`Meta do primário ${f0(META_PRIM)} t no mês, distribuída só pelos dias programados (sábado ${pc1(R.peso)}). Total e atendimento até ${ult}.  `+
    'Verde ≥ 100% · amarelo 80–99% · vermelho < 80%.  Construtora Tripoloni Ltda.',X(.03),Y(.033),8.6,C.SUB);
}

async function prdGrafPrimario(){
  const c=PR.c;if(!c||!PR.mes){toast('Abra a aba Produção e espere os dados do mês carregarem.');return}
  const R=grafPrimDados(c);if(!R.rows.length){toast('Este mês não tem dias programados.');return}
  const b=$('#prdGrafPrim'),txt=b.textContent;b.disabled=true;b.textContent='Gerando…';
  try{
    if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load('bold 20px Inter'),document.fonts.load('20px Inter')]).catch(()=>{});
    const cv=document.createElement('canvas');cv.width=2000;cv.height=1200;grafPrimDesenhar(cv,R,PR.mes);
    const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));
    const nome=`primario_${PR.mes.slice(0,7)}_ate_${R.ult.replace('/','-')}.png`,arq=new File([blob],nome,{type:'image/png'});
    /* No celular abre o compartilhar (WhatsApp); no computador baixa o arquivo */
    if(navigator.canShare&&navigator.canShare({files:[arq]})&&matchMedia('(pointer:coarse)').matches){
      try{await navigator.share({files:[arq],title:'Produção do primário (BM10)'})}catch(e){if(e.name!=='AbortError')throw e}
    }else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
    toast(`Gráfico do primário gerado até ${R.ult}: ${Math.round(R.real).toLocaleString('pt-BR')} t, ${Math.round(R.at*100)}% da meta.`);
  }catch(e){toast('Não foi possível gerar o gráfico. '+(e.message||e))}
  b.disabled=false;b.textContent=txt;
}
$('#prdGrafPrim').onclick=()=>prdGrafPrimario();
