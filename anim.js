/* Carnet de fonte : animations des exercices.
   Vue de profil (S, le sportif regarde vers la droite) ou de face (F).
   Chaque exercice : pose de départ A, pose d'arrivée B (ou fonction cyclique pour le cardio),
   matériel derrière (back) et devant (front) le corps, muscles travaillés (z, le premier est le principal). */
(function(){
const R=Math.PI/180,FL=168;
const dv=a=>[Math.sin(a*R),Math.cos(a*R)];
const ad=(p,q,s=1)=>[p[0]+q[0]*s,p[1]+q[1]*s];
const lp=(a,b,k)=>a+(b-a)*k;
const angOf=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])/R;
const f1=v=>Math.round(v*10)/10;
function mix(A,B,k){const o={};for(const key of new Set([...Object.keys(A),...Object.keys(B)])){const a=key in A?A[key]:B[key],b=key in B?B[key]:A[key];
 if(typeof a==='number')o[key]=lp(a,b,k);else if(Array.isArray(a))o[key]=a.map((v,i)=>lp(v,b[i],k));else if(a&&typeof a==='object')o[key]=mix(a,b,k);else o[key]=k<.5?a:b}return o}
function ik(b,p,l1,l2,s){let dx=p[0]-b[0],dy=p[1]-b[1],d=Math.hypot(dx,dy)||.01;const mx=l1+l2-.3,mn=Math.abs(l1-l2)+.3;
 if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}else if(d<mn){dx*=mn/d;dy*=mn/d;d=mn}
 const a=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
 return [[b[0]+l1*Math.cos(a+s*c),b[1]+l1*Math.sin(a+s*c)],[b[0]+dx,b[1]+dy]]}
const LS={T:44,U:26,F:24,TH:38,SH:36,FT:12};

/* ---------- résolution des poses ---------- */
function arm(sh,P,x,n,u){
 if(P['el'+x])return [P['el'+x],P['hand'+x]];
 if(P['ua'+x]!=null){const e=ad(sh,dv(P['ua'+x]),LS.U);return [e,ad(e,dv(P['fa'+x]),LS.F)]}
 let tg=P['hand'+x];const hr=P['hr'+x];
 if(!tg&&hr)tg=[sh[0]+n[0]*hr[0]+u[0]*hr[1],sh[1]+n[1]*hr[0]+u[1]*hr[1]];
 if(!tg)tg=[sh[0],sh[1]+50];
 return ik(sh,tg,LS.U,LS.F,P['ab'+x]??P.ab??1)}
function leg(h,P,x){let k,a;
 if(P['tha'+x]!=null){k=ad(h,dv(P['tha'+x]),LS.TH);a=ad(k,dv(P['sha'+x]),LS.SH)}
 else [k,a]=ik(h,P['foot'+x]||[h[0],h[1]+74],LS.TH,LS.SH,P['lb'+x]??P.lb??-1);
 const fa=P['fta'+x]??(angOf(k,a)+90);return [k,a,ad(a,dv(fa),LS.FT)]}
const has=(P,x,keys)=>keys.some(k=>P[k+x]!=null);
function solveS(P){const h=P.hip,t=P.t*R,u=[Math.sin(t),-Math.cos(t)],n=[Math.cos(t),Math.sin(t)],s=ad(h,u,LS.T);
 const hn=(P.t+(P.hn||0))*R,hd=[s[0]+13*Math.sin(hn),s[1]-13*Math.cos(hn)];
 const [e,w]=arm(s,P,'',n,u),[e2,w2]=has(P,'2',['el','ua','hand','hr'])?arm(s,P,'2',n,u):[e,w];
 const [k,a,to]=leg(h,P,''),[k2,a2,to2]=has(P,'2',['tha','foot'])?leg(h,P,'2'):[k,a,to];
 return {v:'S',h,s,hd,u,n,e,w,e2,w2,k,a,to,k2,a2,to2,tr:ad(ad(s,n,-6),u,-1),hp:ad(h,n,9)}}
function solveF(P){const cx=120,hy=P.hy,sy=hy-44,o={v:'F',cx,hy,sy};
 [-1,1].forEach(sd=>{const side=sd<0?'L':'R',A=P['a'+side]||P.a,G=P['l'+side]||P.l,sh=[cx+sd*15,sy];let e,w;
  if(A.hand){const r=ik([15,sy],A.hand,LS.U,LS.F,A.b??1);e=[cx+sd*r[0][0],r[0][1]];w=[cx+sd*r[1][0],r[1][1]]}
  else{const fx=A.fx??1;e=[sh[0]+sd*LS.U*Math.sin(A.ab*R)*fx,sh[1]+LS.U*Math.cos(A.ab*R)];w=[e[0]+sd*LS.F*Math.sin((A.ab+A.el)*R)*fx,e[1]+LS.F*Math.cos((A.ab+A.el)*R)]}
  const ls=G.ls??1,ss=G.ss??1,sa=G.sa||0,hj=[cx+sd*8,hy],k=[hj[0]+sd*LS.TH*ls*Math.sin(G.la*R),hj[1]+LS.TH*ls*Math.cos(G.la*R)],a=[k[0]+sd*LS.SH*ss*Math.sin(sa*R),k[1]+LS.SH*ss*Math.cos(sa*R)];
  o[side]={sd,sh,e,w,hj,k,a}});
 return o}

/* ---------- primitives ---------- */
const M=p=>`M${f1(p[0])} ${f1(p[1])}`,Lt=p=>`L${f1(p[0])} ${f1(p[1])}`;
const L=(x1,y1,x2,y2,c='q',w)=>['line',w?{x1,y1,x2,y2,class:c,style:'stroke-width:'+w}:{x1,y1,x2,y2,class:c}];
const Lp=(p,q,c,w)=>L(p[0],p[1],q[0],q[1],c,w);
const C=(x,y,r,c='qf')=>['circle',{cx:x,cy:y,r,class:c}];
const Cp=(p,r,c)=>C(p[0],p[1],r,c);
const Rc=(x,y,w,h,c='qf',rx=2)=>['rect',{x,y,width:w,height:h,rx,class:c}];
const Pa=(d,c)=>['path',{d,class:c}];
const seg=(p,q,a,b,c)=>['line',{x1:lp(p[0],q[0],a),y1:lp(p[1],q[1],a),x2:lp(p[0],q[0],b),y2:lp(p[1],q[1],b),class:c}];
const bench=(x1,x2,y)=>[L(x1+12,y+4,x1+12,FL,'q',4),L(x2-12,y+4,x2-12,FL,'q',4),Rc(x1,y,x2-x1,7,'qp',3)];
const db=p=>[Cp(p,7,'qd'),Cp(p,2.4,'qh')];
const dbl=(p,a)=>{const d=dv(a),q=[d[1],-d[0]],p1=ad(p,d,-7),p2=ad(p,d,7);return [Lp(p1,p2,'qs',3),Lp(ad(p1,q,-5.5),ad(p1,q,5.5),'qs',5),Lp(ad(p2,q,-5.5),ad(p2,q,5.5),'qs',5)]};
const bar=(p,r=11)=>[Cp(p,r,'qd'),Cp(p,3,'qh')];
const cab=(from,to)=>[Lp(from,to,'cb'),Cp(from,4.5,'qd'),Cp(from,1.6,'qh')];
const col=(x,y1,y2=FL,w=8)=>Rc(x-w/2,y1,w,y2-y1,'qb',2);
const grip=p=>Cp(p,4,'qd');
const seatF=()=>[Rc(96,50,48,74,'qb',4),L(120,126,120,FL,'q',5),Rc(92,118,56,8,'qp',3)];
const seatF2=()=>[L(120,126,120,FL,'q',5),Rc(96,118,48,8,'qp',3)];
const dbF=p=>[Cp(p,6,'qd'),Cp(p,2.2,'qh')];
const fw=(J,a)=>angOf(J.e,J.w)+a;

/* ---------- corps ---------- */
function zonesS(J,z,o,pass){z.forEach((k,i)=>{const c=i?'z z2':'z',cc=i?'zc z2':'zc';
 const tl=(off,a,b)=>seg(ad(J.h,J.n,off),ad(J.s,J.n,off),a,b,c);
 if(pass===0){if(k==='pec')o.push(tl(5,.6,.88));else if(k==='dos')o.push(tl(-5,.42,.86));else if(k==='lomb')o.push(tl(-5,.1,.4));else if(k==='abs')o.push(tl(5,.16,.55));
  else if(k==='quad'||k==='isch'||k==='abd')o.push(seg(J.h,J.k,.2,.78,c));else if(k==='mol')o.push(seg(J.k,J.a,.14,.6,c));
  else if(k==='fess'){const p=ad(J.h,J.n,-5);o.push(['circle',{cx:p[0],cy:p[1],r:7,class:cc}])}}
 else{if(k==='bic'||k==='tri')o.push(seg(J.s,J.e,.22,.8,c));else if(k==='epa'||k==='epaA'){const p=k==='epaA'?ad(J.s,J.n,-2):J.s;o.push(['circle',{cx:p[0],cy:p[1],r:6.5,class:cc}])}}})}
function bodyS(J,z){const o=[];
 o.push(['path',{d:M(J.h)+Lt(J.k2)+Lt(J.a2)+Lt(J.to2),class:'fb'}]);
 o.push(['path',{d:M(J.s)+Lt(J.e2)+Lt(J.w2),class:'fb'}]);
 o.push(['line',{x1:J.h[0],y1:J.h[1],x2:J.s[0],y2:J.s[1],class:'bt'}]);
 o.push(['line',{x1:J.s[0],y1:J.s[1],x2:J.hd[0],y2:J.hd[1],class:'bk'}]);
 o.push(['circle',{cx:J.hd[0],cy:J.hd[1],r:8.5,class:'bh'}]);
 const lg=M(J.h)+Lt(J.k)+Lt(J.a)+Lt(J.to),am=M(J.s)+Lt(J.e)+Lt(J.w);
 o.push(['path',{d:lg,class:'bo'}],['path',{d:lg,class:'bn'}]);
 zonesS(J,z,o,0);
 o.push(['path',{d:am,class:'bo'}],['path',{d:am,class:'bn'}]);
 zonesS(J,z,o,1);return o}
function zonesF(J,z,o){const {cx,sy,hy}=J,S2=[J.L,J.R];z.forEach((k,i)=>{const c=i?'z z2':'z',cc=i?'zc z2':'zc';
 if(k==='pec')[-1,1].forEach(s=>o.push(['line',{x1:cx+s*12,y1:sy+9,x2:cx+s*4,y2:sy+9,class:c}]));
 else if(k==='dos')[-1,1].forEach(s=>o.push(['line',{x1:cx+s*12,y1:sy+9,x2:cx+s*9,y2:sy+30,class:c}]));
 else if(k==='abs')o.push(['line',{x1:cx,y1:sy+18,x2:cx,y2:hy-6,class:c}]);
 else if(k==='epa'||k==='epaA')S2.forEach(S=>o.push(['circle',{cx:S.sh[0],cy:S.sh[1],r:6.5,class:cc}]));
 else if(k==='bic'||k==='tri')S2.forEach(S=>o.push(seg(S.sh,S.e,.22,.8,c)));
 else if(k==='quad'||k==='abd'||k==='isch')S2.forEach(S=>o.push(seg(S.hj,S.k,.12,.85,c)));
 else if(k==='fess')S2.forEach(S=>o.push(['circle',{cx:S.hj[0],cy:S.hj[1],r:6,class:cc}]));
 else if(k==='mol')S2.forEach(S=>o.push(seg(S.k,S.a,.14,.6,c)))})}
function bodyF(J,z){const o=[],{cx,sy,hy}=J;
 [J.L,J.R].forEach(S=>o.push(['path',{d:M(S.hj)+Lt(S.k)+Lt(S.a)+Lt([S.a[0]+S.sd*5,S.a[1]+3]),class:'bn'}]));
 o.push(['path',{d:`M${cx-16} ${f1(sy)}L${cx+16} ${f1(sy)}L${cx+10} ${f1(hy)}L${cx-10} ${f1(hy)}Z`,class:'btF'}]);
 o.push(['line',{x1:cx,y1:sy,x2:cx,y2:sy-8,class:'bk'}]);
 o.push(['circle',{cx,cy:sy-14,r:8.5,class:'bh'}]);
 [J.L,J.R].forEach(S=>{const d=M(S.sh)+Lt(S.e)+Lt(S.w);o.push(['path',{d,class:'bo'}],['path',{d,class:'bn'}])});
 zonesF(J,z,o);return o}

/* ---------- les exercices ---------- */
const lying={hip:[140,111],t:-90,foot:[176,164]};
const press=()=>bench(50,180,118);
const DEF={
dc_halt:{v:'S',z:['pec','tri','epa'],A:{...lying,el:[97,86],hand:[97,62]},B:{el:[100,128],hand:[100,104]},back:press,front:J=>db(J.w)},
dc_smith:{v:'S',z:['pec','tri','epa'],A:{...lying,el:[97,86],hand:[97,62]},B:{el:[100,128],hand:[100,104]},back:()=>[L(98,40,98,FL,'qs',3),L(90,40,106,40,'qs',4),...press()],front:J=>bar(J.w,12)},
di_halt:{v:'S',z:['pec','epa','tri'],A:{hip:[140,117],t:-60,foot:[180,164],el:[104,72],hand:[104,48]},B:{el:[99,112],hand:[104,90]},
 back:()=>[L(150,128,150,FL,'q',4),L(92,100,96,FL,'q',4),Rc(118,123,50,7,'qp',3),L(136,125,72,88,'qpl',8)],front:J=>db(J.w)},
chest_press:{v:'S',z:['pec','tri'],A:{hip:[100,117],t:-8,foot:[146,164],hand:[143,78]},B:{hand:[108,80]},
 back:J=>[col(56,24),Lp([60,32],J.w,'qs',4),L(104,128,104,FL,'q',4),Rc(84,122,40,7,'qp',3),L(88,122,81,62,'qpl',8)],front:J=>[grip(J.w)]},
pec_deck:{v:'F',z:['pec'],A:{hy:118,a:{ab:90,el:90,fx:1},l:{la:14,ls:.3,sa:3}},B:{a:{ab:90,el:90,fx:.15}},
 back:J=>[...seatF(),L(80,12,160,12,'q',5),...[J.L,J.R].flatMap(S=>[Lp([120+S.sd*10,12],S.w,'q',3),Lp(S.e,S.w,'qpl',15)])]},
cable_fly:{v:'F',z:['pec'],A:{hy:90,a:{ab:125,el:10,fx:1},l:{la:6}},B:{a:{ab:40,el:15,fx:.35}},
 back:()=>[col(16,10),col(224,10)],front:J=>[...cab([20,26],J.L.w),...cab([220,26],J.R.w),grip(J.L.w),grip(J.R.w)]},
dips_ass:{v:'S',z:['pec','tri'],A:{hip:[111,85],t:12,hand:[124,92],tha:8,sha:-82},B:{hip:[109,112],t:14},
 back:J=>[col(170,16),Rc(112,92,62,5,'qd',2),Lp([J.k[0]-12,J.k[1]+11],[J.k[0]-12,FL],'q',4),Rc(J.k[0]-34,J.k[1]+4,44,7,'qp',3)]},
tirage:{v:'F',z:['dos','bic'],A:{hy:118,a:{hand:[36,26]},l:{la:12,ls:.3,sa:2}},B:{a:{hand:[32,72]}},
 back:()=>[Rc(116,8,8,160,'qb'),...seatF2()],
 front:J=>{const y=(J.L.w[1]+J.R.w[1])/2;return [L(120,10,120,y,'cb'),C(120,10,5,'qd'),Lp([J.L.w[0]-10,J.L.w[1]],[J.R.w[0]+10,J.R.w[1]],'qs',4),Rc(92,121,56,7,'qp',3)]}},
tract_ass:{v:'F',z:['dos','bic'],A:{hy:114,a:{hand:[34,22]},l:{la:5,ss:.3}},B:{hy:82},
 back:J=>[L(50,20,50,FL,'q',6),L(190,20,190,FL,'q',6),L(44,20,196,20,'qs',5),L(120,J.L.k[1]+9,120,FL,'q',4)],
 front:J=>[Rc(J.L.k[0]-8,J.L.k[1]+2,J.R.k[0]-J.L.k[0]+16,7,'qp',3)]},
row_mach:{v:'S',z:['dos','epaA','bic'],A:{hip:[100,117],t:-2,foot:[146,164],hand:[150,80]},B:{hand:[114,84]},
 back:J=>[col(170,14),L(128,18,172,18,'q',6),Lp([130,20],J.w,'qs',5),Cp([130,20],5,'qd'),L(104,128,104,FL,'q',4),Rc(84,122,40,7,'qp',3),L(J.s[0]+15,J.s[1]+4,J.s[0]+17,J.s[1]+36,'qpl',9),L(J.s[0]+20,J.s[1]+22,170,J.s[1]+22,'q',4)],front:J=>[grip(J.w)]},
row_poulie:{v:'S',z:['dos','bic'],A:{hip:[88,136],t:18,foot:[158,134],fta:175,hand:[158,104]},B:{t:-2,hand:[104,116]},
 back:()=>[Rc(48,142,84,7,'qp',3),L(60,149,60,FL,'q',4),L(120,149,120,FL,'q',4),Rc(166,110,7,40,'qd',2),Rc(176,104,10,64,'qb')],front:J=>[...cab([180,144],J.w),grip(J.w)]},
row_halt:{v:'S',z:['dos','bic'],A:{hip:[92,91],t:86,foot:[100,164],tha2:0,sha2:-90,fta2:-90,hand2:[140,130],ua:0,fa:0},B:{ua:-160},
 back:()=>bench(36,164,132),front:J=>dbl(J.w,fw(J,90))},
pullover:{v:'S',z:['dos'],A:{hip:[96,92],t:28,foot:[100,164],hand:[156,30],ab:-1},B:{hand:[118,100]},
 back:()=>[Rc(206,4,10,164,'qb')],front:J=>[...cab([206,14],J.w),grip(J.w)]},
face_pull:{v:'S',z:['epaA','dos'],A:{hip:[92,92],t:-4,foot:[98,164],hand:[146,46],ab:-1},B:{hand:[100,36]},
 back:()=>[Rc(206,4,10,164,'qb')],front:J=>[...cab([206,44],J.w),Lp(J.w,ad(J.w,[0,1],8),'qs',3)]},
dm_halt:{v:'S',z:['epa','tri'],A:{hip:[100,119],t:-6,foot:[146,164],el:[98,52],hand:[98,28]},B:{el:[97,98],hand:[98,74]},
 back:()=>[L(100,131,100,FL,'q',4),L(84,100,80,FL,'q',4),Rc(84,124,44,7,'qp',3),L(88,124,82,58,'qpl',8)],front:J=>db(J.w)},
sh_press:{v:'S',z:['epa','tri'],A:{hip:[100,119],t:-6,foot:[146,164],el:[98,52],hand:[98,28]},B:{el:[97,98],hand:[98,74]},
 back:J=>[col(54,20),Lp([58,30],J.w,'qs',4),L(100,131,100,FL,'q',4),Rc(84,124,44,7,'qp',3),L(88,124,82,58,'qpl',8)],front:J=>[grip(J.w)]},
elev_lat:{v:'F',z:['epa'],A:{hy:90,a:{ab:6,el:6},l:{la:5}},B:{a:{ab:86,el:8}},front:J=>[...dbF(J.L.w),...dbF(J.R.w)]},
elev_lat_p:{v:'F',z:['epa'],A:{hy:90,aR:{ab:-14,el:4},aL:{ab:38,el:22},l:{la:5}},B:{aR:{ab:86,el:8}},
 back:()=>[col(64,20)],front:J=>[...cab([64,160],J.R.w),grip(J.R.w)]},
oiseau:{v:'F',z:['epaA','dos'],A:{hy:118,a:{ab:90,el:4,fx:.2},l:{la:14,ls:.3,sa:3}},B:{a:{ab:90,el:4,fx:1}},
 back:J=>[...seatF(),L(80,12,160,12,'q',5),...[J.L,J.R].map(S=>Lp([120+S.sd*10,12],S.w,'q',3))],front:J=>[grip(J.L.w),grip(J.R.w)]},
curl_halt:{v:'S',z:['bic'],A:{hip:[110,90],t:0,foot:[114,164],ua:3,fa:4},B:{fa:150},front:J=>db(J.w)},
curl_mart:{v:'S',z:['bic'],A:{hip:[110,90],t:0,foot:[114,164],ua:3,fa:4},B:{fa:150},front:J=>dbl(J.w,fw(J,90))},
curl_poulie:{v:'S',z:['bic'],A:{hip:[110,90],t:0,foot:[114,164],ua:3,fa:4},B:{fa:150},back:()=>[Rc(172,30,10,138,'qb')],front:J=>[...cab([174,160],J.w),grip(J.w)]},
tri_poulie:{v:'S',z:['tri'],A:{hip:[102,90],t:12,foot:[106,164],ua:2,fa:155},B:{fa:8},back:()=>[Rc(178,4,10,164,'qb')],front:J=>[...cab([180,12],J.w),Lp(J.w,ad(J.w,[0,1],8),'qs',3)]},
barre_front:{v:'S',z:['tri'],A:{...lying,ua:192,fa:192},B:{fa:320},back:press,front:J=>bar(J.w,9)},
tri_over:{v:'S',z:['tri'],A:{hip:[100,119],t:0,foot:[146,164],ua:182,fa:182},B:{fa:330},
 back:()=>[L(88,131,88,FL,'q',4),L(120,131,120,FL,'q',4),Rc(76,124,56,7,'qp',3)],front:J=>db(J.w)},
dips_lest:{v:'S',z:['pec','tri','epa'],A:{hip:[110,82],t:14,hand:[124,90],tha:18,sha:-96},B:{hip:[106,107],t:24},
 back:()=>[Rc(100,88,96,6,'qd',3),L(186,94,186,FL,'q',5),L(108,94,108,FL,'q',5)],
 front:J=>{const c=[J.h[0]+7,J.h[1]+30];return [Lp(ad(J.h,[3,5]),ad(c,[0,-10]),'cb'),Cp(c,10,'qd'),Cp(c,3,'qh')]}},
tri_over_p:{v:'S',z:['tri'],A:{hip:[110,92],t:18,foot:[138,164],foot2:[86,162],ua:138,fa:138},B:{fa:296},
 back:J=>[Rc(12,4,10,164,'qb'),...cab([24,150],J.w)],front:J=>[Lp(J.w,ad(J.w,[0,1],8),'qs',3)]},
curl_pupitre:{v:'S',z:['bic'],A:{hip:[96,119],t:14,foot:[140,164],ua:52,fa:62},B:{fa:168},
 back:J=>{const d=[J.e[0]-J.s[0],J.e[1]-J.s[1]],l=Math.hypot(d[0],d[1])||1,u=[d[0]/l,d[1]/l],n=[-u[1],u[0]],p1=ad(ad(J.s,n,11),u,6),p2=ad(ad(J.e,n,11),u,9),m=ad([(p1[0]+p2[0])/2,(p1[1]+p2[1])/2],n,4);
  return [Lp(p1,p2,'qpl',10),L(m[0],m[1],m[0],FL,'q',4),Rc(J.h[0]-18,J.h[1]+5,34,7,'qp',3),L(J.h[0]-2,J.h[1]+12,J.h[0]-2,FL,'q',4)]},
 front:J=>bar(J.w,9)},
squat_smith:{v:'S',z:['quad','fess'],A:{hip:[101,90],t:6,foot:[116,164],hr:[-6,-3],ab:-1},B:{hip:[82,124],t:32},
 back:()=>[L(100,26,100,FL,'qs',3),L(92,26,108,26,'qs',4)],front:J=>bar(J.tr,12)},
goblet:{v:'S',z:['quad','fess'],A:{hip:[104,90],t:4,foot:[116,164],hr:[13,-14]},B:{hip:[92,126],t:18},front:J=>dbl(J.w,0)},
presse:{v:'S',z:['quad','fess'],A:{hip:[80,130],t:-60,foot:[131,79],fta:225,hand:[88,138]},B:{foot:[108,102]},
 back:()=>[L(96,136,200,32,'qs',4),L(75,138,20,106,'qpl',8),L(40,118,40,FL,'q',4),L(84,140,84,FL,'q',4),L(150,82,150,FL,'q',4)],
 front:J=>{const r=[.707,-.707],q=[-.707,-.707],c=ad(ad(J.a,r,5),q,5);return [Lp(ad(c,q,-16),ad(c,q,16),'qs',6),Lp(c,ad(c,[.707,.707],13),'qs',4)]}},
leg_ext:{v:'S',z:['quad'],A:{hip:[96,114],t:-10,tha:88,sha:6,hand:[104,124]},B:{sha:84},
 back:()=>[L(86,120,79,60,'qpl',8),Rc(78,119,58,7,'qp',3),L(104,126,104,FL,'q',4),L(130,126,130,FL,'q',4)],
 front:(J,P)=>{const d=dv(P.sha),pad=ad(ad(J.a,d,-4),dv(P.sha+90),7);return [Lp([135,121],pad,'qs',4),Cp(pad,6,'qp')]}},
leg_curl:{v:'S',z:['isch'],A:{hip:[92,114],t:-16,tha:88,sha:80,hand:[100,124]},B:{sha:-8},
 back:()=>[L(82,120,70,62,'qpl',8),Rc(74,119,54,7,'qp',3),L(98,126,98,FL,'q',4),L(122,126,122,FL,'q',4)],
 front:(J,P)=>{const d=dv(P.sha),pad=ad(ad(J.a,d,-4),dv(P.sha-90),7);return [Rc(106,99,28,8,'qp',3),Lp([131,121],pad,'qs',4),Cp(pad,6,'qp')]}},
sdt_roum:{v:'S',z:['isch','fess','lomb'],A:{hip:[110,90],t:0,foot:[116,164],ua:0,fa:0},B:{hip:[79,100],t:70},front:J=>db(J.w)},
fentes:{v:'S',z:['quad','fess'],A:{hip:[112,94],t:0,foot:[146,164],foot2:[80,160],fta2:60,ua:0,fa:0},B:{hip:[112,124]},front:J=>db(J.w)},
bulgare:{v:'S',z:['quad','fess'],A:{hip:[108,96],t:6,foot:[138,164],foot2:[60,122],fta2:-80,ua:0,fa:0},B:{hip:[104,124]},back:()=>bench(22,78,128),front:J=>db(J.w)},
hip_thrust:{v:'S',z:['fess','isch'],A:{hip:[94,154],t:-56,foot:[140,164],hr:[8,-40]},B:{hip:[100,128],t:-90},
 back:()=>[L(26,142,26,FL,'q',4),L(52,142,52,FL,'q',4),Rc(14,134,48,8,'qp',3)],front:J=>bar(J.hp,11)},
mollets:{v:'S',z:['mol'],A:{hip:[108,90],t:0,foot:[108,164],fta:114,hr:[5,3]},B:{hip:[111,74],foot:[111,148],fta:36},
 back:J=>[Rc(72,10,8,158,'qb'),Lp([76,J.s[1]-8],[J.s[0]-6,J.s[1]-8],'qs',4),Rc(108,160,34,8,'qd',2)],front:J=>[Rc(J.s[0]-12,J.s[1]-13,22,7,'qp',3)]},
abduct:{v:'F',z:['abd'],A:{hy:118,a:{ab:22,el:10},l:{la:6,ls:.5,sa:2}},B:{l:{la:55,ls:.5,sa:18}},
 back:()=>seatF(),front:J=>[J.L,J.R].flatMap(S=>{const p=[S.k[0]+S.sd*7,S.k[1]];return [Lp(p,[120+S.sd*14,150],'qs',3),Cp(p,6,'qp')]})},
gainage:{v:'S',z:['abs','fess'],A:{hip:[88,147],t:81,foot:[16,156],fta:14,hand:[154,164]},B:{hip:[88,144.5]},back:()=>[Rc(6,165,228,3,'qb',1)]},
crunch_p:{v:'S',z:['abs'],A:{hip:[116,124],t:14,tha:4,sha:-88,fta:-88,hr:[6,4]},B:{hip:[110,128],t:78,tha:12},
 back:()=>[Rc(180,4,10,164,'qb')],front:J=>[...cab([182,10],J.w),Lp(J.w,ad(J.w,[0,1],8),'qs',3)]},
releve:{v:'S',z:['abs'],A:{hip:[100,88],t:0,tha:2,sha:0,ua:0,fa:90},B:{t:-6,tha:92,sha:2},
 back:()=>[L(88,30,88,FL,'q',5),L(88,36,88,108,'qpl',9),L(132,82,132,FL,'q',4),Rc(94,75,40,7,'qp',3)]},
crunch_m:{v:'S',z:['abs'],A:{hip:[96,120],t:-4,foot:[134,160],hr:[3,7]},B:{t:36},
 back:J=>[Rc(80,125,40,7,'qp',3),L(100,132,100,FL,'q',4),L(84,125,80,70,'qpl',8),Lp([70,60],J.w,'qs',4)],front:J=>[grip(J.w),C(140,151,5.5,'qp')]},
tapis:{v:'S',z:['fess','mol'],per:1.1,fn:p=>{const w=p*2*Math.PI,th=a=>22*Math.sin(a),kf=a=>6+38*Math.max(0,Math.sin(a+2.44)),y=76+1.5*Math.cos(2*w);
 return {hip:[118,y],t:7,tha:th(w),sha:th(w)-kf(w),tha2:th(w+Math.PI),sha2:th(w+Math.PI)-kf(w+Math.PI),ua:-16*Math.sin(w),fa:-16*Math.sin(w)+35,ua2:16*Math.sin(w),fa2:16*Math.sin(w)+35}},
 back:()=>[L(40,162,40,FL,'q',4),L(200,148,200,FL,'q',4),L(206,144,196,70,'q',5),L(196,72,150,76,'q',4),L(30,160,212,143.6,'qs',6)]},
velo:{v:'S',z:['quad'],per:.9,fn:p=>{const w=p*2*Math.PI,pd=a=>[134+15*Math.cos(a)-3,140+15*Math.sin(a)-5];
 return {hip:[100,95],t:32,foot:pd(w),foot2:pd(w+Math.PI),fta:100,fta2:100,hand:[150,63],ph:w}},
 back:(J,P)=>{const q=[134+15*Math.cos(P.ph+Math.PI),140+15*Math.sin(P.ph+Math.PI)];return [L(70,166,196,166,'qs',5),C(166,140,18,'qb'),L(102,104,124,152,'q',5),L(124,152,170,152,'q',5),L(162,152,152,64,'q',5),Rc(142,58,20,6,'qd',3),Rc(86,98,28,6,'qp',3),Lp([134,140],q,'qs',3)]},
 front:(J,P)=>{const q=[134+15*Math.cos(P.ph),140+15*Math.sin(P.ph)];return [Lp([134,140],q,'qs',3),C(134,140,4,'qd')]}},
rameur:{v:'S',z:['dos','quad'],A:{hip:[118,142],t:28,foot:[164,140],fta:165,hand:[184,118]},B:{hip:[92,142],t:-22,hand:[106,118]},
 back:J=>[L(20,154,212,154,'qs',4),L(30,156,30,FL,'q',4),L(196,156,196,FL,'q',4),C(206,134,15,'qb'),Rc(170,122,6,26,'qd',2),Rc(J.h[0]-12,J.h[1]+5,24,6,'qp',3)],front:J=>[...cab([198,130],J.w),grip(J.w)]},
elliptique:{v:'S',z:['quad','fess'],per:1.3,fn:p=>{const w=p*2*Math.PI,pd=a=>[126+22*Math.cos(a),142+7*Math.sin(a)];
 return {hip:[112,82+1.5*Math.sin(2*w)],t:6,foot:pd(w),foot2:pd(w+Math.PI),fta:95,fta2:95,hand:[150-14*Math.cos(w),70],hand2:[150+14*Math.cos(w),70]}},
 back:J=>[L(60,164,200,164,'qs',5),L(190,164,180,40,'q',6),Rc(170,32,22,10,'qd',3),Lp(J.w2,[178,128],'q',4),Rc(J.a2[0]-6,J.a2[1]+4,24,4,'qd',2)],
 front:J=>[Lp(J.w,[178,128],'qs',4),Rc(J.a[0]-6,J.a[1]+4,24,4,'qd',2)]},
stepper:{v:'S',z:['fess','quad'],per:1.4,fn:p=>{const s=.5-.5*Math.cos(2*Math.PI*p),lo=[120,145],hi=[150,125],pt=k=>[lp(lo[0],hi[0],k),lp(lo[1],hi[1],k)-10*Math.sin(Math.PI*k)];
 return {hip:[118,76],t:10,foot:pt(s),foot2:pt(1-s),fta:95,fta2:95,hand:[142,94]}},
 back:()=>[Pa('M104 168V150H134V130H164V110H194V168Z','qb'),L(196,110,186,40,'q',5),L(186,60,140,96,'q',4)]}
};/* arm curl machine (comme le pictogramme de la machine) : assis bien droit, haut des bras posé sur le coussin incliné,
   le bras de levier tourne autour du coude, poignée horizontale vue de bout */
DEF.arm_curl={v:'S',z:['bic'],A:{hip:[92,121],t:6,foot:[128,164],ua:56,fa:74},B:{fa:174},
 back:J=>{const d=[J.e[0]-J.s[0],J.e[1]-J.s[1]],l=Math.hypot(d[0],d[1])||1,u=[d[0]/l,d[1]/l],n=[-u[1],u[0]],
   p1=ad(ad(J.s,n,10),u,2),p2=ad(ad(J.e,n,10),u,10),
   f=[J.w[0]-J.e[0],J.w[1]-J.e[1]],fl=Math.hypot(f[0],f[1])||1,fu=[f[0]/fl,f[1]/fl],n2=[-fu[1],fu[0]],l1=ad(J.e,n2,7),l2=ad(ad(J.w,n2,7),fu,3);
  return [L(J.h[0]-2,J.h[1]+10,J.h[0]-2,FL,'q',4),L(J.h[0]-16,FL,J.h[0]+14,FL,'q',4),Rc(J.h[0]-18,J.h[1]+4,34,8,'qp',4),
   Lp(p1,p2,'qpl',12),Lp(l1,l2,'qs',5),Lp(l2,J.w,'qs',4),Cp(l1,6,'qd'),Cp(l1,2.2,'qh')]},
 front:J=>bar(J.w,5)};


/* ---------- textes des fiches ---------- */
const ZL={pec:'Pectoraux',tri:'Triceps',epa:'Épaules',epaA:'Arrière d’épaule',dos:'Dos',bic:'Biceps',lomb:'Lombaires',abs:'Abdos',quad:'Quadriceps',isch:'Ischio-jambiers',fess:'Fessiers',mol:'Mollets',abd:'Moyen fessier'};
const HOW={
dips_lest:['Ceinture de lest autour des hanches, le disque pend devant toi. Monte sur les barres parallèles, bras tendus, jambes fléchies derrière.','Penche le buste en avant et descends en pliant les coudes jusqu’à 90°, puis pousse pour remonter bras tendus.','Descendre trop bas en forçant sur les épaules, ou ajouter du lest avant de réussir 3 × 10 au poids du corps.'],
tri_over_p:['Poulie en bas avec la corde. Dos à la machine, un pied devant l’autre, buste un peu penché, la corde derrière la tête.','Tends les bras vers le haut et l’avant en gardant les coudes près de la tête, puis laisse revenir lentement derrière la tête.','Écarter les coudes vers l’extérieur ou cambrer le bas du dos pour finir la rep.'],
curl_pupitre:['Règle le siège pour que tes aisselles touchent le haut du pupitre. Bras posés à plat, barre EZ en prise paumes vers le haut.','Monte la barre en pliant les coudes jusqu’à ce que les avant-bras soient presque verticaux, serre 1 s, puis redescends en 3 s.','Décoller les coudes du pupitre, ou tendre complètement le bras en bas : garde un léger pli.'],
dc_halt:['Allongé sur le banc plat, pieds au sol, un haltère dans chaque main au-dessus de la poitrine.','Descends les haltères sur les côtés de la poitrine en 2 s, coudes à 45°, puis pousse vers le haut en expirant.','Décoller les fesses du banc ou ouvrir les coudes à 90° du corps.'],
dc_smith:['Règle la barre au-dessus du bas des pecs. Mains un peu plus larges que les épaules, omoplates serrées.','Décroche la barre, descends-la jusqu’à frôler la poitrine, puis pousse droit vers le haut.','Faire rebondir la barre sur la poitrine. Mets les sécurités à la bonne hauteur.'],
di_halt:['Banc incliné à 30° maximum, dos collé au dossier, haltères au niveau du haut des pecs.','Pousse les haltères vers le haut en les rapprochant légèrement, puis redescends lentement.','Un dossier trop relevé : ce sont alors les épaules qui travaillent.'],
chest_press:['Règle le siège pour avoir les poignées à hauteur de poitrine. Dos et tête contre le dossier.','Pousse devant toi sans verrouiller les coudes, puis reviens lentement jusqu’à sentir l’étirement.','Décoller le dos du dossier pour pousser plus lourd.'],
pec_deck:['Siège réglé pour avoir les bras à hauteur d’épaules, avant-bras contre les coussins.','Ramène les bras devant toi, serre 1 s, puis rouvre lentement.','Ouvrir trop loin en arrière : ça tire sur l’avant des épaules.'],
cable_fly:['Poulies en haut, une poignée dans chaque main, un pied devant l’autre, buste un peu penché.','Ramène les mains devant le bas des pecs en arc de cercle, bras légèrement fléchis, puis remonte doucement.','Plier et tendre les coudes : le geste doit rester une étreinte, pas une poussée.'],
dips_ass:['Choisis le contrepoids, genoux sur la plateforme, mains sur les poignées parallèles.','Descends en pliant les coudes vers l’arrière jusqu’à 90°, buste penché, puis remonte.','Descendre trop bas : ça force sur l’avant des épaules.'],
tirage:['Cuisses bloquées sous les boudins, prise un peu plus large que les épaules.','Tire la barre vers le haut de la poitrine en ramenant les coudes vers le corps, puis remonte bras tendus.','Tirer derrière la nuque ou se balancer en arrière.'],
tract_ass:['Genoux sur la plateforme, mains sur les poignées au-dessus de la tête.','Monte jusqu’à ce que le menton dépasse les poignées, redescends bras tendus en 2 s.','Garder trop de contrepoids : baisse-le dès que 10 reps deviennent faciles.'],
row_mach:['Règle le siège pour que les poignées soient au niveau du haut de tes épaules, puis le coussin pour attraper les deux poignées bras tendus.','Poitrine collée au coussin, tire les poignées vers toi en ramenant les coudes en arrière et en serrant les omoplates, puis reviens bras tendus en 2 s.','Décoller la poitrine du coussin ou se jeter en arrière pour tirer plus lourd.'],
row_poulie:['Assis, pieds sur les cale-pieds, genoux légèrement fléchis, dos droit.','Tire la poignée vers le nombril en serrant les omoplates, puis tends les bras sans arrondir le dos.','Partir en arrière avec tout le buste pour tirer plus lourd.'],
row_halt:['Un genou et une main sur le banc, l’autre pied au sol, dos plat.','Tire l’haltère vers la hanche, coude près du corps, puis redescends bras tendu.','Tourner le buste pour monter l’haltère.'],
pullover:['Face à la poulie haute, barre ou corde en main, buste penché, bras presque tendus.','Ramène la barre jusqu’aux cuisses en arc de cercle, puis remonte lentement.','Plier les coudes : ça devient une extension triceps.'],
face_pull:['Corde à hauteur des yeux, prise par-dessus, un pas en arrière.','Tire la corde vers ton visage en écartant les mains, coudes hauts, puis reviens bras tendus.','Tirer trop lourd et se pencher en arrière.'],
dm_halt:['Assis, dossier droit, haltères à hauteur d’oreilles, paumes vers l’avant.','Pousse au-dessus de la tête sans cogner les haltères, puis redescends à hauteur d’oreilles.','Cambrer le bas du dos : garde les fesses et le dos collés au dossier.'],
sh_press:['Règle le siège pour avoir les poignées à hauteur d’oreilles. Dos collé au dossier.','Pousse vers le haut sans verrouiller, redescends lentement.','Hausser les épaules vers les oreilles pendant la poussée.'],
elev_lat:['Debout, un haltère dans chaque main le long du corps, coudes légèrement fléchis.','Monte les bras sur les côtés jusqu’à hauteur d’épaules, redescends en 2 s.','Prendre de l’élan avec le dos ou monter plus haut que les épaules.'],
elev_lat_p:['Poulie basse, poignée dans la main opposée à la poulie, l’autre main sur la machine.','Monte le bras sur le côté jusqu’à hauteur d’épaule, redescends lentement.','Lâcher la charge en descente : garde la tension tout du long.'],
oiseau:['Assis face au dossier, poignées à hauteur d’épaules, bras tendus devant toi.','Ouvre les bras sur les côtés jusqu’à l’horizontale, serre 1 s, reviens doucement.','Serrer d’abord les omoplates : c’est l’arrière des épaules qui doit tirer.'],
curl_halt:['Debout, haltères le long du corps, paumes vers l’avant.','Monte les haltères en pliant les coudes sans bouger le haut des bras, redescends en 2 s.','Balancer le buste pour monter la charge.'],
curl_mart:['Debout, haltères le long du corps, pouces vers l’avant.','Monte en gardant les pouces vers le haut et les coudes collés au corps, redescends lentement.','Avancer les coudes en haut du mouvement.'],
curl_poulie:['Face à la poulie basse, barre en main, paumes vers le haut, coudes contre le corps.','Monte la barre vers la poitrine, redescends sans relâcher la tension.','Reculer les épaules et tirer avec le dos.'],
tri_poulie:['Face à la poulie haute, corde en main, coudes collés au corps, buste un peu penché.','Pousse vers le bas jusqu’aux bras tendus en écartant la corde, remonte jusqu’à hauteur de poitrine.','Laisser les coudes remonter : ils restent fixes.'],
barre_front:['Allongé sur le banc, barre EZ bras tendus au-dessus des épaules.','Plie seulement les coudes pour descendre la barre vers le front, puis tends les bras.','Ouvrir les coudes vers l’extérieur.'],
tri_over:['Assis, un haltère tenu à deux mains au-dessus de la tête.','Descends l’haltère derrière la tête en pliant les coudes, puis remonte bras tendus.','Écarter les coudes : garde-les près de la tête.'],
squat_smith:['Barre sur le haut du dos (pas sur la nuque), pieds largeur d’épaules, un peu devant la barre.','Descends en poussant les fesses en arrière jusqu’aux cuisses parallèles, remonte en poussant dans les talons.','Laisser les genoux rentrer vers l’intérieur.'],
goblet:['Debout, un haltère tenu verticalement contre la poitrine, pieds un peu plus larges que les épaules.','Descends entre tes jambes, buste droit, coudes entre les genoux, puis remonte.','Arrondir le dos en bas du mouvement.'],
presse:['Dos et fesses collés au dossier, pieds à largeur d’épaules au milieu de la plateforme.','Déverrouille, descends jusqu’à 90° aux genoux, pousse sans verrouiller en haut.','Descendre si bas que les fesses décollent du siège.'],
leg_ext:['Dos contre le dossier, genoux alignés avec l’axe de la machine, boudin sur le bas des tibias.','Tends les jambes, marque 1 s en haut, redescends lentement.','Donner des coups pour lancer la charge.'],
leg_curl:['Genoux alignés avec l’axe, boudin derrière les chevilles, cale-cuisses bien serré.','Ramène les talons sous le siège, puis remonte doucement.','Décoller les cuisses du siège.'],
sdt_roum:['Debout, haltères devant les cuisses, genoux légèrement fléchis.','Recule les fesses en gardant le dos plat, descends les haltères le long des jambes jusqu’à mi-tibias, remonte en poussant les hanches.','Arrondir le dos ou plier les genoux comme pour un squat.'],
fentes:['Debout, un haltère dans chaque main, buste droit.','Fais un grand pas, descends jusqu’à ce que le genou arrière frôle le sol, puis avance l’autre jambe.','Laisser le genou avant partir loin devant le pied.'],
bulgare:['Dos au banc, le dessus du pied arrière posé dessus, pied avant à un grand pas.','Descends verticalement jusqu’à avoir la cuisse avant parallèle au sol, remonte avec la jambe avant.','Pousser avec la jambe arrière : elle ne sert qu’à l’équilibre.'],
hip_thrust:['Haut du dos contre le banc, barre sur les hanches avec un coussin, pieds à plat.','Monte les hanches jusqu’à aligner épaules et genoux, serre les fessiers 1 s, redescends.','Cambrer le bas du dos en haut : garde le menton rentré.'],
mollets:['Épaules sous les coussins, pointes de pieds sur la marche, talons dans le vide.','Monte sur la pointe des pieds le plus haut possible, pause 1 s, puis descends les talons bien bas.','Faire des demi-mouvements rapides.'],
abduct:['Assis, dos contre le dossier, coussins contre l’extérieur des genoux.','Écarte les jambes, marque 1 s, reviens lentement sans laisser les poids se toucher.','Utiliser l’élan.'],
gainage:['Avant-bras au sol, coudes sous les épaules, sur la pointe des pieds.','Garde le corps aligné de la tête aux talons et respire calmement.','Laisser tomber les hanches ou monter les fesses.'],
crunch_p:['À genoux face à la poulie haute, corde tenue de chaque côté de la tête.','Enroule le buste vers le sol en contractant les abdos, puis remonte lentement.','Tirer avec les bras ou s’asseoir sur les talons.'],
releve:['Dos contre le dossier, avant-bras sur les accoudoirs, jambes pendantes.','Monte les genoux vers la poitrine en enroulant le bassin, redescends sans balancer.','Prendre de l’élan avec les jambes.'],
crunch_m:['Règle le siège, pieds calés, mains sur les poignées.','Enroule le buste vers l’avant en expirant, reviens lentement.','Tirer avec les bras au lieu des abdos.'],
tapis:['Règle une pente de 8 à 12 % et une vitesse de 5 à 6 km/h.','Marche à grands pas, buste droit, bras libres.','Se tenir aux poignées : ça annule l’effet de la pente.'],
velo:['Selle à hauteur de hanche : la jambe est presque tendue en bas du coup de pédale.','Pédale à une cadence régulière, buste stable.','Une selle trop basse fatigue les genoux.'],
rameur:['Pieds sanglés, poignée en main, bras tendus.','Pousse avec les jambes, bascule le buste en arrière, puis tire la poignée vers le bas des côtes. Reviens dans l’ordre inverse.','Tirer avec les bras avant d’avoir poussé avec les jambes.'],
elliptique:['Pieds à plat sur les pédales, mains sur les poignées mobiles.','Pousse et tire en rythme avec les bras et les jambes, buste droit.','Se pencher en avant sur la console.'],
stepper:['Pieds entiers sur les marches, mains légèrement posées sur les rampes.','Monte à un rythme régulier, buste droit.','S’appuyer de tout son poids sur les rampes.']
};HOW.arm_curl=['Règle la hauteur du siège pour que l’arrière du haut de tes bras repose bien à plat sur le coussin, coudes alignés avec l’axe de rotation (le rond du bras de levier).','Attrape les poignées paumes vers le haut, monte en pliant les coudes et serre 1 s en haut, puis redescends en 3 s.','Laisser la charge retomber, ou décoller les coudes du pupitre.'];


/* ---------- rendu ---------- */
const NS='http://www.w3.org/2000/svg';
function prims(id,k){const D=DEF[id];const P=D.fn?D.fn(k):mix(D.A,{...D.A,...D.B},k);const J=D.v==='F'?solveF(P):solveS(P);
 const o=[L(4,168.5,236,168.5,'fl')];if(D.back)o.push(...D.back(J,P));o.push(...(D.v==='F'?bodyF(J,D.z):bodyS(J,D.z)));if(D.front)o.push(...D.front(J,P));return o}
function draw(svg,k){const st=svg.__fx,pr=prims(st.id,k),sig=pr.map(p=>p[0]).join();
 if(sig!==st.sig){svg.textContent='';st.els=pr.map(([tag])=>svg.appendChild(document.createElementNS(NS,tag)));st.sig=sig}
 pr.forEach(([,a],i)=>{const e=st.els[i];for(const n in a){const v=a[n];e.setAttribute(n,typeof v==='number'?f1(v):v)}})}
const CY=[.35,1.25,.3,1.4],CT=CY.reduce((a,b)=>a+b);
const ease=x=>x<.5?2*x*x:1-((-2*x+2)**2)/2;
function kAt(ms,D){if(D.fn)return (ms/(D.per*1000))%1;let x=(ms/1000)%CT;if(x<CY[0])return 0;x-=CY[0];if(x<CY[1])return ease(x/CY[1]);x-=CY[1];if(x<CY[2])return 1;x-=CY[2];return 1-ease(x/CY[3])}
let reduce=false;try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
const live=new Set(),vis=new WeakMap();let io=null;
try{io=new IntersectionObserver(es=>es.forEach(e=>vis.set(e.target,e.isIntersecting)))}catch(e){}
let raf=0,last=0;
function tick(now){raf=requestAnimationFrame(tick);if(last&&now-last<32)return;const dt=last?Math.min(100,now-last):0;last=now;
 for(const s of live){if(!s.isConnected){live.delete(s);if(io)io.unobserve(s);continue}if(vis.get(s)===false)continue;const st=s.__fx;if(st.paused)continue;st.t+=dt*st.speed;try{draw(s,kAt(st.t,DEF[st.id]))}catch(e){live.delete(s)}}
 if(!live.size){cancelAnimationFrame(raf);raf=0;last=0}}
const VB={};
function bbox(id){if(VB[id])return VB[id];const D=DEF[id];let x0=1e9,y0=1e9,x1=-1e9,y1=170;
 const pt=(x,y,r=0)=>{x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r)};
 (D.fn?[0,.25,.5,.75]:[0,.25,.5,.75,1]).forEach(k=>prims(id,k).slice(1).forEach(([tag,a])=>{
  if(tag==='line'){pt(a.x1,a.y1,5);pt(a.x2,a.y2,5)}else if(tag==='circle')pt(a.cx,a.cy,a.r);else if(tag==='rect'){pt(a.x,a.y);pt(a.x+a.width,a.y+a.height)}
  else{let cx=0,cy=0;String(a.d).replace(/([MLHV])([^MLHVZ]*)/g,(m,c,v)=>{const n=v.trim().split(/[ ,]+/).map(Number);if(c==='H')cx=n[0];else if(c==='V')cy=n[0];else{cx=n[0];cy=n[1]}pt(cx,cy,5);return m})}}));
 x0-=8;x1+=8;y0-=8;y1+=4;let w=x1-x0,h=y1-y0;
 if(w<130){x0-=(130-w)/2;w=130}if(w/h>4/3){const nh=w*3/4;y0-=nh-h;h=nh}else{const nw=h*4/3;x0-=(nw-w)/2;w=nw}
 return VB[id]=[f1(x0),f1(y0),f1(w),f1(h)].join(' ')}
function mount(svg){const id=svg.dataset.ex;if(!DEF[id])return false;const D=DEF[id];
 svg.__fx={id,els:[],sig:'',speed:1,paused:false,t:Math.random()*CT*1000};svg.setAttribute('viewBox',bbox(id));svg.classList.add('fx');
 try{draw(svg,D.fn?.3:(D.still??1))}catch(e){return false}return true}
function scan(root){if(!root)return;root.querySelectorAll('svg[data-ex]').forEach(s=>{if(s.__fx)return;if(!mount(s))return;
 const m=s.dataset.anim;if(m==='2'||(m==='1'&&!reduce)){live.add(s);if(io)io.observe(s);if(!raf)raf=requestAnimationFrame(tick)}})}
window.FIG={has:id=>!!DEF[id],scan,zones:id=>DEF[id]?DEF[id].z:[],how:HOW,zl:ZL,
 speed:(svg,v)=>{if(svg&&svg.__fx)svg.__fx.speed=v},drawAt:(svg,k)=>{if(svg.__fx||mount(svg))draw(svg,k)}};
})();
