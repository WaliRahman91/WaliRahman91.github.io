# Portfolio

My portfolio: a silicon wafer you can drop dust on, one moving picture per project, and a small RISC-V machine that runs in the page.

- `index.html`, `style.css`: the page and its styles
- `wafer.js`: the wafer, drawn by a WebGL2 shader
- `scenes.js`: the seven project scenes, drawn on 2D canvas
- `riscv.js`: the RISC-V assembler and emulator
- `main.js`: scrolling, lettering, controls and the animation loop
- `fonts/`: Anybody, Instrument Sans and JetBrains Mono, under the SIL Open Font License

There is no build step and nothing loads from another site. Serve the folder with any static host.
