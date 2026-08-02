import React, { useEffect, useRef } from 'react';

export function DecoherenceVisualizer({ tokenTimeLeft }: { tokenTimeLeft: number | null }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let time = 0;

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const render = () => {
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            time += 0.02;

            // If tokenTimeLeft is null or > 300, system is stable.
            // Decoherence severity (0 to 1)
            let severity = 0;
            if (tokenTimeLeft !== null && tokenTimeLeft <= 300) {
                severity = (300 - tokenTimeLeft) / 300;
            }

            if (severity <= 0) {
                animationId = requestAnimationFrame(render);
                return;
            }

            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = Math.min(canvas.width, canvas.height) * 0.4;

            ctx.save();
            ctx.translate(centerX, centerY);

            // Create wireframe 3D sphere illusion
            const numLines = 15 + Math.floor(severity * 20); // More chaotic lines as it decays
            
            ctx.strokeStyle = `rgba(168, 85, 247, ${0.1 + severity * 0.3})`;
            ctx.lineWidth = 1;

            for (let i = 0; i < numLines; i++) {
                ctx.beginPath();
                const angle = (Math.PI * 2 / numLines) * i + time * (1 + severity * 2);
                
                // Ghosting effect adds jitter
                const jitterX = (Math.random() - 0.5) * severity * 20;
                const jitterY = (Math.random() - 0.5) * severity * 20;

                const rx = Math.cos(angle) * radius * (1 + Math.sin(time + i) * 0.2 * severity);
                const ry = Math.sin(angle) * radius * (0.3 + severity * 0.5);

                ctx.ellipse(jitterX, jitterY, Math.abs(rx), Math.abs(ry), time * severity, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Central core text
            ctx.fillStyle = `rgba(239, 68, 68, ${severity * 0.8})`;
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`DECOHERENCE ${(severity * 100).toFixed(1)}%`, 0, 0);

            ctx.restore();

            animationId = requestAnimationFrame(render);
        };
        render();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationId);
        };
    }, [tokenTimeLeft]);

    return (
        <div className="absolute inset-0 z-10 pointer-events-none opacity-80 mix-blend-screen overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    );
}
