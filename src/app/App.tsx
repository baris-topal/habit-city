import { useState } from 'react';
import { createInitialState } from '../game';
import { SceneView } from './SceneView';

export function App() {
  const [state] = useState(createInitialState);

  return (
    <main>
      <header>
        <h1>Habit City</h1>
        <p>The site is ready. Building starts soon.</p>
      </header>
      <SceneView state={state} />
    </main>
  );
}
