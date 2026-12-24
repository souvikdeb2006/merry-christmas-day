const hint=document.getElementById('hint');
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(44,1,.1,60);
const rnd=(a,b)=>a+Math.random()*(b-a),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=h=>new THREE.Color(h).convertSRGBToLinear();
const M=(c,r=.8,m=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:r,metalness:m},o));
function add(g,m,x=0,y=0,z=0,p=S,cast=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw&&draw(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return{c,g,t}}
function wood(base,rows,rx,ry){const t=canvas(1024,1024,(g,w,h)=>{const ph=h/rows;for(let i=0;i<rows;i++){g.fillStyle=base;g.fillRect(0,i*ph,w,ph);g.fillStyle=`rgba(0,0,0,${rnd(0,.3)})`;g.fillRect(0,i*ph,w,ph);for(let k=0;k<90;k++){g.strokeStyle=Math.random()<.5?'rgba(25,10,4,.3)':'rgba(220,160,100,.09)';g.lineWidth=rnd(.5,2.5);const y=i*ph+rnd(0,ph);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(300,y+rnd(-9,9),700,y+rnd(-9,9),w,y);g.stroke()}g.fillStyle='#160a04';g.fillRect(0,i*ph,w,3);g.fillRect(rnd(0,w),i*ph,3,ph)}}).t;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
function grain(base,n){const t=canvas(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.07)';g.fillRect(rnd(0,512),rnd(0,512),rnd(1,4),rnd(1,4))}}).t;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const tex=(t,r,m=0)=>new THREE.MeshStandardMaterial({map:t,roughness:r,metalness:m});

/* room: 18 wide, 8 high, back wall at z=-11 with a real window opening */
const plaster=grain('#5d6256',14000);plaster.repeat.set(3,2);
const wall=tex(plaster,.95),trim=M('#cfc4ad',.6),panel=M('#4a2e1d',.55);
add(new THREE.PlaneGeometry(18,24),tex(wood('#6b4228',10,2,3),.42),0,0,0,S,false).rotation.x=-Math.PI/2;
add(new THREE.PlaneGeometry(18,24),M('#8a8070',1),0,8,0,S,false).rotation.x=Math.PI/2;
for(const s of[-1,1]){add(new THREE.PlaneGeometry(24,8),wall,9*s,4,0,S,false).rotation.y=-s*Math.PI/2;box(.1,1.5,24,panel,8.95*s,.75,0)}
const WX=0,WY=4,WW=4.2,WH=3.8,L=WX-WW/2,Rt=WX+WW/2,B=WY-WH/2,T=WY+WH/2;
for(const[x0,x1,y0,y1]of[[-9,L,0,8],[Rt,9,0,8],[L,Rt,0,B],[L,Rt,T,8]])add(new THREE.PlaneGeometry(x1-x0,y1-y0),wall,(x0+x1)/2,(y0+y1)/2,-11,S,false);
box(18,.18,.16,panel,0,1.45,-10.94);box(18,.3,.12,panel,0,.15,-10.95);box(18,.22,.3,trim,0,7.85,-10.9);
for(let x=-8;x<=8;x+=2)box(1.5,.9,.06,panel,x,.75,-10.97);
for(const x of[L,WX,Rt])box(x===WX?.09:.2,WH+.2,.22,trim,x,WY,-10.95);
for(const y of[B,WY+.3,T])box(WW+.2,y===WY+.3?.09:.2,.22,trim,WX,y,-10.95);
box(WW+.6,.14,.55,trim,WX,B-.14,-10.75);
const velvet=M('#571318',.9,0,{side:THREE.DoubleSide});
for(const s of[-1,1]){const g=new THREE.PlaneGeometry(1.3,5.4,48,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),pinch=1-.35*Math.exp(-((y+1)**2));p.setXYZ(i,x*pinch+s*(1-pinch)*.6,y,Math.sin(x*17)*.11)}g.computeVertexNormals();add(g,velvet,WX+s*(WW/2+.5),3.7,-10.65)}
add(new THREE.CylinderGeometry(.05,.05,6.6,10),M('#9b7a3c',.3,.9),WX,6.45,-10.65).rotation.z=Math.PI/2;
const rug=add(new THREE.CircleGeometry(4,64),tex(grain('#4d1a1c',9000),1),0,.01,-2,S,false);rug.rotation.x=-Math.PI/2;

/* ceiling beams, cornice and side-wall panelling for depth */
for(const z of[-9,-5.5,-2,1.5,5])box(18,.3,.35,panel,0,7.86,z);
for(const s of[-1,1]){box(.22,.24,24,trim,8.9*s,7.84,0);box(.14,.1,24,trim,8.92*s,1.53,0);for(let z=-9.5;z<9;z+=2.4)box(.08,.9,1.8,M('#5a3822',.5),8.87*s,.76,z)}

/* night outside */
const sky=canvas(768,704),skyMat=new THREE.MeshBasicMaterial({map:sky.t,color:0});
add(new THREE.PlaneGeometry(5.6,5.1),skyMat,WX,WY,-11.6,S,false);
const stars=Array.from({length:110},()=>[rnd(0,768),rnd(0,450),rnd(.4,1.5)]);
const snow=Array.from({length:260},()=>[rnd(0,768),rnd(0,704),rnd(.7,2.6),rnd(18,55),rnd(0,7)]);
function santa(g,t){g.fillStyle=g.strokeStyle='#070a14';g.lineCap='round';
const el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},ln=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
for(let i=0;i<4;i++){const x=28+i*34,y=Math.sin(t*5+i)*3,k=Math.sin(t*9+i*1.7)*7;el(x,y,12,5.5,-.1);ln(4,x+8,y-2,x+15,y-12);el(x+18,y-13,6,3.2,.3);ln(1.2,x+15,y-15,x+11,y-24,x+16,y-28);ln(1.2,x+12,y-22,x+7,y-25);ln(2,x+7,y+2,x+14+k,y+9,x+17+k,y+15);ln(2,x-7,y+2,x-13-k,y+9,x-19-k,y+13)}
ln(.8,-30,2,28,-2,130,-2);
g.beginPath();g.moveTo(-68,-6);g.quadraticCurveTo(-62,16,-42,13);g.quadraticCurveTo(-24,15,-21,-4);g.quadraticCurveTo(-32,3,-40,2);g.quadraticCurveTo(-55,3,-68,-6);g.fill();
ln(2,-66,21,-28,21,-19,13);ln(1.5,-55,13,-55,21);ln(1.5,-35,13,-35,21);
el(-56,-10,11,12,.4);el(-39,-9,8,11);el(-37,-23,5,5);g.beginPath();g.moveTo(-43,-25);g.quadraticCurveTo(-41,-37,-53,-30);g.lineTo(-33,-26);g.fill();el(-53,-30,2,2);ln(3,-37,-13,-27,-7)}
function drawSky(t,since){const g=sky.g;let q=g.createLinearGradient(0,0,0,704);q.addColorStop(0,'#050b1d');q.addColorStop(1,'#263a5e');g.fillStyle=q;g.fillRect(0,0,768,704);
g.fillStyle='#cdd8ee';for(const[x,y,r]of stars){g.globalAlpha=.5+.4*Math.sin(t*2+x);g.fillRect(x,y,r,r)}g.globalAlpha=1;
const mx=470,my=215;q=g.createRadialGradient(mx,my,50,mx,my,210);q.addColorStop(0,'rgba(190,210,255,.35)');q.addColorStop(1,'rgba(190,210,255,0)');g.fillStyle=q;g.fillRect(0,0,768,704);
q=g.createRadialGradient(mx-18,my-18,8,mx,my,70);q.addColorStop(0,'#fffdf2');q.addColorStop(1,'#d5d8d4');g.fillStyle=q;g.beginPath();g.arc(mx,my,66,0,7);g.fill();
g.fillStyle='rgba(120,130,140,.2)';for(const[x,y,r]of[[-22,-12,15],[18,8,21],[-8,28,10],[28,-30,8]]){g.beginPath();g.arc(mx+x,my+y,r,0,7);g.fill()}
const p=((since/13)+.08)%1;g.save();g.translate(-60+p*960,300-p*170+Math.sin(p*9)*10);g.rotate(-.13);g.scale(.95,.95);santa(g,t);g.restore();
for(const[base,c]of[[520,'#3a4d70'],[580,'#8b9dbb']]){g.fillStyle=c;g.beginPath();g.moveTo(0,704);for(let x=0;x<=768;x+=16)g.lineTo(x,base+Math.sin(x/130+base)*30+Math.sin(x/47)*8);g.lineTo(768,704);g.fill()}
g.fillStyle='#0b1420';for(let i=0;i<22;i++){const x=i*37+(i*53%29),h=45+i*71%70,y=585+i*13%24;g.beginPath();g.moveTo(x,y-h);g.lineTo(x+h*.24,y);g.lineTo(x-h*.24,y);g.fill()}
g.fillStyle='rgba(235,242,255,.8)';for(const[x,y,r,v,ph]of snow){g.beginPath();g.arc((x+Math.sin(t+ph)*14+768)%768,(y+t*v)%704,r,0,7);g.fill()}
sky.t.needsUpdate=true}

/* tree */
const tree=new THREE.Group();S.add(tree);
add(new THREE.CylinderGeometry(.18,.22,.9,10),panel,0,.45,0,tree);
add(new THREE.CylinderGeometry(.5,.38,.6,24),M('#6e4a2a',.5,.3),0,.3,0,tree);
add(new THREE.ConeGeometry(1.15,4,24),M('#0b1f10',1),0,2.8,0,tree);
const N=9000,needles=new THREE.InstancedMesh(new THREE.ConeGeometry(.028,.36,3),M('#ffffff',.85),N),D=new THREE.Object3D(),up=V(0,1,0);
const radius=y=>1.65*(1-(y-.8)/4.4)*(.82+.18*Math.abs(Math.sin(y*6.5)));
for(let i=0;i<N;i++){const y=.8+4.35*(1-Math.sqrt(Math.random())),a=rnd(0,6.283),r=radius(y)*rnd(.55,1);D.position.set(Math.cos(a)*r,y,Math.sin(a)*r);D.quaternion.setFromUnitVectors(up,V(Math.cos(a)+rnd(-.5,.5),rnd(-.6,.25),Math.sin(a)+rnd(-.5,.5)).normalize());D.scale.setScalar(rnd(.7,1.3));D.updateMatrix();needles.setMatrixAt(i,D.matrix);needles.setColorAt(i,col(['#1d4a26','#27592c','#163b22','#386636'][i%4]))}
needles.castShadow=needles.receiveShadow=true;tree.add(needles);
const orbs=['#9c1c22','#c9a35a','#b9bec4','#6d1018'].map(c=>M(c,.18,.85));
for(let i=0;i<55;i++){const y=rnd(1,4.5),a=rnd(-.4,3.55),r=radius(y)+.02;add(new THREE.SphereGeometry(rnd(.07,.11),20,14),orbs[i%4],Math.cos(a)*r,y,Math.sin(a)*r,tree)}
const bulb=M('#ffd9a0',.3,0,{emissive:col('#ffae45'),emissiveIntensity:0});
for(let i=0;i<150;i++){const k=i/150,y=.95+k*3.9,a=k*42,r=radius(y)+.03;add(new THREE.SphereGeometry(.024,6,5),bulb,Math.cos(a)*r,y,Math.sin(a)*r,tree,false)}
add(new THREE.OctahedronGeometry(.24),M('#e2bd6b',.2,1),0,5.25,0,tree).scale.z=.35;
const treeLight=new THREE.PointLight(0xffa850,0,6,2);treeLight.position.set(0,2.6,1.9);tree.add(treeLight);

/* garland over the window */
const leaf=M('#1c4425',.9);
for(let i=0;i<900;i++){const k=Math.random(),x=L-1+k*(WW+2),y=6.75-Math.sin(k*Math.PI*2)**2*.4;const n=add(new THREE.ConeGeometry(.025,.35,3),leaf,x+rnd(-.1,.1),y+rnd(-.14,.14),-10.6+rnd(-.1,.1),S,false);n.rotation.set(rnd(0,6),0,rnd(0,6));if(i%30===0)add(new THREE.SphereGeometry(.035,6,5),bulb,x,y-.12,-10.45,S,false)}

/* bead garland, then gifts under the tree */
const spiral=Array.from({length:240},(_,i)=>{const k=i/239,y=1.15+k*3.5,a=k*27+1,r=radius(y)+.02;return V(Math.cos(a)*r,y+Math.sin(k*150)*.05,Math.sin(a)*r)});
add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral),600,.022,6),M('#b8934e',.25,.9),0,0,0,tree);
const satin=M('#c9a45f',.28,.8),silver=M('#c8c8c4',.3,.85);
function present(w,h,d,c,x,z,ry,rib){const g=new THREE.Group();g.position.set(x,h/2,z);g.rotation.y=ry;tree.add(g);const m=tex(grain(c,2500),.45,.15);box(w,h,d,m,0,0,0,g);box(w+.05,h*.22,d+.05,m,0,h*.4,0,g);box(w*.12,h+.06,d+.07,rib,0,.02,0,g);box(w+.07,h+.06,d*.12,rib,0,.02,0,g);for(const a of[-1,1]){const b=add(new THREE.TorusGeometry(w*.14,.026,10,28),rib,a*w*.13,h/2+.1,0,g);b.rotation.y=a*.5;b.scale.y=.65}}
present(.85,.6,.7,'#7a1520',-.85,1.35,.35,satin);present(.65,.42,.6,'#173a2c',.15,1.7,-.25,satin);present(.5,.75,.5,'#d8cfbb',1.05,1.25,.5,silver);present(.55,.32,.45,'#1b2a4a',-.15,2.15,.15,silver);present(.6,.45,.55,'#5d1220',1.55,.45,-.4,satin);

/* fireplace on the right, with the greeting framed on its mantel */
const letter=new THREE.Group();S.add(letter);
const brick=canvas(512,512,g=>{g.fillStyle='#4b433b';g.fillRect(0,0,512,512);for(let r=0;r<16;r++)for(let c=-1;c<6;c++){g.fillStyle=`hsl(${rnd(8,20)},${rnd(35,50)}%,${rnd(20,32)}%)`;g.fillRect(c*96+(r%2)*48+3,r*32+3,90,26)}for(let i=0;i<6000;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(rnd(0,512),rnd(0,512),3,3)}}).t;
const br=new THREE.MeshStandardMaterial({map:brick,bumpMap:brick,bumpScale:.04,roughness:.95}),stone=tex(grain('#a89f8e',9000),.6),soot=M('#0d0a08',1),iron=M('#17171a',.45,.8);
const L_=(w,h,d,m,x,y,z=0)=>box(w,h,d,m,x,y,z,letter);
for(const a of[-1,1]){L_(.6,2.2,.8,br,a*1.2,1.1);L_(.14,1.75,.1,stone,a*.93,1.02,.44)}
L_(3,6,.8,br,0,5);L_(1.8,2,.1,soot,0,1,-.34);L_(2,.22,.1,stone,0,1.98,.44);L_(3.5,.18,1.15,M('#3b2314',.4),0,2.34,.1);L_(3.4,.16,1.5,stone,0,.08,.3);L_(1.8,.1,.8,soot,0,.21,0);
for(let x=-.6;x<=.6;x+=.3)L_(.05,.18,.55,iron,x,.32,.08);L_(1.4,.05,.05,iron,0,.45,.36);
const bark=tex(grain('#2c1c12',9000),1);bark.emissive=col('#ff4708');bark.emissiveIntensity=0;
bark.emissiveMap=canvas(256,256,g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);g.strokeStyle='#fff';for(let i=0;i<70;i++){g.lineWidth=rnd(.5,2.5);let x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-12,12),y+rnd(8,30));g.stroke()}}).t;
for(const[x,y,z,a,b]of[[-.1,.47,0,1.5,.25],[.12,.47,.2,1.66,-.3],[0,.63,.08,1.38,.1]])add(new THREE.CylinderGeometry(.11,.13,1.15,14),bark,x,y,z,letter).rotation.set(0,b,a);
const fireMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},a:{value:0}},
vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float t,a;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(41.,289.)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=vec2(v.x*5.,v.y*3.-t*2.4);float q=n(p)*.65+n(p*2.3-vec2(0.,t*1.6))*.35;float e=1.-abs(v.x-.5)*2.;float d=clamp((q*1.5+e*.8-v.y*1.9-.55)*1.7,0.,1.)*smoothstep(0.,.25,e)*smoothstep(0.,.08,v.y);vec3 c=mix(vec3(.55,.06,0.),vec3(1.,.45,.04),smoothstep(.1,.55,d));c=mix(c,vec3(1.,.86,.5),smoothstep(.65,1.,d));gl_FragColor=vec4(c,d*a);}`});
const blaze=add(new THREE.PlaneGeometry(1.45,1.35),fireMat,0,1.1,.27,letter,false);blaze.receiveShadow=false;
const fireLight=new THREE.PointLight(0xff7a2a,0,17,2);fireLight.position.set(0,.9,.9);letter.add(fireLight);
const sparkGeo=new THREE.BufferGeometry().setFromPoints(Array.from({length:30},()=>V(rnd(-.5,.5),rnd(.5,1.7),rnd(.1,.35))));
const sparks=new THREE.Points(sparkGeo,new THREE.PointsMaterial({color:0xffa040,size:.035,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));letter.add(sparks);

const CW=1.3,CH=1.57,note=canvas(830,1000);
function drawNote(){const g=note.g;const q=g.createRadialGradient(415,450,150,415,500,700);q.addColorStop(0,'#f3e8cf');q.addColorStop(1,'#cdb58a');g.fillStyle=q;g.fillRect(0,0,830,1000);for(let i=0;i<9000;i++){g.fillStyle='rgba(110,80,40,.07)';g.fillRect(rnd(0,830),rnd(0,1000),2,2)}g.strokeStyle='#8d6a2c';g.lineWidth=4;g.strokeRect(34,34,762,932);g.lineWidth=1.5;g.strokeRect(46,46,738,908);
g.textAlign='center';g.fillStyle='#6d141b';g.font='italic 500 164px "Cormorant Garamond",Georgia,serif';g.fillText('Merry',415,220);g.fillText('Christmas',415,370);
g.fillStyle='#2e2015';g.font='500 50px "Cormorant Garamond",Georgia,serif';['May this night bring you warmth,','quiet joy, and the people you love.','Even the smallest light','can fill a whole room.'].forEach((t,i)=>g.fillText(t,415,480+i*68));
g.font='italic 500 52px "Cormorant Garamond",Georgia,serif';g.fillStyle='#6d141b';g.fillText('With all my heart',415,795);g.beginPath();g.arc(415,875,42,0,7);g.fill();g.strokeStyle='#a8434a';g.lineWidth=4;g.beginPath();g.arc(415,875,28,0,7);g.stroke();note.t.needsUpdate=true}
drawNote();document.fonts&&document.fonts.load('italic 500 52px "Cormorant Garamond"').then(drawNote,()=>{});
L_(CW+.14,CH+.14,.07,M('#8d6a2c',.35,.85),0,2.5+CH/2,.44);
const card=add(new THREE.PlaneGeometry(CW,CH),new THREE.MeshStandardMaterial({map:note.t,roughness:.9,emissive:0xffffff,emissiveMap:note.t,emissiveIntensity:0}),0,2.5+CH/2,.49,letter);

/* wall switch under the window */
const plate=box(.46,.55,.07,M('#d9d2c2',.35),WX-.6,1.57,-10.82),rocker=box(.2,.3,.08,M('#f1ecdf',.3),WX-.6,1.57,-10.76);rocker.rotation.x=.25;
/* foreground table and candle */
const TY=1.3,CZ=2.6;
const oak=tex(wood('#5c3218',6,1,1),.3,.05);
box(3,.14,1.6,oak,0,TY-.07,CZ);for(const x of[-1.3,1.3])for(const z of[-.7,.7])box(.13,TY-.1,.13,oak,x,(TY-.1)/2,CZ+z);
const brass=M('#a88443',.28,.95);
add(new THREE.CylinderGeometry(.36,.3,.06,40),brass,0,TY+.03,CZ);add(new THREE.TorusGeometry(.36,.025,10,48),brass,0,TY+.065,CZ).rotation.x=Math.PI/2;
/* wax: mottled ivory with light bleeding through the upper rim */
const waxTex=canvas(512,512,g=>{g.fillStyle='#e9e1cc';g.fillRect(0,0,512,512);for(let i=0;i<260;i++){const x=rnd(0,512),y=rnd(0,512),r=rnd(8,45),q=g.createRadialGradient(x,y,0,x,y,r),c=Math.random()<.5?'255,252,240':'196,180,148';q.addColorStop(0,`rgba(${c},.2)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<90;i++){g.strokeStyle='rgba(255,253,244,.22)';g.lineWidth=rnd(1,5);const x=rnd(0,512),y=rnd(0,512);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-7,7),y+40,x+rnd(-4,4),y+rnd(50,140));g.stroke()}}).t;
const waxU={glow:{value:0},topY:{value:2.5}};
function waxMat(o){const m=new THREE.MeshPhysicalMaterial(Object.assign({map:waxTex,bumpMap:waxTex,bumpScale:.006,roughness:.42,clearcoat:.3,clearcoatRoughness:.35,side:THREE.DoubleSide},o));m.onBeforeCompile=s=>{Object.assign(s.uniforms,waxU);s.vertexShader='varying float wy;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nwy=(modelMatrix*vec4(transformed,1.)).y;');s.fragmentShader='uniform float glow,topY;varying float wy;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.5,.44,.3)*diffuseColor.rgb*glow*exp(-max(0.,topY-wy)*6.5);')};return m}
const wax=waxMat();
const body=add(new THREE.CylinderGeometry(.175,.175,1,96,1,true,Math.PI/2),wax,0,0,CZ,S,false);
const cap=new THREE.Group();cap.position.z=CZ;S.add(cap);
/* one continuous surface: side wall, softly uneven rim, then the hollow around the wick */
const crown=new THREE.LatheGeometry([[.175,-.12],[.175,-.06],[.175,-.026],[.173,-.012],[.167,-.004],[.157,-.004],[.146,-.012],[.128,-.028],[.1,-.038],[.06,-.043],[.001,-.046]].map(([r,y])=>new THREE.Vector2(r,y)),96),cp=crown.attributes.position;
for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),a=Math.atan2(z,x);if(Math.hypot(x,z)>.14&&y>-.05)cp.setY(i,y+Math.sin(a*2+1)*.0045+Math.sin(a*5)*.002)}crown.computeVertexNormals();add(crown,wax,0,0,0,cap,false);
const base=add(new THREE.SphereGeometry(.2,48,12),wax,0,TY+.06,CZ,S,false);
/* runs of wax: thin neck, heavy rounded bead at the end, half sunk into the body */
const rimClip=new THREE.Plane(V(0,-1,0),3);R.localClippingEnabled=true;const dripWax=waxMat({clippingPlanes:[rimClip]});
const drips=[[.9,.42,1.8],[2.1,.24,3.4],[.3,.55,5.2],[2.6,.32,7.4],[1.5,.4,9.6],[5.9,.25,11.6]].map(([a,len,at])=>{const g=new THREE.ParametricBufferGeometry((u,v,o)=>{const bead=Math.exp(-(((u-.86)/.1)**2)),r=(.009+.004*Math.exp(-u*12)+.011*bead+.0015*Math.sin(u*23+a))*Math.sqrt(Math.max(0,1-Math.max(0,(u-.88)/.12)**2))*Math.sqrt(Math.min(1,u*5)),p=v*Math.PI*2,A=a+Math.sin(u*7+a)*.035,R_=.175+u*.005+Math.cos(p)*r*.75,w=Math.sin(p)*r;o.set(Math.cos(A)*R_-Math.sin(A)*w,-.022-u*len,Math.sin(A)*R_+Math.cos(A)*w)},40,14);const d=add(g,dripWax,0,TY+1,CZ,S,false);d.visible=false;Object.assign(d.userData,{len,at,y0:0});return d});
/* molten wax pool around the wick */
const poolMat=new THREE.MeshPhysicalMaterial({color:'#d8bd85',roughness:.08,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.82,emissive:col('#7a4610'),emissiveIntensity:0});
const pool=add(new THREE.CircleGeometry(.118,64),poolMat,0,-.033,0,cap,false);pool.rotation.x=-Math.PI/2;pool.visible=false;
const wickMat=M('#120a06',1,0,{emissive:col('#ff5a10'),emissiveIntensity:0});
add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,-.034,0),V(0,.005,0),V(.004,.03,0),V(.014,.046,0)]),16,.0055,8),wickMat,0,-.018,0,cap,false);
const flameMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},a:{value:0},w:{value:0}},
vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float t,a,w;varying vec2 v;void main(){float y=v.y;float x=v.x-.5-(sin(t*2.3)*.02+sin(y*6.-t*8.)*.012)*y*y*(1.+w*6.);float s=.17*sqrt(clamp((y-.04)/.24,0.,1.))*pow(clamp((.96-y)/.68,0.,1.),1.15);float d=abs(x)/max(s,.001);float f=(1.-smoothstep(.35,1.12,d))*smoothstep(.04,.1,y)*(1.-smoothstep(.72,.96,y)*.45);vec3 c=mix(vec3(1.,.97,.86),vec3(1.,.78,.36),smoothstep(.1,.85,d));c=mix(c,vec3(1.,.66,.24),smoothstep(.62,.95,y));float core=1.-smoothstep(.5,1.,length(vec2(x/.075,(y-.22)/.15)));c=mix(c,vec3(.6,.4,.16),core*.45);float blue=1.-smoothstep(.09,.23,y);c=mix(c,vec3(.13,.24,.72),blue);gl_FragColor=vec4(c,f*(1.-blue*.45)*a);}`});
const flame=add(new THREE.PlaneGeometry(.5,.62),flameMat,0,0,0,S,false);flame.receiveShadow=false;
const candle=new THREE.PointLight(0xffd3a1,0,26,2);candle.castShadow=true;candle.shadow.mapSize.set(1024,1024);candle.shadow.bias=-.002;candle.shadow.radius=4;S.add(candle);
const fill=new THREE.PointLight(0xffb46a,0,30,2);fill.position.set(0,6.5,-3);S.add(fill);
const amb=new THREE.AmbientLight(0x6a5648,0);S.add(amb);
const moon=new THREE.SpotLight(0x7f9fe0,0,18,.5,.8,1);moon.position.set(WX+1,6,-10.8);moon.target.position.set(0,0,-3);S.add(moon,moon.target);

/* soft particles: string-light halos, hand light and smoke */
S.updateMatrixWorld(true);const bp=[];S.traverse(o=>{if(o.material===bulb)bp.push(o.getWorldPosition(V(0,0,0)).sub(o.parent===tree?tree.position:V(0,0,0)))});
const dot=canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}).t;
const sprite=(c,add_)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:c,transparent:true,depthWrite:false,opacity:0,blending:add_?THREE.AdditiveBlending:THREE.NormalBlending}));S.add(s);return s};
const haloMat=new THREE.PointsMaterial({map:dot,color:0xffa84a,size:.2,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
tree.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(bp.slice(0,150)),haloMat));
const ember=sprite(0xffb060,true);ember.scale.setScalar(.22);ember.material.depthTest=false;
const aura=sprite(0xff9a38,true);
const hand=new THREE.PointLight(0xffc58a,1.1,5.5,2);S.add(hand);
const smoke=Array.from({length:40},()=>{const s=sprite(0x8a8682);s.userData.l=9;return s});

/* input */
const ptr={x:innerWidth/2,y:innerHeight*.38},ray=new THREE.Raycaster(),hitAt=V(0,3,0),goal=V(0,3,0);
const solids=S.children.filter(o=>o.isMesh&&o!==flame);
const proxy=new THREE.Mesh(new THREE.ConeGeometry(1.5,4.4,12),new THREE.MeshBasicMaterial());proxy.position.y=3;const hp=new THREE.Mesh(new THREE.BoxGeometry(3,5,.8),proxy.material);hp.position.set(0,2.5,0);hp.visible=false;letter.add(hp);proxy.visible=false;tree.add(proxy);solids.push(proxy,hp,card,plate);
let reading=false,on=false,darkUntil=0,handK=0,sw_=false,lamps=0,fp=-1,fire=0,fArmed=true;
function px(v){const q=v.clone().project(cam);return Math.hypot((q.x+1)/2*innerWidth-ptr.x,(1-q.y)/2*innerHeight-ptr.y)}
function flip(){sw_=!sw_;rocker.rotation.x=sw_?-.25:.25}
function move(e){if(!awake)return;if(on)hint.style.opacity=0;ptr.x=e.clientX;ptr.y=e.clientY-(e.pointerType==='touch'?46:0)}
addEventListener('pointermove',move);
addEventListener('pointerdown',e=>{if(!awake){if(e.timeStamp-tapT<400&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<40)wake(e);tapT=awake?-999:e.timeStamp;tapX=e.clientX;tapY=e.clientY;return}
if(e.timeStamp-tapT<400&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<40){tapT=-999;move(e);strike();return}tapT=e.timeStamp;tapX=e.clientX;tapY=e.clientY;move(e);ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);ptr.x=e.clientX;ptr.y=e.clientY;const near=px(plate.position)<34;move(e);if(near||px(plate.position)<34){flip();return}reading=!reading&&Math.max(level,fire)>.3&&ray.intersectObject(card).length>0});
addEventListener('keydown',e=>{if(!awake){if(e.key==='Enter'){wake();strike()}return}const d={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[e.key];if(d){ptr.x+=d[0];ptr.y+=d[1]}if(e.key==='Enter'){if(px(plate.position)<40)flip();else if(Math.max(level,fire)>.3&&(reading||px(card.getWorldPosition(V(0,0,0)))<80))reading=!reading;else strike()}});
let sp=1,awake=false,tapT=-999,tapX=0,tapY=0;
function wake(e){awake=true;R.domElement.style.opacity=1;hint.textContent='Carry your light to the candle.';if(e){ptr.x=e.clientX;ptr.y=e.clientY;strike()}}
/* the light is a match: one strike, about 4.5 s, used up once it lights something */
const MATCH=4500;let struck=0,snap=false;
function strike(){const now=performance.now();if(on||now<darkUntil)return;on=true;struck=now;snap=armed=fArmed=true;hint.style.opacity=0}
function douse(){on=false;handK=0}
function resize(){const a=innerWidth/innerHeight;R.setSize(innerWidth,innerHeight);cam.aspect=a;cam.fov=2*Math.atan(Math.max(.4,.42/a))*180/Math.PI;cam.position.set(0,3.7,9);cam.lookAt(0,2.55,-2);cam.updateProjectionMatrix();cam.updateMatrixWorld();sp=Math.min(1,Math.max(.4,(a-.3)/1.2));tree.position.set(-3.3-4.5*(sp-.4),0,-4);letter.position.set(3.45+4.25*(sp-.4),0,-4);letter.rotation.y=-.1-.2*sp}
addEventListener('resize',resize);resize();

/* candle life: 18 s burn, then 3.5 s of smoke and fading */
let lit=-1,armed=true,level=0,h=1.15,last=0,emit=0,since=0;
const home={p:card.position.clone(),q:card.quaternion.clone()};
function frame(ms){const t=ms/1000,dt=Math.min(.05,t-last);last=t;
const wick=V(0,TY+.06+h+.05,CZ),sw=wick.clone().project(cam),dist=Math.hypot((sw.x+1)/2*innerWidth-ptr.x,(1-sw.y)/2*innerHeight-ptr.y);
if(on&&ms-struck>MATCH){on=false;if(lit<0&&fp<0){hint.textContent='Double-tap to strike a new light.';hint.style.opacity=1}}
if(lit<0&&on&&armed&&dist<34){lit=t;since=0;douse()}
/* fireplace: strike a match on the logs; burns 45 s */
letter.updateMatrixWorld();const logs=px(letter.localToWorld(V(0,.7,.2)));
if(fp<0&&on&&fArmed&&logs<40){fp=t;fArmed=false;douse()}if(logs>90)fArmed=true;
let match=0;if(fp>=0){const f=t-fp;match=Math.max(0,1-f/.9);fire=Math.min(1,f/3.5)*Math.min(1,Math.max(0,(45-f)/6));if(f>=45){fp=-1;fire=0}}
const flick=1+Math.sin(t*11)*.06+Math.sin(t*23)*.04;
fireMat.uniforms.t.value=t;fireMat.uniforms.a.value=fire;blaze.scale.y=.45+.55*fire;blaze.position.y=.45+.68*blaze.scale.y;
fireLight.intensity=(fire*1.9+match*.8)*flick;bark.emissiveIntensity=fire*.9*flick;
sparks.material.opacity=fire;const sa=sparkGeo.attributes.position;for(let i=0;i<30;i++){let y=sa.getY(i)+dt*(.3+i%5*.12);sa.setY(i,y>1.75?.6:y)}sa.needsUpdate=true;
lamps=sw_?Math.min(1,lamps+dt*5):0;
if(dist>90)armed=true;
let age=lit<0?-1:t-lit,a=0,w=0,glow=0;
since+=dt;if(age>=0){const die=Math.max(0,(age-14.5)/3.5);
 h=1.15-.85*Math.min(1,age/18);
 if(age<18){w=Math.min(1,die);const n=Math.sin(t*7)*.018+Math.sin(t*17)*.01;const sput=die>0?(Math.sin(t*37)*Math.sin(t*17)>.3-die*.3?1-die*.8:1):1;const c=Math.min(1,age/2.4);a=(.12+.88*c*c*(3-2*c))*(1-die*.45)*sput;level=Math.max(0,a*(1+n));glow=.9}
 else{const k=(age-18)/3.5;level=Math.max(0,level-dt*.22);glow=Math.max(0,1-k);
  if(age<20.2&&(emit+=dt)>.06){emit=0;const s=smoke.find(s=>s.userData.l>3);if(s){s.userData.l=0;s.position.copy(wick)}}
  if(k>=1&&level<=0){lit=-1;armed=false;reading=false;level=0;glow=0;on=false;darkUntil=ms+2500;smoke.forEach(s=>{s.userData.l=9;s.material.opacity=0})}}}
else{level=0;h=1.15}
const soft=age>=18?Math.max(level,.3*(1-(age-18)/3.5)):level;
body.scale.y=h-.12;body.position.y=TY+.06+(h-.12)/2;cap.position.y=TY+.06+h;
const melt=(1.15-h)/.85;rimClip.constant=TY+.064+h;
drips.forEach(d=>{const u=d.userData;if(age<u.at){if(age<0){d.visible=false;u.y0=0}return}if(!u.y0){u.y0=TY+.06+h;d.position.y=u.y0}const k=Math.min(1,(age-u.at)/4),e=1-(1-k)**3;d.scale.y=Math.max(.04,Math.min(e,(u.y0-TY-.1)/u.len));d.visible=true});
const molten=age<0?0:age<18?Math.min(1,Math.max(0,(age-.8)/4)):Math.max(0,1-(age-18)/3);pool.visible=molten>0;pool.scale.setScalar(.35+.65*molten);poolMat.opacity=.82*molten;poolMat.emissiveIntensity=level*.35;
base.scale.set(1+melt*.35,.09+melt*.1,1+melt*.3);waxU.topY.value=TY+.06+h;waxU.glow.value=level*.32;
const catching=1+.22*Math.exp(-(((age-1.7)/.35)**2));const fs=a?(.25+.75*a)*catching*(1-w*.3)*.76:0,fy=fs*(1+Math.sin(t*19)*w*.3);flame.scale.set(fs,fy,1);flame.position.set(0,TY+.06+h-.022+.273*fy,CZ);flame.lookAt(cam.position.x,flame.position.y,cam.position.z);
flameMat.uniforms.t.value=t;flameMat.uniforms.a.value=a?1:0;flameMat.uniforms.w.value=w;
aura.position.set(0,flame.position.y-.03,CZ+.01);aura.scale.set(.5*fs+.01,.7*fs+.01,1);aura.material.opacity=level*.2;
candle.position.set(Math.sin(t*7)*.012,wick.y+.24,CZ+Math.sin(t*9)*.012);candle.intensity=level*2.1;
fill.intensity=soft*.55;amb.intensity=soft*.28;treeLight.intensity=lamps*1.3;bulb.emissiveIntensity=lamps*2.4;haloMat.opacity=lamps*.55;moon.intensity=soft*.5;
wickMat.emissiveIntensity=a?.12:glow*glow*1.4;card.material.emissiveIntensity=Math.max(soft,fire)*(reading?.3:.1);
for(const s of smoke){const u=s.userData;if((u.l+=dt)<3){s.position.y+=dt*.55;s.position.x+=Math.sin(u.l*3+s.id)*dt*.16*u.l;s.scale.setScalar(.025+u.l*.15);s.material.opacity=.22*(1-u.l/3)*glow}else s.material.opacity=0}
ray.setFromCamera({x:ptr.x/innerWidth*2-1,y:1-ptr.y/innerHeight*2},cam);
const hit=ray.intersectObjects(solids)[0];
if(hit)goal.copy(hit.point).addScaledVector(ray.ray.direction,-.8);
hitAt.lerp(goal,snap?1:Math.min(1,dt*14));snap=false;hand.position.copy(hitAt);const left=on?Math.min(1,(MATCH-(ms-struck))/1200):0;handK=on?Math.min(1,handK+dt*5):Math.max(0,handK-dt*4);hand.intensity=handK*(on?.35+.65*left:1)*(1.05+Math.sin(t*11)*.06);
ember.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction,3);ember.material.opacity=.85*handK*(on?.35+.65*left:1)*(match?0:1);if(match){ember.material.opacity=match;ember.position.copy(letter.localToWorld(V(0,.7,.6)))}ember.material.depthTest=false;if(lit>=0&&dist<90)ember.material.opacity=0;ember.scale.set(.06,.1,1);
/* tap the card to hold it up and read it */
letter.updateMatrixWorld();
let pos=home.p,rot=home.q,sc=1;
if(reading){const d=4,hh=Math.tan(cam.fov*Math.PI/360)*d,ww=hh*cam.aspect;sc=Math.min(ww*1.85/CW,hh*1.5/CH);pos=letter.worldToLocal(V(0,0,-d).applyMatrix4(cam.matrixWorld));rot=letter.quaternion.clone().invert().multiply(cam.quaternion)}
const e=Math.min(1,dt*6);card.position.lerp(pos,e);card.quaternion.slerp(rot,e);card.scale.setScalar(card.scale.x+(sc-card.scale.x)*e);
const seen=Math.max(0,1-hitAt.distanceTo(V(WX,WY,-10.4))/3.5);
skyMat.color.setScalar(Math.max(soft,fire*.75,seen*.45*handK));
if(soft>0||fire>0||seen>0)drawSky(t,since);
R.render(S,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
