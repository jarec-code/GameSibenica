import { ArrowDown, ArrowLeft, ArrowUp, ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ApiError, type EditorApi } from '../api';
import { ChoiceCards } from '../components/ChoiceCards';
import { Figure } from '../components/Figure';
import { THEME_ORDER, THEMES } from '../logic/themes';
import type { ThemeId } from '../logic/types';
import { LIMITS, imageUrl, normalizeWord, validateGame, wordProblem, type GameData, type GameInput } from '../shared/api';
import { GameLink } from './GameLink';
import { prepareImage } from './image';

interface Row {
  key: number;
  word: string;
  hint: string;
  imageId: string | null;
  uploading?: boolean;
  imageError?: string;
}

interface GameFormProps {
  api: EditorApi;
  /** null = nová hra */
  game: GameData | null;
  onClose: () => void;
  onSaved: (game: GameData) => void;
  onDenied: () => void;
}

let nextKey = 1;
const row = (w?: Partial<Row>): Row => ({ key: nextKey++, word: '', hint: '', imageId: null, ...w });

function toInput(title: string, theme: ThemeId, strict: boolean, shuffle: boolean, rows: Row[]): GameInput {
  return {
    title,
    theme,
    strict,
    shuffle,
    words: rows.filter((r) => r.word.trim() || r.imageId || r.hint.trim()).map(({ word, hint, imageId }) => ({ word, hint, imageId })),
  };
}

export function GameForm({ api, game, onClose, onSaved, onDenied }: GameFormProps) {
  const [title, setTitle] = useState(game?.title ?? '');
  const [theme, setTheme] = useState<ThemeId>(game?.theme ?? 'snowman');
  const [strict, setStrict] = useState(game?.strict ?? false);
  const [shuffle, setShuffle] = useState(game?.shuffle ?? true);
  const [rows, setRows] = useState<Row[]>(() => (game?.words.length ? game.words.map((w) => row(w)) : [row(), row(), row()]));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(toInput(title, theme, strict, shuffle, rows)));
  const fileInputs = useRef(new Map<number, HTMLInputElement>());

  const current = toInput(title, theme, strict, shuffle, rows);
  const dirty = JSON.stringify(current) !== savedJson;
  const uploading = rows.some((r) => r.uploading);

  // upozornenie pri zatvorení karty s neuloženými zmenami
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const patch = (key: number, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...p } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const a = [...rs];
      [a[i], a[i + d]] = [a[i + d], a[i]];
      return a;
    });

  const upload = async (key: number, file: File) => {
    patch(key, { uploading: true, imageError: undefined });
    try {
      const blob = await prepareImage(file);
      const { id } = await api.uploadImage(blob);
      patch(key, { uploading: false, imageId: id });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onDenied();
      patch(key, { uploading: false, imageError: (e as Error).message });
    }
  };

  const save = async () => {
    setError(null);
    setNotice(null);
    const v = validateGame(current);
    if (!v.ok) return setError(v.error);
    setSaving(true);
    try {
      const saved = game ? await api.update(game.id, v.value) : await api.create(v.value);
      setSavedJson(JSON.stringify(toInput(saved.title, saved.theme, saved.strict, saved.shuffle, rows)));
      setNotice(game ? 'Zmeny sú uložené.' : 'Hra je uložená. Pošli žiakom odkaz nižšie.');
      onSaved(saved);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onDenied();
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const close = () => {
    if (dirty && !window.confirm('Máš neuložené zmeny. Naozaj odísť bez uloženia?')) return;
    onClose();
  };

  return (
    <form
      className="editor__page form"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <header className="editor__head">
        <div>
          <button type="button" className="btn btn--secondary" onClick={close}>
            <ArrowLeft size={20} strokeWidth={2.8} aria-hidden="true" />
            Všetky hry
          </button>
          <h1 className="editor__title">{game ? 'Upraviť hru' : 'Nová hra'}</h1>
        </div>
      </header>

      {game && (
        <section className="form__card">
          <h2 className="form__label">Odkaz pre žiakov</h2>
          <GameLink id={game.id} />
        </section>
      )}

      <section className="form__card">
        <label className="form__label" htmlFor="title">
          Názov hry
        </label>
        <input
          id="title"
          className="input input--lg"
          value={title}
          maxLength={LIMITS.titleMax}
          placeholder="napr. Zvieratá na dvore"
          onChange={(e) => setTitle(e.target.value)}
        />
      </section>

      <section className="form__card">
        <h2 className="form__label">Postavička</h2>
        <ChoiceCards
          label="Téma hry"
          value={theme}
          onChange={setTheme}
          choices={THEME_ORDER.map((id) => ({
            id,
            tone: THEMES[id].tone,
            content: (
              <>
                <span className="theme-card__pic">
                  <Figure theme={id} />
                </span>
                <span className="choice-card__title">{THEMES[id].name}</span>
              </>
            ),
          }))}
        />
        <div className="form__switches">
          <label className="switch">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            <span className="switch__track" aria-hidden="true">
              <span className="switch__thumb" />
            </span>
            <span className="switch__text">
              <span className="switch__label">Hádať aj dĺžne a mäkčene</span>
              <span className="switch__hint">{strict ? 'Á, Č, Š … sú samostatné písmená' : '„A“ odkryje aj Á a Ä'}</span>
            </span>
          </label>
          <label className="switch">
            <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} />
            <span className="switch__track" aria-hidden="true">
              <span className="switch__thumb" />
            </span>
            <span className="switch__text">
              <span className="switch__label">Zamiešať poradie slov</span>
              <span className="switch__hint">{shuffle ? 'každá hra v inom poradí' : 'v poradí ako v zozname'}</span>
            </span>
          </label>
        </div>
      </section>

      <section className="form__card">
        <h2 className="form__label">Slová a obrázky</h2>
        <p className="form__help">Obrázok sa deťom zobrazí počas hádania ako nápoveda. Text nápovedy je nepovinný.</p>
        <ol className="words">
          {rows.map((r, i) => {
            const normalized = normalizeWord(r.word);
            const problem = normalized ? wordProblem(normalized) : null;
            const n = i + 1;
            return (
              <li key={r.key} className="word-row">
                <span className="word-row__num" aria-hidden="true">
                  {n}
                </span>
                <div className="word-row__image">
                  {r.imageId ? (
                    <>
                      <img src={imageUrl(r.imageId)} alt={`Obrázok k slovu č. ${n}`} />
                      <button type="button" className="icon-btn word-row__img-remove" aria-label={`Odstrániť obrázok slova č. ${n}`} onClick={() => patch(r.key, { imageId: null })}>
                        <X size={18} strokeWidth={3} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="word-row__img-add"
                      disabled={r.uploading}
                      onClick={() => fileInputs.current.get(r.key)?.click()}
                    >
                      <ImagePlus size={26} strokeWidth={2.4} aria-hidden="true" />
                      <span>{r.uploading ? 'Nahrávam…' : 'Obrázok'}</span>
                    </button>
                  )}
                  <input
                    ref={(el) => {
                      if (el) fileInputs.current.set(r.key, el);
                      else fileInputs.current.delete(r.key);
                    }}
                    type="file"
                    accept="image/*"
                    hidden
                    aria-label={`Vybrať obrázok pre slovo č. ${n}`}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) void upload(r.key, f);
                    }}
                  />
                </div>
                <div className="word-row__fields">
                  <label className="sr-only" htmlFor={`word-${r.key}`}>
                    Slovo č. {n}
                  </label>
                  <input
                    id={`word-${r.key}`}
                    className={`input input--word${problem ? ' is-invalid' : ''}`}
                    value={r.word}
                    placeholder="slovo"
                    maxLength={LIMITS.wordMax + 4}
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={!!problem}
                    aria-describedby={problem ? `word-err-${r.key}` : undefined}
                    onChange={(e) => patch(r.key, { word: e.target.value })}
                  />
                  <label className="sr-only" htmlFor={`hint-${r.key}`}>
                    Nápoveda k slovu č. {n}
                  </label>
                  <input
                    id={`hint-${r.key}`}
                    className="input"
                    value={r.hint}
                    placeholder="nápoveda (nepovinná), napr. Žije v lese"
                    maxLength={LIMITS.hintMax}
                    onChange={(e) => patch(r.key, { hint: e.target.value })}
                  />
                  {problem && (
                    <p id={`word-err-${r.key}`} className="word-row__error">
                      {problem}
                    </p>
                  )}
                  {r.imageError && <p className="word-row__error">{r.imageError}</p>}
                </div>
                <div className="word-row__tools">
                  <button type="button" className="icon-btn" disabled={i === 0} aria-label={`Posunúť slovo č. ${n} vyššie`} onClick={() => move(i, -1)}>
                    <ArrowUp size={18} strokeWidth={2.8} />
                  </button>
                  <button type="button" className="icon-btn" disabled={i === rows.length - 1} aria-label={`Posunúť slovo č. ${n} nižšie`} onClick={() => move(i, 1)}>
                    <ArrowDown size={18} strokeWidth={2.8} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Zmazať slovo č. ${n}`}
                    onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : [row()]))}
                  >
                    <Trash2 size={18} strokeWidth={2.6} />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn--secondary" disabled={rows.length >= LIMITS.wordsMax} onClick={() => setRows((rs) => [...rs, row()])}>
          <Plus size={20} strokeWidth={2.8} aria-hidden="true" />
          Pridať slovo
        </button>
      </section>

      <footer className="form__bar">
        <div className="form__status" role="status" aria-live="polite">
          {error && <span className="form__error">{error}</span>}
          {!error && notice && !dirty && <span className="form__ok">{notice}</span>}
          {!error && dirty && <span className="form__dirty">Neuložené zmeny</span>}
        </div>
        <button type="submit" className="btn btn--primary btn--xl" disabled={saving || uploading}>
          <Save size={24} strokeWidth={2.6} aria-hidden="true" />
          {saving ? 'Ukladám…' : 'Uložiť hru'}
        </button>
      </footer>
    </form>
  );
}
