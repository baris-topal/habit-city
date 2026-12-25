import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../game';
import { createScene, type SceneHandle } from '../scene';

export function SceneView({ state }: { state: GameState }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      scene.current = createScene(host.current!);
    } catch (error) {
      console.error('3D scene could not start', error);
      setFailed(true);
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.update(state), [state]);

  return (
    <div className="scene" ref={host}>
      {failed && <p>3D is not available on this device.</p>}
    </div>
  );
}
