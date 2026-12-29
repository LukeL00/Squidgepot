// All toy drawing. One material shader serves the jar (flat rings that use baked surface directions) and the squeeze table (a real mesh).
const HEX = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const MAT = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+3.)*.3+vn(p*4.3+7.)*.15;}
vec3 hue(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
float softbox(vec2 p,vec2 c,vec2 s){vec2 d=abs(p-c)-s;return 1.-smoothstep(-.02,.05,length(max(d,0.))+min(max(d.x,d.y),0.));}
// alb paint, alt second colour, n surface direction, V towards the eye, q place on the toy, face premultiplied
vec4 toy(vec3 alb,vec3 alt,vec3 n,vec3 V,vec2 q,vec4 face,int fin,float ao,float T){
  if(fin==7||fin==9){float sc=fin==7?5.6:11.;vec2 g=q*sc,c=floor(g),o=fract(g)-.5,ce=(vec2(h21(c+2.),h21(c+6.))-.5)*.3;vec2 dv=(o-ce)/(fin==7?.46:.52);float r=dot(dv,dv),m=1.-smoothstep(.75,1.,r),h=h21(c+4.);
    n=normalize(n+vec3(dv,0.)*m*(fin==7?.5+ao*.6:.85));vec3 b=fin==7?mix(mix(alt,vec3(1),.25),mix(alb,hue(h*2.),.45),step(.45,h)):mix(alb,mix(alt,vec3(1),.4),step(.6,h)*.8);alb=mix(fin==7?alb*.8:alb*.62,b,m);}
  vec3 L=normalize(vec3(-.5,.8,.62)),H=normalize(L+V);float nv=max(dot(n,V),0.),nl=dot(n,L),a=1.,gloss=.55,emit=0.;
  float d=clamp((nl+.5)/1.5,0.,1.),fr=pow(1.-nv,3.);vec3 add=vec3(0);
  if(fin==0){gloss=.38;alb*=.97+.06*vn(q*60.);}
  if(fin==3){vec2 w=q*1.7+vec2(fbm(q*1.6+4.),fbm(q*1.6+9.))*2.6;float s=sin(w.x*3.4+w.y*2.2);vec3 b=mix(alb,alt,smoothstep(-.15,.25,s));alb=mix(b,vec3(1),smoothstep(.86,.97,s)*.8);gloss=.8;}
  if(fin==2){float bk=0.;vec2 bq=q+n.xy*-.16;
    for(int k=0;k<2;k++){float sc=k==0?3.6:5.2;vec2 g=bq*sc+float(k)*4.3,c=floor(g),o=fract(g)-.5;float r=h21(c+float(k)*9.);vec2 ce=(vec2(h21(c+3.),h21(c+8.))-.5)*.5;float R=.16+.12*r,dd=length(o-ce);
      if(r>.35){float m=1.-smoothstep(R-.05,R,dd);vec3 bc=mix(alt,mix(hue(r*3.),vec3(1),.35),.45)*(.7+.6*clamp(.5-dot(o-ce,vec2(.6,-.8))/R*.5,0.,1.));alb=mix(alb,bc,m*.85);bk=max(bk,m);}}
    a=mix(.74,.95,max(fr,bk));emit=.28+.3*clamp(-nl+.35,0.,1.);gloss=1.;}
  if(fin==4){emit=.55+.12*sin(T*2.);add+=alb*pow(1.-nv,2.)*.8;vec2 g=q*7.,c=floor(g);float r=h21(c);if(r>.72)add+=vec3(1)*(1.-smoothstep(.03,.13,length(fract(g)-.5)))*(.5+.5*sin(T*3.+r*40.));gloss=.3;}
  if(fin==5){vec3 ir=hue(nv*1.1+q.x*.22+q.y*.3+T*.03);alb=mix(mix(alb,vec3(1),.42),ir,.32);add+=ir*fr*.6;gloss=.9;}
  if(fin==6){float e=.5+.5*sin((n.y*2.3+n.x*1.1)*3.1+.6);alb=mix(vec3(.72,.38,.06),vec3(1.,.83,.34),e);alb=mix(alb,vec3(1.,.96,.75),smoothstep(.75,1.,e)*.7);gloss=1.;}
  if(fin==7)gloss=1.;if(fin==9)gloss=.16;
  if(fin==8){alb=mix(alb,alb*alb*1.1,.35)+.06*sin(q.y*9.+fbm(q*2.3)*9.);a=mix(.8,.97,fr);emit=.2;gloss=1.25;vec2 g=(q+n.xy*-.1)*4.6,c=floor(g);float r=h21(c+5.);float dd=length(fract(g)-.5);if(r>.7)add+=vec3(1)*(smoothstep(.2,.16,dd)-smoothstep(.15,.08,dd))*.35;}
  if(fin==10){alb=mix(alb,vec3(1.,.94,.68),.34);alb*=.965+.07*vn(vec2(q.x*3.+fbm(q*1.3)*2.,q.y*17.));gloss=.5;emit=.12;}
  if(fin==11){float m=smoothstep(.6,.78,vn(q*21.))+.7*smoothstep(.62,.8,vn(q*37.+9.));alb=mix(mix(alb,vec3(1),.12),alb*alb*.7,min(m,1.)*.55);gloss=.04;}
  if(fin==12){vec2 b=q+n.xy*-.2;float w=sin(b.x*5.+fbm(b*2.+T*.35)*7.+T*.8)*sin(b.y*6.+fbm(b*2.3-T*.3)*6.);alb=mix(alb,vec3(.55,.85,1.),.22);alb+=smoothstep(.55,.95,w)*.32;a=mix(.6,.95,fr);emit=.3;gloss=1.35;
    vec2 g=(b+vec2(0.,-T*.09))*4.,c=floor(g);float r=h21(c+2.),dd=length(fract(g)-.5+(vec2(r,h21(c+7.))-.5)*.4);if(r>.72)add+=vec3(1)*(smoothstep(.14,.11,dd)-smoothstep(.1,.05,dd))*.5;}
  if(fin==13){vec2 g=q*8.5,c=floor(g),o=fract(g)-.5;float r=h21(c+1.),r2=h21(c+5.);o=mat2(cos(r*6.),-sin(r*6.),sin(r*6.),cos(r*6.))*(o+(vec2(r,r2)-.5)*.3);float bx=max(abs(o.x),abs(o.y)*1.4),m=(1.-smoothstep(.2,.27,bx))*step(.25,r2);alb=mix(alb,mix(hue(r2*5.),vec3(1),.3),m);n=normalize(n+vec3(o*1.6,0.)*m*.5);float tw=pow(max(0.,sin(T*2.4+r*60.)),14.);add+=vec3(1.,.95,.8)*m*tw*.7;gloss=.9;}
  if(fin==20){float e=abs(fbm(q*2.6+3.)-.5),e2=abs(fbm(q*4.1+11.)-.5);alb=mix(alb,vec3(.66,.88,1.),.62);alb=mix(alb,vec3(1),smoothstep(.035,.0,e)*.9+smoothstep(.02,0.,e2)*.5);gloss=1.2;emit=.25;add+=vec3(.5,.75,1.)*fr*.6;}
  vec3 deep=alb*alb*vec3(.66,.5,.66)+alb*vec3(.14,.1,.16);
  vec3 c=mix(deep,alb*vec3(1.07,1.04,1.),smoothstep(0.,.95,d));
  c=c*(1.-face.a)+face.rgb*(.66+.38*d);
  c=mix(c,alb*(1.-face.a)+face.rgb,emit);
  c*=1.-.5*ao;
  c+=alb*max(-n.y,0.)*vec3(.1,.16,.18)*(1.-ao);
  c+=mix(alb,vec3(1),.55)*fr*.34*(1.-ao*.7);
  if(fin==1)for(int k=0;k<2;k++){float s=k==0?19.:31.;vec2 g=q*s+float(k)*7.,ce=floor(g);float r=h21(ce),t=pow(max(0.,sin(T*1.6+r*50.+(n.x*7.+n.y*9.)*(1.+r))),6.);float m=1.-smoothstep(.12,.42,length(fract(g)-.5+(r-.5)*.3));c+=mix(mix(alt,vec3(1),.5),hue(r*7.),.45)*m*(t*1.3+.12);}
  vec3 R=reflect(-V,n);vec2 e=R.xy/(1.+max(R.z,-.6));
  float sp=softbox(e,vec2(-.36,.47),vec2(.13,.085))+softbox(e,vec2(-.1,.52),vec2(.03,.07))*.7;
  c+=vec3(1.,.98,.94)*(sp*gloss*.75+pow(max(dot(n,H),0.),26.)*.26*gloss)*(1.-ao*.6);
  c+=add;return vec4(c,a);}
`;
class Painter {
  constructor(canvas) {
    const g = this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' });
    this.ok = !!g; if (!g) return; this.canvas = canvas; this.setup();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n' + s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u };
  }
  setup() {
    const g = this.g, N = this.N = 22; this.map = new Map(); this.tick = 0; this.bigId = '';
    const arr = (S, layers) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.texStorage3D(g.TEXTURE_2D_ARRAY, Math.floor(Math.log2(S)) + 1, g.RGBA8, S, S, layers); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.CLAMP_TO_EDGE); return t; };
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // room for 22 toys at a time in the jar pictures, and one large, sharp picture for the squeeze table
    this.pat = arr(512, N); this.face = arr(320, N * 3); this.nrm = arr(512, N); this.pat1 = arr(1024, 1); this.face1 = arr(1024, 3);
    this.mesh = this.prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 q;layout(location=3)in float o;uniform mat4 VP;out vec3 P,NN,Q;out float O;void main(){P=p;NN=n;Q=q;O=o;gl_Position=VP*vec4(p,1);}`,
      MAT + `in vec3 P,NN,Q;in float O;uniform vec3 eye,alt;uniform int fin,bake,cap;uniform vec4 back,cut;uniform vec3 skin,inn;uniform float lay,mood,T;uniform sampler2DArray pat,fac;out vec4 C;
      void main(){if(cut.w>.5&&dot(Q,cut.xyz)<0.)discard;vec3 n=normalize(NN);if(cap==1){vec3 al=mix(inn*(.94+.1*vn(Q.xy*9.)),vec3(1),.12*step(.8,vn(Q.xy*24.)));al=mix(al,skin,smoothstep(.9,.925,O));C=toy(al,alt,n,normalize(eye-P),Q.xy,vec4(0),fin,0.,T);C.rgb*=C.a;return;}if(bake==1){C=vec4(n*.5+.5,1);return;}vec2 u=Q.xy/3.+.5;vec4 f=texture(fac,vec3(u,lay*3.+mood))*smoothstep(.02,.2,Q.z);vec3 al=texture(pat,vec3(u,lay)).rgb;al=mix(al,back.rgb,back.a*smoothstep(.12,-.12,Q.z)*smoothstep(-.62,-.5,Q.y));C=toy(al,alt,n,normalize(eye-P),Q.xy+vec2(Q.z*.31,0.)*step(Q.z,0.),f,fin,clamp(O,0.,1.),T);C.rgb*=C.a;}`);
    this.ring = this.prog(`layout(location=0)in vec4 p;layout(location=1)in vec4 m;layout(location=2)in vec4 k;layout(location=3)in vec2 e;uniform vec4 view;uniform vec2 off;out vec2 q,E;flat out vec4 M,K;void main(){q=p.zw;E=e;M=m;K=k;gl_Position=vec4((p.xy+off-view.xy)*view.zw,0,1);}`,
      MAT + `in vec2 q,E;flat in vec4 M,K;uniform vec3 alts[${N}];uniform sampler2DArray pat,fac,nrm;uniform float T,shadow;out vec4 C;
      void main(){float fw=fwidth(E.x),cov=clamp((1.-E.x)/max(fw,1e-4),0.,1.);if(shadow>0.){float s=smoothstep(1.,.72,E.x);C=vec4(0.,.12,.16,1)*shadow*s;return;}
      vec2 u=q/3.+.5;vec3 n=texture(nrm,vec3(q*.985/3.+.5,K.x)).xyz*2.-1.;n=normalize(vec3(M.x*n.x+M.y*n.y,M.z*n.x+M.w*n.y,max(n.z,.12)));
      vec4 f=texture(fac,vec3(u,K.x*3.+K.z));C=toy(texture(pat,vec3(u,K.x)).rgb,alts[int(K.x+.5)],n,vec3(0,0,1),q,f,int(K.y+.5),E.y,T);C.rgb+=K.w*vec3(.5);C.a*=cov;C.rgb*=C.a;}`);
    this.floor = this.prog(`layout(location=0)in vec2 p;uniform mat4 VP;uniform vec4 s;out vec2 u;void main(){u=p;gl_Position=VP*vec4(p.x*s.x+s.z,s.y,p.y*s.w,1);}`, `in vec2 u;uniform float k;out vec4 C;void main(){float d=length(u);C=vec4(.28,.05,.2,1)*pow(max(0.,1.-d),1.4)*k;}`);
    // surface directions of every toy, seen from the front
    const fb = this.fb = g.createFramebuffer(), rb = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, 512, 512); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
    g.useProgram(this.mesh.p); this.units(this.mesh);
    this.vao3 = g.createVertexArray(); this.buf3 = [0, 1, 2, 3, 4].map(() => g.createBuffer()); g.bindVertexArray(this.vao3);
    [3, 3, 3, 1].forEach((n, i) => { g.bindBuffer(g.ARRAY_BUFFER, this.buf3[i]); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 0, 0); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.buf3[4]);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.useProgram(this.ring.p); this.units(this.ring);
    this.vao2 = g.createVertexArray(); g.bindVertexArray(this.vao2); this.buf2 = g.createBuffer(); this.ix2 = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.buf2); [[4, 0], [4, 16], [4, 32], [2, 48]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 56, o); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ix2);
    this.vaoF = g.createVertexArray(); g.bindVertexArray(this.vaoF); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
    this.v = new Float32Array(14 * 16000); this.i = new Uint32Array(120000); this.icons = {};
  }
  put(tex, l, c) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, tex); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, l, c.width, c.height, 1, g.RGBA, g.UNSIGNED_BYTE, c); }
  // Which layer holds this toy? If none does, paint it over the one that was used longest ago.
  slot(id) {
    const m = this.map, e = m.get(id); if (e) { e.at = ++this.tick; return e.l; }
    let l = m.size; if (l >= this.N) { let o = null; for (const [k, v] of m) if (o === null || v.at < m.get(o).at) o = k; l = m.get(o).l; m.delete(o); } m.set(id, { l, at: ++this.tick });
    const g = this.g, was = g.getParameter(g.FRAMEBUFFER_BINDING), vp = g.getParameter(g.VIEWPORT); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.put(this.pat, l, paintPattern(id, 512)); g.generateMipmap(g.TEXTURE_2D_ARRAY); for (let k = 0; k < 3; k++) this.put(this.face, l * 3 + k, paintFace(id, k, 320)); g.generateMipmap(g.TEXTURE_2D_ARRAY);
    // surface directions, seen from the front. The picture being drawn into must not be bound for reading, or the light goes flat.
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, this.nrm, 0, l); g.viewport(0, 0, 512, 512); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(.5, .5, .56, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.useProgram(this.mesh.p); g.uniform1i(this.mesh.u.bake, 1); const s = 1 / 1.5, t = toyMesh(id, 5); g.uniformMatrix4fv(this.mesh.u.VP, false, [s, 0, 0, 0, 0, s, 0, 0, 0, 0, -.3, 0, 0, 0, 0, 1]); g.bindVertexArray(this.vao3); this.fill(t.p, t.n, t.p, null, t.idx); g.drawElements(g.TRIANGLES, t.idx.length, g.UNSIGNED_SHORT, 0); g.uniform1i(this.mesh.u.bake, 0); delete meshes[id + '_5'];
    g.bindFramebuffer(g.FRAMEBUFFER, was); g.bindVertexArray(null); g.bindTexture(g.TEXTURE_2D_ARRAY, this.nrm); g.generateMipmap(g.TEXTURE_2D_ARRAY); g.useProgram(this.ring.p); g.uniform3fv(g.getUniformLocation(this.ring.p, `alts[${l}]`), HEX(TOYS[id].alt)); g.viewport(...vp); return l;
  }
  // A toy that was repainted (Lilibert's look, your own squishy) must be drawn afresh.
  stale(id) { const e = this.map.get(id); if (e) { this.map.delete(id); const spare = -1 - id; this.map.set(spare, { l: e.l, at: 0 }); } if (this.bigId.split('_')[0] == id) this.bigId = ''; for (const k in this.icons) if (k.split('_')[0] == id) delete this.icons[k]; }
  units(p) { const g = this.g;[['pat', 0], ['fac', 1], ['nrm', 2]].forEach(([n, i]) => p.u[n] && g.uniform1i(p.u[n], i)); }
  bind(big) { const g = this.g;[big ? this.pat1 : this.pat, big ? this.face1 : this.face, this.nrm].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D_ARRAY, t); }); g.activeTexture(g.TEXTURE0); }
  fill(p, n, q, o, idx) { const g = this.g, up = (i, d) => { g.bindBuffer(g.ARRAY_BUFFER, this.buf3[i]); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); }; up(0, p); up(1, n); if (q) up(2, q); up(3, o || new Float32Array(p.length / 3)); if (idx) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.buf3[4]); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW); } }
  clear(w, h) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); }
  // bodies: list of rings. view: centre x, centre y, scale x, scale y
  jar(list, view, T, shade = .3) {
    const g = this.g, V = this.v, I = this.i, SUB = 3; let o = 0, c = 0, vc = 0;
    let DX = 0, DY = 0; const put = (x, y, qx, qy, m, k, e, ao) => { V[o] = x + DX; V[o + 1] = y + DY; V[o + 2] = qx; V[o + 3] = qy; V.set(m, o + 4); V.set(k, o + 8); V[o + 12] = e; V[o + 13] = ao; o += 14; return vc++; };
    for (const b of list) {
      const n = b.n, k = b.k, TT = TOYS[b.id], R = n * SUB, lay = this.slot(b.id); DX = b.dx || 0; DY = b.dy || 0; if (vc + 2 * R + 1 > 15800) break;
      // best fitting stretch and turn of the whole toy, for the lighting
      let X = 0, Y = 0, a = 0, bb = 0, cc = 0, d = 0, qa = 0, qb = 0, qd = 0; for (let i = 0; i < n; i++) { X += b.x[i]; Y += b.y[i]; } X /= n; Y /= n;
      for (let i = 0; i < n; i++) { const u = b.x[i] - X, v = b.y[i] - Y, p = b.qx[i] / k, q = b.qy[i] / k; a += u * p; bb += u * q; cc += v * p; d += v * q; qa += p * p; qb += p * q; qd += q * q; }
      const D = qa * qd - qb * qb, A = (a * qd - bb * qb) / D, B = (bb * qa - a * qb) / D, C = (cc * qd - d * qb) / D, E = (d * qa - cc * qb) / D, det = Math.max(1e-4, A * E - B * C), s = 1 / Math.sqrt(det), m = [E * s, -C * s, -B * s, A * s];
      const kk = [lay, b.ice ? ICE : b.fin, TT.stone || b.ice ? 0 : b.mood, b.flash * .5], mid = put(X, Y, TT.cx, TT.cy, m, kk, 0, 0), st = vc;
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) {
        const i0 = (i + n - 1) % n, i2 = (i + 1) % n, i3 = (i + 2) % n;
        for (let j = 0; j < SUB; j++) {
          const t = j / SUB, t2 = t * t, t3 = t2 * t, w0 = (-t3 + 2 * t2 - t) / 2, w1 = (3 * t3 - 5 * t2 + 2) / 2, w2 = (-3 * t3 + 4 * t2 + t) / 2, w3 = (t3 - t2) / 2, cr = f => f[i0] * w0 + f[i] * w1 + f[i2] * w2 + f[i3] * w3;
          const qx = cr(b.qx) / k, qy = cr(b.qy) / k, x = cr(b.x), y = cr(b.y), ao = b.ao[i] * (1 - t) + b.ao[i2] * t;
          if (ring) put(X + (x - X) * 1.015, Y + (y - Y) * 1.015, TT.cx + qx, TT.cy + qy, m, kk, 1, ao);
          else { const f = .66; put(((A * qx + B * qy) * .5 + (x - X) * .5) * f + X, ((C * qx + E * qy) * .5 + (y - Y) * .5) * f + Y, TT.cx + qx * f, TT.cy + qy * f, m, kk, f, ao * .12); }
        }
      }
      for (let i = 0; i < R; i++) { const j = (i + 1) % R, p = st + i, q = st + j, u = p + R, w = q + R; I[c++] = mid; I[c++] = p; I[c++] = q; I[c++] = p; I[c++] = u; I[c++] = w; I[c++] = p; I[c++] = w; I[c++] = q; }
    }
    g.bindVertexArray(this.vao2); g.bindBuffer(g.ARRAY_BUFFER, this.buf2); g.bufferData(g.ARRAY_BUFFER, V.subarray(0, o), g.DYNAMIC_DRAW); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I.subarray(0, c), g.DYNAMIC_DRAW);
    g.useProgram(this.ring.p); this.bind(); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); const u = this.ring.u; g.uniform4fv(u.view, view); g.uniform1f(u.T, T);
    if (shade) { g.uniform2f(u.off, .16, -.2); g.uniform1f(u.shadow, shade); g.drawElements(g.TRIANGLES, c, g.UNSIGNED_INT, 0); }
    g.uniform2f(u.off, 0, 0); g.uniform1f(u.shadow, 0); g.drawElements(g.TRIANGLES, c, g.UNSIGNED_INT, 0); g.bindVertexArray(null);
  }
  shade(VP, s) { const g = this.g; g.bindVertexArray(this.vaoF); g.useProgram(this.floor.p); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.uniformMatrix4fv(this.floor.u.VP, false, VP); g.uniform4fv(this.floor.u.s, s); g.uniform1f(this.floor.u.k, .62); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  // small: use the jar's pictures, so that two toys can lie on the table. parts: the halves of a toy that is cut open.
  solid(o) {
    const g = this.g, T = TOYS[o.t], lay = o.small ? this.slot(o.t) : 0, big = o.t + '_' + (o.rev || 0); if (!o.small && this.bigId !== big) { this.bigId = big; g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.put(this.pat1, 0, paintPattern(o.t, 1024)); g.generateMipmap(g.TEXTURE_2D_ARRAY); for (let k = 0; k < 3; k++) this.put(this.face1, k, paintFace(o.t, k, 1024)); g.generateMipmap(g.TEXTURE_2D_ARRAY); }
    for (const f of o.foot) this.shade(o.VP, f);
    g.bindVertexArray(this.vao3); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(this.mesh.p); this.bind(!o.small); g.uniform4fv(this.mesh.u.back, T.girl ? [...HEX(T.hair), 1] : [0, 0, 0, 0]); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); const u = this.mesh.u;
    g.uniformMatrix4fv(u.VP, false, o.VP); g.uniform3fv(u.eye, o.eye); g.uniform3fv(u.alt, HEX(T.alt)); g.uniform1i(u.fin, o.fin); g.uniform1f(u.lay, lay); g.uniform1f(u.mood, T.stone ? 0 : o.mood); g.uniform1f(u.T, o.T);
    for (const h of o.parts || [o]) { this.fill(h.p, h.n, o.q, o.o, o.idx); g.uniform4fv(u.cut, h.cut || [0, 0, 0, 0]); g.drawElements(g.TRIANGLES, o.idx.length, g.UNSIGNED_SHORT, 0); if (h.cap) { const c = h.cap; g.disable(g.CULL_FACE); g.uniform4fv(u.cut, [0, 0, 0, 0]); g.uniform1i(u.cap, 1); g.uniform3fv(u.skin, HEX(T.col)); g.uniform3fv(u.inn, HEX(T.alt).map((v, i) => v * .55 + .45 * [1, .97, .9][i])); this.fill(c.p, c.n, c.q, c.o, c.idx); g.drawElements(g.TRIANGLES, c.idx.length, g.UNSIGNED_SHORT, 0); g.uniform1i(u.cap, 0); g.enable(g.CULL_FACE); } }
    g.uniform4fv(u.cut, [0, 0, 0, 0]); g.disable(g.CULL_FACE); g.bindVertexArray(null);
  }
  // The big picture while a finger draws on it
  repaint(c) { const g = this.g; g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.put(this.pat1, 0, c); g.generateMipmap(g.TEXTURE_2D_ARRAY); }
  // A small picture of one toy, for buttons and shelves.
  icon(t, fin = 0, mood = 0) {
    const key = t + '_' + fin + '_' + mood; if (this.icons[key]) return this.icons[key];
    this.slot(t); const g = this.g, S = 320, c = cnv(S / 2), fb = g.createFramebuffer(), tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, S, S); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tx, 0); g.viewport(0, 0, S, S); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const b = new Body(0, 0, 0, fin, t); b.mood = mood; const w = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 * 1.05; this.jar([b], [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 1 / w, 1 / w], 1.3, 0);
    const px = new Uint8ClampedArray(S * S * 4), im = new ImageData(S, S); g.readPixels(0, 0, S, S, g.RGBA, g.UNSIGNED_BYTE, px);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, j = ((S - 1 - y) * S + x) * 4, a = px[i + 3]; im.data[j + 3] = a; for (let k = 0; k < 3; k++) im.data[j + k] = a ? px[i + k] * 255 / a : 0; }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteTexture(tx); const big = cnv(S); big.getContext('2d').putImageData(im, 0, 0); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, S / 2, S / 2); return this.icons[key] = c.toDataURL();
  }
}
// Plain drawing for a browser without WebGL 2: same rings, flat colour.
const flatPic = {};
function flatToy(g, b, up) {
  const T = TOYS[b.id], n = b.n; g.beginPath(); for (let i = 0; i <= n; i++) { const a = i % n, c = (i + 1) % n; i ? g.quadraticCurveTo(b.x[a], b.y[a], (b.x[a] + b.x[c]) / 2, (b.y[a] + b.y[c]) / 2) : g.moveTo((b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2); }
  const m = b.mood; g.save(); g.clip(); const p = flatPic[b.id] ||= paintPattern(b.id, 256), f = flatPic[b.id + '_' + m] ||= paintFace(b.id, m, 256); g.translate(b.cx + (b.dx || 0), b.cy + (b.dy || 0)); g.rotate(b.a); const s = b.k * b.grow; g.scale(s, up ? s : -s); g.translate(-T.cx, T.cy); g.drawImage(p, -1.5, -1.5, 3, 3); g.drawImage(f, -1.5, -1.5, 3, 3); g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-.42, -.52, .2, .12, -.5, 0, 7); g.fill(); g.restore();
}
