const fs = require('fs');
let code = fs.readFileSync('src/components/EntropyHeatmap.tsx', 'utf8');

const replacement = `    const timeLocation = gl.getUniformLocation(program, "u_time");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");
    const isDraggingLocation = gl.getUniformLocation(program, "u_isDragging");

    let animationFrameId;
    let startTime = performance.now();
    
    // Mouse state
    let isDragging = false;
    let mousePos = [0, 0];

    const handlePointerDown = (e) => { isDragging = true; updateMouse(e); };
    const handlePointerUp = () => { isDragging = false; };
    const handlePointerMove = (e) => { if (isDragging) updateMouse(e); };
    
    const updateMouse = (e) => {
        const rect = canvas.getBoundingClientRect();
        mousePos[0] = e.clientX - rect.left;
        mousePos[1] = e.clientY - rect.top;
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointermove', handlePointerMove);

    const resize = () => {
      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
      }
    };

    const render = (time) => {
      resize();
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.enableVertexAttribArray(positionAttributeLocation);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(timeLocation, (time - startTime) * 0.001);
      gl.uniform2f(resolutionLocation, gl.canvas.width, gl.canvas.height);
      gl.uniform2f(mouseLocation, mousePos[0], mousePos[1]);
      gl.uniform1f(isDraggingLocation, isDragging ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointermove', handlePointerMove);
    };`;

code = code.replace(/const timeLocation = gl\.getUniformLocation[\s\S]*?cancelAnimationFrame\(animationFrameId\);\n    };\n/m, replacement + '\n');
code = code.replace(/className="absolute inset-0 w-full h-full pointer-events-none z-0"/, 'className="absolute inset-0 w-full h-full z-0 cursor-crosshair touch-none"');

fs.writeFileSync('src/components/EntropyHeatmap.tsx', code);
