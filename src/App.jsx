import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, BookOpen, Users, ArrowLeftRight, History, Search,
  Bell, Plus, ChevronDown, CalendarDays, Clock3, CheckCircle2,
  AlertCircle, Library, Menu, X, MoreHorizontal, RotateCcw, BookPlus,
  GraduationCap, TrendingUp, Filter, Trash2
} from 'lucide-react';

const today = new Date();
const dateAfter = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
const initialBooks = [
  { id: 1, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', code: 'BK-001', status: 'Borrowed', borrower: 'Aarav Sharma', dueDate: dateAfter(-2) },
  { id: 2, title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', category: 'Biography', code: 'BK-002', status: 'Available', borrower: '', dueDate: '' },
  { id: 3, title: 'Atomic Habits', author: 'James Clear', category: 'Self-help', code: 'BK-003', status: 'Borrowed', borrower: 'Priya Reddy', dueDate: dateAfter(3) },
  { id: 4, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', code: 'BK-004', status: 'Available', borrower: '', dueDate: '' },
  { id: 5, title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science', code: 'BK-005', status: 'Borrowed', borrower: 'Rahul Kumar', dueDate: dateAfter(-1) },
  { id: 6, title: 'Ikigai', author: 'Héctor García', category: 'Self-help', code: 'BK-006', status: 'Available', borrower: '', dueDate: '' },
  { id: 7, title: 'Harry Potter', author: 'J. K. Rowling', category: 'Fantasy', code: 'BK-007', status: 'Available', borrower: '', dueDate: '' },
  { id: 8, title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', category: 'Finance', code: 'BK-008', status: 'Borrowed', borrower: 'Sneha Patel', dueDate: dateAfter(1) },
];
const initialStudents = ['Aarav Sharma', 'Priya Reddy', 'Rahul Kumar', 'Sneha Patel', 'Ananya Das'];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function formatDate(value) {
  if (!value) return '—';
  return new Date(value + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function isOverdue(book) {
  return book.status === 'Borrowed' && book.dueDate && book.dueDate < today.toISOString().slice(0, 10);
}

export default function App() {
  const [books, setBooks] = useState(() => load('booktrack-books', initialBooks));
  const [students, setStudents] = useState(() => load('booktrack-students', initialStudents));
  const [active, setActive] = useState('Overview');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All books');
  const [modal, setModal] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: 'Fiction', code: '' });
  const [issueForm, setIssueForm] = useState({ student: '', dueDate: dateAfter(14) });
  const [studentName, setStudentName] = useState('');

  useEffect(() => localStorage.setItem('booktrack-books', JSON.stringify(books)), [books]);
  useEffect(() => localStorage.setItem('booktrack-students', JSON.stringify(students)), [students]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const borrowed = books.filter(b => b.status === 'Borrowed');
  const overdue = borrowed.filter(isOverdue);
  const available = books.filter(b => b.status === 'Available');
  const visibleBooks = useMemo(() => books.filter(b => {
    const matches = [b.title, b.author, b.code, b.borrower, b.category].join(' ').toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'All books' || (filter === 'Available' && b.status === 'Available') || (filter === 'Borrowed' && b.status === 'Borrowed') || (filter === 'Overdue' && isOverdue(b));
    return matches && matchesFilter;
  }), [books, query, filter]);

  function openIssue(book) {
    setSelectedBook(book);
    setIssueForm({ student: students[0] || '', dueDate: dateAfter(14) });
    setModal('issue');
  }
  function issueBook(e) {
    e.preventDefault();
    if (!issueForm.student || !issueForm.dueDate) return;
    setBooks(prev => prev.map(b => b.id === selectedBook.id ? { ...b, status: 'Borrowed', borrower: issueForm.student, dueDate: issueForm.dueDate } : b));
    setModal('');
    setToast(`"${selectedBook.title}" issued to ${issueForm.student}`);
  }
  function returnBook(book) {
    setBooks(prev => prev.map(b => b.id === book.id ? { ...b, status: 'Available', borrower: '', dueDate: '' } : b));
    setToast(`"${book.title}" marked as returned`);
  }
  function addBook(e) {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim() || !bookForm.code.trim()) return;
    setBooks(prev => [{ ...bookForm, id: Date.now(), status: 'Available', borrower: '', dueDate: '' }, ...prev]);
    setBookForm({ title: '', author: '', category: 'Fiction', code: '' });
    setModal('');
    setToast('New book added to inventory');
  }
  function addStudent(e) {
    e.preventDefault();
    if (!studentName.trim()) return;
    if (students.some(s => s.toLowerCase() === studentName.trim().toLowerCase())) {
      setToast('This student is already in the list'); return;
    }
    setStudents(prev => [...prev, studentName.trim()]);
    setStudentName('');
    setModal('');
    setToast('Student added successfully');
  }
  function removeStudent(student) {
    if (borrowed.some(book => book.borrower === student)) {
      setToast('Return this student’s borrowed books before removing them');
      return;
    }
    if (!window.confirm(`Remove ${student} from the student list?`)) return;
    setStudents(prev => prev.filter(name => name !== student));
    setToast('Student removed successfully');
  }

  const navItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Books', icon: BookOpen },
    { name: 'Students', icon: Users },
    { name: 'Issue & Return', icon: ArrowLeftRight },
    { name: 'History', icon: History },
  ];
  const pageTitle = active === 'Overview' ? 'Good morning, Lakshmi 👋' : active;

  return (
    <div className="app-shell">
      {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Library size={22}/></div><span>BookTrack</span><button className="close-nav" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => <button key={item.name} className={`nav-item ${active === item.name ? 'active' : ''}`} onClick={() => { setActive(item.name); setMobileNav(false); }}>
            <item.icon size={18}/><span>{item.name}</span>{item.name === 'Issue & Return' && <span className="nav-count">{borrowed.length}</span>}
          </button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><GraduationCap size={18}/></div><strong>Need a hand?</strong><p>Manage your library with ease. Start with the quick guide.</p><button onClick={() => setToast('Tip: Add books, register students, then issue books.')}>View quick guide <span>→</span></button></div>
          <div className="profile"><div className="avatar">LM</div><div><strong>Lakshmi Madam</strong><small>Library Admin</small></div><MoreHorizontal size={19} className="profile-more"/></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={21}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <b>{active}</b></div>
          <div className="top-actions"><div className="today"><CalendarDays size={15}/>{today.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div><button className="icon-btn notification" onClick={() => setActive('Issue & Return')} aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">LM</div></div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><div className="eyebrow">LIBRARY MANAGEMENT</div><h1>{pageTitle}</h1><p>{active === 'Overview' ? 'Here’s what’s happening in your library today.' : active === 'Books' ? 'Manage your collection and keep your catalogue up to date.' : active === 'Students' ? 'Keep track of the students who use your library.' : active === 'History' ? 'A record of books currently borrowed and previously returned.' : 'Issue books to students and record returns.'}</p></div>
            <div className="heading-actions"><button className="btn btn-secondary" onClick={() => { setBookForm({ title: '', author: '', category: 'Fiction', code: '' }); setModal('addBook'); }}><Plus size={17}/> Add a book</button><button className="btn btn-primary" onClick={() => { setSelectedBook(null); setIssueForm({ student: students[0] || '', dueDate: dateAfter(14) }); setModal('quickIssue'); }}><BookPlus size={17}/> Issue a book</button></div>
          </div>

          {(active === 'Overview' || active === 'Books' || active === 'Issue & Return' || active === 'History') && <>
            {active === 'Overview' && <div className="stats-grid">
              <Stat icon={BookOpen} label="Total books" value={books.length} note="In your collection" tone="purple"/>
              <Stat icon={CheckCircle2} label="Available books" value={available.length} note={`${books.length ? Math.round(available.length / books.length * 100) : 0}% of collection`} tone="green"/>
              <Stat icon={ArrowLeftRight} label="Currently borrowed" value={borrowed.length} note="With students" tone="blue"/>
              <Stat icon={AlertCircle} label="Overdue books" value={overdue.length} note={overdue.length ? 'Needs your attention' : 'All caught up'} tone="orange"/>
            </div>}
            {active === 'Overview' && <div className="overview-grid">
              <section className="panel recent-panel">
                <div className="panel-heading"><div><h2>Recent borrowings</h2><p>Books currently with students</p></div><button className="text-link" onClick={() => setActive('Issue & Return')}>View all <span>→</span></button></div>
                <BookTable books={borrowed.slice(0, 5)} onReturn={returnBook} onIssue={openIssue} compact/>
              </section>
              <section className="panel attention-panel">
                <div className="panel-heading"><div><h2>Needs attention</h2><p>Books past their return date</p></div><span className="alert-count">{overdue.length}</span></div>
                {overdue.length ? <div className="attention-list">{overdue.slice(0, 4).map(book => <div className="attention-row" key={book.id}><div className="book-mini"><BookOpen size={17}/></div><div className="attention-info"><strong>{book.title}</strong><small>{book.borrower}</small></div><span className="late-label">Overdue</span></div>)}</div> : <div className="empty-state"><CheckCircle2 size={27}/><strong>Nothing overdue</strong><span>All books are on track.</span></div>}
                <button className="outline-wide" onClick={() => { setActive('Books'); setFilter('Overdue'); }}>See overdue books <span>→</span></button>
              </section>
            </div>}
            <section className="panel inventory-panel">
              <div className="panel-heading inventory-heading"><div><h2>{active === 'Overview' ? 'Book inventory' : active === 'History' ? 'Borrowing history' : active === 'Issue & Return' ? 'Borrowed books' : 'All books'}</h2><p>{active === 'Overview' ? 'A quick look at your library collection' : 'Search and manage your library records'}</p></div>
                <div className="table-tools"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search books, authors..."/></div><div className="filter-wrap"><Filter size={15}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>All books</option><option>Available</option><option>Borrowed</option><option>Overdue</option></select></div></div>
              </div>
              <BookTable books={active === 'Issue & Return' ? visibleBooks.filter(b => b.status === 'Borrowed') : active === 'History' ? visibleBooks.filter(b => b.status === 'Borrowed') : visibleBooks} onReturn={returnBook} onIssue={openIssue} showActions/>
              {visibleBooks.length === 0 && <div className="no-results">No books found. Try another search.</div>}
            </section>
          </>}

          {active === 'Students' && <section className="panel inventory-panel">
            <div className="panel-heading"><div><h2>Registered students</h2><p>{students.length} students in your library records</p></div><button className="btn btn-primary" onClick={() => setModal('addStudent')}><Plus size={16}/> Add student</button></div>
            <div className="student-grid">{students.map((s, i) => { const count = books.filter(b => b.borrower === s).length; return <div className="student-card" key={s}><div className={`student-avatar avatar-${i % 5}`}>{s.split(' ').map(x => x[0]).join('').slice(0,2)}</div><div className="student-details"><strong>{s}</strong><small>Student ID: STU-{String(i+1).padStart(3,'0')}</small></div><div className="student-borrowed"><b>{count}</b><small>Books out</small></div><button className="icon-btn" type="button" title={`Remove ${s}`} aria-label={`Remove ${s}`} onClick={() => removeStudent(s)}><Trash2 size={16}/></button></div>; })}</div>
          </section>}

          {active === 'Overview' && <div className="bottom-note"><div className="note-icon"><TrendingUp size={17}/></div><span><strong>Library at a glance</strong> You have <b>{available.length} books</b> ready to lend to students.</span><button onClick={() => setActive('Books')}>Explore inventory →</button></div>}
          <footer>© 2026 BookTrack <span>Made for a better reading experience.</span></footer>
        </div>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(''); }}>
        <div className="modal">
          <div className="modal-head"><div><div className="eyebrow">{modal === 'addBook' ? 'INVENTORY' : modal === 'addStudent' ? 'STUDENT RECORDS' : 'LENDING DESK'}</div><h2>{modal === 'addBook' ? 'Add a new book' : modal === 'addStudent' ? 'Add a student' : 'Issue a book'}</h2></div><button className="icon-btn" onClick={() => setModal('')}><X size={19}/></button></div>
          {modal === 'addBook' && <form onSubmit={addBook} className="modal-form"><Field label="Book title"><input required value={bookForm.title} onChange={e => setBookForm({...bookForm, title:e.target.value})} placeholder="e.g. The Alchemist"/></Field><Field label="Author"><input required value={bookForm.author} onChange={e => setBookForm({...bookForm, author:e.target.value})} placeholder="Author name"/></Field><div className="form-row"><Field label="Book ID / Code"><input required value={bookForm.code} onChange={e => setBookForm({...bookForm, code:e.target.value})} placeholder="e.g. BK-009"/></Field><Field label="Category"><select value={bookForm.category} onChange={e => setBookForm({...bookForm, category:e.target.value})}><option>Fiction</option><option>Biography</option><option>Science</option><option>Self-help</option><option>Fantasy</option><option>Finance</option><option>History</option><option>Other</option></select></Field></div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn btn-primary">Add book</button></div></form>}
          {modal === 'addStudent' && <form onSubmit={addStudent} className="modal-form"><Field label="Student full name"><input autoFocus required value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Enter student's name"/></Field><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn btn-primary">Add student</button></div></form>}
          {(modal === 'issue' || modal === 'quickIssue') && <form onSubmit={issueBook} className="modal-form">
            {modal === 'quickIssue' && <Field label="Choose an available book"><select required value={selectedBook?.id || ''} onChange={e => setSelectedBook(books.find(b => b.id === Number(e.target.value)))}><option value="">Select a book</option>{available.map(b => <option key={b.id} value={b.id}>{b.title} — {b.code}</option>)}</select></Field>}
            {selectedBook && <div className="selected-book"><div className="book-mini"><BookOpen size={18}/></div><div><strong>{selectedBook.title}</strong><small>{selectedBook.author} · {selectedBook.code}</small></div><span className="status available">Available</span></div>}
            <Field label="Student"><select required value={issueForm.student} onChange={e => setIssueForm({...issueForm, student:e.target.value})}><option value="">Select a student</option>{students.map(s => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Return by"><input required type="date" min={today.toISOString().slice(0,10)} value={issueForm.dueDate} onChange={e => setIssueForm({...issueForm, dueDate:e.target.value})}/></Field>
            <div className="modal-hint"><Clock3 size={15}/> The book will be marked as borrowed immediately.</div>
            <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn btn-primary" disabled={!selectedBook || !issueForm.student}>Confirm issue</button></div>
          </form>}
        </div>
      </div>}
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function Stat({ icon: Icon, label, value, note, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function Field({ label, children }) { return <label className="field"><span>{label}</span>{children}</label>; }
function BookTable({ books, onReturn, onIssue, compact=false, showActions=false }) {
  if (!books.length) return <div className="table-empty"><BookOpen size={24}/><strong>No records to show</strong><span>Try changing the filter or add a book.</span></div>;
  return <div className="table-scroll"><table><thead><tr><th>BOOK DETAILS</th><th>BOOK ID</th><th>STATUS</th><th>{compact ? 'BORROWER' : 'BORROWED BY'}</th><th>RETURN DATE</th>{showActions && <th>ACTION</th>}</tr></thead><tbody>{books.map(book => <tr key={book.id}><td><div className="book-cell"><div className="book-cover"><BookOpen size={17}/></div><div><strong>{book.title}</strong><small>{book.author} · {book.category}</small></div></div></td><td><span className="book-code">{book.code}</span></td><td>{book.status === 'Available' ? <span className="status available">Available</span> : isOverdue(book) ? <span className="status overdue">Overdue</span> : <span className="status borrowed">Borrowed</span>}</td><td className="borrower">{book.borrower || <span className="muted">—</span>}</td><td><span className={isOverdue(book) ? 'date-late' : 'date-text'}>{formatDate(book.dueDate)}</span></td>{showActions && <td>{book.status === 'Available' ? <button className="table-action" onClick={() => onIssue(book)}>Issue</button> : <button className="table-action return-action" onClick={() => onReturn(book)}><RotateCcw size={13}/> Return</button>}</td>}</tr>)}</tbody></table></div>;
}
