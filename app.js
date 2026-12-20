(() => {
  "use strict";

  const STAGE_GRAD = {
    0: "g-cyan",
    1: "g-emerald",
    2: "g-orange",
    3: "g-red",
    4: "g-purple",
    5: "g-amber",
    6: "g-blue"
  };

  const TOOLS = [
    { name: "accel-roofline", code: "RF", stage: 0, tier: "new-p0", group: "new", desc: "Roofline & Amdahl feasibility analyzer for FPGA acceleration workloads.", tags: ["p0", "dse", "roofline"] },
    { name: "conv-tiler", code: "CT", stage: 1, tier: "new-ext", group: "new", desc: "CNN Conv2D / GEMM loop-tiling and WS/OS/RS dataflow planner.", tags: ["dse", "cnn", "ai"] },
    { name: "bitwidth-opt", code: "BW", stage: 1, tier: "new-ext", group: "new", desc: "Multi-layer mixed-precision (INT4/INT8/INT16) bitwidth allocator.", tags: ["dse", "quant", "ai"] },
    { name: "bram-plan", code: "BM", stage: 1, tier: "new-p0", group: "new", desc: "On-chip BRAM/LUTRAM banking, line-buffer, and fragmentation planner.", tags: ["p0", "dse", "memory"] },
    { name: "dma-budget", code: "DM", stage: 1, tier: "new-p0", group: "new", desc: "Host-FPGA AXI/DMA burst, ping-pong buffer, and overlap scheduler.", tags: ["p0", "dse", "dma"] },
    { name: "ddr-arbiter", code: "DR", stage: 1, tier: "new-ext", group: "new", desc: "Multi-master DDR3/HP-port contention, tail-latency, and QoS simulator.", tags: ["dse", "ddr", "qos"] },
    { name: "fxp-forge", code: "FX", stage: 1, tier: "existing", group: "existing", desc: "Fixed-point (Qm.n) quantization analyzer & Verilog LUT generator.", tags: ["quant", "dsp"] },
    { name: "systolic-gen", code: "SY", stage: 2, tier: "new-ext", group: "new", desc: "Parameterized INT4/INT8/INT16 systolic array Verilog kernel generator.", tags: ["rtl", "cnn", "ai"] },
    { name: "axi-wrap", code: "AX", stage: 2, tier: "new-p0", group: "new", desc: "AXI4-Stream/DMA Verilog wrapper and PYNQ/C driver stub generator.", tags: ["p0", "rtl", "axi"] },
    { name: "memmap-lint", code: "MM", stage: 2, tier: "new-p2", group: "new", desc: "Multi-IP SoC memory map, alignment, IRQ, and C/Py/DTS drift auditor.", tags: ["p2", "soc", "audit"] },
    { name: "csrforge", code: "CS", stage: 2, tier: "existing", group: "existing", desc: "CSR register map validator & AXI4-Lite/APB3/C/Rust generator.", tags: ["soc", "axi", "csr"] },
    { name: "rtl-link", code: "RL", stage: 2, tier: "existing", group: "existing", desc: "Multi-file Verilog hierarchy linker and port-width auditor.", tags: ["rtl", "lint"] },
    { name: "clk-plan", code: "CK", stage: 2, tier: "existing", group: "existing", desc: "FPGA PLL/MMCM clock tree frequency divider planner.", tags: ["clock", "pll"] },
    { name: "rst-audit", code: "RS", stage: 3, tier: "new-p1", group: "new", desc: "Verilog reset domain crossing (RDC), polarity, and init static auditor.", tags: ["p1", "audit", "rdc"] },
    { name: "cdc-audit", code: "CD", stage: 3, tier: "existing", group: "existing", desc: "Clock Domain Crossing (CDC) static auditor.", tags: ["audit", "cdc"] },
    { name: "fsm-audit", code: "FS", stage: 3, tier: "existing", group: "existing", desc: "Verilog synthesis linter & FSM dead-end/latch auditor.", tags: ["audit", "fsm"] },
    { name: "sdc-lint", code: "SD", stage: 3, tier: "existing", group: "existing", desc: "SDC/XDC timing constraint static checker.", tags: ["audit", "sdc"] },
    { name: "pinconflict", code: "PC", stage: 3, tier: "existing", group: "existing", desc: "XDC pin collision & I/O standard conflict checker.", tags: ["audit", "xdc"] },
    { name: "tb-forge", code: "TB", stage: 4, tier: "new-p1", group: "new", desc: "Boundary test-vector generator, golden diff, and coverage auditor.", tags: ["p1", "verify", "tb"] },
    { name: "rv-pipe", code: "RV", stage: 4, tier: "existing", group: "existing", desc: "RV32IM assembler, Golden ISS, and 5-stage pipeline simulator.", tags: ["verify", "riscv", "sim"] },
    { name: "rtl-prove", code: "PR", stage: 4, tier: "existing", group: "existing", desc: "Verilog formal equivalence (CEC), BMC, and ATPG engine.", tags: ["verify", "formal"] },
    { name: "wave-assert", code: "WA", stage: 4, tier: "existing", group: "existing", desc: "Offline VCD temporal assertion & bus protocol verifier.", tags: ["verify", "vcd"] },
    { name: "tcl-gen", code: "TC", stage: 5, tier: "new-ext", group: "new", desc: "Reproducible Vivado TCL, Yosys .ys, and Verilator Makefile generator.", tags: ["impl", "vivado", "yosys"] },
    { name: "pipe-cut", code: "PI", stage: 5, tier: "new-ext", group: "new", desc: "Critical-path pipeline cut and Fmax optimization advisor.", tags: ["ppa", "timing", "fmax"] },
    { name: "pwr-budget", code: "PW", stage: 5, tier: "new-p1", group: "new", desc: "Vivado power and SAIF/VCD switching activity auditor & comparator.", tags: ["p1", "ppa", "power"] },
    { name: "util-budget", code: "UT", stage: 5, tier: "existing", group: "existing", desc: "Vivado & Yosys resource utilization budget auditor.", tags: ["ppa", "util"] },
    { name: "sta-digest", code: "ST", stage: 5, tier: "existing", group: "existing", desc: "OpenSTA & Vivado timing report summarizer.", tags: ["ppa", "sta"] },
    { name: "synth-diff", code: "SF", stage: 5, tier: "new-ext", group: "new", desc: "PPA regression aggregator merging util-budget, sta-digest, and pwr-budget.", tags: ["ppa", "regression"] },
    { name: "ila-digest", code: "IL", stage: 6, tier: "new-ext", group: "new", desc: "Vivado ILA CSV AXI4-Stream capture decoder and deadlock detector.", tags: ["hw", "debug", "ila"] },
    { name: "fpga-bench", code: "FB", stage: 6, tier: "new-p2", group: "new", desc: "Hardware/sim benchmark runner and Roofline/DMA calibration tool.", tags: ["p2", "hw", "bench"] },
    { name: "bit-manifest", code: "MF", stage: 6, tier: "new-p2", group: "new", desc: "Immutable bitstream/HWH/CSR/driver SHA-256 manifest bundler & verifier.", tags: ["p2", "release", "sha256"] }
  ];

  const PROFILES = {
    "p0-core": { tools: ["accel-roofline", "bram-plan", "dma-budget", "axi-wrap"], grad: "g-green", code: "P0" },
    "dse": { tools: ["accel-roofline", "conv-tiler", "bitwidth-opt", "bram-plan", "dma-budget", "ddr-arbiter"], grad: "g-cyan", code: "DS" },
    "rtl-audit": { tools: ["rst-audit", "fsm-audit", "cdc-audit", "sdc-lint", "memmap-lint"], grad: "g-red", code: "AU" },
    "verify": { tools: ["tb-forge", "rtl-prove", "wave-assert", "rv-pipe"], grad: "g-purple", code: "VF" },
    "ppa": { tools: ["tcl-gen", "util-budget", "sta-digest", "pipe-cut", "pwr-budget", "synth-diff"], grad: "g-amber", code: "PP" },
    "release": { tools: ["memmap-lint", "ila-digest", "fpga-bench", "bit-manifest"], grad: "g-teal", code: "RL" },
    "full": { tools: TOOLS.filter((t) => t.group === "new").map((t) => t.name), grad: "g-indigo", code: "18" },
    "all": { tools: [], grad: "g-emerald", code: "31" }
  };

  const I18N = {
    zh: {
      side_home: "首頁",
      side_search: "搜尋",
      lib_title: "你的工具庫",
      lib_projects: "精選專案",
      lib_more: "更多主題",
      hero_badge: "硬體與系統開發者 · 台灣",
      hero_sub: "RISC-V AI SoC · FPGA 硬體加速 · 31 套零依賴 EDA 工具 · 離線可驗證開發工具 · AI 安全",
      st_repos: "個倉庫",
      st_tools: "套獨立 EDA 工具",
      st_dot: "INT8 DOT64",
      st_cnn: "PYNQ-Z2 CNN",
      btn_follow: "前往 GitHub",
      quick_title: "快速瀏覽",
      pop_title: "熱門亮點 · fault-v RISC-V AI SoC",
      see_repo: "檢視倉庫 ↗",
      fv_1_t: "INT8 DOT64 自訂指令加速",
      fv_1_s: "12 條量化 NN 擴充指令（相較無乘法器之基礎 RV32I）",
      fv_2_t: "PYNQ-Z2 實板 CNN 推論",
      fv_2_s: "週期減少 80.77% · 7,596 次推論 · 195 輪壓測",
      fv_3_t: "SKY130 投片前功耗與面積",
      fv_3_s: "LibreLane 3.0.16 / OpenSTA 3.1 / KLayout · H1 面積 −3.7%",
      fv_4_t: "投片前簽核檢查狀態",
      fv_4_s: "DRC / LVS / antenna / STA / IR-EM clean · 僅 TT corner、無 pad ring/DFT（未下線）",
      tools_title: "fpga-flow · 31 套獨立工具清單",
      tools_sub: "零依賴 Python 獨立倉庫，點擊任意列即可加入下方執行列。",
      col_title: "工具",
      col_cat: "分類",
      col_stage: "階段",
      proj_title: "精選系統與研究專案",
      see_all: "全部倉庫 ↗",
      p_token: "Rust · 本地端 AI agent token 火焰圖與浪費分析，免 API key。",
      p_conf: "Rust · 追蹤設定來源、跨 Git 版本比對實際生效差異。",
      p_logration: "Python · 離線資安遙測策略最佳化器與實驗性 FPGA 加速器。",
      p_aisec: "★ 2 · HackAPrompt、Lakera Gandalf 與 Agent Breaker 紀錄。",
      p_oj: "Python · 多語言 Online Judge 動態自適應時間限制研究。",
      p_hamster: "樹莓派 5 + YOLO11n 即時 AI 倉鼠行為監測儀表板。",
      p_accelscope: "C/C++ 迴圈 → FPGA RTL 生成、形式驗證與互動 PnR 分析。",
      p_stallmap: "串流管線 FIFO 規劃、週期精確背壓模擬與 SystemVerilog 生成。",
      p_vcd: "零依賴 CLI，快速找出兩份 VCD 模擬波形的第一個分歧訊號。",
      tracks_title: "更多主題分類",
      t1_title: "離線可靠性與模擬",
      t2_title: "資安、CTF 與證明文件",
      t3_title: "演算法、Judge 與 CPE / APCS",
      footer_note: "零依賴純靜態作品集，部署於 GitHub Pages。",
      copy_btn: "複製指令"
    }
  };

  const EN = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    EN[el.dataset.i18n] = el.textContent;
  });

  const state = {
    query: "",
    group: "all",
    stage: "all",
    selected: new Set(),
    activeProfile: "all",
    lang: "en"
  };

  const els = {
    rows: document.getElementById("toolRows"),
    search: document.getElementById("toolSearch"),
    count: document.getElementById("resultCount"),
    cmd: document.getElementById("cmdOutput"),
    playerTitle: document.getElementById("playerTitle"),
    playerSub: document.getElementById("playerSub"),
    playerCover: document.getElementById("playerCover"),
    progressFill: document.getElementById("progressFill"),
    copyCmd: document.getElementById("copyCmd"),
    copyTextBtn: document.getElementById("copyTextBtn"),
    copyToast: document.getElementById("copyToast"),
    clearBtn: document.getElementById("clearSelection"),
    focusSearchBtn: document.getElementById("focusSearchBtn"),
    langToggle: document.getElementById("langToggle")
  };

  function updatePlayer() {
    const picked = Array.from(state.selected);
    const prof = PROFILES[state.activeProfile];
    if (picked.length === 0) {
      els.playerCover.className = "cover cover-sm g-emerald";
      els.playerCover.textContent = "31";
      els.playerTitle.textContent = "with-existing";
      els.playerSub.textContent = state.lang === "zh" ? "完整 31 套工具" : "All 31 tools queued";
      els.progressFill.style.width = "100%";
      els.cmd.textContent = "python -m fpga_flow run --profile with-existing --target pynq-z2 --html report.html";
      return;
    }

    const pct = Math.max(6, Math.round((picked.length / TOOLS.length) * 100));
    els.progressFill.style.width = `${pct}%`;

    if (prof && state.activeProfile !== "all" && state.activeProfile !== "custom") {
      els.playerCover.className = `cover cover-sm ${prof.grad}`;
      els.playerCover.textContent = prof.code;
      els.playerTitle.textContent = state.activeProfile;
      els.playerSub.textContent = state.lang === "zh" ? `已選取 ${picked.length} 套工具` : `${picked.length} tools in profile`;
      els.cmd.textContent = `python -m fpga_flow run --profile ${state.activeProfile} --target pynq-z2 --html report.html`;
    } else {
      els.playerCover.className = "cover cover-sm g-cyan";
      els.playerCover.textContent = String(picked.length);
      els.playerTitle.textContent = "custom selection";
      els.playerSub.textContent = state.lang === "zh" ? `已選取 ${picked.length} / 31 套` : `${picked.length} of 31 selected`;
      els.cmd.textContent = `python -m fpga_flow run --select '${picked.join(",")}' --with-deps --target pynq-z2 --html report.html`;
    }
  }

  function renderTools() {
    const q = state.query.trim().toLowerCase();
    const filtered = TOOLS.filter((t) => {
      if (state.group !== "all" && t.group !== state.group) return false;
      if (state.stage !== "all" && String(t.stage) !== state.stage) return false;
      if (q) {
        const hay = `${t.name} ${t.desc} s${t.stage} ${t.tier} ${t.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    els.count.textContent = `${filtered.length} / ${TOOLS.length} tools`;
    if (filtered.length === 0) {
      els.rows.innerHTML = `<div class="empty-state">${state.lang === "zh" ? "找不到符合的工具，試試清除篩選條件。" : "No matching tools found."}</div>`;
      return;
    }

    els.rows.innerHTML = filtered.map((t, idx) => {
      const sel = state.selected.has(t.name);
      const grad = STAGE_GRAD[t.stage] || "g-slate";
      const cat = t.group === "new" ? t.tier.replace("new-", "").toUpperCase() : "Core EDA";
      return `
        <div class="track-row${sel ? " selected" : ""}" data-name="${t.name}" role="button" tabindex="0" aria-pressed="${sel}">
          <span class="tr-idx">${sel ? "✓" : idx + 1}</span>
          <div class="tr-title">
            <span class="cover cover-xs ${grad}">${t.code}</span>
            <div class="tr-meta">
              <strong>${t.name}</strong>
              <span>${t.desc}</span>
            </div>
          </div>
          <span class="tr-cat hide-sm">${cat}</span>
          <span class="tr-stage hide-md">Stage ${t.stage}</span>
          <a class="tr-repo" href="https://github.com/Ian684/${t.name}" target="_blank" rel="noopener">repo ↗</a>
        </div>`;
    }).join("");
  }

  function highlightLibrary(profileKey) {
    document.querySelectorAll("#libraryList button.lib-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.profile === profileKey);
    });
  }

  els.rows.addEventListener("click", (e) => {
    const row = e.target.closest(".track-row");
    if (!row || e.target.closest("a")) return;
    const name = row.dataset.name;
    state.activeProfile = "custom";
    highlightLibrary("");
    if (state.selected.has(name)) state.selected.delete(name);
    else state.selected.add(name);
    renderTools();
    updatePlayer();
  });

  els.rows.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const row = e.target.closest(".track-row");
    if (!row) return;
    e.preventDefault();
    row.click();
  });

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    renderTools();
  });

  els.focusSearchBtn.addEventListener("click", () => {
    els.search.focus();
    els.search.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.querySelectorAll("[data-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-group]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.group = btn.dataset.group;
      renderTools();
    });
  });

  document.querySelectorAll("[data-stage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-stage]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.stage = btn.dataset.stage;
      renderTools();
    });
  });

  document.querySelectorAll("#libraryList button.lib-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.profile;
      const prof = PROFILES[key];
      if (!prof) return;
      state.activeProfile = key;
      state.selected = new Set(prof.tools);
      highlightLibrary(key);
      renderTools();
      updatePlayer();
      document.getElementById("fpga-flow").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  els.clearBtn.addEventListener("click", () => {
    state.selected.clear();
    state.activeProfile = "all";
    highlightLibrary("all");
    renderTools();
    updatePlayer();
  });

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(els.cmd.textContent);
      els.copyToast.textContent = state.lang === "zh" ? "已複製！" : "Copied!";
      setTimeout(() => { els.copyToast.textContent = ""; }, 1500);
    } catch {
      els.copyToast.textContent = "Ctrl+C";
    }
  }
  els.copyCmd.addEventListener("click", copyCommand);
  els.copyTextBtn.addEventListener("click", copyCommand);

  els.langToggle.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    els.langToggle.textContent = state.lang === "en" ? "繁中" : "EN";
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      el.textContent = state.lang === "zh" ? (I18N.zh[key] || EN[key]) : EN[key];
    });
    renderTools();
    updatePlayer();
  });

  renderTools();
  updatePlayer();
})();
