import { describe, it, expect } from 'vitest';
import {
  calculateStateProbabilities,
  generateQASM,
  serializeCircuitState,
  deserializeCircuitState,
  calculateCircuitEntropy,
  Gate,
} from '../lib/quantumCore';

describe('QuantumSim Core Math & Simulation Engine', () => {
  const sampleBellGates: Gate[] = [
    { id: '1', type: 'H', qubit: 0, step: 0 },
    { id: '2', type: 'CNOT_CONTROL', qubit: 0, step: 1 },
    { id: '3', type: 'CNOT_TARGET', qubit: 1, step: 1 },
    { id: '4', type: 'M', qubit: 0, step: 2 },
    { id: '5', type: 'M', qubit: 1, step: 2 },
  ];

  it('calculates state probabilities for Bell State (|00⟩ + |11⟩)', () => {
    const probs = calculateStateProbabilities(2, sampleBellGates, 1024);
    expect(probs.length).toBe(4); // 2^2 states

    const state00 = probs.find((p) => p.state === '|00⟩');
    const state11 = probs.find((p) => p.state === '|11⟩');
    const state01 = probs.find((p) => p.state === '|01⟩');
    const state10 = probs.find((p) => p.state === '|10⟩');

    expect(state00).toBeDefined();
    expect(state11).toBeDefined();

    expect(state00?.probability).toBeCloseTo(50, 1);
    expect(state11?.probability).toBeCloseTo(50, 1);
    expect(state01?.probability).toBe(0);
    expect(state10?.probability).toBe(0);
  });

  it('calculates ground state |000⟩ probabilities when circuit is empty', () => {
    const probs = calculateStateProbabilities(3, [], 1024);
    expect(probs.length).toBe(8); // 2^3 states

    const state000 = probs.find((p) => p.state === '|000⟩');
    expect(state000?.probability).toBe(100);
  });

  it('generates valid OpenQASM 2.0 specification syntax', () => {
    const qasm = generateQASM(2, 4, sampleBellGates);
    expect(qasm).toContain('OPENQASM 2.0;');
    expect(qasm).toContain('qreg q[2];');
    expect(qasm).toContain('creg c[2];');
    expect(qasm).toContain('h q[0];');
    expect(qasm).toContain('cx q[0], q[1];');
    expect(qasm).toContain('measure q[0] -> c[0];');
    expect(qasm).toContain('measure q[1] -> c[1];');
  });

  it('maintains state serialization & deserialization roundtrip integrity', () => {
    const serialized = serializeCircuitState(sampleBellGates);
    expect(typeof serialized).toBe('string');
    expect(serialized.length).toBeGreaterThan(0);

    const deserialized = deserializeCircuitState(serialized);
    expect(deserialized).toEqual(sampleBellGates);
  });

  it('accurately computes circuit entropy values based on quantum gate density', () => {
    const emptyEntropy = calculateCircuitEntropy([]);
    expect(emptyEntropy).toBe(0);

    const bellEntropy = calculateCircuitEntropy(sampleBellGates, 0.85);
    // 0.85 + 1 H * 0.15 + 1 CNOT * 0.25 = 1.25
    expect(bellEntropy).toBe(1.25);
  });
});
