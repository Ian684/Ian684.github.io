# Blog & Show HN Drafts

Drafted for `Ian684.github.io`, Reddit (`r/FPGA`, `r/RISCV`, `r/LocalLLaMA`), and Hacker News (`Show HN`).

---

## 1. Show HN Draft — `fault-v` (SKY130 Pre-Tapeout RISC-V AI SoC)

**Title:**
`Show HN: Fault-V – RV32I SoC with 12 quantized-NN instructions, from RTL to SKY130 layout`

**Body:**
I built Fault-V, a 32-bit RV32I multi-cycle SoC extended with 12 custom instructions for quantized neural networks (INT8/INT4 dot product, saturation, requantization), plus DMA, a DOT4 accelerator, and 18 × 2 KiB (36 KiB) SRAM.

What I wanted to validate end-to-end with open-source tools only:
- **FPGA live demo (PYNQ-Z2 @ 50 MHz):** Full INT8 CNN inference with **5.20× speedup** (80.77% fewer cycles), verified over 7,596 live inferences, 432,972 numerical checks, and 195 stress rounds.
- **Microbenchmark (DOT64):** 21,708 → 1,022 cycles (**21.2×**) and 28.9 → 1.36 µJ vs. base RV32I without a hardware multiplier.
- **Open-source ASIC flow (SKY130 / LibreLane 3.0.16 / OpenSTA 3.1):** Pre-tapeout layout with KLayout DRC 0, LVS 0, antenna 0, STA violations 0 across 3 RC corners, IR/EM pass, ~33 mW @ 25 MHz (TT). Second layout revision (H1) tightened SRAM channels for −3.7% area.

Honest caveats: TT-only timing, analytical SRAM power model, no pad ring / ESD / DFT, and not fabricated or foundry-signed.

Repo: https://github.com/Ian684/fault-v

I also built a companion software stack (`fault-v-ecosystem`: OS, AI compiler, simulator, SDK, debugger/IDE). Happy to answer questions about the custom ISA, SRAM placement, or open-source SKY130 sign-off quirks!

---

## 2. Blog / r/FPGA Draft — `fpga-flow` (31 Zero-Dependency EDA Tools)

**Title:**
`I broke my FPGA workflow into 31 standalone zero-dependency Python CLIs (and one orchestrator)`

**Outline & Intro:**
Most FPGA projects get bogged down by waiting for full vendor tool runs just to catch simple issues—pin collisions, unreset registers, bad AXI bus widths, or unrealistic Roofline targets.

Instead of building a monolithic framework, I split the flow into 31 small, MIT-licensed Python 3.10+ CLIs with zero third-party dependencies, unified `schema_version: "1.0"` JSON output, and strict CI exit codes (`0`/`1`/`2`). You can run any single tool alone (e.g., `accel-roofline`, `rtl-prove`, `cdc-audit`, `rst-audit`) or compose any subset with `fpga-flow`:

```sh
git clone https://github.com/Ian684/fpga-flow.git && cd fpga-flow
python -m fpga_flow setup --profile p0-core
python -m fpga_flow run --profile p0-core --target pynq-z2 --html report.html
```

**Where I’d love feedback:**
- Real-world Verilog/XDC edge cases that break `rtl-prove`, `cdc-audit`, or `pinconflict`.
- Cross-checking `accel-roofline` predictions against more real boards (beyond `pynq-z2` / `xc7z020`).
- Which stage (`S0` feasibility through `S6` release manifest) feels most painful in your own flow?

Repo: https://github.com/Ian684/fpga-flow

---

## 3. Show HN / r/FPGA Draft — `fpga-hil` (PYNQ-Z2 & PYNQ-ZU HIL Runner & DMA Fuzzer)

**Title:**
`Show HN: fpga-hil – zero-dependency Rust CLI for PYNQ-Z2/ZU HIL, DMA hang fuzzing, and bisect`

**Body:**
I built `fpga-hil` to replace ad-hoc Jupyter notebooks and manual `scp`/checksum scripts when testing FPGA designs targeting **PYNQ-Z2** (Zynq-7020, 32-bit DMA) and **PYNQ-ZU** (XCZU5EG, 64-bit DMA).

It splits into a single zero-dependency Rust CLI (`std` only) and a zero-dependency Python daemon (`agent/fpga_hild.py`):
- **Chunked binary `/upload` + SHA-256 verification** (with optional Bearer token auth for lab LANs)
- **Board-aware AXI DMA boundary fuzzer (`fuzz-dma`)**: tests unaligned lengths/offsets, 4 KiB crossings, stalls, `TLAST` gaps, and cache-coherency cases, shrinks the failing trigger, optionally attaches `ila-digest` JSON, and emits a standalone runnable Python repro script
- **PPA + `bisect` + SVG dashboard**: merges `sta-digest` (`WNS`/`TNS`/`Fmax`), `util-budget` (`LUT`/`FF`/`BRAM`/`DSP`), and `pwr-budget` (`mW`) reports into a JSONL ledger, binary-searches the first bad commit, and renders a self-contained dark-mode HTML dashboard with inline SVG trend charts and Z2 vs ZU filters

Pre-built binaries for Linux (`x86_64`), macOS (`arm64`), and Windows (`x86_64`) plus mock mode (`--mock --fault-mode cross4k|tlast|cache`) let you try the full flow without any dependencies.

Repo: https://github.com/Ian684/fpga-hil
