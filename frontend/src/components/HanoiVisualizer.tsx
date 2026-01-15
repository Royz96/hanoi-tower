import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Move, RodState, RodName } from '../types';
import './HanoiVisualizer.css';

interface HanoiVisualizerProps {
  diskCount: number;
  moves: Move[];
  onMoveMade?: () => void;
  onReset?: () => void;
  onAutoSolveStart?: () => void;
  onNotify?: (message: string, type: 'error' | 'success' | 'info') => void;
}

const DISK_WIDTHS = [40, 60, 80, 100, 120, 140, 160, 180, 200, 220];
const ROD_WIDTH = 30;
const ROD_HEIGHT = 300;
const DISK_HEIGHT = 20;
const PADDING = 20;

export function HanoiVisualizer({ diskCount, moves, onMoveMade, onReset, onAutoSolveStart, onNotify }: HanoiVisualizerProps) {
  const [rods, setRods] = useState<RodState>(() => ({
    A: Array.from({ length: diskCount }, (_, i) => diskCount - i),
    B: [],
    C: [],
  }));
  const [selectedDisk, setSelectedDisk] = useState<number | null>(null);
  const [selectedRod, setSelectedRod] = useState<RodName | null>(null);
  const [validMoves, setValidMoves] = useState<RodName[]>([]);
  const [isAutoSolving, setIsAutoSolving] = useState(false);
  const abortRef = useRef(false);

  useEffect(() => {
    initializeRods();
  }, [diskCount]);

  const initializeRods = () => {
    const newRods: RodState = {
      A: Array.from({ length: diskCount }, (_, i) => diskCount - i),
      B: [],
      C: [],
    };
    setRods(newRods);
    setSelectedDisk(null);
    setSelectedRod(null);
  };

  const handleReset = () => {
    abortRef.current = true;
    setIsAutoSolving(false);
    initializeRods();
    onReset?.();
  };

  const executeMoveSequence = async (moveSequence: Move[], delayMs: number = 300) => {
    // Initialize fresh board state for auto-solve
    let autoSolveRods: RodState = {
      A: Array.from({ length: diskCount }, (_, i) => diskCount - i),
      B: [],
      C: [],
    };

    setRods(autoSolveRods);
    setSelectedDisk(null);
    setSelectedRod(null);
    onAutoSolveStart?.();
    abortRef.current = false;
    setIsAutoSolving(true);

    for (let i = 0; i < moveSequence.length; i++) {
      if (abortRef.current) break;

      const move = moveSequence[i];
      await new Promise((resolve) => {
        setTimeout(() => {
          if (!abortRef.current) {
            const fromStack = autoSolveRods[move.from];
            const toStack = autoSolveRods[move.to];

            if (fromStack.length > 0 && toStack.length >= 0) {
              const disk = fromStack[fromStack.length - 1];
              if (toStack.length === 0 || toStack[toStack.length - 1] > disk) {
                fromStack.pop();
                toStack.push(disk);
                setRods({ ...autoSolveRods });
                onMoveMade?.();
              }
            }
          }
          resolve(null);
        }, delayMs);
      });
    }

    setIsAutoSolving(false);
  };

  const stopAutoSolve = () => {
    abortRef.current = true;
    setIsAutoSolving(false);
  };

  const executeMove = (from: RodName, to: RodName, expectedDisk?: number) => {
    const newRods = { ...rods };
    const fromStack = newRods[from];
    const toStack = newRods[to];

    if (fromStack.length === 0) {
      onNotify?.(`Cannot move from empty rod ${from}`, 'error');
      return false;
    }

    const disk = fromStack[fromStack.length - 1];

    if (expectedDisk && disk !== expectedDisk) {
      onNotify?.(`Expected disk ${expectedDisk}, but ${disk} is on top`, 'error');
      return false;
    }

    if (toStack.length > 0 && toStack[toStack.length - 1] < disk) {
      onNotify?.(`Cannot place disk ${disk} on smaller disk ${toStack[toStack.length - 1]}`, 'error');
      return false;
    }

    fromStack.pop();
    toStack.push(disk);
    setRods(newRods);
    onMoveMade?.();

    if (newRods.C.length === diskCount) {
      onNotify?.('Puzzle solved', 'success');
    }

    return true;
  };

  const handleRodClick = (rod: RodName) => {
    if (isAutoSolving) return;

    if (selectedDisk === null) {
      const topDisk = rods[rod][rods[rod].length - 1];
      if (topDisk) {
        setSelectedDisk(topDisk);
        setSelectedRod(rod);
        const possibleMoves = getPossibleMoves(rod);
        setValidMoves(possibleMoves);
      }
    } else if (selectedRod === rod) {
      setSelectedDisk(null);
      setSelectedRod(null);
      setValidMoves([]);
    } else {
      if (executeMove(selectedRod!, rod, selectedDisk)) {
        setSelectedDisk(null);
        setSelectedRod(null);
        setValidMoves([]);
      }
    }
  };

  const getPossibleMoves = (from: RodName): RodName[] => {
    const possible: RodName[] = [];
    const fromStack = rods[from];

    if (fromStack.length === 0) return possible;

    const disk = fromStack[fromStack.length - 1];
    const allRods: RodName[] = ['A', 'B', 'C'];

    for (const rod of allRods) {
      if (rod === from) continue;
      const toStack = rods[rod];
      if (toStack.length === 0 || toStack[toStack.length - 1] > disk) {
        possible.push(rod);
      }
    }

    return possible;
  };

  const isGameWon = rods.C.length === diskCount;

  return (
    <div className="hanoi-container">
      <div className="controls">
        {!isAutoSolving ? (
          <button onClick={() => executeMoveSequence(moves)} className="btn-primary">
            Auto Solve
          </button>
        ) : (
          <button onClick={stopAutoSolve} className="btn-stop">
            Stop
          </button>
        )}
        <button onClick={handleReset} className="btn-secondary">
          Reset
        </button>
      </div>

      <svg
        viewBox={`0 0 ${PADDING * 2 + 300 * 3 + PADDING * 2} ${ROD_HEIGHT + PADDING * 4}`}
        className="hanoi-canvas"
      >
        {renderRods()}
      </svg>

      <div className="move-list">
        <h3>Moves ({moves.length})</h3>
        <div className="moves-scroll">
          {moves.map((move, i) => (
            <div key={i} className="move-item">
              {i + 1}. Move disk {move.disk} from rod {move.from} to rod {move.to}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  function renderRods() {
    const allRods: RodName[] = ['A', 'B', 'C'];
    const elements = [];
    const canvasWidth = PADDING * 2 + 300 * 3 + PADDING * 2;
    const spacingPerRod = (canvasWidth - PADDING * 2) / allRods.length;

    for (let i = 0; i < allRods.length; i++) {
      const rod = allRods[i];
      const baseX = PADDING + i * spacingPerRod;
      const baseY = PADDING * 2;

      elements.push(
        <g key={`rod-${rod}`} onClick={() => handleRodClick(rod)} style={{ cursor: isAutoSolving ? 'not-allowed' : 'pointer' }}>
          {/* Rod */}
          <rect
            x={baseX + 150 - ROD_WIDTH / 2}
            y={baseY}
            width={ROD_WIDTH}
            height={ROD_HEIGHT}
            fill="#8B7355"
            rx={4}
          />

          {/* Base */}
          <rect
            x={baseX + 50}
            y={baseY + ROD_HEIGHT}
            width={200}
            height={10}
            fill="#5D4E37"
            rx={4}
          />

          {/* Label */}
          <text
            x={baseX + 150}
            y={baseY + ROD_HEIGHT + 35}
            textAnchor="middle"
            className="rod-label"
            fill="#333"
            fontSize="16"
            fontWeight="bold"
          >
            Rod {rod}
          </text>

          {/* Disks */}
          {rods[rod]?.map((disk, stackIndex) => {
            const diskWidth = DISK_WIDTHS[disk - 1] || DISK_WIDTHS[9];
            const diskX = baseX + 150 - diskWidth / 2;
            const diskY = baseY + ROD_HEIGHT - 10 - (stackIndex + 1) * DISK_HEIGHT;
            const isSelected = selectedDisk === disk && selectedRod === rod;
            const isValidTarget = selectedDisk !== null && validMoves.includes(rod) && selectedRod !== rod;

            return (
              <motion.g
                key={`disk-${disk}`}
                initial={{ opacity: 0.5 }}
                animate={{
                  opacity: 1,
                  y: isSelected ? -10 : 0,
                }}
                transition={{ duration: 0.2 }}
                style={{ cursor: isAutoSolving ? 'not-allowed' : 'pointer' }}
              >
                <rect
                  x={diskX}
                  y={diskY}
                  width={diskWidth}
                  height={DISK_HEIGHT}
                  fill={`hsl(${disk * 20}, 70%, 50%)`}
                  stroke={isSelected ? '#fff' : 'none'}
                  strokeWidth={isSelected ? 3 : 0}
                  rx={4}
                  opacity={isValidTarget ? 0.7 : 1}
                />
                <text
                  x={diskX + diskWidth / 2}
                  y={diskY + DISK_HEIGHT / 2 + 5}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="12"
                  fontWeight="bold"
                  pointerEvents="none"
                >
                  {disk}
                </text>
              </motion.g>
            );
          })}
        </g>
      );
    }

    return elements;
  }
}
