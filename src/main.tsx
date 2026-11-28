import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-ext-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-ext-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-ext-800.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-ext-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import './styles/tokens.css';
import App from './App';
import { InstanceApp } from './InstanceApp';

// editor sa načíta len na adrese editora – deti ho nesťahujú
const EditorApp = lazy(() => import('./editor/EditorApp'));

/** Adresy: / = voľná hra, /hra/<id> = hra z editora, /editor/<kľúč> = editor. */
function Root() {
  const [, section, param] = window.location.pathname.split('/');
  if (section === 'hra' && param) return <InstanceApp id={decodeURIComponent(param)} />;
  if (section === 'editor' && param)
    return (
      <Suspense fallback={null}>
        <EditorApp editorKey={decodeURIComponent(param)} />
      </Suspense>
    );
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
