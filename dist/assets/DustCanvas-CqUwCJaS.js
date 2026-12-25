import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{_ as t,a as n,b as r,c as i,f as a,i as o,o as c,s}from"./three-vendor-Cmmd_4aK.js";import{o as l,r as u,s as d}from"./motion-vendor-kmz6RLWp.js";import{C,i as p,n as m,r as h,w,x}from"./index-DMHfG833.js";import{t as v}from"./useSceneTimer-Bk4kPAq9.js";var y=e(d(),1),b=l(),_=Math.PI*2,S=(e=1,t=0)=>t+Math.random()*(e-t);function f(e,t){let n=new Float32Array(e*3);for(let r=0;r<e;r++)n.set(t(r,e),r*3);return n}function g(e,{x:t=0,y:n=0,z:r=0,s:i=1,rx:a=0,ry:o=0,rz:c=0}){let[s,l,u,d,C,p]=[Math.cos(a),Math.sin(a),Math.cos(o),Math.sin(o),Math.cos(c),Math.sin(c)];for(let a=0;a<e.length;a+=3){let[o,c,m]=[e[a]*i,e[a+1]*i,e[a+2]*i];[c,m]=[c*s-m*l,c*l+m*s],[o,m]=[o*u+m*d,-o*d+m*u],[o,c]=[o*C-c*p,o*p+c*C],e[a]=o+t,e[a+1]=c+n,e[a+2]=m+r}return e}var T=(e,t)=>f(e,()=>[S(t*.75,-t*.75),S(5.5,-5.5),S(2,-5)]),E=e=>f(e,e=>{let t=e%2?1:-1,n=Math.random(),r=Math.floor(Math.random()*5),i=Math.random(),a=S(1,-1);n<.62?(a=-.86+Math.round(Math.random()*13)*(1.72/13),i=.1+i*(.8-Math.round(a*40)%3*.07)):n<.78?a=a>0?1:-1:n<.86&&(i=1);let o=.62*Math.sin(Math.PI*i**.62)*(1-.25*i);return[t*i*2.35,o-(n<.62?0:r*.055)+S(.02,-.02),-a*1.55]}),D=e=>f(e,t=>{let n=t/e,r=()=>S(.018,-.018);if(n<.26){let e=S(_);return[Math.cos(e)*2.3+r(),Math.sin(e)*2.3+r(),r()]}if(n<.38){let e=S(_);return[Math.cos(e)*2.08+r(),Math.sin(e)*2.08+r(),r()]}if(n<.46){let e=Math.floor(S(72))/72*_,t=S(2.26,2.12);return[Math.cos(e)*t,Math.sin(e)*t,0]}if(n<.62){let e=Math.random()<.5?1:-1,t=Math.floor(S(9)),n=-Math.PI/2+e*(.28+t*.2),r=S(1),i=Math.sin(Math.PI*r)*.09*S(1,-1),a=n+e*.75,o=Math.cos(n)*1.62,c=Math.sin(n)*1.62;return[o+Math.cos(a)*r*.42-Math.sin(a)*i,c+Math.sin(a)*r*.42+Math.cos(a)*i,0]}let i=()=>S(.085,-.085),a=Math.random();if(n<.7)return[-.68+a*1.36,.92+i(),r()];if(n<.78)return[-.68+a*1.36,.44+i(),r()];if(n<.9){let e=Math.PI/2-a*Math.PI,t=.48+i();return[-.02+Math.cos(e)*t*1.05,.44+Math.sin(e)*t,r()]}return n<.93?[-.68+a*.7,-.04+i(),r()]:[-.5+a*.98+i(),-.04-a*1.05,r()]}),O=(e,t)=>f(e,e=>{if(e%5==0)return[S(t*.7,-t*.7),S(5,-5),S(1,-5)];let n=S(_),r=e%3,i=[3.05,3.5,4.25][r]+(Math.random()+Math.random()-1)*[.12,.3,.6][r];return[Math.cos(n)*i,Math.sin(n)*i,S(.5,-.5)-1]}),k=e=>f(e,e=>{let t=e%6,n=1.2+t*1.25,r=Math.random()<.6,i=r?Math.random()<.5?.36:-.36:S(.36,-.36),a=r?S(n):Math.random()<.6?n:S(n);return[-3+t*1.15+i,-4.2+a,S(.36,-.36)]}),A=(e,t)=>f(e,()=>{let e=S(t*.85,-t*.85),n=S(3,-9);return[e,-3+Math.sin(e*.8)*.35+Math.cos(n*.9+e*.3)*.4,n]});function j(e,t,n,r){switch(e){case`book`:return g(E(t),{y:r?.55:.7,s:Math.min(1,n/6),rx:.78});case`emblem`:return g(D(t),{y:.95,s:Math.min(.92,n/6)});case`halo`:return g(O(t,n),{x:r?n*.235:0,y:r?0:1.2,s:r?1:.62});case`bars`:return g(k(t),{x:r?n*.16:0,y:r?0:.6,z:-2,s:r?1.15:.7,ry:-.35});case`wave`:return A(t,n);default:return T(t,n)}}var M=`
  attribute vec3 aTo;
  attribute vec3 aSeed;
  uniform float uMix, uTime, uSize, uFlow;
  uniform vec2 uMouse;
  varying float vGlow;
  varying float vTone;
  void main() {
    vTone = fract(aSeed.z * 7.31);
    float m = smoothstep(0., 1., clamp(uMix * 1.45 - aSeed.x * .45, 0., 1.));
    vec3 p = mix(position, aTo, m);
    float mid = sin(m * 3.14159);
    p += mid * vec3(sin(aSeed.y * 40.), cos(aSeed.z * 40.), sin(aSeed.x * 40.)) * .7;
    p += .035 * vec3(sin(uTime * .6 + aSeed.y * 30.), cos(uTime * .5 + aSeed.z * 30.), 0.);
    p.y += uFlow * (.15 + aSeed.z * .85);
    vec2 d = p.xy - uMouse;
    float l = length(d);
    p.xy += normalize(d + .0001) * .5 * smoothstep(1.5, 0., l);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.55 + aSeed.y * aSeed.y * 1.7) * (10. / -mv.z);
    vGlow = .45 + .55 * sin(uTime * (.8 + aSeed.z * 1.6) + aSeed.x * 60.);
  }
`,N=`
  uniform float uOpacity;
  varying float vGlow;
  varying float vTone;
  void main() {
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d);
    a *= a;
    vec3 c = vTone < .5 ? vec3(1., .56, .2) : vTone < .78 ? vec3(.36, .67, 1.) : vTone < .9 ? vec3(1., .8, .3) : vec3(1.);
    gl_FragColor = vec4(mix(c * .8, mix(c, vec3(1.), .3), vGlow), a * uOpacity * (.45 + vGlow * .55));
  }
`;function P({count:e}){let{viewport:o,gl:l}=c(),d=y.useRef(null),_=y.useRef(o),S=v();_.current=o;let{geometry:f,material:g}=y.useMemo(()=>{let n=new i,a=j(`scatter`,e,14,!0),o=Float32Array.from({length:e*3},Math.random);return n.setAttribute(`position`,new s(a,3)),n.setAttribute(`aTo`,new s(a.slice(),3)),n.setAttribute(`aSeed`,new s(o,3)),{geometry:n,material:new t({vertexShader:M,fragmentShader:N,transparent:!0,depthWrite:!1,blending:2,uniforms:{uMix:{value:1},uTime:{value:0},uOpacity:{value:0},uFlow:{value:0},uSize:{value:5},uMouse:{value:new r(99,99)}}})}},[e]);return y.useEffect(()=>{let t=`scatter`,n=f.attributes.position,r=f.attributes.aTo,i=f.attributes.aSeed,a=(a,o)=>{t=a;let c=g.uniforms.uMix.value;for(let t=0;t<e;t++){let e=Math.min(1,Math.max(0,c*1.45-i.array[t*3]*.45)),a=e*e*(3-2*e);for(let e=t*3;e<t*3+3;e++)n.array[e]+=(r.array[e]-n.array[e])*a}r.array.set(j(a,e,_.current.width,C())),n.needsUpdate=!0,r.needsUpdate=!0,u.fromTo(g.uniforms.uMix,{value:0},{value:1,duration:w?.01:o,ease:`power2.inOut`,overwrite:!0})},o=e=>{e.shape!==t&&a(e.shape,e.duration??1.5),u.to(g.uniforms.uOpacity,{value:e.opacity,duration:.7,ease:`power1.out`,overwrite:!0})};m.listeners.add(o),o(m),p({ready:!0});let c=window.innerWidth,s=()=>{window.innerWidth!==c&&(c=window.innerWidth,a(t,.7))};return window.addEventListener(`resize`,s),()=>{m.listeners.delete(o),window.removeEventListener(`resize`,s)}},[f,g,e]),y.useEffect(()=>()=>{f.dispose(),g.dispose()},[f,g]),n(()=>{S.update();let e=Math.min(S.getDelta(),.05),t=d.current;if(!t)return;let n=g.uniforms;t.visible=n.uOpacity.value>.01,w||(n.uTime.value=n.uTime.value+e),n.uSize.value=4.6*l.getPixelRatio();let r=1-Math.exp(-e*6),i=a.clamp(x()*.02,-1.6,1.6);n.uFlow.value=n.uFlow.value+(i-n.uFlow.value)*r;let o=n.uMouse.value;o.x+=(h.x*_.current.width*.5-o.x)*r,o.y+=((h.active?h.y*_.current.height*.5:99)-o.y)*r,t.rotation.y+=(h.x*.06-t.rotation.y)*r*.5}),b.jsx(`points`,{ref:d,geometry:f,material:g,frustumCulled:!1})}function F(){let e=C()?9e3:3800;return b.jsx(o,{camera:{position:[0,0,10],fov:45},dpr:[1,1.5],gl:{antialias:!1,alpha:!0,powerPreference:`high-performance`},style:{pointerEvents:`none`},children:b.jsx(P,{count:e})})}export{F as default};