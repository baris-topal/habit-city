import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/caveat/500.css';
import '@fontsource/caveat/700.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/800.css';
import { App } from './app/App';
import { openStore } from './app/store';
import './app/styles.css';

const root = createRoot(document.getElementById('root')!);

try {
  const store = await openStore();
  root.render(
    <StrictMode>
      <App store={store} />
    </StrictMode>,
  );
} catch (error) {
  // Starting without the save would overwrite it.
  console.error(error);
  root.render(<p className="fatal">Your habits could not be opened. Close Habit City and open it again.</p>);
}
