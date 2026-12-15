import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileText,
  FolderClosed,
  GraduationCap,
  LayoutGrid,
  Layers,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import Logo from './Logo';
import FocusTimer from './FocusTimer';
import { folders, SECRET_PHRASE, type Note } from '../lib/notes';
import { useStoredState } from '../lib/storage';

interface NotesAppProps {
  onUnlock: () => void;
  onResume?: () => void;
  hasUnlocked: boolean;
}

type UtilityPanel = 'flashcards' | 'planner' | null;

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function displayTitle(note: Note): string {
  return note.title.trim() || 'Untitled note';
}

function displayPreview(note: Note): string {
  const preview = note.body.trim().replace(/\s+/g, ' ');
  return preview ? preview.slice(0, 110) : 'No content yet.';
}

function Modal({
  title,
  eyebrow,
  onClose,
  children,
  className = '',
}: {
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={`modal-card ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-button icon-button--paper" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function NotesApp({ onUnlock, onResume, hasUnlocked }: NotesAppProps) {
  const [notes, setNotes] = useStoredState<Note[]>('notely.notes', []);
  const [activeFolder, setActiveFolder] = useState('All notes');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [utility, setUtility] = useState<UtilityPanel>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [starred, setStarred] = useState<Set<string>>(() => new Set());
  const searchRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const normalizedQuery = normalizeSearch(query);
  const isSecret = normalizedQuery === SECRET_PHRASE;

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const folderMatch = activeFolder === 'All notes' || note.folder === activeFolder;
      const queryMatch =
        normalizedQuery.length === 0 ||
        `${note.title} ${note.folder} ${note.body}`.toLowerCase().includes(normalizedQuery);
      return folderMatch && queryMatch;
    });
  }, [activeFolder, notes, normalizedQuery]);

  const selectedNote =
    notes.find((note) => note.id === selectedId) ??
    filteredNotes[0] ??
    null;

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === 'Escape') {
        setUtility(null);
        setHintOpen(false);
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  };

  const folderCount = (folderName: string) =>
    folderName === 'All notes'
      ? notes.length
      : notes.filter((note) => note.folder === folderName).length;

  const chooseFolder = (folder: string) => {
    setActiveFolder(folder);
    setSelectedId(null);
    setQuery('');
    setSidebarOpen(false);
  };

  const createNote = () => {
    const folder = activeFolder === 'All notes' ? 'Inbox' : activeFolder;
    const accent = folders.find((item) => item.name === folder)?.color ?? '#335cff';
    const id = `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const note: Note = {
      id,
      title: '',
      body: '',
      folder,
      updated: 'Just now',
      accent,
    };

    setNotes((current) => [note, ...current]);
    setActiveFolder('All notes');
    setQuery('');
    setSelectedId(id);
    setSidebarOpen(false);
    window.setTimeout(() => titleInputRef.current?.focus(), 80);
  };

  const updateNote = (id: string, patch: Pick<Note, 'title'> | Pick<Note, 'body'>) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === id ? { ...note, ...patch, updated: 'Just now' } : note,
      ),
    );
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    if (isSecret) {
      event.currentTarget.blur();
      onUnlock();
      return;
    }

    if (normalizedQuery.length === 0) {
      showToast(notes.length === 0 ? 'Your notebook is empty. Create a note to begin.' : 'Type a title, folder, or phrase to search.');
      return;
    }

    if (filteredNotes.length === 0) {
      showToast('No notes match that phrase.');
    } else if (filteredNotes.length === 1) {
      setSelectedId(filteredNotes[0].id);
    } else {
      showToast(`${filteredNotes.length} notes found.`);
    }
  };

  const toggleStar = () => {
    if (!selectedNote) return;
    setStarred((current) => {
      const next = new Set(current);
      if (next.has(selectedNote.id)) next.delete(selectedNote.id);
      else next.add(selectedNote.id);
      return next;
    });
  };

  const copyNote = async () => {
    if (!selectedNote) return;
    const text = `${displayTitle(selectedNote)}\n\n${selectedNote.body}`.trim();
    try {
      await navigator.clipboard.writeText(text);
      showToast('Note copied to the clipboard.');
    } catch {
      showToast('Copy is not available in this browser.');
    }
  };

  const selectedIsStarred = selectedNote ? starred.has(selectedNote.id) : false;
  const noNotesAtAll = notes.length === 0;

  return (
    <div className="notes-app">
      <header className="notes-header">
        <div className="notes-header__brand">
          <button
            type="button"
            className="icon-button icon-button--paper notes-menu"
            aria-label="Open folders"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={19} />
          </button>
          <Logo />
        </div>

        <nav className="notes-nav" aria-label="Workspace">
          <button type="button" className="is-active">
            <FileText size={15} /> Notes
          </button>
          <button type="button" onClick={() => setUtility('flashcards')}>
            <Layers size={15} /> Flashcards
          </button>
          <button type="button" onClick={() => setUtility('planner')}>
            <CalendarDays size={15} /> Planner
          </button>
        </nav>

        <label className="notes-search">
          <Search size={16} aria-hidden="true" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search your notes…"
            aria-label="Search notes"
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={14} />
            </button>
          ) : (
            <kbd>⌘ K</kbd>
          )}
        </label>

        <div className="notes-header__actions">
          <button
            type="button"
            className="header-action"
            onClick={() => showToast('This notebook is private. Sharing is disabled.')}
          >
            <Share2 size={16} /> <span>Share</span>
          </button>
          <button
            type="button"
            className="icon-button icon-button--paper"
            onClick={() => showToast('You are all caught up.')}
            aria-label="Notifications"
          >
            <Bell size={17} />
          </button>
          <button
            type="button"
            className="avatar-button"
            onClick={() => showToast('Local profile: Renata.')}
            aria-label="Account menu"
          >
            RL
          </button>
        </div>
      </header>

      <div className="notes-layout">
        {sidebarOpen && <button className="sidebar-scrim" aria-label="Close folders" onClick={() => setSidebarOpen(false)} />}
        <aside className={`notes-sidebar${sidebarOpen ? ' is-open' : ''}`} aria-label="Workspace navigation">
          <div className="notes-sidebar__head">
            <span>Workspace</span>
            <button
              type="button"
              className="icon-button icon-button--paper sidebar-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close folders"
            >
              <X size={17} />
            </button>
          </div>

          <button type="button" className="workspace-switch" onClick={() => showToast('This is your only workspace.')}>
            <span className="workspace-switch__icon">
              <GraduationCap size={16} />
            </span>
            <span>
              <strong>Renata’s notes</strong>
              <small>Local notebook</small>
            </span>
            <ChevronDown size={15} />
          </button>

          <nav className="sidebar-nav" aria-label="Notebook sections">
            <button type="button" className="is-active" onClick={() => chooseFolder('All notes')}>
              <BookOpen size={16} /> All notes <span>{notes.length}</span>
            </button>
            <button type="button" onClick={() => setUtility('flashcards')}>
              <Layers size={16} /> Flashcards
            </button>
            <button type="button" onClick={() => setUtility('planner')}>
              <CalendarDays size={16} /> Planner
            </button>
            <button type="button" onClick={() => showToast('Shared notebooks are empty.')}>
              <Share2 size={16} /> Shared with me
            </button>
          </nav>

          <div className="sidebar-label">
            <span>Folders</span>
            <button type="button" onClick={() => showToast('Use Inbox and Ideas to organize your notes.')} aria-label="Add folder">
              <Plus size={14} />
            </button>
          </div>

          <div className="folder-list">
            {folders.map((folder) => (
              <button
                type="button"
                key={folder.name}
                className={activeFolder === folder.name ? 'is-active' : ''}
                onClick={() => chooseFolder(folder.name)}
              >
                <span className="folder-dot" style={{ background: folder.color }} />
                <span>{folder.name}</span>
                <small>{folderCount(folder.name)}</small>
              </button>
            ))}
          </div>

          <div className="sidebar-label sidebar-label--tags">
            <span>Tags</span>
          </div>
          <div className="tag-cloud tag-cloud--empty">
            <span className="tag-placeholder">Tags appear as you write.</span>
          </div>

          <div className="sidebar-spacer" />

          <button type="button" className="streak-card" onClick={() => showToast('Start a focus session to begin a streak.')}>
            <span className="streak-card__icon">
              <Sparkles size={18} />
            </span>
            <span>
              <strong>Fresh notebook</strong>
              <small>A clean page to start.</small>
            </span>
            <ChevronRight size={16} />
          </button>

          <button type="button" className="secret-note" onClick={() => setHintOpen(true)}>
            <span className="blueberry-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              <strong>From the margin</strong>
              <small>Breakfast is the most important meal.</small>
            </span>
            <CircleHelp size={16} />
          </button>

          <div className="sidebar-profile">
            <span className="avatar-button avatar-button--small">RL</span>
            <span>
              <strong>Renata Leal</strong>
              <small>Free plan</small>
            </span>
            <MoreHorizontal size={16} />
          </div>
        </aside>

        <div className="notes-workspace">
          <aside className="notes-index" aria-label="Note list">
            <div className="notes-index__head">
              <div>
                <span className="eyebrow">Notebook</span>
                <h2>{activeFolder}</h2>
              </div>
              <button
                type="button"
                className="icon-button icon-button--paper"
                onClick={() => showToast('Notes are ordered by most recent.')}
                aria-label="Sort notes"
              >
                <LayoutGrid size={16} />
              </button>
            </div>

            <div className="notes-index__meta">
              <span>{filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}</span>
              <span>Saved locally</span>
            </div>

            <div className="note-list">
              {filteredNotes.map((note) => (
                <button
                  type="button"
                  key={note.id}
                  className={`note-card${note.id === selectedNote?.id ? ' is-active' : ''}`}
                  onClick={() => setSelectedId(note.id)}
                >
                  <span className="note-card__accent" style={{ background: note.accent }} />
                  <span className="note-card__top">
                    <span>{note.folder}</span>
                    <span>{note.updated}</span>
                  </span>
                  <strong>{displayTitle(note)}</strong>
                  <p>{displayPreview(note)}</p>
                  <span className="note-card__foot">
                    <span>{note.body.trim() ? 'Local note' : 'Blank note'}</span>
                    {starred.has(note.id) && <Star size={12} fill="currentColor" />}
                  </span>
                </button>
              ))}

              {filteredNotes.length === 0 && (
                <div className="empty-notes">
                  {noNotesAtAll ? <FileText size={24} /> : <Search size={24} />}
                  <strong>{noNotesAtAll ? 'Your notebook is empty.' : 'No notes found.'}</strong>
                  <p>
                    {noNotesAtAll
                      ? 'Start with a blank page. Everything stays on this device.'
                      : 'Try another folder or a broader phrase.'}
                  </p>
                  <button
                    type="button"
                    onClick={noNotesAtAll ? createNote : () => { setQuery(''); setActiveFolder('All notes'); }}
                  >
                    {noNotesAtAll ? 'Create your first note' : 'Clear filters'}
                  </button>
                </div>
              )}
            </div>

            <button type="button" className="quick-capture" onClick={createNote}>
              <span>
                <Plus size={16} /> New note
              </span>
              <span>Blank</span>
            </button>
          </aside>

          <main className="note-editor">
            {selectedNote ? (
              <div className="note-editor__scroll">
                <div className="note-toolbar">
                  <div className="note-breadcrumb">
                    <FolderClosed size={14} />
                    <span>{selectedNote.folder}</span>
                    <ChevronRight size={13} />
                    <span>Note</span>
                  </div>
                  <div className="note-toolbar__actions">
                    <button
                      type="button"
                      className={`icon-button icon-button--paper${selectedIsStarred ? ' is-starred' : ''}`}
                      onClick={toggleStar}
                      aria-label={selectedIsStarred ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star size={16} fill={selectedIsStarred ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--paper"
                      onClick={() => showToast('More note options will appear here.')}
                      aria-label="More note options"
                    >
                      <MoreHorizontal size={17} />
                    </button>
                  </div>
                </div>

                <header className="note-title-block note-title-block--editable">
                  <input
                    ref={titleInputRef}
                    className="note-title-input"
                    value={selectedNote.title}
                    onChange={(event) => updateNote(selectedNote.id, { title: event.target.value })}
                    placeholder="Untitled note"
                    aria-label="Note title"
                    maxLength={140}
                  />
                  <div className="note-byline">
                    <span className="mini-avatar">RL</span>
                    <span>Renata Leal</span>
                    <span className="byline-dot" />
                    <span>{selectedNote.updated}</span>
                    <span className="byline-dot" />
                    <span>Saved locally</span>
                  </div>
                </header>

                <article className="note-paper note-paper--editable">
                  <div className="note-paper__topline">
                    <span>{selectedNote.folder.toUpperCase()} / NOTE</span>
                    <span>01</span>
                  </div>

                  <textarea
                    className="note-body-input"
                    value={selectedNote.body}
                    onChange={(event) => updateNote(selectedNote.id, { body: event.target.value })}
                    placeholder="Start writing. No one else can see this."
                    aria-label="Note body"
                  />

                  <footer className="note-paper__footer">
                    <span>Notely / {selectedNote.folder}</span>
                    <span>Local page</span>
                  </footer>
                </article>

                <div className="note-end-actions">
                  <button type="button" onClick={copyNote}>
                    <FileText size={15} /> Copy note
                  </button>
                  <button type="button" onClick={() => showToast('Saved on this device.')}>
                    <Sparkles size={15} /> Saved locally
                  </button>
                </div>
              </div>
            ) : (
              <div className="note-editor-empty">
                <div className="empty-paper-art" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <FileText size={26} />
                </div>
                <span className="eyebrow">A blank page</span>
                <h1>Nothing here yet.</h1>
                <p>
                  Your notebook is ready when you are. Start with a title, a thought, or something you don’t want to forget.
                </p>
                <button type="button" className="empty-primary" onClick={createNote}>
                  <Plus size={16} /> Create a note
                </button>
                <small>No account. No upload. Just this device.</small>
              </div>
            )}
          </main>

          <aside className="note-aside" aria-label="Study tools">
            <FocusTimer />

            <section className="week-card">
              <div className="week-card__head">
                <span className="eyebrow">This week</span>
                <span>0%</span>
              </div>
              <div className="week-bars week-bars--empty" aria-label="Weekly study progress">
                {[6, 6, 6, 6, 6, 6, 6].map((height, index) => (
                  <span key={index}>
                    <i style={{ height: `${height}%` }} />
                    <small>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</small>
                  </span>
                ))}
              </div>
              <p>No study blocks yet.</p>
            </section>

            <button type="button" className="margin-note" onClick={() => setHintOpen(true)}>
              <span className="margin-note__pin" />
              <span className="eyebrow">A note to self</span>
              <strong>Some recipes are worth memorizing.</strong>
              <small>Read the margin →</small>
            </button>

            <div className="aside-footer">
              <span>Notely Labs</span>
              <span>v2.4</span>
            </div>
          </aside>
        </div>
      </div>

      {utility === 'flashcards' && (
        <Modal title="Flashcards" eyebrow="Active recall" onClose={() => setUtility(null)} className="flashcards-modal">
          <div className="utility-empty">
            <Layers size={28} />
            <strong>No flashcards yet.</strong>
            <p>Write a note first, then turn the important parts into a review set.</p>
            <button
              type="button"
              className="btn btn--ink"
              onClick={() => {
                setUtility(null);
                if (noNotesAtAll) createNote();
                else showToast('Open a note to build a review set.');
              }}
            >
              {noNotesAtAll ? 'Create a note' : 'Open a note'} <ArrowUpRight size={15} />
            </button>
          </div>
        </Modal>
      )}

      {utility === 'planner' && (
        <Modal title="Study planner" eyebrow="This week" onClose={() => setUtility(null)} className="planner-modal">
          <div className="utility-empty">
            <CalendarDays size={28} />
            <strong>No sessions planned.</strong>
            <p>Your week is clear. Use the focus timer when you want to start a study block.</p>
          </div>
          <p className="modal-note">Two sessions are enough. Leave room for the rest of your life.</p>
        </Modal>
      )}

      {hintOpen && (
        <Modal title="A note from the margin" eyebrow="Private note 004" onClose={() => setHintOpen(false)} className="hint-modal">
          <div className="hint-art" aria-hidden="true">
            <span className="hint-art__sun" />
            <span className="hint-art__stack hint-art__stack--one" />
            <span className="hint-art__stack hint-art__stack--two" />
            <span className="hint-art__stack hint-art__stack--three" />
            <span className="hint-art__berry" />
          </div>
          <p className="hint-copy">
            Some things are not in the syllabus. Try searching for the breakfast you would order on a slow Sunday.
          </p>
          <p className="hint-copy hint-copy--small">Type it in the notes search and press Enter.</p>
          {hasUnlocked && onResume && (
            <button type="button" className="btn btn--ink hint-resume" onClick={onResume}>
              Back to the arcade <ArrowUpRight size={16} />
            </button>
          )}
        </Modal>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
