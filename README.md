# WebGLRenderer

![](screenshot.png)

## Context

This is a basic renderer written in JavaScript using WebGL;  it also contains [matrix](matrix.js) and [quaternion](quaternion.js) libraries.  It was in development from March 2026 to April 2026, for a class on real-time rendering.

## How to use

* Move the scene using `W, A, S, D`
* Move the light on the XZ-plane using `I, J, K, L`
* Move the light on the Y-axis using `.` and `,`
* Rotate the scene left and right using `[` and `]`
* `P/p` to adjust camera pitch
* `Y/y` to adjust camera yaw
* `R/r` to adjust camera roll
* Click and drag on the canvas to pan the camera
* If you'd like to edit the scene, you can edit `data/_scene.json` or just use the textbox under the canvas

## How to build

Open a terminal in the directory containing `index.html`.  Enter `python -m http.server 8001` to start a local server hosting the renderer.  Then connect to `localhost:8001` using a browser.  (I've tested the renderer on Firefox and Chrome.)

## AI disclaimer

This project (including any documentation, whatever) is written without the use of generative AI.  [All I have are my scruples](https://codeberg.org/ethical-foss/ai-free-foss-alternatives/src/branch/main/why_not_llms.md).

