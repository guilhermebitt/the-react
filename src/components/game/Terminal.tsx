// Dependencies
import { useEffect, memo, useState, useCallback } from 'react';

// Components
import ComponentBorder from '../ui/ComponentBorder';

// Stores
import { useEngineStore } from '@/stores/engineStore';

// Stylesheets
import styles from './Terminal.module.css';
import '../../assets/css/scrollbar.css';

function Terminal() {
  const engine = useEngineStore((state) => state.engine);

  const [logText, setLogText] = useState<string[]>(() => [...engine.state.gameLog]);

  useEffect(() => {
    const unsubscribe = engine.events.on("gameLogUpdated", (event) => {
      if (engine.state.gameLog.length > 20) {
        const logText = [...engine.state.gameLog];

        // Reverses the terminal text
        logText.reverse();
        // Removes the last item
        logText.pop();
        // Returns the terminal to normal
        logText.reverse();

        setLogText(logText);
      } else {
        setLogText([...engine.state.gameLog]);
      }
    });

    return unsubscribe;
  }, [engine]);

  return (
    <ComponentBorder title='Terminal'>
      <div className={`${styles.terminal} scrollbar`}>
        {(Array.isArray(logText) ? logText : [])
          .slice() // creates a copy
          .reverse() // reverts the order
          .map((html, index) => (
            <div
              key={index}
              className={styles.terminalLine}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ))
        }
      </div>
    </ComponentBorder>
  );
}

export default memo(Terminal);