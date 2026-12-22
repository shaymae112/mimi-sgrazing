/* The homepage board in 3D. Every surface is the real photograph: it is given height, seen by a tilted camera, and each
   piece of food tumbles down into the exact place it has in the picture. Plain WebGL, no library. */
window.MIMI_BOARD3 = async (cv, old, M) => {
  /* pictures are unpacked away from the main thread, so the page never stops while they arrive */
  const load = async f => { if (window.createImageBitmap) try { const r = await fetch(f); if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: /pieces/.test(f) ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); } catch (e) {} return old(f); }, breathe = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
  const small = Math.min(innerWidth, screen.width || 9999) <= 820, gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const [empty, top, table, relief, food, round, shade] = await Promise.all(['img/board-empty.jpg', 'img/board-top.jpg', 'cut/table.jpg', 'cut/relief.png', 'cut/pieces.webp', 'cut/round.png', 'cut/shade.webp'].map(f => load(small && /board-|pieces/.test(f) ? 'cut/m/' + f.split('/')[1].replace('.jpg', '.webp') : f)));
  const PW = 1548, PH = 2100, EX = 1500, D = 3900, AW = 2400, AH = 2601, KEY = [774, 1130];
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  /* the camera: photo pixels in, screen out */
  const CAM = `uniform vec4 uC;uniform vec3 uS;uniform vec2 uV;
    vec4 cam(vec3 w){float X=w.x-${KEY[0]}.,Y=${KEY[1]}.-w.y;float y=Y*uC.x+w.z*uC.y,z=w.z*uC.x-Y*uC.y;float k=${D}.0/(${D}.0-z);vec2 s=vec2(X,-y)*k*uS.x+uS.yz;vec2 n=vec2(s.x/uV.x*2.-1.,1.-s.y/uV.y*2.);float q=1./k;return vec4(n*q,-z/3600.*q,q);}`;
  await breathe(); const base = prog(`layout(location=0) in vec2 a;uniform sampler2D tR;uniform float uF;${CAM} out vec2 v;void main(){v=vec2(a.x*1.42,a.y);vec2 m=vec2(v.x>1.?2.-v.x:v.x,v.y);vec3 r=texture(tR,m).rgb*200.;gl_Position=cam(vec3(v*vec2(${PW}.,${PH}.),mix(r.r,r.g,uF)));}`,
    `in vec2 v;uniform sampler2D tE,tT;uniform float uF;out vec4 o;void main(){vec2 m=vec2(v.x>1.?2.-v.x:v.x,v.y);o=vec4(mix(texture(tE,m).rgb,texture(tT,m).rgb,uF),smoothstep(0.,.036,v.x)*smoothstep(1.,.985,v.y)*smoothstep(1.42,1.36,v.x));}`);
  const ext = prog(`layout(location=0) in vec2 a;${CAM} out vec2 v;void main(){float X=a.x*${3000 + PW * 2}.-3000.,Y=a.y*3700.-700.;v=vec2((X+${EX}.)/${EX + 60}.,Y/${PH}.);gl_Position=cam(vec3(X,Y,-3.));}`, `in vec2 v;uniform sampler2D tX;out vec4 o;void main(){o=vec4(texture(tX,v).rgb,1.);}`);
  const FALL = `layout(location=0) in vec3 a;layout(location=1) in vec4 r;layout(location=2) in vec2 uv;layout(location=3) in vec4 t;uniform float uP;
    mat3 rx(float q){float c=cos(q),s=sin(q);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float q){float c=cos(q),s=sin(q);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float q){float c=cos(q),s=sin(q);return mat3(c,s,0,-s,c,0,0,0,1);}
    float T(){return clamp((uP-t.x)/t.y,0.,1.);}
    float up(float k){float f=min(k/.8,1.);float b=clamp((k-.8)/.2,0.,1.);return 1150.*(1.-f*f)+30.*4.*b*(1.-b);}`;
  await breathe(); const bits = prog(`${FALL}${CAM} uniform sampler2D tR,tH;out vec2 v;out float vl;out float va;
    float H(vec2 p){return texture(tH,p/vec2(${AW}.,${AH}.)).r*60.;}
    void main(){float k=T(),f=min(k/.8,1.),q=1.-f*f;vec2 at=uv+a.xy*r.zw;v=at/vec2(${AW}.,${AH}.);float h=H(at);vec2 e=vec2(14.,0.);vec3 n=normalize(vec3(H(at-e)-H(at+e),H(at-e.yx)-H(at+e.yx),28.));
      vec2 c=r.xy+r.zw*.5,l=(a.xy-.5)*r.zw;float s=t.z;vec3 p=vec3(l,a.z>0.?h:-h*.7);if(a.z<0.)n=vec3(n.xy,-n.z);
      mat3 m=rz(q*1.7*s)*rx(q*(.7+fract(t.w*.37)*1.1)*(fract(t.w*.29)>.5?1.:-1.))*ry(q*(.5+fract(t.w*.61)*1.)*s);p=m*p;n=m*n;
      vec2 g=(c+l)/vec2(${PW}.,${PH}.);float z=texture(tR,g).g*200.,zc=texture(tR,c/vec2(${PW}.,${PH}.)).g*200.;float land=smoothstep(.72,1.,k);
      vec3 w=vec3(c+p.xy+vec2(-150.*s,-90.)*q,mix(zc+p.z,a.z>0.?z+2.+t.w*.012:z-3.,land)+up(k));gl_Position=cam(w);if(t.y<0.031)gl_Position=cam(vec3(c+l,z+1.));
      vl=mix(1.,clamp(.62+.55*dot(n,normalize(vec3(-.35,-.45,.82))),.4,1.18),smoothstep(0.,.3,q));va=t.y<0.031?k:smoothstep(0.,.1,k);if(k<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    `in vec2 v;in float vl,va;uniform sampler2D tF;uniform float uF;out vec4 o;void main(){vec4 c=texture(tF,v);float al=c.a;al=clamp((al-.55)/max(fwidth(al),.02)+.5,0.,1.);al*=va*(1.-uF);if(al<.1)discard;o=vec4(c.rgb/max(c.a,.02)*vl,al);}`);
  const shad = prog(`${FALL}${CAM} uniform sampler2D tR;out vec2 v;out float va;void main(){float k=T(),z=up(k);float g=1.+z/1150.*.7;vec2 c=r.xy+r.zw*.5+vec2(8.,10.)+vec2(.16,.20)*z+vec2(-150.*t.z,-90.)*(1.-min(k/.8,1.)*min(k/.8,1.))*.6;vec2 p=c+(a.xy-.5)*r.zw*g*1.06;v=(uv+a.xy*r.zw)/vec2(${AW}.,${AH}.);float b=texture(tR,p/vec2(${PW}.,${PH}.)).r*200.;gl_Position=cam(vec3(p,b+3.));va=k<=0.||t.y<0.031?0.:mix(.6,.12,clamp(z/900.,0.,1.))*smoothstep(0.,.15,k);}`,
    `in vec2 v;in float va;uniform sampler2D tS;uniform float uF;out vec4 o;void main(){float s=texture(tS,v,1.5).a*va*(1.-uF);o=vec4(0.,0.,0.,s);}`);
  /* textures */
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); const an = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (im, mip, pre, rep) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return t; };
  const X = {}; for (const [n, ...a] of [['tE', empty, 1], ['tT', top, 1], ['tX', table, 1, 0, 1], ['tR', relief], ['tF', food, 1, 1], ['tH', round], ['tS', shade, 1]]) { X[n] = tex(...a); if (a[0].close) a[0].close(); await breathe(); }
  const use = (P, ts) => { gl.useProgram(P.p); ts.forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, X[n]); gl.uniform1i(P.u[n], i); }); gl.uniform4f(P.u.uC, cam.c, cam.s, 0, 0); gl.uniform3f(P.u.uS, cam.k, cam.x, cam.y); gl.uniform2f(P.u.uV, vw, vh); };
  /* meshes */
  const grid = (nx, ny) => { const v = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } return { v: new Float32Array(v), ix: new Uint32Array(ix) }; };
  const vao = (list, ix) => { const o = gl.createVertexArray(); gl.bindVertexArray(o); list.forEach(([d, n, loc, div]) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(loc, 1); }); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return o; };
  const G = small ? grid(140, 132) : grid(244, 232), vB = vao([[G.v, 2, 0]], G.ix), Q = grid(1, 1), vE = vao([[Q.v, 2, 0]], Q.ix);
  const fine = innerWidth > 820 ? 16 : 10, g = grid(fine, fine), two = [], ti = []; [1, -1].forEach((z, s) => { for (let i = 0; i < g.v.length; i += 2) two.push(g.v[i], g.v[i + 1], z); g.ix.forEach(i => ti.push(i + s * g.v.length / 2)); });
  const ins = [[], [], []]; M.forEach((o, i) => { ins[0].push(o.x, o.y, o.w, o.h); ins[1].push(o.u, o.v); ins[2].push(o.from, o.solid ? .03 : .085, i % 2 ? 1 : -1, i); });
  const inst = [[new Float32Array(ins[0]), 4, 1, 1], [new Float32Array(ins[1]), 2, 2, 1], [new Float32Array(ins[2]), 4, 3, 1]];
  const vP = vao([[new Float32Array(two), 3, 0], ...inst], new Uint32Array(ti)), qz = new Float32Array(18 * 2); const g3 = grid(4, 4), z3 = []; for (let i = 0; i < g3.v.length; i += 2) z3.push(g3.v[i], g3.v[i + 1], 0); const vS = vao([[new Float32Array(z3), 3, 0], ...inst], g3.ix);
  let sharp = small ? 1.6 : 2, tick = 0, slow = 0; let vw = 1, vh = 1, cam = { c: 1, s: 0, k: 1, x: 0, y: 0 };
  const flat = (x, y, z, c, s) => { const X = x - KEY[0], Y = KEY[1] - y, yy = Y * c + z * s, zz = z * c - Y * s, k = D / (D - zz); return [X * k, -yy * k]; };
  let lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.dispatchEvent(new Event('gone')); });
  return {
    /* tilt in degrees; the photograph keeps its right edge on the right edge of the screen */
    view(w, h, tilt, left) {
      const dpr = Math.min(devicePixelRatio || 1, sharp), W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } vw = w; vh = h;
      const c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180), P = (x, y) => flat(x, y, 0, c, s), t = P(774, 40), b = P(774, 2030), tr = P(PW, 70);
      let k, x, y; if (left) { /* wide screens */ k = h / (b[1] - t[1]); const need = (w - left) / (tr[0] - P(20, 1290)[0]); if (k > need) k = need; const m = P(.4476 * PW, 1290)[0] * k, half = (P(1360, 1290)[0] - P(30, 1290)[0]) * k / 2;
        x = Math.max(w - P(PW * 1.34, 1290)[0] * k, Math.min(w - tr[0] * k + 1, left + Math.max(40, (w - left - half * 2) * .36) + half - m)); y = Math.min(h - b[1] * k, h * .5 - (t[1] + b[1]) / 2 * k, -P(774, 6)[1] * k); }
      else { /* narrow screens: everything from the honey to the foot of the board sits under the words */
        const lo = P(774, 2050)[1]; k = Math.min(w * 1.09 / (P(PW, 1290)[0] - P(0, 1290)[0]), (h - 196) / (lo - P(774, 60)[1])); const l = P(30, 1290)[0], r = P(1360, 1290)[0]; x = Math.max(w * .5 - (l + r) / 2 * k, w - tr[0] * k + 1); y = h - lo * k; }
      cam = { c, s, k, x, y };
    },
    edge() { const q = flat(PW, 420, 0, cam.c, cam.s); return q[0] * cam.k + cam.x; },
    at(x, y, z = 60) { const q = flat(x * PW, y * PH, z, cam.c, cam.s); return [q[0] * cam.k + cam.x, q[1] * cam.k + cam.y]; },
    draw(p, full) {
      if (lost) return; const n = performance.now(), d = n - tick; tick = n; if (d < 200) { slow = d > 30 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14 && sharp > 1) { sharp = sharp > 1.5 ? 1.4 : 1; slow = 0; } } gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      use(ext, ['tX']); gl.bindVertexArray(vE); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(base, ['tE', 'tT', 'tR']); gl.uniform1f(base.u.uF, full); gl.bindVertexArray(vB); gl.drawElements(gl.TRIANGLES, G.ix.length, gl.UNSIGNED_INT, 0);
      if (full >= 1 || p <= 0) return;
      gl.depthMask(false);
      use(shad, ['tS', 'tR']); gl.uniform1f(shad.u.uP, p); gl.uniform1f(shad.u.uF, full); gl.bindVertexArray(vS); gl.drawElementsInstanced(gl.TRIANGLES, g3.ix.length, gl.UNSIGNED_INT, 0, M.length);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.colorMask(true, true, true, false); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); use(bits, ['tF', 'tR', 'tH']); gl.uniform1f(bits.u.uP, p); gl.uniform1f(bits.u.uF, full); gl.bindVertexArray(vP); gl.drawElementsInstanced(gl.TRIANGLES, ti.length, gl.UNSIGNED_INT, 0, M.length); gl.bindVertexArray(null); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, true);
    }
  };
};
