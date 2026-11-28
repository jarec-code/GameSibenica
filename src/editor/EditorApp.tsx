import { Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError, editorApi } from '../api';
import { Figure } from '../components/Figure';
import { words as wordsText } from '../logic/slovak';
import { THEMES } from '../logic/themes';
import type { GameData, GameSummary } from '../shared/api';
import { GameForm } from './GameForm';
import { GameLink } from './GameLink';
import '../components/screens.css';
import './editor.css';

type View = { name: 'list' } | { name: 'edit'; game: GameData | null };

export default function EditorApp({ editorKey }: { editorKey: string }) {
  const api = useMemo(() => editorApi(editorKey), [editorKey]);
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [view, setView] = useState<View>({ name: 'list' });

  const fail = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) setDenied(true);
    else setError((e as Error).message);
  }, []);

  const reload = useCallback(() => {
    api.list().then(setGames, fail);
  }, [api, fail]);

  useEffect(() => {
    document.title = 'Editor – Písmenková výzva';
    reload();
  }, [reload]);

  const edit = async (id: string) => {
    setError(null);
    try {
      setView({ name: 'edit', game: await api.get(id) });
      window.scrollTo({ top: 0 });
    } catch (e) {
      fail(e);
    }
  };

  const remove = async (g: GameSummary) => {
    if (!window.confirm(`Naozaj zmazať hru „${g.title}“? Odkaz na ňu prestane fungovať.`)) return;
    try {
      await api.remove(g.id);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  if (denied) {
    return (
      <main className="editor">
        <div className="editor__page">
          <h1 className="editor__title">Neplatný odkaz na editor</h1>
          <p className="editor__lead">Skontroluj, či je adresa editora skopírovaná celá.</p>
        </div>
      </main>
    );
  }

  if (view.name === 'edit') {
    return (
      <main className="editor">
        <GameForm
          api={api}
          game={view.game}
          onClose={() => {
            setView({ name: 'list' });
            reload();
            window.scrollTo({ top: 0 });
          }}
          onSaved={(g) => setView({ name: 'edit', game: g })}
          onDenied={() => setDenied(true)}
        />
      </main>
    );
  }

  return (
    <main className="editor">
      <div className="editor__page">
        <header className="editor__head">
          <div>
            <span className="badge badge--primary">Editor</span>
            <h1 className="editor__title">Písmenková výzva – hry</h1>
            <p className="editor__lead">Priprav vlastné slová s obrázkami a pošli žiakom odkaz na hru.</p>
          </div>
          <button type="button" className="btn btn--primary btn--xl" onClick={() => setView({ name: 'edit', game: null })}>
            <Plus size={26} strokeWidth={2.8} aria-hidden="true" />
            Nová hra
          </button>
        </header>

        {error && (
          <p className="editor__error" role="alert">
            {error}
          </p>
        )}

        {games === null && !error && <p className="editor__lead">Načítavam hry…</p>}
        {games?.length === 0 && (
          <div className="editor__empty">
            <p className="editor__lead">Zatiaľ tu nie je žiadna hra. Začni tlačidlom „Nová hra“.</p>
          </div>
        )}

        <ul className="games">
          {games?.map((g) => (
            <li key={g.id} className="game-row">
              <span className={`game-row__pic game-row__pic--${THEMES[g.theme].tone}`} aria-hidden="true">
                <Figure theme={g.theme} />
              </span>
              <div className="game-row__main">
                <h2 className="game-row__title">{g.title}</h2>
                <p className="game-row__meta">
                  {THEMES[g.theme].name} · {wordsText(g.wordCount)}
                  {g.imageCount > 0 && (
                    <>
                      {' '}
                      · <ImageIcon size={15} strokeWidth={2.6} aria-hidden="true" /> {g.imageCount}
                    </>
                  )}{' '}
                  · upravené {new Date(g.updatedAt).toLocaleDateString('sk-SK')}
                </p>
                <GameLink id={g.id} />
              </div>
              <div className="game-row__actions">
                <button type="button" className="btn btn--secondary" onClick={() => void edit(g.id)}>
                  <Pencil size={18} strokeWidth={2.6} aria-hidden="true" />
                  Upraviť
                </button>
                <button type="button" className="btn btn--secondary btn--danger" onClick={() => void remove(g)} aria-label={`Zmazať hru ${g.title}`}>
                  <Trash2 size={18} strokeWidth={2.6} aria-hidden="true" />
                  Zmazať
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
