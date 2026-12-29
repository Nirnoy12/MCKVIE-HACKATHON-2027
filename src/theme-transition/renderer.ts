import { FRAGMENT_SHADER, VERTEX_SHADER } from './shaders';
import type { RenderUniforms } from './types';
import { mulberry32 } from './utils';

const NOISE_RES = 256;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile failed: ${log}`);
  }
  return shader;
}

/** Seamlessly tiling 256x256 gradient + droplet field (RG = gradient, B = droplet seed). */
function createNoisePixels(): Uint8Array {
  const rand = mulberry32(0x5eed2027 >>> 0);
  const pixels = new Uint8Array(NOISE_RES * NOISE_RES * 4);
  for (let i = 0; i < NOISE_RES * NOISE_RES; i++) {
    const angle = rand() * Math.PI * 2;
    pixels[i * 4] = Math.round((Math.cos(angle) * 0.5 + 0.5) * 255);
    pixels[i * 4 + 1] = Math.round((Math.sin(angle) * 0.5 + 0.5) * 255);
    pixels[i * 4 + 2] = Math.round(rand() * 255);
    pixels[i * 4 + 3] = 255;
  }
  return pixels;
}

function createTexture(gl: WebGL2RenderingContext, unit: number): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error('Unable to create WebGL texture');
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export class InkRenderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private noiseTex: WebGLTexture | null = null;
  private fromTex: WebGLTexture | null = null;
  private toTex: WebGLTexture | null = null;
  private fbo: WebGLFramebuffer | null = null;
  private fboTex: WebGLTexture | null = null;
  private fboWidth = 0;
  private fboHeight = 0;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private bufferWidth = 1;
  private bufferHeight = 1;
  private renderScale = 1;
  private valid = false;
  private measured = false;

  constructor(
    private onContextLost: () => void,
    private onContextRestored: () => void,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'ink-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.setAttribute('data-html2canvas-ignore', '');
    document.body.appendChild(this.canvas);

    this.canvas.addEventListener('webglcontextlost', this.handleLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.handleRestored, false);
    this.initialize();
  }

  private handleLost = (event: Event) => {
    event.preventDefault();
    this.valid = false;
    this.onContextLost();
  };

  private handleRestored = () => {
    this.disposeGpu();
    this.initialize();
    if (this.valid) this.onContextRestored();
  };

  get isReady(): boolean {
    return this.valid && !!this.gl;
  }

  get maxTextureSize(): number {
    return this.gl ? this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) : 4096;
  }

  get drawingBufferSize(): [number, number] {
    return [this.bufferWidth, this.bufferHeight];
  }

  private initialize(): void {
    const gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      this.valid = false;
      return;
    }
    this.gl = gl;
    try {
      const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      const program = gl.createProgram();
      if (!program) throw new Error('Unable to create WebGL program');
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(`Program link failed: ${gl.getProgramInfoLog(program)}`);
      }
      this.program = program;
      this.vao = gl.createVertexArray();

      const names = [
        'uFromTex', 'uToTex', 'uNoiseTex', 'uClick', 'uViewport', 'uScroll', 'uCaptureScroll', 'uSnapSize',
        'uSeed', 'uSeedRot', 'uRadius', 'uCleanup', 'uElapsed', 'uHeaderHeight',
        'uSnapScale', 'uRenderScale', 'uFromIsViewport', 'uQuality', 'uTendril',
        'uNoiseScale', 'uSoftness', 'uDrift', 'uMarbleIntensity', 'uDiffusionIntensity',
        'uFibreIntensity',
      ];
      this.uniforms = {};
      for (const name of names) this.uniforms[name] = gl.getUniformLocation(program, name);

      this.noiseTex = createTexture(gl, 2);
      gl.bindTexture(gl.TEXTURE_2D, this.noiseTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE_RES, NOISE_RES, 0, gl.RGBA, gl.UNSIGNED_BYTE, createNoisePixels());

      this.fromTex = createTexture(gl, 0);
      this.toTex = createTexture(gl, 1);
      this.fboTex = createTexture(gl, 3);
      this.fbo = gl.createFramebuffer();
      this.valid = true;
    } catch (err) {
      console.warn('[ink-transition] WebGL2 init failed:', err);
      this.disposeGpu();
      this.valid = false;
    }
  }

  setSize(cssWidth: number, cssHeight: number, scale: number): void {
    this.renderScale = scale;
    this.bufferWidth = Math.max(1, Math.round(cssWidth * scale));
    this.bufferHeight = Math.max(1, Math.round(cssHeight * scale));
    this.canvas.width = this.bufferWidth;
    this.canvas.height = this.bufferHeight;
    this.canvas.style.width = `${cssWidth}px`;
    this.canvas.style.height = `${cssHeight}px`;
  }

  uploadSnapshot(canvas: HTMLCanvasElement, target: 'from' | 'to'): boolean {
    const gl = this.gl;
    const tex = target === 'from' ? this.fromTex : this.toTex;
    if (!gl || !tex || !this.valid) return false;
    try {
      gl.activeTexture(target === 'from' ? gl.TEXTURE0 : gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      return gl.getError() === gl.NO_ERROR;
    } catch {
      return false;
    }
  }

  /** Render the current frame into a reusable offscreen texture for interruption compositing. */
  freezeCurrent(u: RenderUniforms): boolean {
    const gl = this.gl;
    if (!gl || !this.fbo || !this.fboTex || !this.valid) return false;
    if (this.fboWidth !== this.bufferWidth || this.fboHeight !== this.bufferHeight) {
      this.fboWidth = this.bufferWidth;
      this.fboHeight = this.bufferHeight;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.fboTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.fboWidth, this.fboHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fboTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    this.draw(u, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // Reuse the FBO texture as the next "from" source.
    const old = this.fromTex;
    this.fromTex = this.fboTex;
    this.fboTex = old;
    // Rebind FBO to the newly freed texture so the next interruption reuses it.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return gl.getError() === gl.NO_ERROR;
  }

  render(u: RenderUniforms): void {
    if (!this.valid) return;
    this.draw(u, false);
  }

  /** One-time GPU timing probe used to fall back on very slow hardware. */
  measureFirstFrame(): number {
    if (!this.valid || this.measured || !this.gl) return 0;
    this.measured = true;
    const start = performance.now();
    this.gl.finish();
    return performance.now() - start;
  }

  private draw(u: RenderUniforms, frozen: boolean): void {
    const gl = this.gl;
    const prog = this.program;
    if (!gl || !prog) return;
    gl.viewport(0, 0, this.bufferWidth, this.bufferHeight);
    gl.useProgram(prog);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fromTex);
    gl.uniform1i(this.uniforms.uFromTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.toTex);
    gl.uniform1i(this.uniforms.uToTex, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.noiseTex);
    gl.uniform1i(this.uniforms.uNoiseTex, 2);

    const U = this.uniforms;
    gl.uniform2f(U.uClick, u.click.x, u.click.y);
    gl.uniform2f(U.uViewport, u.viewport[0], u.viewport[1]);
    gl.uniform2f(U.uScroll, frozen ? 0 : u.scroll[0], frozen ? 0 : u.scroll[1]);
    gl.uniform2f(U.uCaptureScroll, frozen ? 0 : u.captureScroll[0], frozen ? 0 : u.captureScroll[1]);
    gl.uniform2f(U.uSnapSize, u.snapSize[0], u.snapSize[1]);
    gl.uniform2f(U.uSeed, u.seed[0], u.seed[1]);
    gl.uniform1f(U.uSeedRot, u.seedRot);
    gl.uniform1f(U.uRadius, u.radius);
    gl.uniform1f(U.uCleanup, u.cleanup);
    gl.uniform1f(U.uElapsed, u.elapsed);
    gl.uniform1f(U.uHeaderHeight, frozen ? 0 : u.headerHeight);
    gl.uniform1f(U.uSnapScale, u.snapScale);
    gl.uniform1f(U.uRenderScale, u.renderScale);
    gl.uniform1f(U.uFromIsViewport, u.fromIsViewport ? 1 : 0);
    gl.uniform1f(U.uQuality, u.quality);

    gl.uniform1f(U.uTendril, u.params.tendril);
    gl.uniform1f(U.uNoiseScale, u.params.noiseScale);
    gl.uniform1f(U.uSoftness, u.params.softness);
    gl.uniform1f(U.uDrift, u.params.drift);
    gl.uniform1f(U.uMarbleIntensity, u.params.marbleIntensity);
    gl.uniform1f(U.uDiffusionIntensity, u.params.diffusionIntensity);
    gl.uniform1f(U.uFibreIntensity, u.params.fibreIntensity);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  show(): void {
    this.canvas.style.visibility = 'visible';
    this.canvas.style.opacity = '1';
  }

  hide(): void {
    this.canvas.style.visibility = 'hidden';
    this.canvas.style.opacity = '0';
  }

  private disposeGpu(): void {
    const gl = this.gl;
    if (!gl) return;
    for (const tex of [this.noiseTex, this.fromTex, this.toTex, this.fboTex]) {
      if (tex) gl.deleteTexture(tex);
    }
    if (this.fbo) gl.deleteFramebuffer(this.fbo);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.program) gl.deleteProgram(this.program);
    this.noiseTex = this.fromTex = this.toTex = this.fboTex = null;
    this.fbo = null;
    this.vao = null;
    this.program = null;
  }

  destroy(): void {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleRestored);
    this.disposeGpu();
    this.gl = null;
    this.valid = false;
    this.canvas.remove();
  }
}
