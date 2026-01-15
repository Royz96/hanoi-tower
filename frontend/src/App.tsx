import { useState } from 'react';
import { HanoiVisualizer } from './components/HanoiVisualizer';
import { Snackbar } from './components/Snackbar';
import { fetchSolution } from './api';
import { Solution } from './types';
import { useNotification } from './hooks/useNotification';
import './App.css';

function App() {
  const [diskCount, setDiskCount] = useState(3);
  const [diskInput, setDiskInput] = useState('3');
  const [solution, setSolution] = useState<Solution | null>(null);
  const [loading, setLoading] = useState(false);
  const [totalMovesMade, setTotalMovesMade] = useState(0);
  const { notifications, notify, removeNotification } = useNotification();

  const handleSolve = async () => {
    setLoading(true);
    setTotalMovesMade(0);
    try {
      const result = await fetchSolution(diskCount);
      setSolution(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch solution';
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDiskCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDiskInput(e.target.value);
  };

  const handleDiskInputBlur = () => {
    const value = Math.min(Math.max(parseInt(diskInput) || 1, 1), 25);
    setDiskCount(value);
    setDiskInput(value.toString());
    setSolution(null);
    setTotalMovesMade(0);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Tower of Hanoi</h1>
        </header>

        <div className="input-section">
          <label>
            Disks:
            <input
              type="number"
              min="1"
              max="25"
              value={diskInput}
              onChange={handleDiskCountChange}
              onBlur={handleDiskInputBlur}
              disabled={loading}
            />
          </label>
          <button onClick={handleSolve} disabled={loading} className="btn-solve">
            {loading ? 'Solving...' : 'Get Solution'}
          </button>
        </div>

        {solution && (
          <>
            <div className="info-section">
              <div className="info-item">
                <span className="info-label">Minimal moves:</span>
                <span className="info-value">{solution.totalMoves}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Backend time:</span>
                <span className="info-value">{solution.solvingTime}ms</span>
              </div>
              <div className="info-item">
                <span className="info-label">Moves made:</span>
                <span className="info-value">{totalMovesMade}</span>
              </div>
            </div>

            <HanoiVisualizer
              diskCount={diskCount}
              moves={solution.moves}
              onMoveMade={() => setTotalMovesMade((prev) => prev + 1)}
              onReset={() => setTotalMovesMade(0)}
              onAutoSolveStart={() => setTotalMovesMade(0)}
              onNotify={notify}
            />
          </>
        )}

        {!solution && (
          <div className="placeholder">
            <p>Enter number of disks and click "Get Solution" to start.</p>
          </div>
        )}

        <Snackbar notifications={notifications} onRemove={removeNotification} />
      </div>
    </div>
  );
}

export default App;
