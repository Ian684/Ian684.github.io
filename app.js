(() => {
  "use strict";

  const TOOLS = [
    { name: "accel-roofline", stage: 0, tier: "new-p0", group: "new", desc: "Roofline & Amdahl feasibility analyzer for FPGA acceleration workloads.", tags: ["p0", "dse", "roofline"] },
    { name: "conv-tiler", stage: 1, tier: "new-ext", group: "new", desc: "CNN Conv2D / GEMM loop-tiling and WS/OS/RS dataflow planner.", tags: ["dse", "cnn", "ai"] },
    { name: "bitwidth-opt", stage: 1, tier: "new-ext", group: "new", desc: "Multi-layer mixed-precision (INT4/INT8/INT16) bitwidth allocator.", tags: ["dse", "quant", "ai"] },
    { name: "bram-plan", stage: 1, tier: "new-p0", group: "new", desc: "On-chip BRAM/LUTRAM banking, line-buffer, and fragmentation planner.", tags: ["p0", "dse", "memory"] },
    { name: "dma-budget", stage: 1, tier: "new-p0", group: "new", desc: "Host-FPGA AXI/DMA burst, ping-pong buffer, and overlap scheduler.", tags: ["p0", "dse", "dma"] },
    { name: "ddr-arbiter", stage: 1, tier: "new-ext", group: "new", desc: "Multi-master DDR3/HP-port contention, tail-latency, and QoS simulator.", tags: ["dse", "ddr", "qos"] },
    { name: "fxp-forge", stage: 1, tier: "existing", group: "existing", desc: "Fixed-point (Qm.n) quantization analyzer & Verilog LUT generator.", tags: ["quant", "dsp"] },
    { name: "systolic-gen", stage: 2, tier: "new-ext", group: "new", desc: "Parameterized INT4/INT8/INT16 systolic array Verilog kernel generator.", tags: ["rtl", "cnn", "ai"] },
    { name: "axi-wrap", stage: 2, tier: "new-p0", group: "new", desc: "AXI4-Stream/DMA Verilog wrapper and PYNQ/C driver stub generator.", tags: ["p0", "rtl", "axi"] },
    { name: "memmap-lint", stage: 2, tier: "new-p2", group: "new", desc: "Multi-IP SoC memory map, alignment, IRQ, and C/Py/DTS drift auditor.", tags: ["p2", "soc", "audit"] },
    { name: "csrforge", stage: 2, tier: "existing", group: "existing", desc: "CSR register map validator & AXI4-Lite/APB3/C/Rust generator.", tags: ["soc", "axi", "csr"] },
    { name: "rtl-link", stage: 2, tier: "existing", group: "existing", desc: "Multi-file Verilog hierarchy linker and port-width auditor.", tags: ["rtl", "lint"] },
    { name: "clk-plan", stage: 2, tier: "existing", group: "existing", desc: "FPGA PLL/MMCM clock tree frequency divider planner.", tags: ["clock", "pll"] },
    { name: "rst-audit", stage: 3, tier: "new-p1", group: "new", desc: "Verilog reset domain crossing (RDC), polarity, and init static auditor.", tags: ["p1", "audit", "rdc"] },
    { name: "cdc-audit", stage: 3, tier: "existing", group: "existing", desc: "Clock Domain Crossing (CDC) static auditor.", tags: ["audit", "cdc"] },
    { name: "fsm-audit", stage: 3, tier: "existing", group: "existing", desc: "Verilog synthesis linter & FSM dead-end/latch auditor.", tags: ["audit", "fsm"] },
    { name: "sdc-lint", stage: 3, tier: "existing", group: "existing", desc: "SDC/XDC timing constraint static checker.", tags: ["audit", "sdc"] },
    { name: "pinconflict", stage: 3, tier: "existing", group: "existing", desc: "XDC pin collision & I/O standard conflict checker.", tags: ["audit", "xdc"] },
    { name: "tb-forge", stage: 4, tier: "new-p1", group: "new", desc: "Boundary test-vector generator, golden diff, and coverage auditor.", tags: ["p1", "verify", "tb"] },
    { name: "rv-pipe", stage: 4, tier: "existing", group: "existing", desc: "RV32IM assembler, Golden ISS, and 5-stage pipeline simulator.", tags: ["verify", "riscv", "sim"] },
    { name: "rtl-prove", stage: 4, tier: "existing", group: "existing", desc: "Verilog formal equivalence (CEC), BMC, and ATPG engine.", tags: ["verify", "formal"] },
    { name: "wave-assert", stage: 4, tier: "existing", group: "existing", desc: "Offline VCD temporal assertion & bus protocol verifier.", tags: ["verify", "vcd"] },
    { name: "tcl-gen", stage: 5, tier: "new-ext", group: "new", desc: "Reproducible Vivado TCL, Yosys .ys, and Verilator Makefile generator.", tags: ["impl", "vivado", "yosys"] },
    { name: "pipe-cut", stage: 5, tier: "new-ext", group: "new", desc: "Critical-path pipeline cut and Fmax optimization advisor.", tags: ["ppa", "timing", "fmax"] },
    { name: "pwr-budget", stage: 5, tier: "new-p1", group: "new", desc: "Vivado power and SAIF/VCD switching activity auditor & comparator.", tags: ["p1", "ppa", "power"] },
    { name: "util-budget", stage: 5, tier: "existing", group: "existing", desc: "Vivado & Yosys resource utilization budget auditor.", tags: ["ppa", "util"] },
    { name: "sta-digest", stage: 5, tier: "existing", group: "existing", desc: "OpenSTA & Vivado timing report summarizer.", tags: ["ppa", "sta"] },
    { name: "synth-diff", stage: 5, tier: "new-ext", group: "new", desc: "PPA regression aggregator merging util-budget, sta-digest, and pwr-budget.", tags: ["ppa", "regression"] },
    { name: "ila-digest", code: "IL", stage: 6, tier: "new-ext", group: "new", desc: "Vivado ILA CSV AXI4-Stream capture decoder and deadlock detector.", tags: ["hw", "debug", "ila"] },
    { name: "fpga-bench", stage: 6, tier: "new-p2", group: "new", desc: "Hardware/sim benchmark runner and Roofline/DMA calibration tool.", tags: ["p2", "hw", "bench"] },
    { name: "bit-manifest", stage: 6, tier: "new-p2", group: "new", desc: "Immutable bitstream/HWH/CSR/driver SHA-256 manifest bundler & verifier.", tags: ["p2", "release", "sha256"] }
  ];

  const PROFILES = {
    "p0-core": ["accel-roofline", "bram-plan", "dma-budget", "axi-wrap"],
    "dse": ["accel-roofline", "conv-tiler", "bitwidth-opt", "bram-plan", "dma-budget", "ddr-arbiter"],
    "rtl-audit": ["rst-audit", "fsm-audit", "cdc-audit", "sdc-lint", "memmap-lint"],
    "verify": ["tb-forge", "rtl-prove", "wave-assert", "rv-pipe"],
    "ppa": ["tcl-gen", "util-budget", "sta-digest", "pipe-cut", "pwr-budget", "synth-diff"],
    "release": ["memmap-lint", "ila-digest", "fpga-bench", "bit-manifest"]
  };

  const I18N = {
    zh: {
      nav_faultv: "Fault-V",
      nav_tools: "31 套工具",
      nav_projects: "精選專案",
      nav_notes: "技術筆記",
      nav_more: "更多領域",
      hero_badge: "台灣 · Verilog · Python · Rust",
      hero_sub: "專注於 RISC-V AI SoC、FPGA 硬體加速工具鏈與離線可驗證系統，強調可重現數據、反例分析與簡單好懂的模組化設計。",
      cta_tools: "瀏覽 31 套 FPGA / EDA 工具",
      cta_eco_demo: "生態系線上 Demo ↗",
      cta_notes: "深度技術筆記 ↗",
      st_repos: "GitHub 倉庫總數",
      st_tools: "獨立 FPGA/EDA 工具",
      st_dot: "INT8 DOT64 加速比",
      st_cnn: "PYNQ-Z2 CNN 實板加速比",
      fv_label: "旗艦硬體專案",
      fv_desc: "32 位元 RV32I 多周期 SoC，擴充 12 條量化神經網路自訂指令、DMA、DOT4 加速器與 36 KiB SRAM，透過開源流程從 RTL 完成 SKY130 投片前版圖。",
      view_repo: "檢視倉庫 ↗",
      fv_1_t: "INT8 DOT64 加速與降耗",
      fv_1_s: "相較無硬體乘法器之基礎 RV32I",
      fv_2_t: "PYNQ-Z2 CNN 實板推論",
      fv_2_s: "週期減少 80.77% · 7,596 次推論 · 195 輪壓測",
      fv_3_t: "SKY130 功耗與面積 @ 25 MHz",
      fv_3_s: "LibreLane 3.0.16 · OpenSTA 3.1 · KLayout · H1 −3.7%",
      fv_4_t: "投片前簽核狀態",
      fv_4_s: "DRC / LVS / antenna / STA / IR-EM clean",
      fv_scope_t: "研究範圍與限制：",
      fv_scope_b: "僅 TT corner 簽核；無 pad ring、ESD 與 DFT；屬投片前開源版圖（未經晶圓廠簽核與實際下線）。",
      fv_eco_t: "配套軟體生態系：",
      fv_eco_b: "（v1.0.0 — 模擬器、C SDK、AI 編譯器、協作執行期、除錯器與網頁工作台）。",
      fv_eco_demo: "瀏覽器線上體驗 ↗",
      fv_read_note: "閱讀技術筆記 ↗",
      tools_label: "模組化生態系",
      tools_title: "fpga-flow — 31 套獨立 FPGA 與 EDA 工具",
      tools_desc: "每一套都是獨立零依賴 Python 倉庫（MIT、CI 測試、統一 JSON 格式）。可依分類、階段或關鍵字篩選，點擊卡片即可即時組合執行指令。",
      profile_label: "快速組合：",
      clear_btn: "清除",
      cmd_label: "產生的 fpga-flow 執行指令",
      copy_btn: "複製指令",
      proj_label: "精選作品",
      proj_title: "系統、資安與研究專案",
      proj_desc: "涵蓋 Rust 開發工具、AI 安全、邊緣 AI、Online Judge 研究與互動式 FPGA 分析工具。",
      see_all: "全部 73 個倉庫 ↗",
      p_fpgahil: "零依賴 FPGA HIL 執行器、AXI DMA 邊界 fuzzer（最小反例縮減）、bisect 與 SVG 回歸儀表板，支援 PYNQ-Z2 與 PYNQ-ZU。",
      p_token: "本地端分析 AI coding agent token 消耗去向：火焰圖、浪費診斷與進度追蹤，免 API key。",
      p_conf: "追蹤設定來源、跨 Git 版本比對實際生效差異，並離線驗證反例與修復預覽。",
      p_logration: "離線資安遙測策略最佳化器，支援可驗證回放、反例分析與實驗性 FPGA 加速器。",
      p_aisec: "AI 安全與 prompt-injection 挑戰紀錄（HackAPrompt、Lakera Gandalf、Agent Breaker）。",
      p_oj: "多語言 Online Judge 動態自適應時間限制研究，含實測基準、校準判定與可重現數據。",
      p_hamster: "樹莓派 5 + YOLO11n 即時 AI 倉鼠行為監測系統與網頁儀表板。",
      p_accelscope: "從 C/C++ 迴圈探索 FPGA 加速，含 RTL 生成、形式驗證與互動 PnR 效能分析。",
      p_stallmap: "FPGA 串流管線最佳化：自動 FIFO 規劃、週期精確背壓模擬、Pareto 與 SystemVerilog 生成。",
      p_vcd: "零依賴 VCD 波形比對 CLI，快速定位兩份模擬追蹤之間的第一個分歧訊號。",
      more_label: "更多倉庫",
      more_title: "其他 GitHub 主題領域",
      t1_title: "離線可靠性與模擬 CLI 工具",
      t2_title: "資安與 CTF 題解",
      t3_title: "演算法、Judge 與 CPE / APCS",
      footer_note: "純靜態零依賴作品集，部署於 GitHub Pages。"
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
    activeProfile: null,
    lang: "en"
  };

  const els = {
    grid: document.getElementById("toolGrid"),
    search: document.getElementById("toolSearch"),
    count: document.getElementById("resultCount"),
    status: document.getElementById("selStatus"),
    cmd: document.getElementById("cmdOutput"),
    copy: document.getElementById("copyCmd"),
    clear: document.getElementById("clearSelection"),
    langToggle: document.getElementById("langToggle")
  };

  function updateCommand() {
    const picked = Array.from(state.selected);
    if (picked.length === 0) {
      els.status.textContent = state.lang === "zh" ? "顯示完整 31 套（with-existing）" : "All 31 tools (with-existing profile)";
      els.cmd.textContent = "python -m fpga_flow run --profile with-existing --target pynq-z2 --html report.html";
      return;
    }
    if (state.activeProfile && PROFILES[state.activeProfile]) {
      els.status.textContent = state.lang === "zh" ? `${state.activeProfile} · ${picked.length} 套工具` : `${state.activeProfile} · ${picked.length} tools`;
      els.cmd.textContent = `python -m fpga_flow run --profile ${state.activeProfile} --target pynq-z2 --html report.html`;
    } else {
      els.status.textContent = state.lang === "zh" ? `已自選 ${picked.length} 套工具` : `${picked.length} selected`;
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
      els.grid.innerHTML = `<div class="empty-state">${state.lang === "zh" ? "找不到符合的工具，試試清除篩選條件。" : "No matching tools. Try clearing filters."}</div>`;
      return;
    }

    els.grid.innerHTML = filtered.map((t) => {
      const sel = state.selected.has(t.name);
      const groupText = t.group === "new" ? t.tier.replace("new-", "").toUpperCase() : "Core EDA";
      const tags = t.tags.map((x) => `<span class="mini-tag">${x}</span>`).join("");
      return `
        <article class="tool-card${sel ? " selected" : ""}" data-name="${t.name}" role="button" tabindex="0" aria-pressed="${sel}">
          <div class="tool-top">
            <span class="stage-pill">Stage ${t.stage}</span>
            <span class="group-pill">${sel ? "✓ " : ""}${groupText}</span>
          </div>
          <div class="tool-title">
            <code>${t.name}</code>
            <a href="https://github.com/Ian684/${t.name}" target="_blank" rel="noopener">repo ↗</a>
          </div>
          <p class="tool-desc">${t.desc}</p>
          <div class="tool-tags">${tags}</div>
        </article>`;
    }).join("");
  }

  function syncProfileButtons() {
    document.querySelectorAll("[data-profile]").forEach((b) => {
      b.classList.toggle("active", b.dataset.profile === state.activeProfile);
    });
  }

  els.grid.addEventListener("click", (e) => {
    const card = e.target.closest(".tool-card");
    if (!card || e.target.closest("a")) return;
    const name = card.dataset.name;
    state.activeProfile = null;
    syncProfileButtons();
    if (state.selected.has(name)) state.selected.delete(name);
    else state.selected.add(name);
    renderTools();
    updateCommand();
  });

  els.grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".tool-card");
    if (!card) return;
    e.preventDefault();
    card.click();
  });

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    renderTools();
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

  document.querySelectorAll("[data-profile]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.profile;
      state.activeProfile = key;
      state.selected = new Set(PROFILES[key] || []);
      syncProfileButtons();
      renderTools();
      updateCommand();
    });
  });

  els.clear.addEventListener("click", () => {
    state.selected.clear();
    state.activeProfile = null;
    syncProfileButtons();
    renderTools();
    updateCommand();
  });

  els.copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.cmd.textContent);
      const old = els.copy.textContent;
      els.copy.textContent = state.lang === "zh" ? "已複製！" : "Copied!";
      setTimeout(() => { els.copy.textContent = old; }, 1400);
    } catch {
      els.copy.textContent = "Ctrl+C";
    }
  });

  els.langToggle.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    els.langToggle.textContent = state.lang === "en" ? "繁中" : "EN";
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      el.textContent = state.lang === "zh" ? (I18N.zh[key] || EN[key]) : EN[key];
    });
    renderTools();
    updateCommand();
  });

  renderTools();
  updateCommand();
})();
