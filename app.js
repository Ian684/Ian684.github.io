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
    { name: "ila-digest", stage: 6, tier: "new-ext", group: "new", desc: "Vivado ILA CSV AXI4-Stream capture decoder and deadlock detector.", tags: ["hw", "debug", "ila"] },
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
      nav_flagship: "Fault-V",
      nav_tools: "31 套工具",
      nav_projects: "精選專案",
      nav_tracks: "其他領域",
      hero_eyebrow: "台灣 · Verilog · Python · Rust",
      hero_title_1: "RISC-V SoC、",
      hero_title_2: "FPGA 硬體加速",
      hero_title_3: "與離線可驗證系統",
      hero_sub: "專注於量化 AI 硬體加速器、零依賴 EDA 工具鏈與可重現的本地端開發工具，強調反例、量測證據與模組化組合。",
      cta_explore: "探索 31 套 FPGA / EDA 工具",
      stat_repos: "GitHub 公開與私有倉庫",
      stat_tools: "獨立零依賴 FPGA/EDA 工具",
      stat_dot: "INT8 DOT64 加速比 (Fault-V)",
      stat_cnn: "PYNQ-Z2 CNN 實板加速比",
      flagship_tag: "旗艦硬體專案",
      flagship_desc: "32 位元 RV32I 多周期 SoC，擴充 12 條量化神經網路自訂指令、DMA、DOT4 加速器與 36 KiB SRAM，透過開源流程從 RTL 完成 SKY130 投片前版圖。",
      fv_kpi1: "INT8 DOT64 加速與降耗",
      fv_kpi1_n: "相較無硬體乘法器之基礎 RV32I",
      fv_kpi2: "PYNQ-Z2 CNN 實板推論",
      fv_kpi2_n: "週期減少 80.77% · 7,596 次推論 · 195 輪壓測",
      fv_kpi3: "投片前功耗 @ 25 MHz",
      fv_kpi3_n: "SKY130 · LibreLane 3.0.16 / OpenSTA 3.1 / KLayout",
      fv_kpi4: "簽核檢查通過",
      fv_kpi4_n: "DRC / LVS / antenna / STA / IR-EM clean · H1 面積 −3.7%",
      fv_honest_title: "研究範圍與限制：",
      fv_honest_body: "僅 TT corner 簽核；無 pad ring、ESD 與 DFT；屬投片前開源版圖（未經晶圓廠簽核與實際下線）。",
      fv_link: "檢視 RTL、版圖與 Release →",
      tools_tag: "模組化生態系",
      tools_title: "fpga-flow — 31 套獨立 FPGA 與 EDA 工具",
      tools_desc: "每一套都是獨立零依賴 Python 倉庫（MIT、CI 測試、統一 JSON 格式）。可依階段/類型/關鍵字篩選，並點擊卡片即時組合 fpga-flow 執行指令。",
      preset_label: "快速組合：",
      clear_btn: "清除",
      cmd_title: "產生的 fpga-flow 執行指令",
      proj_tag: "精選作品",
      proj_title: "跨領域代表專案",
      proj_desc: "同樣秉持本地端、零多餘依賴、可重現驗證哲學的系統、資安、邊緣 AI 與研究專案。",
      p_token: "本地端分析 AI coding agent token 消耗去向：火焰圖、浪費診斷與進度追蹤，無需 API key。",
      p_conf: "追蹤設定值來源、跨 Git 版本比對實際生效差異，並離線驗證反例與修復預覽。",
      p_logration: "離線資安遙測策略最佳化器，支援可驗證回放、反例分析與實驗性 FPGA 加速器。",
      p_aisec: "AI 安全與 prompt-injection 挑戰紀錄（HackAPrompt、Lakera Gandalf、Agent Breaker）。",
      p_oj: "多語言 Online Judge 動態自適應時間限制研究，含實測基準、校準判定與可重現數據。",
      p_hamster: "樹莓派 5 + YOLO11n 即時 AI 倉鼠行為監測系統與網頁儀表板。",
      p_accelscope: "從 C/C++ 迴圈探索 FPGA 加速，含 RTL 生成、形式驗證與 PnR 互動效能分析。",
      p_stallmap: "FPGA 串流管線最佳化：自動 FIFO 規劃、週期精確背壓模擬、Pareto 與 SystemVerilog 生成。",
      p_vcd: "零依賴 VCD 波形比對 CLI，快速定位兩份模擬追蹤之間的第一個分歧訊號。",
      tracks_tag: "更多倉庫",
      tracks_title: "其他 GitHub 主題領域",
      t1_title: "離線可靠性與模擬 CLI 工具",
      t2_title: "資安、CTF 與競賽證明",
      t3_title: "演算法、Online Judge 與 CPE / APCS",
      footer_note: "純靜態零依賴作品集，部署於 GitHub Pages。"
    }
  };

  // Capture English defaults once
  const EN = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    EN[el.dataset.i18n] = el.textContent;
  });

  const state = {
    query: "",
    group: "all",
    stage: "all",
    selected: new Set(),
    lang: "en"
  };

  const els = {
    grid: document.getElementById("toolGrid"),
    search: document.getElementById("toolSearch"),
    count: document.getElementById("resultCount"),
    selCount: document.getElementById("selCount"),
    cmd: document.getElementById("cmdOutput"),
    copy: document.getElementById("copyCmd"),
    clear: document.getElementById("clearSelection"),
    langToggle: document.getElementById("langToggle")
  };

  function updateCommand() {
    const picked = Array.from(state.selected);
    if (picked.length === 0) {
      els.selCount.textContent = state.lang === "zh" ? "未選取（顯示完整 31 套）" : "0 selected (full 31-tool profile)";
      els.cmd.textContent = "python -m fpga_flow run --profile with-existing --target pynq-z2 --html report.html";
      return;
    }
    els.selCount.textContent = state.lang === "zh" ? `已選取 ${picked.length} 套` : `${picked.length} selected`;
    els.cmd.textContent = `python -m fpga_flow run --select '${picked.join(",")}' --with-deps --target pynq-z2 --html report.html`;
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
      els.grid.innerHTML = `<div class="empty-state">${state.lang === "zh" ? "找不到符合條件的工具，試試清除篩選。" : "No matching tools. Try clearing filters."}</div>`;
      return;
    }

    els.grid.innerHTML = filtered.map((t) => {
      const sel = state.selected.has(t.name) ? " selected" : "";
      const tierClass = t.group === "new" ? " new" : "";
      const tierLabel = t.group === "new" ? t.tier.replace("new-", "").toUpperCase() : "EDA";
      const chips = t.tags.slice(0, 3).map((x) => `<span class="t-chip">${x}</span>`).join("");
      return `
        <article class="tool-card${sel}" data-name="${t.name}" tabindex="0" role="button" aria-pressed="${state.selected.has(t.name)}">
          <div class="tool-top">
            <span class="stage-badge">S${t.stage}</span>
            <span class="tier-badge${tierClass}">${tierLabel}</span>
          </div>
          <div class="tool-name">
            <code>${t.name}</code>
            <a href="https://github.com/Ian684/${t.name}" target="_blank" rel="noopener" onclick="event.stopPropagation()">repo ↗</a>
          </div>
          <p class="tool-desc">${t.desc}</p>
          <div class="tool-tags">${chips}</div>
        </article>`;
    }).join("");
  }

  els.grid.addEventListener("click", (e) => {
    const card = e.target.closest(".tool-card");
    if (!card || e.target.closest("a")) return;
    const name = card.dataset.name;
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
      const names = PROFILES[btn.dataset.profile] || [];
      state.selected = new Set(names);
      renderTools();
      updateCommand();
    });
  });

  els.clear.addEventListener("click", () => {
    state.selected.clear();
    renderTools();
    updateCommand();
  });

  els.copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.cmd.textContent);
      const old = els.copy.textContent;
      els.copy.textContent = state.lang === "zh" ? "已複製" : "Copied!";
      setTimeout(() => { els.copy.textContent = old; }, 1400);
    } catch {
      els.copy.textContent = "Select & Ctrl+C";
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
