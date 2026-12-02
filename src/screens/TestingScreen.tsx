// Dependencies
import { Link } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import { useEngineStore } from '@/stores/engineStore';

// Components
import InventorySection from '@/components/sections/InventorySection';
import { useCallback, useEffect, useState } from 'react';
import { GameState, PLAYER_ID } from '@/engine/core/types';
import { shallowEqual, useEngineSelector } from '@/hooks/useEngineSelector';

// Testing Component/Screen
function TestingScreen() {
  // Getting the lastScreen from localStorage
  const [lastScreen, setLastScreen] = useLocalStorage('lastScreen', '/');
  const [test, setTest] = useState("");

  // Game Store
  const engine = useEngineStore((state) => state.engine);

  useEffect(() => {
    // Escuta o evento antes do spawn
    const unsubscribe = engine.events.on("enemySpawned", (event) => {
      setTest(`Um inimigo foi spawnado! ID: ${event.enemyId}`);
    });

    /* // Spawning new GameObjects
    const playerSpawned = engine.dispatch({ type: "spawnPlayer" });
    const enemySpawned = engine.dispatch({
      type: "spawnEnemy",
      enemyKey: "slime"
    }); */
/* 
    if (enemySpawned.success && playerSpawned.success) {
      engine.dispatch({
        type: "attack",
        attackerId: playerSpawned.playerId,
        targetId: enemySpawned.enemyId
      });
    } */

    // Remove a inscrição quando a tela desmontar
    return unsubscribe;
  }, [engine]);

  /* const testFn = useCallback(() => {
    const player = engine.state.world.get(PLAYER_ID);
    const health = player?.get("health");
    if (!health) return;
    health.set({ current: health.get().max, max: health.get().max });
    engine.events.emit({ type: "healthChanged", entityId: PLAYER_ID });
  }, []); */

  /* const changeHealth = useCallback((amount: number) => {
    const player = engine.state.world.get(PLAYER_ID);
    const health = player?.get("health");
    if (!health) return;

    const current = health.get().current;
    health.set({
      ...health.get(),
      current: Math.min(
        health.get().max,
        Math.max(0, current + amount)
      ),
    });
    engine.events.emit({ type: "healthChanged", entityId: PLAYER_ID });
  }, [engine]); */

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
