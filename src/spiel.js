import * as T from 'three';
import {PI,TAU,sin,cos,min,max,sqrt,abs,floor,round,hypot,clamp,smooth,mix,damp,vec,scene,camera,renderer,state,random,pad, pointer,run,held,tap,stats,$,setText,sound,ambience,impact,moment,finish,flash,view,net,project,mmss} from './engine.js';
import {group,mesh,mat,unlit,box,rod,disc,torus,orb,loft,span,grid,glow,world,bake,noiseMap} from './art.js';
import {rain,stormSky} from './weather.js';
import {sparks} from './knight.js';
import {mitt} from './cab.js';
import {person} from './people.js';

const rng=random(481),iron=mat(0x263343,{metalness:.59,roughness:.36}),rust=mat(0x9e442a,{metalness:.37,roughness:.42}),
  brass=mat(0xe38b31,{metalness:.34,roughness:.32}),rubber=mat(0x0e1520),steel=mat(0x798795,{roughness:.26,metalness:.38});
const bulb=unlit(0xffdb82,{toneMapped:false}),hot=unlit(0xff8133,{toneMapped:false});
const grips=[],scars=[],windows=[],arms=[],bolts=[],darts=[],rigs=[];
const mirror=new T.WebGLRenderTarget(596,337),otherView=new T.PerspectiveCamera(),pixel=new T.Vector2();
let lights,sea,flooring,shower,tower,lamp,search,beam,runoff,flare,barrel,leftHand,handle,fx,person2;
let people,clock,strength,won,surge,thunder,damage,aimX,aimY,reply,lastReply,fresh;
const mastZ=-29;
function water(){
  const m=new T.ShaderMaterial({side:T.DoubleSide,
    uniforms:{churn:{value:noiseMap(256,415)},time:{value:0},crest:{value:-130},bright:{value:0}},
    vertexShader:`uniform float time,crest;
    varying vec3 pos;
    varying float foam;
    void main(){
      vec3 p=position;
      float wave=sin(p.x*.31+1.17*time+p.z*.33)*.71+cos(p.x*.14-p.z*.44+1.25*time)*1.44+sin(p.z*.82-time*2.)*.46;
      float peak=exp(-pow(abs(p.z-crest+.56*sin(p.x*1.52))*.208,2.));
      p.y=wave+peak*8.;
      foam=smoothstep(1.76,2.4,wave)*.71+peak*.91;
      pos=(modelMatrix*vec4(p,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
    fragmentShader:`uniform float time,bright;
    varying vec3 pos;
    varying float foam;
    uniform sampler2D churn;
    void main(){
      vec3 norm=normalize(cross(dFdx(pos),dFdy(pos)));
      vec3 aim=normalize(pos-cameraPosition);
      vec3 refl=reflect(aim,norm);
      vec2 drift=pos.xz*.052+vec2(time*.03,-time*.24);
      float chop=texture2D(churn,drift).r+.47*texture2D(churn,drift*4.3).r;
      float spark=pow(max(0.,dot(refl,normalize(vec3(-.2,.7,-.35)))),8.)*.31;
      vec3 col=vec3(.004,.012,.021)+vec3(.106,.21,.37)*(spark+.045*chop+bright*.29);
      float rim=pow(1.-abs(dot(aim,norm)),3.);
      col+=vec3(.019,.12,.17)*foam+vec3(.041,.107,.166)*rim*(.6+chop);
      col+=vec3(.56,.74,.92)*smoothstep(.67,1.24,foam*.81+chop*.69);
      gl_FragColor=vec4(mix(col,vec3(.074,.131,.205),smoothstep(32.,118.,length(pos-cameraPosition))),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  return mesh(scene,grid(178,168,(u,v)=>[224*(u-.5),0,191*(.28-v)]),m,0,-4,0,false);
}
function wet(){
  const noise=noiseMap(256,714);
  const m=new T.ShaderMaterial({
    uniforms:{reflection:{value:mirror.texture},screen:{value:pixel},noise:{value:noise},time:{value:0},bright:{value:0}},
    vertexShader:`varying vec3 v;
    void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec3 v;
    uniform sampler2D reflection,noise;uniform vec2 screen;uniform float time,bright;
    void main(){
      vec2 uv=gl_FragCoord.xy/screen;
      uv.y=1.-uv.y;
      float wet=texture2D(noise,v.xz*.034).r;
      float bolts=texture2D(noise,vec2(v.x*.14,v.z*.26+time*.027)).r;
      vec2 delta=(vec2(bolts,wet)-.5)*vec2(.014,.062);
      vec3 lit=texture2D(reflection,uv+delta).rgb;
      lit+=texture2D(reflection,uv+delta*1.68).rgb;
      vec2 edge=abs(fract(v.xz/vec2(2.4,1.63))-.5);
      float tile=1.-smoothstep(.486,.499,max(edge.x,edge.y));
      float line=1.-smoothstep(.05,.08,abs(abs(v.x)-2.84));
      float warn=(1.-smoothstep(.19,.21,abs(v.z+6.6)))*step(.5,fract((v.x+v.z)*.92));
      vec3 color=mix(vec3(.029,.044,.061),vec3(.42,.242,.051),max(warn,line))*tile;
      color*=.67+wet*.38+bright*1.4;
      color+=lit*(.164+.32*wet)*tile;
      color+=vec3(.12,.15,.18)*smoothstep(.474,.493,edge.y)*tile;
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const o=mesh(scene,new T.PlaneGeometry(19.2,17),m,0,0,.7,false);o.rotation.x=-PI/2;return o;
}
function platform(){
  flooring=wet();
  const base=group();
  // Die Fläche bei y = 0 muss für die untere Spiegelkamera frei bleiben.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const z=8-i*3;
      disc(base,rust,.09,1.37,s*9.39,.685,z,8);
      for(const h of [.46,1.25])rod(base,h>.7?brass:steel,vec(s*9.39,h,z),vec(s*9.39,h,z-3),.054);
      if(i%2===1){
        disc(base,iron,.12,3.8,s*9.06,1.9,z,10);
        disc(base,rubber,.386,.134,s*9.06,3.96,z);
        disc(base,bulb,.202,.43,s*9.06,3.67,z);
        glow(base,0xff8829,4.4,4.4,s*9.06,3.65,z,.88);
        const point=new T.PointLight(0xff8c32,68,13,1.77);point.position.set(s*8.6,3.6,z);scene.add(point);
      }
    }
    for(const z of [-6.4,1.34,8]){
      disc(base,rust,.59,12,s*8,-6,z);
      for(let j=0;j<4;j++)disc(base,brass,.648,.24,s*8,-.72-j*1.4,z);
    }
    const pylon=group(base,s*8.67,0,-7.3);
    for(const x of [-.68,.68]){
      rod(pylon,rust,vec(x,0,0),vec(x,12.58,0),.16);
      for(let j=0;j<9;j++)rod(pylon,steel,vec(x,j*1.32,0),vec(-x,(j+1)*1.32,0),.047);
    }
    rod(pylon,iron,vec(s*.74,12,0),vec(s*6.58,16,-7),.26);
    for(const z of [-6.87,1.8,5.4]){
      const x=s*(z>3?1.87:4.83);
      grips.push({x,z});
      for(const k of [-.71,.71]){
        disc(base,iron,.113,1.13,x+k,.57,z);
        disc(base,brass,.19,.16,x+k,.082,z);
        disc(base,bulb,.13,.142,x+k,1.019,z);
      }
      rod(base,brass,vec(x-.79,1.13,z),vec(x+.79,1.13,z),.088);
      for(let j=-4;j<=4;j+=2)rod(base,rubber,vec(x+j*.129,1.13,z),vec(x+j*.129+.103,1.13,z),.09);
      glow(base,0xf89e32,2.8,.66,x,1.13,z,.64);
    }
    for(let j=0;j<3;j++){
      const x=s*(8.44-.48*j);
      rod(base,j===1?rust:iron,vec(x,.246,-6.8),vec(x,.246,8.86),.21);
      for(let k=0;k<8;k++)rod(base,steel,vec(x,.246,-6.8+k*2),vec(x,.246,-6.65+k*2),.233,9);
    }
  }
  for(const x of [-2.3,0,2.3]){
    disc(base,rust,.074,.34,x,.17,-7.52);
    glow(base,0xff4928,2.2,1.1,x,.4,-7.52,.47);disc(base,hot,.123,.14,x,.4,-7.52);
  }
  for(let i=0;i<24;i++){
    const x=rng(-8,8),z=rng(-7,8);
    disc(base,iron,.056,.031,x,.013,z,6);
  }
  bake(base);
  const split=unlit(0x040608),ember=unlit(0xfd5719);
  for(let i=0;i<14;i++){
    const patch=group();let a=vec((i%2?1:-1)*4.18,.026,-2.83);
    for(let n=0;n<9;n++){
      const b=vec(clamp(a.x+rng(-1.22,1.22),-7,7),.027,a.z+rng(-.79,1.21));
      rod(patch,split,a,b,.031,5);
      if(n%2===0)rod(patch,ember,a.clone().setY(.058),b.clone().setY(.058),.009,4);
      a=b;
    }
    bake(patch);patch.scale.y=.74;scars.push(patch);
  }
}
function render(){
  renderer.getDrawingBufferSize(pixel);
  otherView.projectionMatrix.copy(camera.projectionMatrix);
  otherView.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  otherView.position.copy(camera.position);otherView.position.y*=-1;
  otherView.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,camera.rotation.order);
  flooring.visible=barrel.visible=sea.visible=false;
  renderer.setRenderTarget(mirror);renderer.render(scene,otherView);
  renderer.setRenderTarget(null);
  flooring.visible=barrel.visible=sea.visible=true;renderer.render(scene,camera);
}

const grit=noiseMap(192,119);
const stones=[0x485568,0x7d7773,0x858990,0x606574,0x9b816d].map(color=>mat(color,{roughness:.692,bumpScale:.215,bumpMap:grit}));
function segment(r){
  const bone=group();
  loft(bone,stones[1],[[-.52,0],[-.48,r*.66],[-.37,r*.9],[-.16,r],[.22,r*.89],[.41,r*.72],[.49,r*.56],[.526,0]],13);
  for(let i=0;i<8;i++){
    const a=TAU*i/8,y=rng(-.077,.077);
    const plate=loft(bone,stones[i%5],[[-.39,.14,.12],[-.31,r*.36,.44],[.12,r*.42,.54],[.31,.53,.27],[.37,0]],6,r*.81*sin(a),y,r*.81*cos(a));plate.rotation.y=a;
  }
  for(let i=0;i<11;i++){
    const a=TAU*(i+.33)/11;
    const seam=loft(bone,stones[(i*3)%5],[[-.27,.13,.25],[-.18,.41,.42],[.082,.514,.43],[.176,.3,.28]],6,r*.92*sin(a),0,r*.92*cos(a));
    seam.rotation.y=a;
  }
  for(const [j,l] of [[-.31,1.08],[.17,1.155],[.326,1.02]]){
    disc(bone,rust,l*r,.065,0,j,0,20);
    for(let i=0;i<11;i++)orb(bone,steel,.17,.011,.16,r*l*sin(i/11*TAU),j,r*l*cos(i/11*TAU),6);
  }
  bake(bone);return bone;
}
function fist(s){
  const hand=group();
  loft(hand,stones[1],[[-2,0],[-1.67,1.63,1.3],[-.24,2.44,1.7],[.78,2.18,1.5],[1.29,1.52,1.29],[1.64,.98,.85],[1.74,0]],12);
  for(let i=0;i<4;i++){
    const t=i-1.5;
    const finger=loft(hand,stones[(i+2)%5],[[-2.28,0],[-2.11,.48,.733],[-.99,.623,.793],[-.146,.552,.676],[.073,.49,.5],[.4,0]],9,t*1.14,.28*abs(t),1.2-.119*t*t);
    finger.rotation.x=.256;
    orb(hand,rust,.55,.42,.49,t*1.14,-.38+.23*abs(t),1.43,8);
  }
  const thumb=orb(hand,stones[4],.89,1.45,.87,-s*1.85,.13,1.17,10);thumb.rotation.z=-s*.91;
  torus(hand,iron,1.74,.19,0,1.13,0).rotation.x=PI/2;
  bake(hand);return hand;
}
function beacon(){
  tower=group(scene,0,0,mastZ);
  const fixed=group(tower);
  const radius=y=>5.96-.128*y;
  loft(fixed,stones[0],[[-12,8],[-1,6.42],[0,5.63],[19,3.17],[19.71,3.23]],32);
  for(let j=0;j<20;j++){
    const r=radius(j),n=round(r*2.9);
    for(let i=0;i<n;i++){
      const a=TAU*(i+.48*(j%2))/n,rad=r+rng(-.071,.103);
      const stone=new T.CylinderGeometry(rad-.117,rad,.962,4,1,false,a,TAU/n-.013);
      const tile=mesh(fixed,stone,j>=10&&j<13?rust:stones[floor(rng(0,5))],0,j+.5,0);
      tile.material.side=T.DoubleSide;
    }
  }
  for(const y of [0,1.14,8.65,10,12.96,17.87,18.3,19.36]){
    disc(fixed,rust,radius(y)+.29,.21,0,y,0,32);
    for(let i=0;i<22;i++){
      const a=i/22*TAU;
      orb(fixed,steel,.16,.135,.16,(radius(y)+.27)*sin(a),y,(radius(y)+.27)*cos(a),7);
    }
  }
  for(let i=0;i<17;i++){
    const y=i*1.05;rod(fixed,iron,vec(-radius(y)-.34,y,.16),vec(-radius(y)-.34,y,1.2),.086);
  }
  for(const s of [-1,1]){
    for(const z of [.08,1.23])rod(fixed,rust,vec(-6.48,-1,z),vec(-3.85,19,z),.106);
    for(let i=0;i<3;i++){
      const y=4.23+i*5.49,r=radius(y),x=s*(2.19-i*.292),z=sqrt(r*r-x*x);
      const frame=group(tower,x,y,z);frame.rotation.y=Math.asin(x/r);
      const shell=group(frame);
      box(shell,iron,2.43,2.95,.44,0,0,.1);
      const glass=unlit(0xffc45d,{toneMapped:false});
      box(shell,glass,1.945,2.37,.46,0,.036,.237);
      for(const f of [-1,1]){
        box(shell,rust,.16,2.97,.59,1.119*f,0,.19);
        box(shell,steel,2.38,.124,.65,0,1.38*f,.18);
      }
      box(shell,iron,.108,2.41,.2,0,0,.476);box(shell,iron,1.93,.105,.2,0,.14,.476);
      if(i===2)box(shell,iron,2.86,.34,.92,0,1.5,.2).rotation.z=s*.235;
      const light=glow(frame,0xff8623,6.5,7.27,0,0,1.17,.92);
      windows.push({frame,glass,light,hp:5,pos:vec(),pulse:0});
    }
    const shoulder=vec(s*5,12.64,.53);
    orb(fixed,iron,2.78,3.06,2.65,...shoulder.toArray(),13);
    const joint=disc(fixed,rust,2.62,1,s*6.32,12.91,.73,16);joint.rotation.z=PI/2;
    const upper=segment(2.07),lower=segment(1.86),elbow=orb(scene,iron,2.16,2.25,2.08,0,0,0,12);
    arms.push({s,upper,lower,elbow,hand:fist(s)});
  }
  disc(fixed,iron,4.96,.79,0,19.38,0,32);
  for(let i=0;i<19;i++){
    const a=i/19*TAU;
    disc(fixed,rust,.076,1.59,4.69*sin(a),20.31,4.69*cos(a),7);
  }
  torus(fixed,brass,4.68,.083,0,21.02,0,37).rotation.x=PI/2;
  disc(fixed,iron,3.04,3.89,0,21.6,0,23);
  for(let i=0;i<15;i++){
    const a=i/15*TAU;
    const slit=box(fixed,bulb,.91,2.5,.26,3.09*sin(a),21.69,3.09*cos(a));slit.rotation.y=a;
    rod(fixed,rust,vec(3.47*sin(a),19.6,3.47*cos(a)),vec(3.47*sin(a),23.67,3.47*cos(a)),.141);
  }
  disc(fixed,rust,3.94,.459,0,23.58,0,18);
  loft(fixed,rust,[[23.73,3.99],[24.49,3.65],[25.31,2.73],[26.01,1.42],[26.32,.56],[26.57,0]],18);
  disc(fixed,iron,.139,3.53,0,27.23,0,10);
  orb(fixed,hot,.3,.3,.3,0,28.96,0,8);glow(tower,0xff4a13,2.9,2.9,0,29,0,.96);
  bake(fixed);
  lamp=group(tower,0,21.73,0);
  disc(lamp,iron,1.52,2.03,0,0,3.54,24).rotation.x=PI/2;
  disc(lamp,bulb,1.19,.26,0,0,4.63,24).rotation.x=PI/2;
  glow(lamp,0xffb351,9.43,9.43,0,0,4.88,.96);
  const shaft=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float axial,edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        axial=uv.y;edge=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying float axial,edge;
      void main(){gl_FragColor=vec4(1.,.836,.5,smoothstep(.002,.67,edge)*.164*axial); }`});
  beam=mesh(lamp,new T.CylinderGeometry(.87,9.44,57,32,14,true),shaft,0,0,33.05,false);
  beam.rotation.x=-PI/2;
  search=new T.SpotLight(0xffc579,1296,62,.184,.91,1.84);lamp.add(search);search.position.z=4.64;
  search.target=group(lamp,0,0,43);
  const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(126*6),3);
  g.setAttribute('position',a.setUsage(T.DynamicDrawUsage));
  const trails=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,opacity:.31,color:0xbfd9ec,depthWrite:false}));
  trails.frustumCulled=false;tower.add(trails);
  runoff=t=>{
    for(let i=0;i<126;i++){
      const f=i*2.4,y=18.9-((t*(3+i%5)+i*7.9)%22),end=y-.54-i%8*.25;
      a.setXYZ(2*i,(radius(y)+.31)*sin(f),y,(radius(y)+.31)*cos(f));
      a.setXYZ(2*i+1,(radius(end)+.33)*sin(f),end,(radius(end)+.32)*cos(f));
    }
    a.needsUpdate=true;
  };
}

function lightning(x,y,z){
  const tree=group(scene,x,y,z),paths=group(tree);
  const frost=unlit(0xeeffff,{fog:false,toneMapped:false});
  function branch(o,dx,r,n){
    let a=o;
    for(let i=0;i<n;i++){
      const b=vec(a.x+dx+rng(-2.87,2.87),a.y-rng(.61,3.8),a.z+rng(-.83,.83));
      rod(paths,frost,a,b,r,5);
      if(r>.09&&i%5===1)branch(b,rng(-2.6,2.6),.037,7);
      a=b;
    }
  }
  branch(vec(),-.6,.132,32);bake(paths);glow(tree,0x748fff,45,75,-7,-24,2,.75);
  bolts.push(tree);
}
function flareGun(){
  camera.near=.023;
  barrel=group(camera);
  const weapon=group(barrel);
  const grip=mitt(weapon);grip.position.set(.053,-.075,.126);grip.rotation.x=.312;grip.rotation.z=-.66;
  grip.scale.setScalar(1.09);
  leftHand=mitt(barrel,-1);leftHand.position.set(-.057,-.083,-.18);leftHand.rotation.z=.31;leftHand.rotation.y=-.55;leftHand.scale.setScalar(1.124);
  for(const glove of [grip,leftHand]){
    glove.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.material.roughness=.235});
    for(let i=0;i<27;i++)orb(glove,steel,.0021,.00114,rng(.002,.006),rng(-.042,.042),rng(.037,.045),rng(-.011,.092),5);
    bake(glove);
  }
  rod(weapon,rubber,vec(.024,-.174,.166),vec(0,0,.084),.043,9);
  for(const [z,r,l,m] of [[-.072,.066,.52,rust],[.156,.073,.102,iron],[-.273,.069,.118,iron],[-.321,.072,.062,brass],[-.346,.058,.031,iron],[.237,.044,.08,rubber]]){
    disc(weapon,m,r,l,0,0,z,18).rotation.x=PI/2;
  }
  for(let i=0;i<5;i++)torus(weapon,i%2?steel:iron,.066,.0073,0,0,-.17+i*.026);
  for(let i=0;i<7;i++)rod(weapon,brass,vec(.024,-.062-i*.014,.102),vec(.025,-.062-i*.014,.167),.008,6);
  torus(weapon,brass,.038,.006,0,0,.277);
  disc(weapon,steel,.033,.01,0,0,.279,16).rotation.x=PI/2;
  for(let i=-1;i<=1;i++)box(weapon,iron,.047,.004,.006,0,.011*i,.286);
  for(const s of [-1,1])box(weapon,brass,.012,.06,.153,s*.064,0,.025);
  box(weapon,iron,.054,.03,.095,0,.074,.148);
  for(const s of [-1,1])box(weapon,bulb,.008,.017,.031,s*.016,.09,.171);
  box(weapon,iron,.013,.046,.023,0,.084,-.314);
  box(weapon,hot,.011,.022,.021,0,.112,-.314);
  bake(weapon);
  flare=glow(barrel,0xff6822,1.14,1.14,0,.02,-.43);
  handle=group(barrel,-.298,-.092,-.198);
  rod(handle,brass,vec(-.55,0,0),vec(.247,0,0),.031,11);
  for(let i=-6;i<=2;i++)rod(handle,rubber,vec(i*.091,0,0),vec(i*.091+.041,0,0),.032,12);
  for(const s of [-.54,.223])rod(handle,iron,vec(s,0,0),vec(s,-.73,0),.033,9);
  bake(handle);
  const warm=new T.PointLight(0xffcb81,.47,1.8);warm.position.set(-.16,.27,.12);camera.add(warm);
}
function setup(){
  stats(['shell','Plattform'],['broken','Fenster'],['tide','Welle'],['hold','Griff']);
  lights=world({top:'#071222',ground:'#0f172b',horizon:'#51627c',ambient:'#c1dfff',light:'#addbff',
    sun:[-28,31,16],shadow:35,map:1024,density:.0121,fog:'#1c3852',hemi:1.17,reflect:.9,power:2.08,glow:0,far:240,exposure:1.09,skyPaint(c,w,h){stormSky(c,w,h);c.fillStyle="#0a31485c";c.fillRect(0,0,w,h)}});
  lights.follow(0,5,-12);
  lightning(31,60,-54);lightning(-16,55,-61);
  for(const [x,z] of [[-43,-52],[37,-47],[62,-76]]){
    const rig=group(scene,x,-.36,z);
    box(rig,iron,14,1.52,12);
    for(const s of [-1,1]){
      disc(rig,iron,.91,12,s*5.61,-6,3.8);
      rod(rig,rust,vec(-2+s*1.3,1,0),vec(-2+s*.26,12,0),.33);
      for(let j=0;j<7;j++){
        rod(rig,iron,vec(-2+s*(1.3-.14*j),1+j*1.3,0),vec(-2-s*(1.3-.14*j),2.3+j*1.3,0),.126);
        box(rig,bulb,.597,.52,.7,j*2-6,.91,6);
      }
    }
    const signal=glow(rig,0xff4626,4.3,4.1,-2,12.11,0,.98);
    rigs.push(signal);bake(rig);
  }
  sea=water();platform();beacon();flareGun();
  shower=rain(2050,{wind:21,fall:27,extent:25,length:1.12,opacity:.264});
  fx=sparks(0xffb136,236);
  for(let j=0;j<2;j++){
    const root=group();orb(root,bulb,.171,.171,.171);
    glow(root,0xff6623,3.6,3.6,0,0,0,.94);
    const tail=disc(scene,hot,.065,1,0,0,0,8);
    darts.push({root,tail});
  }
  person2=person(scene,{shirt:0xff7d20,pants:0x154252,helmet:0xfce07b,gloves:0x161b29,sleeve:true});
}

const fields=['x','z','dx','dz','walk','run','grip','alive','fired','target','u','v','ox','oy','oz','ex','ey','ez','assist','aspect','hit'];
const me=()=>people[net.guest?1:0];
const focus=()=>me().alive?me():people.find(p=>p.alive)||me();
const broken=()=>windows.filter(w=>!w.hp).length;
const position=p=>vec(p.x,1.77-.58*p.grip+sin(p.walk)*.046,p.z);
const gaze=p=>vec(.18*p.x,8.75-p.grip*1.73,mastZ);
const fov=p=>71+5.9*p.run+(p.aspect<.84?14:0);
const onLine=p=>grips.some(g=>hypot(g.x-p.x,g.z-p.z)<1.86);
const phase=()=>clock%3600;
const life=14;
function reset(){
  strength=life;clock=won=thunder=damage=0;fx.clear();
  aimX=aimY=0;fresh=-110;reply=Array(9).fill(0);lastReply='';
  for(const w of windows){w.hp=5;w.pulse=0}
  people=Array.from({length:net.active?2:1},(_,i)=>{
    const a=Object.fromEntries(fields.map(k=>[k,0]));
    return Object.assign(a,{x:i?1.87:-1.87,z:4.19,aspect:camera.aspect,alive:1,target:-1});
  });
  person2.root.visible=net.active;
  updateTower();
}
function updateTower(){
  const t=clock/60,intro=state.phase==='intro';
  const risen=intro?.89:smooth(.54,1.86,t)*(1-smooth(0,141,won));
  const sway=sin(t*.583)*.25;
  tower.position.set(sway,-10.51+10.55*risen+.2*sin(t*1.19),mastZ);
  tower.rotation.set(.052*sin(t*.4),.117*cos(.72*t),.046*sin(.81*t)+smooth(0,166,won)*.63);
  const a=smooth(.74,1.81,t);
  lamp.rotation.y=intro?-1.27:mix(-1.86,.24*sin(t*.964),a);
  lamp.rotation.x=mix(.02,.569,a);
  tower.updateMatrixWorld(true);
  for(const w of windows)w.frame.localToWorld(w.pos.set(0,0,.62));
  const c=clock%540,side=floor(clock/540)%2;
  for(const [i,l] of arms.entries()){
    const s=l.s,wind=side===i?smooth(336,438,c)*(1-smooth(461,508,c)):0;
    const slam=side===i?smooth(459,498,c)*(1-smooth(508,539,c)):0;
    const rise=risen*(intro?(s>0?1:.27):s>0?1-smooth(2.46,4,t):0);
    const lift=max(wind,rise)*(1-slam),r=tower.position.y;
    const joint=tower.localToWorld(vec(5.3*s,12.72,.52));
    const elbow=vec(s*(10.3+1.23*sin(t+.6*i)-slam*1.73),6.2+r+lift*9.61+sin(t*.84+i)*1.12,-22+slam*6);
    const hand=vec(s*(10.82+2.52*lift-6.57*slam),r+1.06+19.12*lift+cos(t+3*i)*.59+.83*slam,-16.3-3.91*lift+13.15*slam);
    span(l.upper,joint,elbow);span(l.lower,elbow,hand);
    l.elbow.position.copy(elbow);l.hand.position.copy(hand);
    l.hand.rotation.set(-.31-.7*lift+.98*slam,s*.241,-s*.35*lift);
  }
  thunder=max(smooth(73,79,clock)*(1-smooth(104,121,clock))*(.68+.32*cos(clock*.477)),
    c>424&&c<446?sin((c-424)/22*PI):0);
}
function input(){
  const x=Number(held('KeyD'))-Number(held('KeyA'))||pad.x;
  const z=Number(held('KeyS'))-Number(held('KeyW'))||-pad.y;
  if(pointer.moved||pointer.down){
    aimX=pointer.x;aimY=pointer.y;
  }
  aimX=clamp(aimX+(Number(held('ArrowRight'))-Number(held('ArrowLeft')))*.014,-1,1);
  aimY=clamp(aimY+(Number(held('ArrowUp'))-Number(held('ArrowDown')))*.017,-1,1);
  return [x,z,+(held('ShiftLeft','ShiftRight')||hypot(pad.x,pad.y)>.9),
    +held('KeyE'),+(held('KeyJ','Space')||tap('KeyJ','Space')),+held('KeyQ'),aimX,aimY,clamp(camera.aspect,.18,7)];
}
const probe=new T.PerspectiveCamera(),sight=new T.Raycaster(),sphere=new T.Sphere(vec(),1.42);
function aim(p,i){
  if(p.assist){
    const choices=i?windows.slice().reverse():windows;
    const target=choices.find(w=>w.hp>0);
    if(target)return {id:windows.indexOf(target),point:target.pos.clone()};
  }
  probe.position.copy(position(p));probe.lookAt(gaze(p));probe.aspect=p.aspect;probe.fov=fov(p);
  probe.updateProjectionMatrix();probe.updateMatrixWorld();
  sight.setFromCamera({x:p.u,y:p.v},probe);
  const impact=vec();
  for(const [id,w] of windows.entries())if(w.hp>0){
    sphere.center.copy(w.pos);
    if(sight.ray.intersectSphere(sphere,impact))return {id,point:w.pos.clone()};
  }
  return {id:-1,point:sight.ray.at(32,impact)};
}
function shoot(p,i){
  const origin=position(p),{id,point}=aim(p,i);
  p.target=id;p.fired=86;
  p.ox=origin.x+.15;p.oy=origin.y-.14;p.oz=p.z-.79;
  [p.ex,p.ey,p.ez]=point.toArray();
  sound(1605,103,.41,.69);sound(212,68,.49,.42,'triangle');impact(.2);
}
function step(p,i,cmd){
  if(!p.alive)return;
  const [x,z,sprint,grab,fire,assist,u,v,aspect]=cmd;
  p.u=u;p.v=v;p.assist=assist;p.aspect=aspect;
  p.grip=+(grab&&onLine(p));
  const d=hypot(x,z),pace=p.grip?0:(sprint?6.6:3.38)/max(1,d);
  p.dx=damp(p.dx,x*pace,15,1/60);p.dz=damp(p.dz,z*pace,15,1/60);
  p.x=clamp(p.x+p.dx/60,-7.11,7.11);p.z=clamp(p.z+p.dz/60,-6.8,8.3);
  const speed=hypot(p.dx,p.dz);p.walk+=speed*.039;p.run=smooth(2,6,speed);
  if(speed>.3&&p.walk%(2*PI)<speed*.039)sound(439,95,.124,.23);
  if(p.fired>0&&--p.fired===51){
    const target=windows[p.target];
    if(target&&target.hp){
      target.hp--;target.pulse=29;p.hit++;
      sound(1735,314,.34,.52);sound(target.hp?478:1321,171,.47,.23,'triangle');
      fx.emit(target.pos,1.63);
      if(!target.hp)flash('Glas gebrochen   ·   '+broken()+' / 6',1.18);
    }else sound(513,127,.22,.33);
  }
  if(fire&&!p.fired&&!p.grip&&clock>111)shoot(p,i);
}
function tick(){
  clock++;updateTower();
  if(won){
    won++;
    if(won>154)finish(true,'Licht aus','Alle sechs Fenster sind zerbrochen. Die Plattform hält mit '+round(strength/life*100)+' %.');
    return;
  }
  if(clock===78||clock%540===427){sound(234,18,2.351,.94);sound(76,18,1.3,.51,'sine');impact(.59)}
  if(clock>=84&&clock<=108)moment('erwachen',.05);
  if(clock%540===498){
    strength--;damage=31;sound(513,33,1.292,.94);sound(116,22,.736,.62,'sine');impact(.94);
    fx.emit(arms[floor(clock/540)%2].hand.position,2.45);
    if(!strength){finish(false,'Die Plattform bricht','Triff die sechs leuchtenden Fenster, bevor der Turm das Deck zerlegt.');return}
  }
  if(damage)damage--;
  for(const w of windows)w.pulse=max(w.pulse-1,0);
  for(let i=0;i<people.length;i++)step(people[i],i,!i?input():clock-fresh<51?reply:[0,0,0,0,0,0,0,0,1.6]);
  if(broken()===6){won=1;impact(.8);sound(871,22,2.71,1);return}
  if(phase()===3060){flash('Brecher voraus   ·   Am gelben Griff E halten',3.3);sound(191,225,2.131,.23,'square')}
  if(phase()===3510)sound(1810,312,2.72,.9);
  if(!phase()){
    impact(.66);
    for(const p of people)if(!p.grip)p.alive=0;
    if(!people.some(p=>p.alive)){finish(false,'Über Bord','Die Welle kommt jede Minute. Laufe zum gelben Griff und halte dich mit E fest.');return}
    flash('Die Welle ist durch',2.2);
  }
}

function read(){
  return [clock,strength,won,damage,...windows.flatMap(w=>[w.hp,w.pulse]),...people.flatMap(p=>fields.map(k=>p[k]))].map(x=>round(x*10000)/10000);
}
function valid(a){
  return a.length===16+fields.length*2&&a.every(x=>abs(x)<1e5)&&a[0]>=0&&a[0]<=7560&&a[1]>=0&&a[1]<=life
    &&a.slice(4,16).every((x,i)=>Number.isInteger(x)&&x>=0&&x<=(i%2?29:5))
    &&[16,16+fields.length].every(i=>abs(a[i])<=7.12&&abs(a[i+1])<=8.31&&[0,1].includes(a[i+7])&&a[i+8]>=0&&a[i+8]<=86
      &&Number.isInteger(a[i+9])&&a[i+9]>=-1&&a[i+9]<6&&a[i+19]>=.18&&a[i+19]<=7);
}
function apply(a){
  const before=clock,lost=strength>a[1];
  [clock,strength,won,damage]=a;
  let k=4;
  for(const w of windows){
    if(w.hp>a[k]){fx.emit(w.pos,1.52);sound(1456,426,.4,.32)}
    w.hp=a[k++];w.pulse=a[k++];
  }
  for(const p of people){
    const was=p.fired;
    for(const f of fields)p[f]=a[k++];
    if(p.fired>was){sound(1605,103,.41,.61);impact(.13)}
  }
  updateTower();
  if(lost){impact(.91);sound(631,44,1,.9)}
  if(before<78&&clock>=78)sound(216,18,2.1,.84);
  if(before%3600<3060&&phase()>=3060)flash('Brecher voraus   ·   Am gelben Griff E halten',3.3);
}
const duo={
  shared:true,about:'Zwei Personen auf demselben Deck. Die Fenster und die Plattform teilt ihr. Vor der Welle muss sich jeder selbst am gelben Griff sichern.',
  summary:v=>v.slice(4,16).filter((x,i)=>i%2===0&&!x).length+' von 6 Fenstern zerstört. Die Plattform hat noch '+round(v[1]/life*100)+' %.',
  outcome:(won,v)=>won?'Licht aus':v[1]?'Über Bord':'Die Plattform bricht',
  badge:()=>{const p=people[net.guest?0:1];return 'Team · '+(!p.alive?'über Bord':p.grip?'gesichert':p.hit+' Treffer')},
  control(){
    const a=input(),s=a.join(',');
    if(s!==lastReply||state.frame%9===1){net.send(a);lastReply=s}
  },
  sync(){if(net.host&&clock%3===0)net.send(read())},
  read,acceptEnd:valid,final:(_,v)=>apply(v),
  accept:v=>net.guest?valid(v):v.length===9&&v.slice(0,8).every(x=>abs(x)<=1)&&v.slice(2,6).every(x=>x===0||x===1)&&v[8]>=.18&&v[8]<=7,
  receive(v){if(net.guest)apply(v);else{reply=v;fresh=clock}}
};
function dart(p,i){
  const {root,tail}=darts[i];
  root.visible=tail.visible=p.fired>51;
  if(!root.visible)return;
  const from=vec(p.ox,p.oy,p.oz),to=vec(p.ex,p.ey,p.ez),f=(86-p.fired)/35;
  const path=t=>{const h=from.clone().lerp(to,t);h.y+=.846*4*t*(1-t);return h};
  root.position.copy(path(f));
  span(tail,root.position,path(max(.001,f-.124)),.057);
}
function partner(p){
  person2.root.visible=!!(p&&p.alive);
  if(!person2.root.visible)return;
  person2.root.position.set(p.x,0,p.z);person2.root.rotation.y=PI;
  const stride=sin(p.walk*.5)*clamp(hypot(p.dx,p.dz)/4);
  const a=p.grip?.54:.91;
  person2.pose(vec(0,a,0),.21,0,0,s=>[
    vec(.12*s,a*.53,.22+.1*stride*s),vec(.148*s,.074,s*stride*.34),
    vec(s*.3,a+.18,.22),vec(s*.127,a+.36,.531)
  ]);
}
function draw(dt){
  const t=clock/60,p=focus(),intro=state.phase==='intro';
  const w=phase();
  const crest=w>3090?4.4-(3600-w)*.117:w<90&&clock>0&&clock>=3600?4.4+w*.38:-165;
  sea.material.uniforms.crest.value=crest;
  for(const o of [sea,flooring]){
    o.material.uniforms.time.value=t;o.material.uniforms.bright.value=thunder;
  }
  lights.sunlight.intensity=2.16+thunder*6.92;
  lights.air.intensity=1.1+thunder*3.1;
  scene.backgroundIntensity=1+thunder*2.7;
  for(const [i,b] of bolts.entries())b.visible=i===floor(clock/540)%2&&thunder>.18;
  for(const w of windows){
    w.light.visible=!!w.hp;
    w.light.material.opacity=.86*w.hp/5+.32*sin(t*4.83)**2+w.pulse/36;
    w.glass.color.set(!w.hp?0x0b1219:w.pulse>18?0xfffeeb:w.hp<=2?0xff6627:0xffcb62);
  }
  search.intensity=won?0:1942;beam.visible=!won;
  runoff(t);fx.tick(dt);
  const eye=position(p),look=gaze(p);
  if(intro&&camera.aspect>1){eye.set(-5.4,1.53,4.69);look.set(-11.64,8,mastZ)}
  view(eye,look,fov(p),dt,27,.013*sin(t*.71)+damage*.0019*sin(22*t));
  shower(t);
  partner(net.active&&p===me()?people[net.guest?0:1]:null);
  for(const [i,d] of darts.entries()){
    if(i<people.length)dart(people[i],i);else d.root.visible=d.tail.visible=false;
  }
  const hit=clamp((p.fired-64)/22),compact=camera.aspect<.9;
  const target=aim(p,people.indexOf(p)),aimPos=project(target.point);
  const dx=clamp((aimPos.x/state.width-.5)*2,-1,1),dy=clamp((aimPos.y/state.height-.5)*2,-1,1);
  barrel.position.set((compact?.115:.215)+sin(p.walk*.5)*.021,-.192+cos(p.walk)*.014-p.grip*.065,-.617+hit*.082);
  barrel.rotation.set(.061-dy*.54+hit*.184,(compact?.15:.295)-dx*.63,-.127+.047*cos(p.walk),'YXZ');
  handle.visible=!!p.grip;
  leftHand.position.x=p.grip?-.299:-.09;
  leftHand.position.y=p.grip?-.054:-.083;
  for(const [i,patch] of scars.entries())patch.visible=i<life-strength;
  leftHand.rotation.z=p.grip?.036:.51;
  flare.material.opacity=clamp((p.fired-78)/8);
  for(const [i,s] of rigs.entries())s.material.opacity=.59+.42*sin(t*4.76+i);
  const surge=w>3390||w<74&&clock>=3600;
  ambience(surge?1707:891,surge?.521:.274,61+3.16*sin(t),.037);
  setText('#shell',round(strength/life*100)+' %');setText('#broken',broken()+' / 6');setText('#tide',mmss((3600-w)/60));
  setText('#hold',p.grip?'Fest':onLine(p)?'Bereit':'Suchen');
  $('#hold').dataset.shots=String(me().hit);
}
function overlay(c,w,h){
  if(state.phase!=='playing'||won)return;
  const p=focus(),target=aim(p,people.indexOf(p));
  c.save();
  c.shadowBlur=6;c.shadowColor='#03121c';c.font='bold 14px system-ui';c.textAlign='center';
  if(!me().alive){
    c.fillStyle='#ffcf80';c.fillText('Über Bord   ·   Du schaust zu',w/2,h*.275);
  }
  if(phase()>3060){
    c.fillStyle=p.grip?'#aafac8':'#ffd78b';c.fillText(p.grip?'Gesichert':onLine(p)?'E   ·   Festhalten':'Zu den gelben Griffen',w/2,h*.678);
    if(!p.grip)for(const g of grips){
      const o=project(vec(g.x,1.45,g.z));
      if(o.visible){c.beginPath();c.arc(o.x,o.y,13,0,TAU);c.strokeStyle='#ffdf67';c.lineWidth=2;c.stroke()}
    }
  }
  if(!p.grip){
    const aimPoint=p.assist?project(target.point):{x:(1+p.u)*.5*w,y:(1-p.v)*.5*h};
    c.translate(aimPoint.x,aimPoint.y);
    c.strokeStyle=c.fillStyle=target.id<0?'#f0ffff':'#9dffd6';
    c.lineWidth=1.8;c.beginPath();c.arc(0,0,16,-PI*.5,TAU*(1-p.fired/86)-PI*.5);c.stroke();
    for(let i=0;i<4;i++){c.fillRect(8,-1,6,2);c.rotate(PI/2)}
    c.fillRect(-1.5,-1.5,3,3);
    if(target.id>=0)for(let k=0;k<windows[target.id].hp;k++)c.fillRect(-13+k*6,22,4,4);
  }
  c.restore();
}
run({id:'brandungswacht',duo,title:'Brandungs\nwacht',over:'Plattform 08   /   Nachtschicht',start:'An Deck',
  text:'Der Leuchtturm hebt den Arm. Schieß seine sechs Fenster ein, bevor er die Plattform zertrümmert.',
  aside:'Alle 60 Sekunden rollt eine Welle übers Deck. Halte dich mit E an einem gelben Griff fest.',
  controls:[['WASD','Gehen'],['Maus / Pfeile','Zielen'],['J / Klick','Feuern'],['Q halten','Zielhilfe'],['E halten','Am gelben Griff festhalten'],['Umschalt','Rennen']],
  phone:'Links laufen, rechts auf ein Fenster tippen. Vor der Welle am gelben Griff „Halt“ halten.',
  actions:[['KeyE','Halt','E'],['KeyQ','Zielhilfe','Q'],['KeyJ','Feuer','J']],
  mouseKey:'KeyJ',setup,reset,tick,draw,overlay,render});
