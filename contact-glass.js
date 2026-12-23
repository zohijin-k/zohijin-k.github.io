/* Single-pane ray tracing adapted from MuhammadaliMS/liquid-glass v1.1.1
   https://github.com/MuhammadaliMS/liquid-glass
   Converted the fragment shader to a displacement map for the live page.

MIT License

Copyright (c) 2026 zerowing

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  'use strict';
  const fragment = `precision highp float;
uniform vec2 size;
uniform float radius;
uniform float scale;
const float CAMERA = 780.0;
uniform float density;
uniform float band;
uniform float BACKGROUND;
uniform vec4 P; // half depth, edge rounding, crown height, refractive index
vec2 halfSize;

float box(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
}


float outline(vec2 p) {
  return box(p, halfSize, radius);
}

vec3 field(vec2 p) {
  float d = outline(p);
  vec2 e = vec2(0.5, 0.0);
  vec2 n = vec2(outline(p + e.xy) - outline(p - e.xy), outline(p + e.yx) - outline(p - e.yx));
  return vec3(d, normalize(n + 1e-6));
}

// Rounded extrusion with a smooth convex crown; the gradient belongs to the same solid.
vec4 solid(vec3 p) {
  vec3 boundary = field(p.xy);
  vec2 radius = max(halfSize, vec2(20.0));
  float dome = P.z * exp(-1.5 * dot(p.xy / radius, p.xy / radius));
  vec2 domeGradient = -3.0 * dome * p.xy / (radius * radius);
  float rounding = P.y;
  vec2 q = vec2(boundary.x + rounding, abs(p.z) - P.x - dome + rounding);
  vec2 outside = max(q, 0.0);
  float outsideLength = length(outside);
  vec2 weights = outsideLength > 0.0001 ? outside / outsideLength : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  float distance = min(max(q.x, q.y), 0.0) + outsideLength - rounding;
  vec3 gradient = weights.x * vec3(boundary.yz, 0.0) + weights.y * vec3(-domeGradient, sign(p.z));
  return vec4(distance, gradient);
}

bool enterSolid(vec3 origin, vec3 direction, out vec3 hit) {
  vec3 bounds = vec3(halfSize + 6.0, P.x + P.z + 10.0);
  vec3 inverseRay = 1.0 / (direction + vec3(0.000001));
  vec3 a = (-bounds - origin) * inverseRay;
  vec3 b = (bounds - origin) * inverseRay;
  vec3 nearBox = min(a, b);
  vec3 farBox = max(a, b);
  float nearDistance = max(max(nearBox.x, nearBox.y), nearBox.z);
  float farDistance = min(min(farBox.x, farBox.y), farBox.z);
  float travel = max(0.0, nearDistance);
  if (farDistance < travel) return false;
  for (int i = 0; i < 56; i++) {
    hit = origin + direction * travel;
    float distance = solid(hit).x;
    if (distance < 0.12) return true;
    travel += max(0.06, distance * 0.74);
    if (travel > farDistance) break;
  }
  return false;
}

vec3 exitSolid(vec3 origin, vec3 direction, out float traveled) {
  float travel = 0.6;
  vec3 point = origin + direction * travel;
  float limit = 2.0 * (halfSize.x + halfSize.y + P.x);
  for (int i = 0; i < 48; i++) {
    point = origin + direction * travel;
    float distance = -solid(point).x;
    if (i > 1 && distance < 0.12) break;
    travel += max(0.10, distance * 0.74);
    if (travel > limit) break;
  }
  traveled = travel;
  return point;
}


// R and G encode the ray's landing point relative to the unbent ray.
// B controls the blend between the clear rim and the frosted centre.
void main() {
  halfSize = size * .5;
  vec2 local = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density - halfSize;
  float edge = -outline(local);
  gl_FragColor = vec4(0.);
  if (edge < 0.) return;
  // Leave the area behind labels undistorted and skip tracing its rays.
  gl_FragColor = vec4(.5, .5, 0., 1.);
  if (edge >= band) return;
  float rim = 1. - smoothstep(2., band, edge);
  vec3 origin = vec3(0.0, 0.0, CAMERA);
  vec3 viewRay = normalize(vec3(local, -CAMERA));
  vec3 direction = viewRay;
  vec3 front;

  if (!enterSolid(origin, direction, front)) return;
  vec3 normal = normalize(solid(front).yzw);
  float ior = P.w;
  vec3 inside = refract(direction, normal, 1.0 / ior);
  float pathLength;
  vec3 rear = exitSolid(front, inside, pathLength);
  vec3 rearNormal = normalize(solid(rear).yzw);
  vec3 outgoing = refract(inside, -rearNormal, ior);
  // Follow one internal bounce instead of a dark band where the first exit totally reflects.
  if (dot(outgoing, outgoing) < 0.01) {
    inside = reflect(inside, rearNormal);
    float secondLength;
    rear = exitSolid(rear, inside, secondLength);
    pathLength += secondLength;
    rearNormal = normalize(solid(rear).yzw);
    outgoing = refract(inside, -rearNormal, ior);
    if (dot(outgoing, outgoing) < 0.01) outgoing = reflect(inside, rearNormal);
  }

  vec2 shift = vec2(0.);
  if (outgoing.z < -.045) {
    float travel = (BACKGROUND - rear.z) / outgoing.z;
    vec2 hit = (rear.xy + outgoing.xy * travel) * CAMERA / (CAMERA - BACKGROUND);
    shift = hit - local;
    shift *= (scale * .49) / (length(shift) + scale * .49);
  }
  gl_FragColor = vec4(vec2(.5) + rim * shift / scale, rim, 1.);
}
`;
  const pop = document.getElementById('pop');
  const filter = document.getElementById('contact-refraction');
  const image = filter.querySelector('feImage');
  const opaque = matchMedia('(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active)');
  const scale = Number(filter.querySelector('feDisplacementMap').getAttribute('scale'));
  const canvas = document.createElement('canvas');
  let gl, program, lastSize, frame, failed = false;

  function prepare() {
    gl = canvas.getContext('webgl', {antialias:false, powerPreference:'low-power'});
    if (!gl) throw new Error('WebGL unavailable');
    program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,'attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}');
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.disable(gl.DITHER);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1, 3,-1, -1,3]),gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  }

  // Trace one pane and return its displacement map. The floating buttons share this.
  function trace({w,h,radius,scale,shape,background,band,density=1}) {
    if (!gl) prepare();
    canvas.width = Math.round(w*density);
    canvas.height = Math.round(h*density);
    gl.viewport(0,0,canvas.width,canvas.height);
    const at = name => gl.getUniformLocation(program,name);
    gl.uniform2f(at('size'),w,h);
    gl.uniform4f(at('P'),...shape);
    for (const [name,value] of Object.entries({radius,scale,density,band,BACKGROUND:background})) gl.uniform1f(at(name),value);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('Refraction unavailable');
    return canvas.toDataURL();
  }
  window.traceGlass = trace;

  // The geometry stays fixed while Contact is open. Only rebuild on a size change.
  function makeMap(w,h,radius) {
    const key = [w,h,radius].join('/');
    if (key === lastSize) return;
    image.setAttribute('href',trace({w,h,radius,scale,shape:[23,16,6,1.38],background:-190,band:9}));
    lastSize = key;
  }

  function place(el,x,y,w,h) {
    for (const [attr,value] of Object.entries({x,y,width:w,height:h})) el.setAttribute(attr,value);
  }
  function fallback() {
    failed = true;
    pop.removeAttribute('data-glass');
  }
  function paint() {
    const main = document.querySelector('main:not([hidden])');
    if (!main || pop.hidden || failed || opaque.matches) return;
    // Use the final CSS position for both the centred dialog and the phone sheet.
    pop.dataset.glass = 'webgl';
    const panel = pop.getBoundingClientRect();
    // WebKit uses the document's origin for an SVG userSpaceOnUse filter
    // on an HTML element. Chromium uses the filtered element's border box.
    const box = CSS.supports('-webkit-backdrop-filter','blur(1px)')
      ? {left:-scrollX,top:-scrollY} : main.getBoundingClientRect();
    // Restrict the filter to the visible part of long project pages.
    place(filter,-box.left-64,-box.top-64,innerWidth+128,innerHeight+128);
    place(image,panel.left-box.left,panel.top-box.top,panel.width,panel.height);
    try {
      makeMap(pop.offsetWidth,pop.offsetHeight,parseFloat(getComputedStyle(pop).borderTopLeftRadius));
    } catch (error) {
      fallback();
      console.warn('Contact glass:',error.message);
    }
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (pop.hidden || failed || opaque.matches) pop.removeAttribute('data-glass');
    else frame = requestAnimationFrame(paint);
  }
  canvas.addEventListener('webglcontextlost',fallback);
  image.addEventListener('error',fallback);
  new MutationObserver(refresh).observe(pop,{attributes:true,attributeFilter:['hidden']});
  new ResizeObserver(refresh).observe(pop);
  window.addEventListener('resize',refresh);
  opaque.addEventListener('change',refresh);
  refresh();
})();
