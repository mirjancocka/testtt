// Sonnenuntergang über der Elbe: ein Fragment-Shader ohne Bibliothek.
const FRAG = `precision highp float;
uniform vec2 r; uniform float t, sun; uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+9.)*.15;}
vec3 sky(float y,float d){
  vec3 navy=vec3(.045,.075,.25), rose=vec3(.72,.33,.30), gold=vec3(.985,.70,.22);
  vec3 c=mix(gold,rose,smoothstep(0.,.20,y)); c=mix(c,navy,smoothstep(.06,.52,y));
  return c+vec3(1.,.55,.15)*exp(-d*4.2)*.34;
}
void main(){
  vec2 u=gl_FragCoord.xy/r; float a=r.x/r.y, H=.40; vec2 p=vec2((u.x-.5)*a,u.y);
  vec2 S=vec2((m.x-.5)*.10*a, H+sun); float R=.135; vec3 c;
  if(u.y>H){
    float d=length(p-S); c=sky(u.y-H,d);
    float cl=f(vec2(p.x*1.6+t*.008,u.y*13.)); c=mix(c,c*vec3(.70,.60,.78),smoothstep(.52,.80,cl)*smoothstep(H,H+.14,u.y)*.55);
    c=mix(c,vec3(1.,.86,.42),smoothstep(R+.003,R-.003,d));
    float bank=H+.012+.014*f(vec2(p.x*7.,2.))+.010*smoothstep(.2,1.,abs(p.x));
    c=mix(vec3(.07,.08,.20),c,smoothstep(bank-.0015,bank+.0015,u.y));
  } else {
    float z=H-u.y, k=.055/(z+.012); vec2 q=vec2(p.x*k*16.,k*34.+t*.32);
    float w=f(q)+.35*f(q*vec2(.5,2.3)-t*.25)-.62;
    vec2 e=vec2(p.x+w*.10*(z*2.+.12), H+z*.95+w*.16*(z+.04));
    c=sky(e.y-H,length(e-S))*vec3(.60,.62,.82);
    float col=exp(-pow((p.x-S.x+w*.10)/(.105+z*.42),2.));
    float g=smoothstep(.02,.30,w+.16-z*.25);
    c+=vec3(1.,.72,.25)*col*g*(.95-z*1.4)*smoothstep(-.16,.05,sun);
    c=mix(c,vec3(.067,.11,.322),smoothstep(.12,H,z));
  }
  c+=(h(gl_FragCoord.xy+t)-.5)*.014; gl_FragColor=vec4(c,1.);
}`;

export function sunset(root: HTMLElement, still: boolean) {
  const cv = root.querySelector('canvas')!;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; // CSS-Verlauf bleibt stehen
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(pr, k);
  const ur = U('r'), ut = U('t'), us = U('sun'), um = U('m');
  let raf = 0, visible = false, mx = 0.5, tx = 0.5, lost = false;

  const draw = (ms: number) => {
    raf = 0;
    if (lost) return;
    const b = root.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - b.top) / (b.height + innerHeight * 0.25)));
    mx += (tx - mx) * 0.04;
    gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, ms / 1000);
    gl.uniform1f(us, still ? 0.06 : 0.2 - p * 0.2); gl.uniform2f(um, mx, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.style.opacity = '1';
    if (!still) kick();
  };
  const kick = () => { if (visible && !document.hidden && !raf) raf = requestAnimationFrame(draw); };
  new ResizeObserver(() => {
    // volle Schärfe, aber höchstens rund 4 Millionen Bildpunkte
    const d = Math.min(devicePixelRatio, 2, Math.sqrt(4e6 / (root.clientWidth * root.clientHeight)));
    cv.width = root.clientWidth * d; cv.height = root.clientHeight * d;
    gl.viewport(0, 0, cv.width, cv.height); kick();
  }).observe(root);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(root);
  document.addEventListener('visibilitychange', kick);
  cv.addEventListener('webglcontextlost', () => { lost = true; cv.hidden = true; });
  if (!still) root.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; }, { passive: true });
}
