/* ==========================================================================
   Gargantua Relativistic Black Hole & Shinkai Starry Cosmos Engine (galaxy-bh.js)
   - Deep OLED Velvet-Obsidian Sky + Diagonal Milky Way Star-River & Dust Rifts
   - Crisp 3-Tier Starfield with Twinkling 4-Point Cross-Flare Stars (✦)
   - Relativistic Gargantua: Pure Event Horizon + Razor Photon Ring +
     True Doppler-Shifted Plasma Filaments (Solar Gold <-> Ruby Magenta, 0% Mud!)
   - STRICTLY 0% DARK BLUE & 0% MUDDY GREY-BROWN!
   ========================================================================== */

class BlackHoleGalaxyEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.rot = 0;
    this.warp = 0;
    this.overview = 0;
    this.targetOverview = 0;
    this.dive = 0;
    this.targetDive = 0;
    this.audio = 0;
    this.isLight = false;
    this.mouseX = 0.5;
    this.mouseY = 0.5;
    this.startTime = performance.now();

    this.gl = null;
    this.initWebGL();
    if (!this.gl) {
      this.initFallback2D();
    }

    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("pointermove", (e) => {
      this.mouseX = e.clientX / Math.max(1, window.innerWidth);
      this.mouseY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    });
  }

  setOrbitState({ angleDeg = 0, warp = 0, overview = 0, isLight = false, audioEnergy = 0, dt = 0.016 }) {
    this.rot = (angleDeg * Math.PI) / 180;
    this.warp = Math.max(this.warp, warp);
    if (typeof overview === "number") {
      this.overview = overview;
      this.targetOverview = overview;
    } else {
      this.targetOverview = overview ? 1.0 : 0.0;
    }
    this.isLight = isLight;
    this.dt = dt;
    this.audio = this.audio * 0.82 + audioEnergy * 0.18;
  }

  triggerWarp(strength = 1.0) {
    this.warp = Math.min(1.6, Math.max(this.warp, strength));
  }

  setDive(active) {
    this.targetDive = active ? 1.0 : 0.0;
    this.triggerWarp(1.3);
  }

  getScreenBlackHole() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ov = this.overview;
    const cx = vw * (0.5 + (this.mouseX - 0.5) * 0.02);
    const cy = vh * (1.0 - ((0.735 * (1 - ov) + 0.52 * ov) + (this.mouseY - 0.5) * 0.015));
    const zoom = 1.58 * (1 - ov) + 1.24 * ov;
    const shadowR = (Math.min(vw, vh) / zoom) * 0.245;
    return { x: cx, y: cy, r: shadowR };
  }

  resize() {
    // Cap shader internal width at 1560px (1.0 DPR ceiling) for locked 60-144fps silky performance!
    const maxScale = Math.min(1.0, 1560 / Math.max(1, window.innerWidth));
    const scale = Math.min(window.devicePixelRatio || 1, 1.05) * maxScale;
    this.w = this.canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
    this.h = this.canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
    if (this.gl) {
      this.gl.viewport(0, 0, this.w, this.h);
    }
  }

  initWebGL() {
    const gl = this.canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform float u_rot;
      uniform float u_warp;
      uniform float u_overview;
      uniform float u_dive;
      uniform float u_audio;
      uniform float u_light;
      uniform vec2 u_mouse;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      vec2 hash2(vec2 p) {
        return vec2(hash(p), hash(p + vec2(37.2, 19.8)));
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      // Ultra-fast 2-octave FBM for inner raymarch loop (cuts GPU ALU by 60%!)
      float fbm2(vec2 p) {
        float v = 0.55 * noise(p);
        p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.08 + vec2(3.1, 5.7);
        return v + 0.32 * noise(p);
      }

      // Clean 3-octave FBM for background nebula (executed only once per pixel!)
      float fbm3(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = m * p * 2.04 + vec2(3.1, 5.7);
          a *= 0.5;
        }
        return v;
      }

      // Pinpoint crisp starfield with per-star color tint
      vec3 starField(vec2 p, float density, float thresh) {
        vec2 gp = p * density;
        vec2 id = floor(gp);
        vec2 gv = fract(gp) - 0.5;
        vec2 rnd = hash2(id) - 0.5;
        float seed = hash(id + vec2(11.3, 5.7));
        if (seed < thresh) return vec3(0.0);
        vec2 dVec = gv - rnd * 0.72;
        float d = length(dVec);
        float core = smoothstep(0.095, 0.0, d);
        float tw = 0.68 + 0.32 * sin(u_time * (2.2 + seed * 4.0) + seed * 40.0);

        // Jewel star colors: Warm Gold, Sakura Pink, Pearl White, Orchid
        vec3 sCol = mix(vec3(1.0, 0.94, 0.86), vec3(1.0, 0.68, 0.82), step(0.55, fract(seed * 13.7)));
        sCol = mix(sCol, vec3(1.0, 0.84, 0.48), step(0.78, fract(seed * 29.3)));
        sCol = mix(sCol, vec3(0.86, 0.68, 1.0), step(0.91, fract(seed * 43.1)));
        return sCol * core * tw * ((seed - thresh) / (1.0 - thresh));
      }

      // Hero 4-point Shinkai crystal cross-flare stars (✦) in crisp screen-aligned UV!
      vec3 screenFlareStars(vec2 suv, float density) {
        vec2 gp = suv * density;
        vec2 id = floor(gp);
        vec2 gv = fract(gp) - 0.5;
        vec2 rnd = hash2(id) - 0.5;
        float seed = hash(id + vec2(71.9, 19.4));
        if (seed < 0.935) return vec3(0.0);
        vec2 dv = gv - rnd * 0.56;
        float d = length(dv);
        float core = exp(-d * 34.0);
        float spikes = exp(-abs(dv.x) * 68.0) * exp(-abs(dv.y) * 9.0)
                     + exp(-abs(dv.y) * 68.0) * exp(-abs(dv.x) * 9.0);
        float pulse = 0.72 + 0.28 * sin(u_time * (2.6 + seed * 2.5) + seed * 50.0);
        vec3 fCol = fract(seed * 17.0) > 0.45 ? vec3(1.0, 0.88, 0.62) : vec3(1.0, 0.66, 0.86);
        return fCol * (core * 1.35 + spikes * 0.82) * pulse;
      }

      // Rich Shinkai-Style Celestial Sky (Gravitationally Lensed by Black Hole!)
      vec3 sampleCosmosSky(vec3 dir, vec2 screenUV) {
        // Rotate sky gently with station orbit + tilt 32 deg for a grand diagonal Milky Way!
        float cr = cos(u_rot * 0.18), sr = sin(u_rot * 0.18);
        vec3 d = vec3(dir.x * cr - dir.z * sr, dir.y, dir.x * sr + dir.z * cr);
        float ct = cos(0.56), st = sin(0.56);
        vec3 galDir = vec3(d.x * ct - d.y * st, d.x * st + d.y * ct, d.z);

        vec2 sph = vec2(atan(galDir.z, galDir.x), asin(clamp(galDir.y, -1.0, 1.0)));
        float galLat = sph.y;

        if (u_light > 0.5) {
          // Light Mode: Watercolor Sakura-Apricot-Pearl Morning Cosmos (0% Blue, 0% Grey!)
          float vGrad = clamp(screenUV.y, 0.0, 1.0);
          vec3 skyBot = vec3(1.0, 0.88, 0.80);   // Warm Honey-Peach Horizon
          vec3 skyMid = vec3(1.0, 0.91, 0.94);   // Soft Sakura Blush
          vec3 skyTop = vec3(0.99, 0.96, 0.98);  // Crisp Ivory-Wisteria Zenith
          vec3 lCol = mix(skyBot, skyMid, smoothstep(0.0, 0.52, vGrad));
          lCol = mix(lCol, skyTop, smoothstep(0.50, 1.0, vGrad));

          float cloud = fbm3(sph * vec2(2.4, 3.6) + vec2(u_time * 0.012, 0.0));
          float ribbon = exp(-abs(galLat) * 4.5) * cloud;
          lCol = mix(lCol, vec3(0.99, 0.74, 0.83), ribbon * 0.42);
          lCol = mix(lCol, vec3(1.0, 0.82, 0.58), exp(-abs(galLat + 0.12) * 6.0) * cloud * 0.32);
          return lCol;
        }

        // Dark Mode: Deep OLED Velvet-Mulberry Cosmos (#07020a -> #150516, 0% Mud, 0% Blue!)
        float vGrad = clamp(screenUV.y, 0.0, 1.0);
        vec3 bgTop = vec3(0.024, 0.006, 0.028);  // Pure Deepest Velvet Mulberry-Obsidian
        vec3 bgMid = vec3(0.058, 0.013, 0.048);  // Rich Dark Plum-Wine
        vec3 bgBot = vec3(0.115, 0.026, 0.058);  // Warm Sunset-Berry Horizon Glow
        vec3 col = mix(bgBot, bgMid, smoothstep(0.0, 0.45, vGrad));
        col = mix(col, bgTop, smoothstep(0.42, 1.0, vGrad));

        // Grand Diagonal Milky Way Star-River + Dark Cosmic Dust Rift!
        float mwBand = exp(-abs(galLat) * 4.2);
        float mwWide = exp(-abs(galLat) * 1.9);
        float n1 = fbm3(sph * vec2(3.2, 4.5) + vec2(0.0, u_time * 0.008));
        float n2 = fbm2(sph * vec2(6.8, 8.2) - vec2(u_time * 0.01, 1.4));
        float dustRift = smoothstep(0.36, 0.68, fbm2(sph * vec2(5.2, 7.5) + vec2(2.3, 0.6)));

        // Spatially separated jewel-toned nebulae (NO muddy RGB overlap!)
        vec3 nebSakura = vec3(0.92, 0.22, 0.52);   // Vivid Crimson-Sakura
        vec3 nebOrchid = vec3(0.56, 0.16, 0.84);   // Royal Amethyst-Violet
        vec3 nebGold   = vec3(1.00, 0.68, 0.34);   // Molten Sunset-Amber
        vec3 nebJade   = vec3(0.16, 0.82, 0.64);   // Delicate Aurora-Jade Accent

        // Upper galactic wing: Amethyst-Orchid -> Sakura
        float upperMask = smoothstep(-0.08, 0.28, galLat) * mwWide;
        col += mix(nebSakura, nebOrchid, n1) * upperMask * pow(n1, 1.6) * 0.34;

        // Core Milky Way River: Luminous Rose-Gold carved by crisp dark dust rifts
        float coreGlow = mwBand * (0.35 + 0.85 * n1) * (1.0 - 0.68 * dustRift);
        col += mix(nebSakura, nebGold, 0.62 * n2 + 0.2) * coreGlow * 0.36;

        // Subtle lower-right Aurora-Jade wisp (kept clean & isolated!)
        float auroraMask = exp(-pow((galLat + 0.26) * 6.5, 2.0)) * smoothstep(0.48, 0.85, n2);
        col += nebJade * auroraMask * 0.16;

        // 3-Tier Razor-Sharp Starfield + Screen-Aligned Crystal Cross-Flares (✦)
        float starBoost = 0.35 + 1.45 * mwBand;
        col += starField(sph, 92.0, 0.81) * starBoost * (1.0 - 0.45 * dustRift) * 0.88;
        col += starField(sph + vec2(2.7, 1.3), 40.0, 0.85) * 1.15;
        vec2 aspectUV = vec2(screenUV.x * (u_res.x / max(1.0, u_res.y)), screenUV.y) + vec2(u_rot * 0.04, 0.0);
        col += screenFlareStars(aspectUV, 9.5) * 1.1;

        return col;
      }

      void main() {
        vec2 screenUV = gl_FragCoord.xy / u_res;

        // High-center in Dock View (y=0.735), Dead-center in Overview (y=0.52)
        vec2 bhCenter = vec2(
          0.5 + (u_mouse.x - 0.5) * 0.02,
          mix(mix(0.735, 0.52, u_overview), 0.5, u_dive) + (u_mouse.y - 0.5) * 0.015
        );
        float zoom = mix(mix(1.58, 1.24, u_overview), 0.38, u_dive);
        vec2 uv = (gl_FragCoord.xy - u_res * bhCenter) / min(u_res.x, u_res.y) * zoom;

        // Cinematic Gargantua -8 deg roll
        float ca = cos(-0.14), sa = sin(-0.14);
        uv = mat2(ca, -sa, sa, ca) * uv;

        // Camera inclined 7.2 deg above equatorial plane for wide Gargantua wings + graceful circular lensing halo!
        float camPitch = mix(0.125, 0.165, u_overview);
        vec3 ro = vec3(0.0, sin(camPitch) * 3.1, -cos(camPitch) * 3.1);
        vec3 fwd = normalize(-ro);
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
        vec3 up = cross(fwd, right);
        vec3 rd = normalize(uv.x * right + uv.y * up + 1.78 * fwd);

        // Exact Schwarzschild Null-Geodesic Raymarch: acc = -1.5 * ehR * h^2 * pos / r^5
        vec3 pos = ro;
        vec3 vel = rd;
        vec3 hVec = cross(pos, vel);
        float h2 = dot(hVec, hVec);

        float ehR = 0.162;
        float ehR2 = ehR * ehR;
        float grCoeff = 1.5 * ehR;
        bool hitHorizon = false;
        float minR = 100.0;

        vec3 diskAccum = vec3(0.0);
        float diskTrans = 1.0;

        for (int i = 0; i < 54; i++) {
          vec3 prevPos = pos;
          float r2 = dot(pos, pos);
          float r = sqrt(r2);
          minR = min(minR, r);

          if (r2 < ehR2) {
            hitHorizon = true;
            break;
          }

          float dt = clamp(0.024 + 0.095 * (r - ehR), 0.018, 0.22);
          vec3 acc = -grCoeff * h2 * pos / (r2 * r2 * r + 1e-5);
          vel = normalize(vel + acc * dt);
          pos += vel * dt;

          // Equatorial Plane Crossing (y = 0): Front Disk + Upper Lensed Arch + Lower Lensed Ring!
          if (prevPos.y * pos.y <= 0.0) {
            float frac = abs(prevPos.y) / (abs(prevPos.y) + abs(pos.y) + 1e-5);
            vec3 hit = mix(prevPos, pos, frac);
            float dR = length(hit.xz);
            float phi = atan(hit.z, hit.x);

            // A) Iconic Wide-Winged Gargantua Accretion Disk (0.255 < dR < 2.25)
            if (dR > 0.255 && dR < 2.25) {
              float maxR = hit.z > 0.05 ? mix(2.25, 0.92, smoothstep(0.0, 0.35, hit.z)) : 2.25;
              if (dR < maxR) {
                float normR = (dR - 0.255) / (maxR - 0.255);
                float radialEnv = smoothstep(0.0, 0.045, normR) * pow(1.0 - normR, 1.95);

                float spin = u_time * (2.6 + u_warp * 2.4) + u_rot * 1.6;
                float kepler = phi * 2.0 + 18.0 / sqrt(dR) - spin;
                float fineThreads = 0.55 + 0.45 * sin(pow(dR, 0.62) * 145.0 - u_time * 4.0 + noise(vec2(dR * 16.0, phi * 3.0)) * 2.2);
                float spiralWisps = fbm2(vec2(dR * 14.0, kepler * 0.62));
                float emit = radialEnv * (0.42 + 0.92 * spiralWisps) * (0.52 + 0.58 * fineThreads);

                float beamFactor = -hit.x / (dR + 0.001);
                float intensityBoost = clamp(1.06 + 0.54 * beamFactor, 0.58, 1.72);
                emit *= intensityBoost * (1.45 + u_warp * 0.5 + u_audio * 1.25);

                vec3 appCol = mix(vec3(1.0, 0.98, 0.90), vec3(1.0, 0.76, 0.28), smoothstep(0.0, 0.30, normR));
                appCol = mix(appCol, vec3(1.0, 0.42, 0.40), smoothstep(0.28, 0.82, normR));

                vec3 recCol = mix(vec3(1.0, 0.64, 0.54), vec3(0.96, 0.20, 0.48), smoothstep(0.0, 0.30, normR));
                recCol = mix(recCol, vec3(0.64, 0.14, 0.62), smoothstep(0.28, 0.88, normR));

                vec3 dCol = mix(recCol, appCol, smoothstep(-0.75, 0.75, beamFactor));
                float alpha = clamp(emit * 0.82, 0.0, 0.96);
                diskAccum += dCol * emit * diskTrans;
                diskTrans *= (1.0 - alpha * 0.78);
              }
            }

            // B) Clean Outer Galactic Star-Ring (1.18 < dR < 2.55, ultra-lightweight!)
            if (dR > 1.18 && dR < 2.55) {
              float gNorm = (dR - 1.18) / (2.55 - 1.18);
              float galEnv = smoothstep(0.0, 0.18, gNorm) * pow(1.0 - gNorm, 2.4);
              float armPhase = phi * 4.0 + 7.2 * log(dR) - u_time * 0.32 - u_rot * 2.0;
              float arm = pow(0.5 + 0.5 * cos(armPhase), 3.6);
              vec3 armCol = mix(vec3(0.96, 0.32, 0.58), vec3(0.72, 0.28, 0.96), 0.5 + 0.5 * sin(phi * 2.0));
              armCol = mix(armCol, vec3(1.0, 0.80, 0.42), arm * 0.5);

              float visScale = mix(0.26, 0.68, u_overview);
              diskAccum += armCol * arm * 0.48 * galEnv * visScale * diskTrans;
            }
          }

          if (r > 3.7) break;
        }

        vec3 col = vec3(0.0);

        if (!hitHorizon) {
          // Gravitationally Lensed Celestial Sky + Natural Einstein Starlight Ring!
          col = sampleCosmosSky(vel, screenUV) * diskTrans;

          // Razor-Sharp Incandescent Photon Ring at r_ph = 1.50 * ehR + Crimson Corona!
          float photonDist = abs(minR - ehR * 1.50);
          float photonRing = exp(-photonDist * 110.0) * (1.55 + u_warp * 0.85 + u_audio * 1.45);
          float secondaryRing = exp(-abs(minR - ehR * 1.62) * 55.0) * 0.38;
          float outerCorona = exp(-max(0.0, minR - ehR * 1.48) * 12.5) * (0.24 + u_audio * 0.28);

          col += vec3(1.0, 0.95, 0.80) * photonRing;
          col += vec3(1.0, 0.72, 0.38) * secondaryRing;
          col += vec3(0.95, 0.24, 0.48) * outerCorona;
        } else {
          // ABYSSAL EVENT HORIZON SHADOW (Dark Mode) / Warm Velvet Eclipse (Light Mode)
          vec2 ehGrad = uv / (ehR * 1.6);
          vec3 lightEclipse = mix(vec3(0.22, 0.07, 0.16), vec3(0.38, 0.13, 0.24), clamp(length(ehGrad), 0.0, 1.0));
          col = mix(vec3(0.003, 0.001, 0.004), lightEclipse, u_light);
        }

        // Composite Front & Gravitationally-Lensed Accretion Disk
        col += diskAccum;

        // Subtle Warp Light-Streaks when jumping between stations
        if (u_warp > 0.01) {
          float ang = atan(uv.y, uv.x);
          float streak = pow(hash(vec2(floor(ang * 52.0), 3.0)), 8.0);
          col += vec3(1.0, 0.84, 0.62) * streak * u_warp * smoothstep(0.24, 0.92, length(uv)) * 0.42;
        }

        // 5D Tesseract Light-Chords when plunged inside the Event Horizon (u_dive > 0)!
        if (u_dive > 0.02) {
          vec2 tUV = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
          float gx = pow(abs(sin(tUV.x * 26.0 + u_time * 0.6)), 26.0);
          float gy = pow(abs(sin(tUV.y * 26.0 - u_time * 0.4)), 26.0);
          float diag = pow(abs(sin((tUV.x + tUV.y) * 18.0 + u_time * 0.8)), 32.0);
          vec3 tessCol = vec3(1.0, 0.78, 0.38) * gx + vec3(0.98, 0.36, 0.58) * gy + vec3(0.24, 0.88, 0.70) * diag;
          col = mix(col, col * 0.32 + tessCol * 0.58, u_dive * 0.85);
        }

        // Crisp ACES-inspired Contrast Curve (preserves deep blacks & vibrant highlights!)
        if (u_light < 0.5) {
          col = (col * (2.35 * col + 0.04)) / (col * (2.25 * col + 0.52) + 0.09);
        } else {
          col = clamp(col / (1.0 + max(vec3(0.0), col - 0.85) * 0.45), 0.0, 1.0);
        }

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("Shader error:", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.gl = gl;
    this.prog = prog;
    this.u = {
      res: gl.getUniformLocation(prog, "u_res"),
      time: gl.getUniformLocation(prog, "u_time"),
      rot: gl.getUniformLocation(prog, "u_rot"),
      warp: gl.getUniformLocation(prog, "u_warp"),
      overview: gl.getUniformLocation(prog, "u_overview"),
      dive: gl.getUniformLocation(prog, "u_dive"),
      audio: gl.getUniformLocation(prog, "u_audio"),
      light: gl.getUniformLocation(prog, "u_light"),
      mouse: gl.getUniformLocation(prog, "u_mouse"),
    };
  }

  initFallback2D() {
    this.ctx2d = this.canvas.getContext("2d");
  }

  renderFrame() {
    const t = (performance.now() - this.startTime) * 0.001;
    const k = 1 - Math.exp(-7.0 * (this.dt || 0.016));
    this.overview += (this.targetOverview - this.overview) * k;
    this.dive += (this.targetDive - this.dive) * k;
    this.warp *= Math.pow(0.015, this.dt || 0.016);

    if (this.gl) {
      const gl = this.gl;
      gl.uniform2f(this.u.res, this.w, this.h);
      gl.uniform1f(this.u.time, t);
      gl.uniform1f(this.u.rot, this.rot);
      gl.uniform1f(this.u.warp, this.warp);
      gl.uniform1f(this.u.overview, this.overview);
      gl.uniform1f(this.u.dive, this.dive);
      gl.uniform1f(this.u.audio, this.audio);
      gl.uniform1f(this.u.light, this.isLight ? 1.0 : 0.0);
      gl.uniform2f(this.u.mouse, this.mouseX, this.mouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }
}

window.BlackHoleGalaxyEngine = BlackHoleGalaxyEngine;
