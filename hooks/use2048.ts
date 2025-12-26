
import { useState, useCallback, useEffect } from 'react';
import { Grid, GameState, Direction, TileData } from '../types';
import { GRID_SIZE, INITIAL_TILES } from '../constants';

const createEmptyGrid = (): Grid => 
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));

const use2048 = () => {
  const [state, setState] = useState<GameState>({
    grid: createEmptyGrid(),
    score: 0,
    bestScore: Number(localStorage.getItem('bestScore')) || 0,
    gameOver: false,
    gameWon: false,
    status: 'playing',
  });

  const [tileIdCounter, setTileIdCounter] = useState(0);

  const getEmptyCells = (grid: Grid) => {
    const cells: [number, number][] = [];
    grid.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (!cell) cells.push([r, c]);
      });
    });
    return cells;
  };

  const addRandomTile = useCallback((grid: Grid) => {
    const emptyCells = getEmptyCells(grid);
    if (emptyCells.length === 0) return grid;

    const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    
    const newGrid = [...grid.map(row => [...row])];
    newGrid[r][c] = {
      id: Date.now() + Math.random(), // Unique-ish ID
      value,
      position: [r, c],
    };
    return newGrid;
  }, []);

  const initGame = useCallback(() => {
    let newGrid = createEmptyGrid();
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setState(prev => ({
      ...prev,
      grid: newGrid,
      score: 0,
      gameOver: false,
      gameWon: false,
      status: 'playing',
    }));
  }, [addRandomTile]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const move = useCallback((direction: Direction) => {
    setState(prev => {
      if (prev.status !== 'playing' && prev.status !== 'won') return prev;

      let currentGrid = prev.grid;
      let newScore = prev.score;
      let moved = false;

      // Transformation functions
      const rotateClockwise = (g: Grid): Grid => {
        const result = createEmptyGrid();
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            result[c][GRID_SIZE - 1 - r] = g[r][c];
          }
        }
        return result;
      };

      const rotateCounterClockwise = (g: Grid): Grid => {
        const result = createEmptyGrid();
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            result[GRID_SIZE - 1 - c][r] = g[r][c];
          }
        }
        return result;
      };

      // Helper to move tiles to the left
      const moveLeft = (g: Grid) => {
        const resultGrid = createEmptyGrid();
        let currentMoved = false;

        for (let r = 0; r < GRID_SIZE; r++) {
          const row = g[r].filter(tile => tile !== null) as TileData[];
          const newRow: (TileData | null)[] = [];
          
          for (let c = 0; c < row.length; c++) {
            if (c < row.length - 1 && row[c].value === row[c + 1].value) {
              const newValue = row[c].value * 2;
              newScore += newValue;
              newRow.push({
                ...row[c],
                value: newValue,
                position: [r, newRow.length],
              });
              c++; // Skip next
              currentMoved = true;
            } else {
              newRow.push({
                ...row[c],
                position: [r, newRow.length],
              });
            }
          }

          while (newRow.length < GRID_SIZE) {
            newRow.push(null);
          }

          resultGrid[r] = newRow;
          
          // Check if row actually changed
          if (JSON.stringify(g[r].map(t => t?.value)) !== JSON.stringify(resultGrid[r].map(t => t?.value))) {
            currentMoved = true;
          }
        }
        return { grid: resultGrid, moved: currentMoved };
      };

      let workingGrid = [...currentGrid];
      
      // Orient grid for "Left" move
      if (direction === 'RIGHT') {
        workingGrid = rotateClockwise(rotateClockwise(workingGrid));
      } else if (direction === 'UP') {
        workingGrid = rotateCounterClockwise(workingGrid);
      } else if (direction === 'DOWN') {
        workingGrid = rotateClockwise(workingGrid);
      }

      const result = moveLeft(workingGrid);
      workingGrid = result.grid;
      moved = result.moved;

      // Orient back
      if (direction === 'RIGHT') {
        workingGrid = rotateClockwise(rotateClockwise(workingGrid));
      } else if (direction === 'UP') {
        workingGrid = rotateClockwise(workingGrid);
      } else if (direction === 'DOWN') {
        workingGrid = rotateCounterClockwise(workingGrid);
      }

      // Update positions
      workingGrid = workingGrid.map((row, r) => 
        row.map((tile, c) => tile ? { ...tile, position: [r, c] } : null)
      );

      if (!moved) return prev;

      const finalGrid = addRandomTile(workingGrid);
      
      // Check Game Over
      const isGameOver = (g: Grid) => {
        if (getEmptyCells(g).length > 0) return false;
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const val = g[r][c]?.value;
            if (r < GRID_SIZE - 1 && g[r + 1][c]?.value === val) return false;
            if (c < GRID_SIZE - 1 && g[r][c + 1]?.value === val) return false;
          }
        }
        return true;
      };

      const hasWon = finalGrid.some(row => row.some(tile => tile && tile.value === 2048));
      const over = isGameOver(finalGrid);
      const updatedBest = Math.max(newScore, prev.bestScore);
      localStorage.setItem('bestScore', updatedBest.toString());

      return {
        ...prev,
        grid: finalGrid,
        score: newScore,
        bestScore: updatedBest,
        gameWon: hasWon && !prev.gameWon, // Trigger win only once
        status: over ? 'over' : (hasWon && !prev.gameWon ? 'won' : prev.status),
      };
    });
  }, [addRandomTile]);

  return { state, move, initGame };
};

export default use2048;
