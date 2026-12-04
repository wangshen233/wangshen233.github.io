/* ==========================================================================
   Station 233 · Horizon Lab (horizon-lab.js)
   1) Schwarzschild Relativistic Gravitational Slingshot Paper-Boat Lab
      (Live curved trajectory predictor + perihelion rosette orbits +
       frame-dragging Δv slingshot boosts + event horizon spaghettification)
   2) Event Horizon Hidden 5D Tesseract Protocol CLI (wangshen233@horizon:~$)
   ========================================================================== */

(function () {
  const BOAT_PALETTE = [
    { name: "翡翠号", stroke: "#46e0b6", fill: "#e4fbf3", glow: "70, 224, 182" },
    { name: "琥珀号", stroke: "#ffd166", fill: "#fff6de", glow: "255, 209, 102" },
    { name: "樱霞号", stroke: "#ff6b9d", fill: "#ffe6ef", glow: "255, 107, 157" },
    { name: "星紫号", stroke: "#cb80ff", fill: "#f5e8ff", glow: "203, 128, 255" },
  ];

  // Normalized Schwarzschild Physics Constants (length unit = Event Horizon Shadow Radius bhR!)
  const GM = 1.65;        // Gravitational parameter in units of bhR^3 / step^2
  const GR_ALPHA = 0.42;  // General-Relativistic 1/r^4 perihelion precession strength
  const DT = 0.085;

  const state = {
    probes: [],
    flares: [],
    banners: [],
    capturedCount: 0,
    maxBoostPct: 0,
    aiming: false,
    aimStartX: 0,
    aimStartY: 0,
    aimCurX: 0,
    aimCurY: 0,
    hoveringBH: false,
    terminalOpen: false,
    ticketOpen: false,
    rootUnlocked: localStorage.getItem("station233-root") === "1",
    cmdHistory: [],
    histIdx: -1,
    colorCursor: 0,
  };

  const STATION_TITLES = [
    "00 先頭運転室 · CAB",
    "01 海辺の工房 · TURB",
    "02 星影の関所 · SENTINEL",
    "03 黄金の契り · UPI",
    "04 潮風の街角 · APPLE",
    "05 全公開車庫 · CARGO",
    "06 読書サロン · NOTES",
    "07 茜色の海 · WAKE",
  ];

  function stepRelativistic(px, py, vx, vy) {
    const r2 = px * px + py * py;
    const r = Math.sqrt(r2);
    if (r < 0.92) {
      return { px, py, vx, vy, r, captured: true };
    }
    const L = px * vy - py * vx; // Specific angular momentum
    // Schwarzschild effective force: -GM/r^2 - GR_ALPHA * L^2 / r^4
    const accelMag = GM / r2 + (GR_ALPHA * L * L) / (r2 * r2);
    const ax = (-accelMag * px) / r;
    const ay = (-accelMag * py) / r;

    // Subtle Kerr prograde frame-dragging boost near photon sphere (1.0 < r < 2.2)
    let dragX = 0, dragY = 0;
    if (r < 2.3) {
      const frameDrag = 0.018 / (r2 * r);
      dragX = py * frameDrag;
      dragY = -px * frameDrag;
    }

    const nvx = vx + (ax + dragX) * DT;
    const nvy = vy + (ay + dragY) * DT;
    const npx = px + nvx * DT;
    const npy = py + nvy * DT;
    return { px: npx, py: npy, vx: nvx, vy: nvy, r: Math.hypot(npx, npy), captured: false };
  }

  function predictTrajectory(px0, py0, vx0, vy0, steps = 150) {
    const pts = [{ x: px0, y: py0 }];
    let px = px0, py = py0, vx = vx0, vy = vy0;
    let minR = Infinity;
    let captured = false;

    for (let i = 0; i < steps; i++) {
      const res = stepRelativistic(px, py, vx, vy);
      px = res.px; py = res.py; vx = res.vx; vy = res.vy;
      minR = Math.min(minR, res.r);
      pts.push({ x: px, y: py });
      if (res.captured) {
        captured = true;
        break;
      }
      if (res.r > 12) break;
    }

    const vEnd2 = vx * vx + vy * vy;
    const energy = 0.5 * vEnd2 - GM / Math.max(0.5, Math.hypot(px, py));
    let fate = "orbit"; // Bound precessing rosette orbit
    if (captured) fate = "capture";
    else if (energy > 0.02) fate = "slingshot";

    return { pts, fate, minR };
  }

  function spawnProbe(px, py, vx, vy, customPalette) {
    const pal = customPalette || BOAT_PALETTE[state.colorCursor++ % BOAT_PALETTE.length];
    if (state.probes.length >= 14) state.probes.shift();
    state.probes.push({
      px,
      py,
      vx,
      vy,
      v0: Math.max(0.15, Math.hypot(vx, vy)),
      minR: Infinity,
      slingshotAwarded: false,
      trail: [{ x: px, y: py }],
      pal,
      age: 0,
    });
    updateHudStats();
  }

  function launchDemoFleet() {
    // 1) Emerald-Jade: Tight Relativistic Precessing Rosette Flower Orbit!
    spawnProbe(0, -2.25, 0.92, 0.0, BOAT_PALETTE[0]);
    // 2) Honey-Gold: Close Photon-Sphere Hyperbolic Gravitational Slingshot!
    spawnProbe(-3.8, -1.62, 1.18, 0.14, BOAT_PALETTE[1]);
    // 3) Sakura-Pink: Critical Spiral Plunge into the Event Horizon!
    spawnProbe(2.7, 1.5, -0.52, -0.12, BOAT_PALETTE[2]);
    // 4) Wisteria-Orchid: Wide Elliptical Counter-Precessing Orbit!
    spawnProbe(0, 2.75, -0.78, 0.05, BOAT_PALETTE[3]);
  }

  function clearProbes() {
    state.probes = [];
    updateHudStats();
  }

  function updateHudStats() {
    const el = document.getElementById("slingshot-stats");
    if (!el) return;
    el.textContent = `在轨纸船 ${state.probes.length} · 视界吞噬 ${state.capturedCount} · 最高弹弓加速 +${state.maxBoostPct}%`;
  }

  /* ==========================================================================
     Event Horizon Hidden 5D Protocol Terminal
     ========================================================================== */
  function openTerminal() {
    if (state.terminalOpen) return;
    state.terminalOpen = true;
    const modal = document.getElementById("horizon-terminal");
    modal.classList.add("open");
    if (window.bhEngine) window.bhEngine.setDive(true);

    const out = document.getElementById("term-output");
    if (!out.dataset.booted) {
      out.dataset.booted = "1";
      appendTermHtml(`
        <div class="term-banner">
          <span class="c-gold">╔══════════════════════════════════════════════════════════════╗</span><br/>
          <span class="c-gold">║</span>  <span class="c-rose">EVENT HORIZON TESSERACT</span> · <span class="c-jade">Station 233 Pure-Protocol Shell</span>   <span class="c-gold">║</span><br/>
          <span class="c-gold">║</span>  r &lt; 2GM/c² · Zero Headless Browsers · 36-Op Rust VM Ready   <span class="c-gold">║</span><br/>
          <span class="c-gold">╚══════════════════════════════════════════════════════════════╝</span>
        </div>
        <div class="term-line"><span class="c-muted">[SYS]</span> 已穿过史瓦西视界，进入五维协议控制室。点击下方快捷指令或输入 <code>help</code>：</div>
      `);
    }
    setTimeout(() => document.getElementById("term-input")?.focus(), 120);
  }

  function closeTerminal() {
    state.terminalOpen = false;
    document.getElementById("horizon-terminal")?.classList.remove("open");
    if (window.bhEngine) window.bhEngine.setDive(false);
  }

  function appendTermHtml(html) {
    const out = document.getElementById("term-output");
    if (!out) return;
    const wrap = document.createElement("div");
    wrap.className = "term-block";
    wrap.innerHTML = html;
    out.appendChild(wrap);
    out.scrollTop = out.scrollHeight;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    state.cmdHistory.push(raw.trim());
    state.histIdx = state.cmdHistory.length;

    appendTermHtml(`<div class="term-prompt-echo"><span class="c-jade">wangshen233@horizon</span>:<span class="c-orchid">~</span>$ ${escapeHtml(raw)}</div>`);

    if (cmd === "help") {
      appendTermHtml(`
        <div class="term-grid">
          <div><code class="c-gold">crackme</code> — 挑战 0x233 逆向关卡（输入 <code>key 0x??</code> 解锁鎏金 ROOT 乘车券）</div>
          <div><code class="c-gold">ja4</code> — 拆解纯协议 TLS 1.3 ClientHello 指纹与 HTTP/2 帧结构</div>
          <div><code class="c-gold">sentinel</code> — 实时运行 Sentinel-rs 36 指令字节码虚拟机追踪</div>
          <div><code class="c-gold">ticket</code> — 打开 233 系银河特等舱乘车券印票机（导出高清 PNG）</div>
          <div><code class="c-gold">whoami</code> / <code class="c-gold">repos</code> / <code class="c-gold">ping</code> — 查看驾驶室档案、公开仓库与握手延迟</div>
          <div><code class="c-gold">slingshot</code> — 跃迁至「全景黑洞星系」并齐射四艘引力弹弓实验纸船</div>
          <div><code class="c-gold">clear</code> / <code class="c-gold">exit</code> — 清屏 / 点火脱离黑洞事件视界</div>
        </div>
      `);
    } else if (cmd === "ja4") {
      appendTermHtml(`
        <div class="term-card mono">
          <div><span class="c-gold">[JA4 FINGERPRINT]</span> <code>t13d1516h2_8daaf6152771_e5627efa2ab1</code></div>
          <div><span class="c-rose">├─ JA4_a :</span> <code>t13d1516h2</code> (TCP · TLS 1.3 · SNI=domain · 15 Ciphers · 16 Exts · ALPN=h2)</div>
          <div><span class="c-jade">├─ JA4_b :</span> <code>8daaf6152771</code> (SHA256[:12] sorted cipher suites, GREASE 0x?a?a filtered)</div>
          <div><span class="c-orchid">├─ JA4_c :</span> <code>e5627efa2ab1</code> (SHA256[:12] ext order + sig_algs 0403,0804,0401,0503)</div>
          <div><span class="c-gold">└─ H2 FRM:</span> <code>SETTINGS[1:65536, 2:0, 4:6291456, 6:262144]</code> · <code>WINDOW_UPDATE=15663105</code> · 0 Chromium PID</div>
        </div>
      `);
    } else if (cmd === "crackme") {
      const statusBadge = state.rootUnlocked
        ? `<span class="c-jade">[已解锁 ROOT 0xE9]</span>`
        : `<span class="c-rose">[LOCKED · 等待输入 key]</span>`;
      appendTermHtml(`
        <div class="term-card mono">
          <div><span class="c-gold">★ [CrackMe · 0x233]</span> Sentinel Gatekeeper Bytecode ${statusBadge}</div>
          <div style="margin-top:6px;color:#f5dce6">
            <code>0x00401233:  b0 ac        mov    al, 0xAC</code><br/>
            <code>0x00401235:  c0 c0 04     rol    al, 0x04        ; 8-bit 循环左移 4 位</code><br/>
            <code>0x00401238:  34 ??        xor    al, &lt;KEY&gt;       ; 令异或结果等于 0x23</code><br/>
            <code>0x0040123a:  3c 23        cmp    al, 0x23</code><br/>
            <code>0x0040123c:  74 08        je     unlock_root_cabin</code>
          </div>
          <div style="margin-top:6px"><span class="c-orchid">提示:</span> 输入 <code class="c-gold">key 0x??</code>（支持十六进制或十进制）提交答案，点亮鎏金 ROOT 乘车券！</div>
        </div>
      `);
    } else if (cmd.startsWith("key ") || /^0x[0-9a-f]+$/.test(cmd) || cmd === "233") {
      const arg = cmd.startsWith("key ") ? cmd.slice(4).trim() : cmd;
      const val = arg.startsWith("0x") ? parseInt(arg, 16) : parseInt(arg, 10);
      if (Number.isNaN(val) || val < 0 || val > 255) {
        appendTermHtml(`<div class="term-line c-rose">[ERR] 请输入单字节密钥 (0x00–0xFF)，例如 <code>key 0x80</code></div>`);
        return;
      }
      const rol = ((0xAC << 4) | (0xAC >> 4)) & 0xFF;
      const res = (rol ^ val) & 0xFF;
      const hexIn = "0x" + val.toString(16).toUpperCase().padStart(2, "0");
      const hexOut = "0x" + res.toString(16).toUpperCase().padStart(2, "0");

      if (res === 0x23) {
        state.rootUnlocked = true;
        localStorage.setItem("station233-root", "1");
        window.stationRadio?.playSfx?.("unlock");
        window.bhEngine?.triggerWarp?.(1.35);
        syncTicketUnlockUI();
        appendTermHtml(`
          <div class="term-card mono" style="border-left-color:#46e0b6">
            <div><span class="c-jade">✓ [ZF=1 · ACCESS GRANTED]</span> <code>0xCA ^ ${hexIn} (${val}) == 0x23</code>！</div>
            <div>已解锁 <strong class="c-gold">★ ROOT 0xE9 (NO.233) 鎏金逆向特等舱</strong> 权限与专属印章！</div>
            <div style="margin-top:8px">
              <button type="button" class="term-exit-btn" data-open-ticket="1">🎟️ 立即印制鎏金 ROOT 0xE9 纪念乘车券 →</button>
            </div>
          </div>
        `);
      } else {
        appendTermHtml(`
          <div class="term-line mono c-rose">
            ✗ [ZF=0 · CMP FAILED] <code>0xAC ROL 4 = 0xCA</code> → <code>0xCA ^ ${hexIn} = ${hexOut} != 0x23</code>，再算算？
          </div>
        `);
      }
    } else if (cmd === "ticket" || cmd === "pass") {
      closeTerminal();
      openTicketModal();
    } else if (cmd === "whoami") {
      const stars = document.getElementById("stat-stars")?.textContent || "283";
      const forks = document.getElementById("stat-forks")?.textContent || "305";
      appendTermHtml(`
        <div class="term-card">
          <div><span class="c-rose">● OPERATOR:</span> <strong>日天 (@wangshen233)</strong> · Boarding since 2022.09</div>
          <div><span class="c-jade">● ARSENAL :</span> Python · Rust · Go · TypeScript · BoringSSL · Docker · Linux</div>
          <div><span class="c-gold">● METRICS :</span> ★ ${escapeHtml(stars)} Stars · ⑂ ${escapeHtml(forks)} Forks · 0 Chromium Instances</div>
          <div><span class="c-orchid">● CREED   :</span> "只要能把状态机和加密挑战在协议层还原清楚，就绝不启动无头浏览器。"</div>
        </div>
      `);
    } else if (cmd === "repos" || cmd === "ls") {
      const list = (window.allRepos || []).slice(0, 6);
      const rows = list.map((r) =>
        `<div><span class="c-gold">★ ${String(r.stargazers_count || 0).padEnd(3)}</span> <span class="c-jade">[${escapeHtml(r.language || "Protocol")}]</span> <a href="${r.html_url}" target="_blank" rel="noopener">${escapeHtml(r.name)} ↗</a></div>`
      ).join("");
      appendTermHtml(`<div class="term-card">${rows || "正在同步 GitHub 仓库..."}</div>`);
    } else if (cmd === "sentinel" || cmd === "vm") {
      runSentinelVmTrace();
    } else if (cmd === "ping") {
      appendTermHtml(`
        <div class="term-line">
          <span class="c-jade">[TLS 1.3]</span> BoringSSL JA4=<code>t13d1516h2_8daaf6152771_e5627efa2ab1</code> → ALPN <code>h2</code><br/>
          64 bytes from horizon-233.internal: seq=1 time=<span class="c-gold">0.38 ms</span> (pure socket)<br/>
          64 bytes from horizon-233.internal: seq=2 time=<span class="c-gold">0.31 ms</span> (zero DOM overhead)
        </div>
      `);
    } else if (cmd === "slingshot") {
      closeTerminal();
      if (window.trainController?.toggleOverview) {
        window.trainController.toggleOverview(true);
      }
      setTimeout(() => launchDemoFleet(), 450);
    } else if (cmd === "clear") {
      const out = document.getElementById("term-output");
      if (out) out.innerHTML = "";
    } else if (cmd === "exit" || cmd === "quit") {
      closeTerminal();
    } else {
      appendTermHtml(`<div class="term-line c-rose">未知视界指令: <code>${escapeHtml(raw)}</code>（输入 <code>help</code> 查看可用命令）</div>`);
    }
  }

  function runSentinelVmTrace() {
    const steps = [
      `[0x01] <span class="c-gold">OP_INIT_CTX</span>      seed=0x8f23a91c  heap=1.6MB (No Node.js)`,
      `[0x08] <span class="c-orchid">OP_FETCH_NONCE</span>   challenge_len=64 difficulty=0x0003`,
      `[0x13] <span class="c-jade">OP_XOR_ROTATE</span>    r0 ^= rotl64(r1, 17)  cycles=42`,
      `[0x1B] <span class="c-gold">OP_FNV1A_FOLD</span>    digest=0x7c91e044b21a90d3`,
      `[0x21] <span class="c-orchid">OP_TLS_JA4_BIND</span>  cipher=TLS_AES_128_GCM_SHA256`,
      `[0x24] <span class="c-rose">OP_EMIT_TOKEN</span>    ✓ Sentinel Token 逐字节对齐完成 · 耗时 <strong class="c-jade">0.19 ms</strong>！`,
    ];
    const block = document.createElement("div");
    block.className = "term-card mono";
    document.getElementById("term-output")?.appendChild(block);

    steps.forEach((line, idx) => {
      setTimeout(() => {
        const d = document.createElement("div");
        d.innerHTML = line;
        block.appendChild(d);
        const out = document.getElementById("term-output");
        if (out) out.scrollTop = out.scrollHeight;
      }, idx * 130);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ==========================================================================
     Commemorative HD Galactic Boarding Pass Printer (1040×420 Canvas, 0% Dark Blue!)
     ========================================================================== */
  function syncTicketUnlockUI() {
    const badge = document.getElementById("ticket-tier-badge");
    const hintBtn = document.getElementById("ticket-crackme-jump");
    if (badge) {
      badge.textContent = state.rootUnlocked ? "★ ROOT 0xE9 · 鎏金逆向特等舱" : "CLASS A · 展望特等席";
      badge.classList.toggle("root-unlocked", state.rootUnlocked);
    }
    if (hintBtn) {
      hintBtn.classList.toggle("unlocked", state.rootUnlocked);
      hintBtn.innerHTML = state.rootUnlocked
        ? "✓ 已通过 <code>0xAC ROL 4 ^ 0xE9 == 0x23</code> 验证 · 鎏金 ROOT 印章已加盖！"
        : "🔐 解开视界终端 <code>crackme</code> (Key=0x??) 可升级鎏金 <strong>ROOT 0xE9</strong> 印章 →";
    }
  }

  function drawBoardingPass() {
    const canvas = document.getElementById("ticket-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const root = state.rootUnlocked;
    const rawName = (document.getElementById("ticket-name-input")?.value || "Traveler").trim() || "Traveler";
    const passenger = rawName.startsWith("@") ? rawName : `@${rawName}`;
    const carIdx = Number(window.__activeCarIndex || 0);
    const destTitle = STATION_TITLES[carIdx] || STATION_TITLES[0];
    const orbitTxt = document.getElementById("speed-readout")?.textContent || "GALAXY · 000°";
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, ".");

    ctx.clearRect(0, 0, W, H);

    // 1) Rich Velvet Mulberry-Obsidian & Crimson-Gold Card Base (0% Dark Blue!)
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (root) {
      bg.addColorStop(0, "#1c0916");
      bg.addColorStop(0.52, "#321327");
      bg.addColorStop(1, "#210c19");
    } else {
      bg.addColorStop(0, "#190a15");
      bg.addColorStop(0.55, "#2b1222");
      bg.addColorStop(1, "#180913");
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(4, 4, W - 8, H - 8, 22);
    ctx.fillStyle = bg;
    ctx.fill();

    // Ambient warm radial glows
    const glowA = ctx.createRadialGradient(500, 190, 10, 500, 190, 320);
    glowA.addColorStop(0, root ? "rgba(255, 209, 102, 0.22)" : "rgba(255, 107, 157, 0.18)");
    glowA.addColorStop(1, "rgba(255, 107, 157, 0)");
    ctx.fillStyle = glowA;
    ctx.fill();

    // Outer Filigree Border
    const borderGrad = ctx.createLinearGradient(0, 0, W, H);
    borderGrad.addColorStop(0, root ? "#ffd166" : "#ff6b9d");
    borderGrad.addColorStop(0.5, root ? "#ff8456" : "#46e0b6");
    borderGrad.addColorStop(1, root ? "#ffd166" : "#cb80ff");
    ctx.lineWidth = 3;
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Inner hairline border
    ctx.beginPath();
    ctx.roundRect(14, 14, W - 28, H - 28, 16);
    ctx.strokeStyle = root ? "rgba(255, 209, 102, 0.32)" : "rgba(255, 186, 168, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 2) Top Header Ribbon (Left Main Section x: 36..736)
    const hdrGrad = ctx.createLinearGradient(32, 28, 740, 28);
    hdrGrad.addColorStop(0, root ? "rgba(255, 209, 102, 0.22)" : "rgba(255, 107, 157, 0.2)");
    hdrGrad.addColorStop(1, "rgba(70, 224, 182, 0.08)");
    ctx.fillStyle = hdrGrad;
    ctx.beginPath();
    ctx.roundRect(32, 28, 704, 46, 12);
    ctx.fill();

    ctx.font = "700 15px 'Yu Mincho', 'Songti SC', Georgia, serif";
    ctx.fillStyle = "#ffd166";
    ctx.fillText("233系 · 茜色の銀河鉄道株式会社", 48, 56);

    ctx.font = "700 12px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = root ? "#46e0b6" : "#ff9ebb";
    ctx.textAlign = "right";
    ctx.fillText(root ? "★ ROOT 0xE9 · SOVEREIGN PASS" : "GALACTIC EXPRESS · BOARDING PASS", 720, 56);
    ctx.textAlign = "left";

    // 3) Route Section + Central Gravitationally-Lensed Gargantua Emblem!
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = "#b896a6";
    ctx.fillText("ORIGIN · 始発駅", 42, 110);
    ctx.fillText("DESTINATION · 停車駅", 485, 110);

    ctx.font = "700 24px 'Yu Mincho', 'Songti SC', Georgia, serif";
    ctx.fillStyle = "#fff5f8";
    ctx.fillText("STATION 233", 42, 142);
    ctx.font = "600 13px -apple-system, 'Microsoft YaHei', sans-serif";
    ctx.fillStyle = "#ff9ebb";
    ctx.fillText("茜色の海 · 零浏览器纯协议港", 42, 166);

    ctx.font = "700 21px 'Yu Mincho', 'Songti SC', Georgia, serif";
    ctx.fillStyle = "#ffd166";
    ctx.fillText(destTitle, 485, 142);
    ctx.font = "600 12.5px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = "#46e0b6";
    ctx.fillText(`${orbitTxt} · r > 1.5 r_s`, 485, 166);

    // Mini Gargantua Black Hole Emblem at (368, 136)
    const bx = 368, by = 136;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.14);
    // Lensed upper & lower arches
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 22, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 150, 104, 0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Accretion disk
    const dGrad = ctx.createLinearGradient(-56, 0, 56, 0);
    dGrad.addColorStop(0, "#ffd166");
    dGrad.addColorStop(0.5, "#fff7e6");
    dGrad.addColorStop(1, "#ff6b9d");
    ctx.beginPath();
    ctx.ellipse(0, 2, 54, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = dGrad;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    // Event horizon shadow + photon ring
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#080207";
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#ffe59e";
    ctx.stroke();
    ctx.restore();

    // Connecting route arrows
    ctx.strokeStyle = "rgba(255, 209, 102, 0.45)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(232, 136);
    ctx.lineTo(304, 136);
    ctx.moveTo(430, 136);
    ctx.lineTo(472, 136);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4) Passenger & Protocol Telemetry Boxes (y: 198..322)
    const cells = [
      { x: 42, w: 215, k: "PASSENGER · 乗客名", v: passenger.slice(0, 18), c: "#fff5f8" },
      { x: 270, w: 225, k: "CLASS & SEAT · 座席", v: root ? "ROOT 0xE9 · NO.233" : `CLASS A · 0${carIdx}-233`, c: "#ffd166" },
      { x: 508, w: 228, k: "TLS / VM FINGERPRINT", v: "JA4 t13d1516h2 · 36-Op", c: "#46e0b6" },
    ];
    cells.forEach((cell) => {
      ctx.fillStyle = "rgba(44, 22, 36, 0.78)";
      ctx.strokeStyle = "rgba(255, 186, 158, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cell.x, 198, cell.w, 74, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Consolas, monospace";
      ctx.fillStyle = "#b896a6";
      ctx.fillText(cell.k, cell.x + 14, 222);

      ctx.font = "700 16px ui-monospace, SFMono-Regular, Consolas, monospace";
      ctx.fillStyle = cell.c;
      ctx.fillText(cell.v, cell.x + 14, 252);
    });

    // Bottom Creed & Signature
    ctx.font = "600 12px 'Yu Mincho', 'Songti SC', Georgia, serif";
    ctx.fillStyle = "#e6ccd7";
    ctx.fillText("「好奇心の、その先へ。」 — 只要能在协议层还原清楚，就绝不启动无头浏览器。", 42, 316);

    ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = "#a68997";
    ctx.fillText(`ISSUED ${dateStr}  ·  OPERATOR @wangshen233  ·  https://wangshen233.github.io`, 42, 352);

    // 5) Perforated Tear Line at x = 768
    const perfX = 768;
    ctx.save();
    ctx.fillStyle = "#0c060b";
    ctx.beginPath();
    ctx.arc(perfX, 4, 14, 0, Math.PI * 2);
    ctx.arc(perfX, H - 4, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 209, 102, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(perfX, 24);
    ctx.lineTo(perfX, H - 24);
    ctx.stroke();
    ctx.restore();

    // 6) Right Tear-Off Stub (x: 794..1006)
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = "#ffd166";
    ctx.fillText("BOARDING STUB · 乗車券控", 796, 48);

    ctx.font = "700 28px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = root ? "#ffd166" : "#ff6b9d";
    ctx.fillText(root ? "SEAT 0xE9" : "SEAT 233", 796, 92);

    ctx.font = "600 12px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle = "#dec5d0";
    ctx.fillText(passenger.slice(0, 18), 796, 120);
    ctx.fillStyle = "#46e0b6";
    ctx.fillText(`DATE ${dateStr}`, 796, 144);

    // Decorative Seal / Hanko Stamp
    ctx.save();
    ctx.translate(902, 232);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.strokeStyle = root ? "#ffd166" : "#ff6b9d";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.strokeStyle = root ? "rgba(255, 209, 102, 0.45)" : "rgba(255, 107, 157, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = root ? "#ffd166" : "#ff6b9d";
    ctx.fillText(root ? "ROOT 0xE9" : "STATION 233", 0, -12);
    ctx.font = "700 15px 'Yu Mincho', 'Songti SC', serif";
    ctx.fillText(root ? "極秘逆向認印" : "日天 · 検印済", 0, 8);
    ctx.font = "600 9.5px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText("ZERO CHROMIUM", 0, 25);
    ctx.restore();

    // Multi-chromatic Vector Barcode along bottom of stub
    const barColors = ["#ffd166", "#ff6b9d", "#46e0b6", "#cb80ff"];
    let bxCur = 798;
    for (let i = 0; i < 34; i++) {
      const bw = (i * 7 + passenger.length) % 3 === 0 ? 3.5 : 1.8;
      ctx.fillStyle = barColors[i % barColors.length];
      ctx.globalAlpha = 0.82;
      ctx.fillRect(bxCur, 310, bw, 46);
      bxCur += bw + 3.6;
      if (bxCur > 998) break;
    }
    ctx.globalAlpha = 1;
    ctx.font = "600 10px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = "#a68997";
    ctx.fillText("233-0xE9-8DAAF6152771", 798, 372);
    ctx.restore();
  }

  function openTicketModal() {
    state.ticketOpen = true;
    syncTicketUnlockUI();
    document.getElementById("ticket-modal")?.classList.add("open");
    drawBoardingPass();
  }

  function closeTicketModal() {
    state.ticketOpen = false;
    document.getElementById("ticket-modal")?.classList.remove("open");
  }

  function downloadBoardingPass() {
    drawBoardingPass();
    const canvas = document.getElementById("ticket-canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = state.rootUnlocked ? "station-233-root-0xE9-pass.png" : "station-233-boarding-pass.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  /* ==========================================================================
     Canvas Rendering & Pointer Binding
     ========================================================================== */
  function initHorizonLab() {
    const canvas = document.getElementById("slingshot-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Bind Terminal UI controls
    document.getElementById("terminal-toggle")?.addEventListener("click", openTerminal);
    document.getElementById("wire-probe-btn")?.addEventListener("click", () => {
      openTerminal();
      runCommand("ja4");
    });
    document.getElementById("term-exit-btn")?.addEventListener("click", closeTerminal);
    document.getElementById("horizon-terminal")?.addEventListener("click", (e) => {
      if (e.target.id === "horizon-terminal") closeTerminal();
    });
    document.getElementById("term-output")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-ticket]");
      if (btn) {
        closeTerminal();
        openTicketModal();
      }
    });

    // Bind Boarding Pass Printer Modal controls
    document.getElementById("ticket-toggle")?.addEventListener("click", openTicketModal);
    document.getElementById("ticket-close-btn")?.addEventListener("click", closeTicketModal);
    document.getElementById("ticket-download-btn")?.addEventListener("click", downloadBoardingPass);
    document.getElementById("ticket-name-input")?.addEventListener("input", drawBoardingPass);
    document.getElementById("ticket-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "ticket-modal") closeTicketModal();
    });
    document.getElementById("ticket-crackme-jump")?.addEventListener("click", () => {
      closeTicketModal();
      openTerminal();
      if (!state.rootUnlocked) runCommand("crackme");
    });

    document.querySelectorAll(".term-chip").forEach((chip) => {
      chip.addEventListener("click", () => runCommand(chip.dataset.cmd || "help"));
    });

    const form = document.getElementById("term-form");
    const input = document.getElementById("term-input");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = "";
      runCommand(val);
    });

    input?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" && state.cmdHistory.length) {
        e.preventDefault();
        state.histIdx = Math.max(0, state.histIdx - 1);
        input.value = state.cmdHistory[state.histIdx] || "";
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        state.histIdx = Math.min(state.cmdHistory.length, state.histIdx + 1);
        input.value = state.cmdHistory[state.histIdx] || "";
      } else if (e.key === "Escape") {
        closeTerminal();
      }
    });

    // Bind Slingshot HUD buttons
    document.getElementById("btn-demo-fleet")?.addEventListener("click", () => {
      launchDemoFleet();
      window.bhEngine?.triggerWarp(0.6);
    });
    document.getElementById("btn-clear-orbit")?.addEventListener("click", clearProbes);
    document.getElementById("btn-dive-horizon")?.addEventListener("click", openTerminal);

    // Pointer Interactions: Black Hole Horizon Click + Slingshot Drag-to-Launch!
    let downX = 0, downY = 0, downOnBH = false;

    window.addEventListener("pointerdown", (e) => {
      if (state.terminalOpen || window.innerWidth <= 960) return;
      if (e.target.closest("a, button, input, .carriage, .slingshot-hud, .modal-sheet, .top-hud, .route-hud")) return;

      const bh = window.bhEngine?.getScreenBlackHole?.();
      if (!bh) return;

      downX = e.clientX;
      downY = e.clientY;
      const distBH = Math.hypot(e.clientX - bh.x, e.clientY - bh.y);
      downOnBH = distBH < bh.r * 0.92;

      // In Full Galaxy Overview Mode, dragging outside the Black Hole aims a Slingshot Paper Boat!
      if (window.trainController?.galaxyMode && window.trainController?.overviewMode && !downOnBH) {
        state.aiming = true;
        state.aimStartX = e.clientX;
        state.aimStartY = e.clientY;
        state.aimCurX = e.clientX;
        state.aimCurY = e.clientY;
      }
    });

    window.addEventListener("pointermove", (e) => {
      const bh = window.bhEngine?.getScreenBlackHole?.();
      if (bh && window.trainController?.galaxyMode && !state.terminalOpen) {
        const overUI = e.target.closest("a, button, input, .carriage, .slingshot-hud, .top-hud, .route-hud");
        state.hoveringBH = !overUI && Math.hypot(e.clientX - bh.x, e.clientY - bh.y) < bh.r * 0.92;
        document.body.style.cursor = state.hoveringBH ? "pointer" : "";
      } else {
        state.hoveringBH = false;
      }

      if (state.aiming) {
        state.aimCurX = e.clientX;
        state.aimCurY = e.clientY;
      }
    });

    window.addEventListener("pointerup", (e) => {
      const bh = window.bhEngine?.getScreenBlackHole?.();
      const dragDist = Math.hypot(e.clientX - downX, e.clientY - downY);

      if (downOnBH && dragDist < 12 && window.trainController?.galaxyMode && !state.terminalOpen) {
        downOnBH = false;
        state.aiming = false;
        openTerminal();
        return;
      }
      downOnBH = false;

      if (state.aiming && bh) {
        state.aiming = false;
        if (dragDist >= 10) {
          const px = (state.aimStartX - bh.x) / bh.r;
          const py = (state.aimStartY - bh.y) / bh.r;
          const vx = ((state.aimStartX - state.aimCurX) / bh.r) * 0.42;
          const vy = ((state.aimStartY - state.aimCurY) / bh.r) * 0.42;
          spawnProbe(px, py, vx, vy);
        }
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "`" && !e.target.closest("input, textarea")) {
        e.preventDefault();
        state.terminalOpen ? closeTerminal() : openTerminal();
      } else if (e.key === "Escape" && state.terminalOpen) {
        closeTerminal();
      }
    });

    // 60fps Render Loop for Slingshot Orbits & Event Horizon Lock-On HUD
    function render() {
      ctx.clearRect(0, 0, w, h);

      const isGalaxy = window.trainController?.galaxyMode && w > 960;
      const isOverview = Boolean(window.trainController?.overviewMode);
      const hud = document.getElementById("slingshot-hud");
      if (hud) hud.classList.toggle("visible", Boolean(isGalaxy && isOverview && !state.terminalOpen));

      const bh = window.bhEngine?.getScreenBlackHole?.();
      if (!isGalaxy || !bh) {
        requestAnimationFrame(render);
        return;
      }

      // 1) Event Horizon Hover Lock-On Reticle ("点击潜入五维终端")
      if (state.hoveringBH && !state.terminalOpen) {
        const pulse = 0.78 + 0.22 * Math.sin(performance.now() * 0.006);
        ctx.save();
        ctx.translate(bh.x, bh.y);
        ctx.rotate(performance.now() * 0.0008);
        ctx.beginPath();
        ctx.setLineDash([10, 8]);
        ctx.arc(0, 0, bh.r * 0.88, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 209, 102, ${0.75 * pulse})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(18, 8, 16, 0.82)";
        ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
        ctx.lineWidth = 1;
        const tagW = 248, tagH = 26;
        ctx.beginPath();
        ctx.roundRect(bh.x - tagW / 2, bh.y - 13, tagW, tagH, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        ctx.fillText("🕳️ EVENT HORIZON · 点击潜入视界终端", bh.x, bh.y + 4);
        ctx.restore();
      }

      // 2) Live Slingshot Aiming Vector & 150-Step Relativistic Predicted Curve!
      if (state.aiming) {
        const px0 = (state.aimStartX - bh.x) / bh.r;
        const py0 = (state.aimStartY - bh.y) / bh.r;
        const vx0 = ((state.aimStartX - state.aimCurX) / bh.r) * 0.42;
        const vy0 = ((state.aimStartY - state.aimCurY) / bh.r) * 0.42;
        const pred = predictTrajectory(px0, py0, vx0, vy0, 155);

        const colorMap = {
          orbit: "#46e0b6",     // Green-Jade: Stable Precessing Rosette Orbit!
          slingshot: "#ffd166", // Gold: Hyperbolic Gravity-Assist Slingshot!
          capture: "#ff5d7a",   // Crimson: Event Horizon Capture!
        };
        const labelMap = {
          orbit: "🟢 预测：相对论玫瑰进动环绕轨道",
          slingshot: "⚡ 预测：引力弹弓加速逃逸轨道",
          capture: "🔴 预测：坠入事件视界吞噬",
        };
        const pCol = colorMap[pred.fate];

        // Pull-back bow string
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(state.aimStartX, state.aimStartY);
        ctx.lineTo(state.aimCurX, state.aimCurY);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();

        // Curved GR predicted path around Gargantua!
        ctx.beginPath();
        pred.pts.forEach((pt, idx) => {
          const sx = bh.x + pt.x * bh.r;
          const sy = bh.y + pt.y * bh.r;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.strokeStyle = pCol;
        ctx.lineWidth = 2.1;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Fate label near launch point
        ctx.font = "600 12px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillStyle = pCol;
        ctx.fillText(labelMap[pred.fate], state.aimStartX + 14, state.aimStartY - 12);
        ctx.restore();
      }

      // 3) Step & Render Active Origami Star-Boat Probes
      for (let i = state.probes.length - 1; i >= 0; i--) {
        const pb = state.probes[i];
        // 2 substeps per frame for silky smooth relativistic curvature
        let capturedNow = false;
        for (let s = 0; s < 2; s++) {
          const res = stepRelativistic(pb.px, pb.py, pb.vx, pb.vy);
          pb.px = res.px; pb.py = res.py; pb.vx = res.vx; pb.vy = res.vy;
          pb.minR = Math.min(pb.minR, res.r);
          if (res.captured) {
            capturedNow = true;
            break;
          }
        }
        pb.age++;
        pb.trail.push({ x: pb.px, y: pb.py });
        if (pb.trail.length > 115) pb.trail.shift();

        const sx = bh.x + pb.px * bh.r;
        const sy = bh.y + pb.py * bh.r;
        const curR = Math.hypot(pb.px, pb.py);

        // Check Gravitational Slingshot Δv Award when climbing out of close periapsis!
        if (!pb.slingshotAwarded && pb.minR < 2.35 && curR > 2.8) {
          pb.slingshotAwarded = true;
          const vNow = Math.hypot(pb.vx, pb.vy);
          const boostPct = Math.max(12, Math.round(((vNow / pb.v0) - 1) * 100 + (2.4 - pb.minR) * 38));
          if (boostPct > state.maxBoostPct) state.maxBoostPct = boostPct;
          state.banners.push({ x: sx, y: sy, text: `⚡ +${boostPct}% Δv 引力弹弓!`, color: "#ffd166", alpha: 1.0 });
          updateHudStats();
        }

        if (capturedNow) {
          state.capturedCount++;
          state.flares.push({ x: sx, y: sy, r: 6, alpha: 1.0, color: pb.pal.stroke });
          state.banners.push({ x: sx, y: sy, text: `🕳️ ${pb.pal.name} 被视界吞噬!`, color: "#ff6b9d", alpha: 1.0 });
          window.bhEngine?.triggerWarp(0.7);
          state.probes.splice(i, 1);
          updateHudStats();
          continue;
        }

        // Remove probes that escaped far off-screen
        if (curR > 14) {
          state.probes.splice(i, 1);
          updateHudStats();
          continue;
        }

        // Draw luminous orbital ribbon trail
        if (pb.trail.length > 1) {
          ctx.save();
          for (let k = 1; k < pb.trail.length; k++) {
            const p0 = pb.trail[k - 1];
            const p1 = pb.trail[k];
            const frac = k / pb.trail.length;
            ctx.beginPath();
            ctx.moveTo(bh.x + p0.x * bh.r, bh.y + p0.y * bh.r);
            ctx.lineTo(bh.x + p1.x * bh.r, bh.y + p1.y * bh.r);
            ctx.strokeStyle = `rgba(${pb.pal.glow}, ${(frac * 0.78).toFixed(2)})`;
            ctx.lineWidth = 1.0 + frac * 2.2;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw Origami Paper Boat oriented along velocity vector (with spaghettification stretch near horizon!)
        const heading = Math.atan2(pb.vy, pb.vx);
        const stretch = curR < 1.5 ? 1 + (1.5 - curR) * 0.85 : 1;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(heading);
        ctx.scale(stretch, 1 / Math.sqrt(stretch));

        ctx.shadowColor = pb.pal.stroke;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-8, -6.5);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, 6.5);
        ctx.closePath();
        ctx.fillStyle = pb.pal.fill;
        ctx.fill();
        ctx.strokeStyle = pb.pal.stroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // 4) Accretion Capture Flares & Slingshot Δv Toasts
      for (let i = state.flares.length - 1; i >= 0; i--) {
        const fl = state.flares[i];
        fl.r += 2.6;
        fl.alpha *= 0.91;
        if (fl.alpha < 0.03) { state.flares.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.strokeStyle = fl.color;
        ctx.globalAlpha = fl.alpha;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      for (let i = state.banners.length - 1; i >= 0; i--) {
        const bn = state.banners[i];
        bn.y -= 0.7;
        bn.alpha *= 0.982;
        if (bn.alpha < 0.04) { state.banners.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = bn.alpha;
        ctx.font = "700 12px ui-monospace, SFMono-Regular, sans-serif";
        ctx.fillStyle = bn.color;
        ctx.fillText(bn.text, bn.x - 45, bn.y - 10);
        ctx.restore();
      }

      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }

  window.HorizonLab = {
    init: initHorizonLab,
    openTerminal,
    closeTerminal,
    openTicketModal,
    closeTicketModal,
    launchDemoFleet,
    clearProbes,
    isAiming: () => state.aiming,
    isTerminalOpen: () => state.terminalOpen,
  };

  document.addEventListener("DOMContentLoaded", initHorizonLab);
})();
