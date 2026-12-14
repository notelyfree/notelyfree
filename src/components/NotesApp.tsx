import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileText,
  Flame,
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
import { flashcards, folders, SECRET_PHRASE, studyNotes, type StudyNote } from '../lib/notes';

interface NotesAppProps {
  onUnlock: () => void;
  onResume?: () => void;
  hasUnlocked: boolean;
}

type UtilityPanel = 'flashcards' | 'planner' | null;

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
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

function NoteBody({
  note,
  checkedItems,
  onToggle,
}: {
  note: StudyNote;
  checkedItems: Set<string>;
  onToggle: (key: string) => void;
}) {
  const checkedForNote = note.checklist.filter((_, index) => checkedItems.has(`${note.id}-${index}`)).length;

  return (
    <article className="note-paper">
      <div className="note-paper__topline">
        <span>{note.folder.toUpperCase()} / UNIT NOTES</span>
        <span>01</span>
      </div>

      <div className="note-paper__intro">
        <p>{note.excerpt}</p>
      </div>

      {note.sections.map((section, sectionIndex) => (
        <section className="note-section" key={section.heading}>
          <div className="note-section__number">{String(sectionIndex + 1).padStart(2, '0')}</div>
          <div className="note-section__content">
            <h3>{section.heading}</h3>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets && (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}

      <section className="key-terms">
        <div className="key-terms__head">
          <span className="eyebrow">Key terms</span>
          <span>{note.keyTerms.length} cards</span>
        </div>
        <div className="key-terms__grid">
          {note.keyTerms.map((item) => (
            <div className="key-term" key={item.term}>
              <strong>{item.term}</strong>
              <p>{item.definition}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="note-checklist">
        <div className="key-terms__head">
          <span className="eyebrow">Before the next class</span>
          <span>
            {checkedForNote}/{note.checklist.length}
          </span>
        </div>
        {note.checklist.map((item, index) => {
          const key = `${note.id}-${index}`;
          const checked = checkedItems.has(key);
          return (
            <button
              type="button"
              className={`check-row${checked ? ' is-checked' : ''}`}
              key={item}
              onClick={() => onToggle(key)}
            >
              <span className="check-row__box">{checked && <Check size={13} />}</span>
              <span>{item}</span>
            </button>
          );
        })}
      </section>

      <footer className="note-paper__footer">
        <span>Notely / {note.folder}</span>
        <span>Page 1 of 1</span>
      </footer>
    </article>
  );
}

export default function NotesApp({ onUnlock, onResume, hasUnlocked }: NotesAppProps) {
  const [activeFolder, setActiveFolder] = useState('All notes');
  const [selectedId, setSelectedId] = useState(studyNotes[0].id);
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [utility, setUtility] = useState<UtilityPanel>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [starred, setStarred] = useState<Set<string>>(() => new Set(['mitosis']));
  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => new Set());
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const normalizedQuery = normalizeSearch(query);
  const isSecret = normalizedQuery === SECRET_PHRASE;

  const filteredNotes = useMemo(() => {
    return studyNotes.filter((note) => {
      const folderMatch = activeFolder === 'All notes' || note.folder === activeFolder;
      const queryMatch =
        normalizedQuery.length === 0 ||
        `${note.title} ${note.folder} ${note.excerpt}`.toLowerCase().includes(normalizedQuery);
      return folderMatch && queryMatch;
    });
  }, [activeFolder, normalizedQuery]);

  const selectedNote =
    filteredNotes.find((note) => note.id === selectedId) ??
    studyNotes.find((note) => note.id === selectedId) ??
    studyNotes[0];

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

  const chooseFolder = (folder: string) => {
    setActiveFolder(folder);
    const first = studyNotes.find((note) => folder === 'All notes' || note.folder === folder);
    if (first) setSelectedId(first.id);
    setSidebarOpen(false);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    if (isSecret) {
      event.currentTarget.blur();
      onUnlock();
      return;
    }

    if (normalizedQuery.length === 0) {
      showToast('Type a title, folder, or phrase to search the notebook.');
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
    setStarred((current) => {
      const next = new Set(current);
      if (next.has(selectedNote.id)) next.delete(selectedNote.id);
      else next.add(selectedNote.id);
      return next;
    });
  };

  const toggleChecklist = (key: string) => {
    setCheckedItems((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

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
            placeholder="Search notes, formulas, ideas…"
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
            onClick={() => showToast('This study space is private. Sharing is disabled.')}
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
            <span className="notification-dot" />
          </button>
          <button
            type="button"
            className="avatar-button"
            onClick={() => showToast('Signed in as Renata.')}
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
              <small>Spring semester</small>
            </span>
            <ChevronDown size={15} />
          </button>

          <nav className="sidebar-nav" aria-label="Notebook sections">
            <button type="button" className="is-active" onClick={() => setActiveFolder('All notes')}>
              <BookOpen size={16} /> All notes <span>{studyNotes.length}</span>
            </button>
            <button type="button" onClick={() => setUtility('flashcards')}>
              <Layers size={16} /> Flashcards <span>4</span>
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
            <button type="button" onClick={() => showToast('Folder creation is disabled in this demo.')} aria-label="Add folder">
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
                <small>{folder.count}</small>
              </button>
            ))}
          </div>

          <div className="sidebar-label sidebar-label--tags">
            <span>Study tags</span>
          </div>
          <div className="tag-cloud">
            {['#exam-week', '#unit-3', '#review'].map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => {
                  setQuery(tag.replace('#', ''));
                  searchRef.current?.focus();
                }}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="sidebar-spacer" />

          <button type="button" className="streak-card" onClick={() => showToast('You have studied 12 days in a row.')}>
            <span className="streak-card__icon">
              <Flame size={18} />
            </span>
            <span>
              <strong>12-day streak</strong>
              <small>Keep the page warm.</small>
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
                onClick={() => showToast('Sort options: recently updated.')}
                aria-label="Sort notes"
              >
                <LayoutGrid size={16} />
              </button>
            </div>

            <div className="notes-index__meta">
              <span>{filteredNotes.length} notes</span>
              <span>Updated today</span>
            </div>

            <div className="note-list">
              {filteredNotes.map((note) => (
                <button
                  type="button"
                  key={note.id}
                  className={`note-card${note.id === selectedNote.id ? ' is-active' : ''}`}
                  onClick={() => setSelectedId(note.id)}
                >
                  <span className="note-card__accent" style={{ background: note.accent }} />
                  <span className="note-card__top">
                    <span>{note.folder}</span>
                    <span>{note.updated}</span>
                  </span>
                  <strong>{note.title}</strong>
                  <p>{note.excerpt}</p>
                  <span className="note-card__foot">
                    <span>{note.readTime}</span>
                    {starred.has(note.id) && <Star size={12} fill="currentColor" />}
                  </span>
                </button>
              ))}

              {filteredNotes.length === 0 && (
                <div className="empty-notes">
                  <Search size={24} />
                  <strong>No notes in this stack.</strong>
                  <p>Try a different folder or a broader phrase.</p>
                  <button type="button" onClick={() => { setQuery(''); setActiveFolder('All notes'); }}>
                    Clear search
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="quick-capture"
              onClick={() => showToast('Quick capture is synced to the current notebook.')}
            >
              <span>
                <Plus size={16} /> Quick capture
              </span>
              <kbd>N</kbd>
            </button>
          </aside>

          <main className="note-editor">
            <div className="note-editor__scroll">
              <div className="note-toolbar">
                <div className="note-breadcrumb">
                  <FolderClosed size={14} />
                  <span>{selectedNote.folder}</span>
                  <ChevronRight size={13} />
                  <span>Unit notes</span>
                </div>
                <div className="note-toolbar__actions">
                  <button
                    type="button"
                    className={`icon-button icon-button--paper${starred.has(selectedNote.id) ? ' is-starred' : ''}`}
                    onClick={toggleStar}
                    aria-label={starred.has(selectedNote.id) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star size={16} fill={starred.has(selectedNote.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--paper"
                    onClick={() => showToast('Export options are disabled in this study space.')}
                    aria-label="More note options"
                  >
                    <MoreHorizontal size={17} />
                  </button>
                </div>
              </div>

              <header className="note-title-block">
                <h1>{selectedNote.title}</h1>
                <div className="note-byline">
                  <span className="mini-avatar">RL</span>
                  <span>Renata Leal</span>
                  <span className="byline-dot" />
                  <span>{selectedNote.updated}</span>
                  <span className="byline-dot" />
                  <span>{selectedNote.readTime}</span>
                </div>
              </header>

              <NoteBody note={selectedNote} checkedItems={checkedItems} onToggle={toggleChecklist} />

              <div className="note-end-actions">
                <button type="button" onClick={() => showToast('Review set created with 3 key terms.')}>
                  <Sparkles size={15} /> Review this note
                </button>
                <button type="button" onClick={() => showToast('This note is already up to date.')}>
                  <Check size={15} /> Mark reviewed
                </button>
              </div>
            </div>
          </main>

          <aside className="note-aside" aria-label="Study tools">
            <FocusTimer />

            <section className="week-card">
              <div className="week-card__head">
                <span className="eyebrow">This week</span>
                <span>68%</span>
              </div>
              <div className="week-bars" aria-label="Weekly study progress">
                {[42, 68, 34, 88, 55, 22, 10].map((height, index) => (
                  <span key={index} className={index === 3 ? 'is-today' : ''}>
                    <i style={{ height: `${height}%` }} />
                    <small>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</small>
                  </span>
                ))}
              </div>
              <p>4 of 6 study blocks done</p>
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
          <div className="flashcard-progress">
            <span>Card {flashcardIndex + 1} of {flashcards.length}</span>
            <div>
              {flashcards.map((_, index) => (
                <i key={index} className={index === flashcardIndex ? 'is-active' : ''} />
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`flashcard${flashcardFlipped ? ' is-flipped' : ''}`}
            onClick={() => setFlashcardFlipped((current) => !current)}
            aria-label={flashcardFlipped ? 'Show question' : 'Show answer'}
          >
            <span className="flashcard__face flashcard__front">
              <small>{flashcards[flashcardIndex].folder}</small>
              <strong>{flashcards[flashcardIndex].question}</strong>
              <span>Tap to reveal</span>
            </span>
            <span className="flashcard__face flashcard__back">
              <small>Answer</small>
              <strong>{flashcards[flashcardIndex].answer}</strong>
              <span>Tap to flip back</span>
            </span>
          </button>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setFlashcardFlipped(false);
                setFlashcardIndex((current) => (current - 1 + flashcards.length) % flashcards.length);
              }}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              type="button"
              className="btn btn--ink"
              onClick={() => {
                setFlashcardFlipped(false);
                setFlashcardIndex((current) => (current + 1) % flashcards.length);
              }}
            >
              Next card <ChevronRight size={16} />
            </button>
          </div>
        </Modal>
      )}

      {utility === 'planner' && (
        <Modal title="Study planner" eyebrow="April 8–14" onClose={() => setUtility(null)} className="planner-modal">
          <div className="planner-list">
            {[
              ['Mon', 'Mitosis review', '25 min', 'Biology'],
              ['Tue', 'Integration practice', '40 min', 'Calculus'],
              ['Wed', 'Flashcard sprint', '15 min', 'Spanish'],
              ['Thu', 'Macbeth essay outline', '35 min', 'English'],
              ['Fri', 'Light review only', '10 min', 'All notes'],
            ].map(([day, title, time, folder], index) => (
              <div className={`planner-row${index === 0 ? ' is-today' : ''}`} key={day}>
                <span className="planner-day">{day}</span>
                <span className="planner-check">{index === 0 ? <Check size={14} /> : null}</span>
                <span className="planner-title">
                  <strong>{title}</strong>
                  <small>{folder}</small>
                </span>
                <span className="planner-time">{time}</span>
              </div>
            ))}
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
