'use client';

import { useState, useEffect } from 'react';

// Turing Machine transitions for language 0*1*
// Format: "state,symbol" -> [new_state, new_symbol, direction]
const transitions: Record<string, [string, string, 'L' | 'R']> = {
  'q0,0': ['q0', '0', 'R'],
  'q0,1': ['q1', '1', 'R'],
  'q0,_': ['q_accept', '_', 'R'],
  'q1,1': ['q1', '1', 'R'],
  'q1,_': ['q_accept', '_', 'R'],
  'q1,0': ['q_reject', '0', 'R'],
};

interface MachineState {
  tape: string[];
  head: number;
  state: string;
  isRunning: boolean;
  halted: boolean;
  message: string;
  steps: number;
}

export default function TuringMachine() {
  const [input, setInput] = useState('0011');
  const [machine, setMachine] = useState<MachineState>({
    tape: [],
    head: 0,
    state: 'q0',
    isRunning: false,
    halted: false,
    message: '',
    steps: 0,
  });
  const [animationDelay, setAnimationDelay] = useState(500);

  // Initialize the machine
  const handleInitialize = () => {
    const tape = input.split('');
    tape.push('_'); // Add blank symbol at the end
    setMachine({
      tape,
      head: 0,
      state: 'q0',
      isRunning: false,
      halted: false,
      message: '',
      steps: 0,
    });
  };

  // Execute one step
  const executeStep = (currentMachine: MachineState) => {
    const { tape, head, state } = currentMachine;

    // Check if already halted
    if (currentMachine.halted) {
      return currentMachine;
    }

    const currentSymbol = tape[head] || '_';
    const key = `${state},${currentSymbol}`;

    // Check if transition exists
    if (!transitions[key]) {
      const isAccepting = state === 'q_accept';
      return {
        ...currentMachine,
        halted: true,
        message: isAccepting
          ? '✓ Accepted'
          : '✗ Rejected or Halted',
      };
    }

    const [newState, newSymbol, direction] = transitions[key];

    // Handle reject state immediately
    if (newState === 'q_reject') {
      return {
        ...currentMachine,
        halted: true,
        message: '✗ Rejected',
        state: newState,
        steps: currentMachine.steps + 1,
      };
    }

    // Update tape
    const newTape = [...tape];
    newTape[head] = newSymbol;

    // Move head
    let newHead = direction === 'R' ? head + 1 : head - 1;

    // Extend tape if necessary
    if (newHead >= newTape.length) {
      newTape.push('_');
    }
    if (newHead < 0) {
      newTape.unshift('_');
      newHead = 0;
    }

    // Check if reached accept state
    let newMessage = '';
    let isHalted = false;
    if (newState === 'q_accept') {
      newMessage = '✓ Accepted';
      isHalted = true;
    }

    return {
      tape: newTape,
      head: newHead,
      state: newState,
      isRunning: currentMachine.isRunning,
      halted: isHalted,
      message: newMessage,
      steps: currentMachine.steps + 1,
    };
  };

  // Step button handler
  const handleStep = () => {
    setMachine(executeStep(machine));
  };

  // Run button handler
  const handleRun = () => {
    setMachine((prev) => ({ ...prev, isRunning: true }));
  };

  // Stop button handler
  const handleStop = () => {
    setMachine((prev) => ({ ...prev, isRunning: false }));
  };

  // Auto-run effect
  useEffect(() => {
    if (!machine.isRunning || machine.halted) {
      return;
    }

    const timer = setTimeout(() => {
      setMachine(executeStep(machine));
    }, animationDelay);

    return () => clearTimeout(timer);
  }, [machine, animationDelay]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-4xl font-bold text-center text-slate-900 mb-2">
          Turing Machine Simulator
        </h1>
        <h4 className="text-center text-slate-600 font-semibold mb-2">
          Language: 0*1*
        </h4>
        <p className="text-center text-slate-600 mb-8">
          Watch the machine process your input step by step
        </p>

        {/* Input Section */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Tape Input
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter binary string (e.g., 0011)"
              disabled={machine.isRunning}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            />
            <button
              onClick={handleInitialize}
              disabled={machine.isRunning}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-slate-400 font-medium"
            >
              Initialize
            </button>
          </div>
        </div>

        {/* State Display */}
        {machine.tape.length > 0 && (
          <>
            {/* Current State and Steps */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-100 rounded-lg">
                <div className="text-sm text-slate-600 mb-1">Current State</div>
                <div className="text-2xl font-mono font-bold text-slate-900">
                  {machine.state}
                </div>
              </div>
              <div className="p-4 bg-blue-100 rounded-lg">
                <div className="text-sm text-blue-600 mb-1">Steps Executed</div>
                <div className="text-2xl font-mono font-bold text-blue-900">
                  {machine.steps}
                </div>
              </div>
            </div>

            {/* Tape Display */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Tape
              </label>
              <div className="flex justify-center gap-1 p-6 bg-slate-50 rounded-lg overflow-x-auto">
                {machine.tape.map((symbol, index) => (
                  <div
                    key={index}
                    className={`w-12 h-12 flex items-center justify-center font-mono font-bold text-lg rounded border-2 transition-all ${
                      index === machine.head
                        ? 'border-blue-500 bg-blue-100 text-blue-900 scale-110'
                        : 'border-slate-300 bg-white text-slate-900'
                    }`}
                  >
                    {symbol === '_' ? '␣' : symbol}
                  </div>
                ))}
              </div>
              {machine.head >= 0 && machine.head < machine.tape.length && (
                <div className="text-center mt-2 text-sm text-slate-600">
                  Head Position: {machine.head}
                </div>
              )}
            </div>

            {/* Status Message */}
            {machine.message && (
              <div
                className={`mb-6 p-4 rounded-lg text-center font-semibold text-lg ${
                  machine.message.includes('✓')
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {machine.message}
              </div>
            )}
          </>
        )}

        {/* Controls */}
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={handleStep}
            disabled={machine.isRunning || machine.halted || machine.tape.length === 0}
            className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-slate-400 font-medium"
          >
            Step
          </button>
          <button
            onClick={handleRun}
            disabled={machine.isRunning || machine.halted || machine.tape.length === 0}
            className="px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-slate-400 font-medium"
          >
            Run
          </button>
          <button
            onClick={handleStop}
            disabled={!machine.isRunning}
            className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-slate-400 font-medium"
          >
            Stop
          </button>
        </div>

        {/* Animation Speed Control */}
        {machine.tape.length > 0 && (
          <div className="mt-8 pt-6 border-t border-slate-200">
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Animation Speed: {animationDelay}ms
            </label>
            <input
              type="range"
              min="100"
              max="2000"
              step="100"
              value={animationDelay}
              onChange={(e) => setAnimationDelay(Number(e.target.value))}
              className="w-full"
            />
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">How it works:</h3>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>• Enter a binary string and click <strong>Initialize</strong></li>
            <li>• Click <strong>Step</strong> to execute one transition</li>
            <li>• Click <strong>Run</strong> to auto-execute until completion</li>
            <li>• The blue highlighted box shows the current head position</li>
            <li>• Machine accepts if it reaches state <code className="bg-slate-100 px-2 py-1 rounded">q_accept</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
