import React, { useEffect, useRef } from 'react';
import { Activity } from 'lucide-react';

const vertexShaderSource = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision mediump float;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_isDragging;

  float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    
    // Frequency bands scrubber logic
    float baseGrid = 40.0;
    float timeSpeed = 5.0;
    
    if (u_isDragging > 0.5) {
        // Adjust grid and speed based on mouse scrub
        baseGrid = 10.0 + (u_mouse.x / u_resolution.x) * 100.0;
        timeSpeed = 1.0 + (u_mouse.y / u_resolution.y) * 20.0;
    }
    
    vec2 grid = floor(uv * baseGrid);
    
    float noiseValue = random(grid + floor(u_time * timeSpeed));
    float pulse = (sin(u_time * (timeSpeed * 0.4) + grid.x * 0.1 + grid.y * 0.1) * 0.5 + 0.5);
    
    // Core color: dark purple to black
    vec3 color = vec3(0.1, 0.0, 0.2) * noiseValue * pulse;
    
    if (u_isDragging > 0.5) {
        // Highlight active scrubbing frequency band
        float bandIntensity = step(0.9, noiseValue);
        color += vec3(0.4, 0.1, 0.6) * bandIntensity * pulse;
        
        // Add a visible scrubber line where the mouse is
        if (abs(gl_FragCoord.x - u_mouse.x) < 2.0) {
            color += vec3(0.6, 0.2, 0.8);
        }
        if (abs(gl_FragCoord.y - (u_resolution.y - u_mouse.y)) < 2.0) {
            color += vec3(0.6, 0.2, 0.8);
        }
    }
    
    gl_FragColor = vec4(color, 0.3);
  }
`;

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vertexShader: WebGLShader, fragmentShader: WebGLShader) {
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function EntropyHeatmap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const waterfallCanvasRef = useRef<HTMLCanvasElement>(null);
  const [calibrationSeed, setCalibrationSeed] = React.useState<number>(0);
  const [signalProcessingMode, setSignalProcessingMode] = React.useState<'RAW_NOISE' | 'FILTERED_CLARITY' | 'QUANTUM_NOISE_FREQUENCY'>('QUANTUM_NOISE_FREQUENCY');
  const [hoveredBand, setHoveredBand] = React.useState<number | null>(null);
  const [scrubberFreq, setScrubberFreq] = React.useState<number>(14.8); // kHz

  // WebGL Background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return;

    const program = createProgram(gl, vertexShader, fragmentShader);
    if (!program) return;

    const positionAttributeLocation = gl.getAttribLocation(program, "position");
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

    // Two triangles to cover the canvas
    const positions = [
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

        const timeLocation = gl.getUniformLocation(program, "u_time");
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
    };
  }, []);

  // Waterfall Chart Overlay
  useEffect(() => {
    const canvas = waterfallCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    
    // Create an offscreen canvas to keep historical data rolling
    const offscreen = document.createElement('canvas');
    offscreen.width = 300;
    offscreen.height = 100;
    const oCtx = offscreen.getContext('2d');
    
    const render = () => {
      if (!oCtx) return;
      
      // Shift offscreen canvas left by 2px
      oCtx.drawImage(offscreen, -2, 0);
      
      // Clear the right edge
      oCtx.clearRect(offscreen.width - 2, 0, 2, offscreen.height);
      
      // Draw new random entropy column
      const isFiltered = signalProcessingMode === 'FILTERED_CLARITY';
      for (let y = 0; y < offscreen.height; y += 4) {
        // use calibration seed to alter the random generator's behavior visually
        const rawNoise = (Math.random() + (calibrationSeed % 10) * 0.05) % 1.0;
        const intensity = isFiltered 
          ? (Math.sin(Date.now() * 0.003 + y * 0.08) * 0.5 + 0.5) 
          : rawNoise;

        if (intensity > (isFiltered ? 0.4 : 0.8)) {
          oCtx.fillStyle = isFiltered 
            ? `rgba(52, 211, 153, ${(intensity - 0.3) * 1.5})`
            : `rgba(168, 85, 247, ${(intensity - 0.7) * 2})`;
          oCtx.fillRect(offscreen.width - 2, y, 2, 4);
        } else if (intensity > (isFiltered ? 0.2 : 0.6)) {
          oCtx.fillStyle = isFiltered
            ? `rgba(59, 130, 246, ${(intensity - 0.2) * 1.2})`
            : `rgba(96, 165, 250, ${(intensity - 0.6) * 1.5})`;
          oCtx.fillRect(offscreen.width - 2, y, 2, 4);
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [calibrationSeed, signalProcessingMode]);

  return (
    <>
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 w-full h-full z-0 pointer-events-none opacity-30"
      />
      {/* Noise Source Waterfall & Quantum Noise Frequency Overlay */}
      <div className="absolute top-4 left-4 z-10 bg-[#080516]/90 border border-purple-500/40 rounded-2xl p-3.5 backdrop-blur-xl flex flex-col gap-2.5 w-80 lg:w-96 hidden lg:flex shadow-[0_20px_50px_rgba(0,0,0,0.8)] font-mono text-white select-none">
        <div className="flex items-center justify-between border-b border-purple-900/50 pb-2">
          <div className="flex items-center gap-2 text-[10px] text-purple-300 font-bold tracking-widest pointer-events-none">
            <Activity className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            ENTROPY SIGNAL PROCESSING
          </div>
          <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded border ${
            signalProcessingMode === 'QUANTUM_NOISE_FREQUENCY'
              ? 'bg-amber-950 border-amber-500/70 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
              : signalProcessingMode === 'FILTERED_CLARITY'
              ? 'bg-emerald-950 border-emerald-500/60 text-emerald-300'
              : 'bg-purple-950 border-purple-500/60 text-purple-300'
          }`}>
            {signalProcessingMode === 'QUANTUM_NOISE_FREQUENCY' ? 'SPECTRAL BANDS' : signalProcessingMode === 'FILTERED_CLARITY' ? 'TREND FILTERED' : 'RAW NOISE'}
          </span>
        </div>

        {/* Mode Selector Buttons */}
        <div className="grid grid-cols-3 bg-black/80 border border-purple-900/50 rounded-xl p-1 text-[8.5px] font-bold gap-1">
          <button
            onClick={() => setSignalProcessingMode('QUANTUM_NOISE_FREQUENCY')}
            className={`py-1 px-1.5 rounded transition-all text-center flex items-center justify-center gap-1 ${
              signalProcessingMode === 'QUANTUM_NOISE_FREQUENCY'
                ? 'bg-gradient-to-r from-amber-600 to-purple-600 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)] font-extrabold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            SPECTRAL
          </button>
          <button
            onClick={() => setSignalProcessingMode('FILTERED_CLARITY')}
            className={`py-1 px-1.5 rounded transition-all text-center ${
              signalProcessingMode === 'FILTERED_CLARITY'
                ? 'bg-emerald-600 text-white shadow font-extrabold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            FILTERED
          </button>
          <button
            onClick={() => setSignalProcessingMode('RAW_NOISE')}
            className={`py-1 px-1.5 rounded transition-all text-center ${
              signalProcessingMode === 'RAW_NOISE'
                ? 'bg-purple-600 text-white shadow font-extrabold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            RAW POOL
          </button>
        </div>

        {/* Quantum Noise Frequency Visualizer: High-Density SVG Spectral Energy Bands */}
        {signalProcessingMode === 'QUANTUM_NOISE_FREQUENCY' ? (
          <div className="flex flex-col gap-2 bg-black/60 border border-purple-900/50 p-2.5 rounded-xl">
            <div className="flex justify-between items-center text-[8.5px]">
              <span className="text-amber-300 font-extrabold tracking-wider">QUANTUM NOISE FREQUENCY SPECTRA</span>
              <span className="text-cyan-300 font-bold">{scrubberFreq.toFixed(1)} kHz RES</span>
            </div>

            {/* High-density SVG Spectral Energy Path Display */}
            <div className="h-28 w-full relative bg-[#04020a] border border-purple-900/40 rounded-lg overflow-hidden p-1">
              <svg className="w-full h-full" viewBox="0 0 320 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="spectralGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="spectralGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Frequency Lines */}
                <line x1="40" y1="0" x2="40" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="80" y1="0" x2="80" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="120" y1="0" x2="120" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="160" y1="0" x2="160" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="200" y1="0" x2="200" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="240" y1="0" x2="240" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />
                <line x1="280" y1="0" x2="280" y2="100" stroke="#3b0764" strokeDasharray="2,2" strokeWidth="0.5" />

                {/* Spectral Fill Path */}
                <path
                  d={`M 0 100 
                     L 0 ${75 - Math.sin(calibrationSeed + 0) * 15} 
                     C 20 ${40 - Math.sin(calibrationSeed * 0.5) * 20}, 40 ${20 + Math.cos(calibrationSeed) * 10}, 60 ${35}
                     C 80 ${50}, 100 ${15 + Math.sin(calibrationSeed * 1.2) * 10}, 120 ${25}
                     C 140 ${35}, 160 ${60 - Math.cos(calibrationSeed) * 15}, 180 ${30}
                     C 200 ${10 + Math.sin(calibrationSeed * 0.8) * 8}, 220 ${45}, 240 ${20}
                     C 260 ${15}, 280 ${55}, 300 ${30}
                     L 320 ${65} L 320 100 Z`}
                  fill="url(#spectralGrad2)"
                />

                {/* Primary High-Density Energy Line Path */}
                <path
                  d={`M 0 ${75 - Math.sin(calibrationSeed + 0) * 15} 
                     C 20 ${40 - Math.sin(calibrationSeed * 0.5) * 20}, 40 ${20 + Math.cos(calibrationSeed) * 10}, 60 ${35}
                     C 80 ${50}, 100 ${15 + Math.sin(calibrationSeed * 1.2) * 10}, 120 ${25}
                     C 140 ${35}, 160 ${60 - Math.cos(calibrationSeed) * 15}, 180 ${30}
                     C 200 ${10 + Math.sin(calibrationSeed * 0.8) * 8}, 220 ${45}, 240 ${20}
                     C 260 ${15}, 280 ${55}, 300 ${30}
                     L 320 ${65}`}
                  fill="none"
                  stroke="url(#spectralGrad1)"
                  strokeWidth="2"
                />

                {/* Secondary Harmonic Wave */}
                <path
                  d={`M 0 ${85} 
                     Q 40 ${60 + Math.sin(calibrationSeed) * 20}, 80 ${75}
                     T 160 ${65}
                     T 240 ${80}
                     T 320 ${70}`}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                  opacity="0.8"
                />

                {/* Volume Anomaly Peak Markers */}
                <circle cx="100" cy={15 + Math.sin(calibrationSeed * 1.2) * 10} r="3.5" fill="#f59e0b" className="animate-ping" />
                <circle cx="100" cy={15 + Math.sin(calibrationSeed * 1.2) * 10} r="2.5" fill="#f59e0b" />
                <circle cx="200" cy={10 + Math.sin(calibrationSeed * 0.8) * 8} r="2.5" fill="#10b981" />

                {/* Scrubber vertical guide */}
                <line x1={scrubberFreq * 16} y1="0" x2={scrubberFreq * 16} y2="100" stroke="#38bdf8" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Interactive Frequency Scrubber & Stress Telemetry */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[7.5px] text-gray-400">
                <span>0.1 Hz</span>
                <span>10 kHz</span>
                <span>100 MHz</span>
                <span>10 GHz</span>
              </div>

              <input
                type="range"
                min="0.1"
                max="20.0"
                step="0.1"
                value={scrubberFreq}
                onChange={(e) => setScrubberFreq(parseFloat(e.target.value))}
                className="w-full accent-amber-400 bg-gray-900 h-1 rounded cursor-pointer"
              />

              <div className="grid grid-cols-2 gap-2 text-[8px] pt-1">
                <div className="bg-black/80 border border-purple-900/40 p-1.5 rounded">
                  <span className="text-gray-400 block text-[7px]">MARKET VOLUME STRESS</span>
                  <span className="text-amber-300 font-bold">1.842 V-DELTA (NORMAL)</span>
                </div>
                <div className="bg-black/80 border border-purple-900/40 p-1.5 rounded">
                  <span className="text-gray-400 block text-[7px]">PEAK HARMONIC RESONANCE</span>
                  <span className="text-emerald-400 font-bold">98.2% COHERENT</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-14 w-full relative pointer-events-none">
            <canvas
              ref={waterfallCanvasRef}
              width={300}
              height={100}
              className="w-full h-full opacity-90 mix-blend-screen"
            />
          </div>
        )}

        <div className="flex justify-between items-center text-[8px] text-gray-400 font-mono">
          <span>
            {signalProcessingMode === 'QUANTUM_NOISE_FREQUENCY'
              ? 'SPECTRAL RESOLUTION: HIGH-DENSITY'
              : signalProcessingMode === 'FILTERED_CLARITY'
              ? 'NOISE FILTERED: 99.4%'
              : 'ENTROPY POOL: RAW'}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-purple-300 font-bold">2.4 MB/s</span>
            <button
              onClick={() => setCalibrationSeed(s => s + 1)}
              className="px-2 py-0.5 bg-purple-900/50 hover:bg-purple-600 border border-purple-700/50 rounded text-purple-200 transition-colors pointer-events-auto"
              title="Manually re-seed quantum entropy generator (drift correction)"
            >
              RE-CALIBRATE
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
