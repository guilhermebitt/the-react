// Dependencies
import { Link } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import { useGameStore } from '@/store/useGameStore';

// Components
import InventorySection from '@/components/sections/InventorySection';
import { useEffect, useState } from 'react';

// Testing Component/Screen
function TestingScreen() {
  // Getting the lastScreen from localStorage
  const [lastScreen, setLastScreen] = useLocalStorage('lastScreen', '/');
  const [test, setTest] = useState("");

  // Game Store
  const engine = useGameStore((state) => state.engine);

  useEffect(() => {
    // Spawning new GameObject
    const playerSpawned = engine.dispatch({ type: "spawnPlayer" });
    const enemySpawned = engine.dispatch({ type: "spawnEnemy", enemyKey: "slime" });

    if (enemySpawned.success && playerSpawned.success) {
      engine.dispatch({ type: "attack", attackerId: playerSpawned.playerId, targetId: enemySpawned.enemyId });
    }
  }, []);

  return (
    <main>
      <section>
        <h2>Testing New Features</h2>
        <Link to={lastScreen}>
          <button>Back</button>
        </Link>
        <hr />
      </section>

      {/* New Features Section */}
      <section>
        <p>{test}</p>
      </section>
    </main>
  );
}

export default TestingScreen;
