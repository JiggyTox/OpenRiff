// A soft, folded light field behind the hero, tinted by the selected game theme.
(() => {
  const canvas = document.getElementById('stage-light');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram();
  function attachShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attachShader(gl.VERTEX_SHADER, `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      uv = position * 0.5 + 0.5;
      gl_Position = vec4(position, 0., 1.);
    }`);
  attachShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 uv;
    uniform float time;
    uniform vec3 tint;
    void main() {
      float fold = .24 + .34 * uv.x + .14 * sin(5. * uv.x + time);
      float edge = uv.y - fold;
      float ribbon = exp(-abs(edge) * 22.) * smoothstep(-.15, .04, edge);
      float halo = exp(-abs(edge + .04) * 6.);
      float fade = smoothstep(0., .18, uv.y) * smoothstep(0., .18, 1. - uv.y);
      float alpha = (.38 * ribbon + .15 * halo) * fade;
      gl_FragColor = vec4(mix(tint, vec3(1.), ribbon * .25) * alpha, alpha);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const tint = gl.getUniformLocation(program, 'tint');
  const time = gl.getUniformLocation(program, 'time');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, timer;
  function draw() {
    clearTimeout(timer);
    if (!visible || document.hidden || gl.isContextLost()) return;
    if (canvas.closest('.covered')) { timer = setTimeout(draw, 300); return; }
    gl.uniform1f(time, motion.matches ? 0 : performance.now() * .00016);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!motion.matches) timer = setTimeout(draw, 50);
  }
  function color() {
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const rgb = parseInt(hex.slice(1), 16);
    gl.uniform3f(tint, (rgb >> 16 & 255)/255, (rgb >> 8 & 255)/255, (rgb & 255)/255);
    draw();
  }
  new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.min(960, Math.round(canvas.clientWidth / 2)));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight / 2));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; draw(); }).observe(canvas);
  new MutationObserver(color).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme-id'] });
  motion.addEventListener('change', draw);
  document.addEventListener('visibilitychange', draw);
  color();
})();
