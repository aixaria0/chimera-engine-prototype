const fs = require('fs');
let code = fs.readFileSync('src/components/EntropyHeatmap.tsx', 'utf8');

code = code.replace(/const fragmentShaderSource = `([\s\S]*?)`;/, `const fragmentShaderSource = \`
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
\`;`);

fs.writeFileSync('src/components/EntropyHeatmap.tsx', code);
