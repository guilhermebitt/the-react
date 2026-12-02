import { Link } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import { useEffect, useState } from 'react';
import { useEngineStore } from '@/stores/engineStore';
import styles from './menus.module.css';
import { GameState } from '@/engine/core/types';
import { SaveId, SaveSlots } from '@/engine/systems/SaveSystem';
import SaveGameBox from '../components/ui/SaveGameBox';
import { useConfirmDialog } from '@/hooks/useConfirmDialog';

function Saves() {
  const [lastScreen, setLastScreen] = useLocalStorage('lastScreen', '/');
  const [saves, setSaves] = useState<SaveSlots | null>(null);
  const engine = useEngineStore((state) => state.engine);
  const [CDComponent, confirm] = useConfirmDialog();

  useEffect(() => {
    if (lastScreen === '/saves') {
      setLastScreen('/');
    }
  });

  // Getting saves from engine
  useEffect(() => {
    if (!engine) return;

    // Get updated saves from the engine and update the state
    const refreshSaves = () => {
      setSaves(engine.dispatch({ type: 'getAllSaves' }));
    }

    const unsub1 = engine.events.on('saveCreated', refreshSaves);
    const unsub2 = engine.events.on('saveDeleted', refreshSaves);

    const currentSaves = engine.dispatch({ type: 'getAllSaves' });

    if (currentSaves) {
      setSaves(currentSaves);
    } else {
      const slots = engine.dispatch({ type: 'createSaveSlots' });
      if (!slots) throw new Error('Failed to create save slots');
      setSaves(slots);
    }

    return () => {
      unsub1();
      unsub2();
    }
  }, [engine])

  const handleDelete = async (saveId: SaveId) => {
    const result = typeof confirm === 'function'
      ? await confirm("Do you REALLY want to delete?")
      : false;
    if (result) {
      engine.dispatch({ type: 'deleteSave', saveId: saveId });
    }
  };

  const handleNewSave = (saveId: SaveId) => {
    engine.dispatch({ type: 'createSave', saveId: saveId });
  };

  const handleStartGame = (saveId: SaveId) => {
    const result = engine.dispatch({ type: 'loadSave', saveId: saveId });

    console.log(result);
  };

  return (
    <>
      {CDComponent}
      <main className={styles['menus']}>
        <section>
          <h1>SAVES</h1>
          {
            saves && Object.entries(saves).map(([key, save]) => (
              <SaveGameBox
                key={key}
                handleDeleteSave={handleDelete}
                handleNewSave={handleNewSave}
                handleStartGame={handleStartGame}
                saveData={save} /* In the future, this will be replaced with just what the SaveGameBox needs */
                saveId={key as unknown as SaveId} />
            ))
          }
          <Link to={lastScreen}>
            <button className={styles['menus']}>Back</button>
          </Link>
        </section>
      </main>
    </>
  );
}

export default Saves;
