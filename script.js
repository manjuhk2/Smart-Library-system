const FINE_PER_DAY = 2;
const STORAGE_KEY = 'smartLibrary_v2';
const SESSION_KEY = 'smartLibrary_session_v2';
const LEGACY_KEY = 'smartLibrary_v1';

const COVERS = [
  ['#6c63ff', '#00d4ff'],
  ['#ff5d7a', '#ff8a5d'],
  ['#17c98a', '#2ee59d'],
  ['#f7971e', '#ffd200'],
  ['#8e2de2', '#4a00e0'],
  ['#11998e', '#38ef7d']
];
const ICONS = {
  Technology: '💻',
  Science: '🔬',
  Fiction: '📖',
  History: '🏛️',
  'Self-Help': '🌱',
  Business: '💼',
  Other: '📕'
};

const DAY_MS = 86400000;

function toLocalIso(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(str) {
  if (!str) return new Date();
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const today = () => toLocalIso(new Date());
const addDays = (d, n) => toLocalIso(new Date(parseLocalDate(d).getTime() + n * DAY_MS));
const diffDays = (a, b) => Math.round((parseLocalDate(a) - parseLocalDate(b)) / DAY_MS);
const fmt = d => (d ? parseLocalDate(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function generateUniqueLibraryCode(existingLibs = []) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const used = new Set(existingLibs.map(l => String(l.code).toUpperCase()));
  for (let attempt = 0; attempt < 50; attempt++) {
    let digits = '';
    let suffix = '';
    for (let i = 0; i < 4; i++) digits += Math.floor(Math.random() * 10);
    for (let i = 0; i < 2; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
    const code = `LIB-${digits}-${suffix}`;
    if (!used.has(code)) return code;
  }
  return `LIB-${Date.now().toString().slice(-4)}-SL`;
}

/* ==================== STATE & SEEDING ==================== */
function seedMainLibraryData() {
  const t = today();
  const readers = [
    {
      id: 101,
      readerCode: 'RDR-101',
      name: 'Arjun K',
      email: 'arjun@library.edu',
      phone: '9876543210',
      address: 'CS Dept, Block A',
      pin: '1234',
      createdAt: addDays(t, -90)
    },
    {
      id: 102,
      readerCode: 'RDR-102',
      name: 'Priya S',
      email: 'priya@library.edu',
      phone: '9876543211',
      address: 'ECE Dept, Block B',
      pin: '1234',
      createdAt: addDays(t, -60)
    },
    {
      id: 103,
      readerCode: 'RDR-103',
      name: 'Rahul M',
      email: 'rahul@library.edu',
      phone: '9876543212',
      address: 'Mech Dept, Block C',
      pin: '1234',
      createdAt: addDays(t, -45)
    }
  ];

  const books = [
    { id: 1, name: 'Clean Code', author: 'Robert C. Martin', price: 520, category: 'Technology', status: 'issued', currentLoanId: 'LN-1004', readerId: 101, member: 'Arjun K', issueDate: addDays(t, -20), dueDate: addDays(t, -6), returnDate: null },
    { id: 2, name: 'Wings of Fire', author: 'A.P.J. Abdul Kalam', price: 250, category: 'Self-Help', status: 'issued', currentLoanId: 'LN-1005', readerId: 102, member: 'Priya S', issueDate: addDays(t, -5), dueDate: addDays(t, 9), returnDate: null },
    { id: 3, name: 'A Brief History of Time', author: 'Stephen Hawking', price: 399, category: 'Science', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: addDays(t, -3) },
    { id: 4, name: 'The Alchemist', author: 'Paulo Coelho', price: 299, category: 'Fiction', status: 'issued', currentLoanId: 'LN-1006', readerId: 103, member: 'Rahul M', issueDate: addDays(t, -12), dueDate: addDays(t, 2), returnDate: null },
    { id: 5, name: 'Sapiens', author: 'Yuval Noah Harari', price: 450, category: 'History', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: addDays(t, -10) },
    { id: 6, name: 'Zero to One', author: 'Peter Thiel', price: 380, category: 'Business', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: addDays(t, -18) }
  ];

  const loans = [
    {
      id: 'LN-1001',
      bookId: 5,
      bookName: 'Sapiens',
      author: 'Yuval Noah Harari',
      category: 'History',
      price: 450,
      readerId: 101,
      readerName: 'Arjun K',
      readerCode: 'RDR-101',
      readerPhone: '9876543210',
      readerEmail: 'arjun@library.edu',
      issueDate: addDays(t, -27),
      dueDate: addDays(t, -13),
      loanDays: 14,
      returnDate: addDays(t, -10),
      returnNotes: 'Returned in good condition',
      status: 'returned',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 3,
      fineAmount: 6,
      fineStatus: 'paid',
      finePaidDate: addDays(t, -10),
      issuedBy: 'admin'
    },
    {
      id: 'LN-1002',
      bookId: 6,
      bookName: 'Zero to One',
      author: 'Peter Thiel',
      category: 'Business',
      price: 380,
      readerId: 102,
      readerName: 'Priya S',
      readerCode: 'RDR-102',
      readerPhone: '9876543211',
      readerEmail: 'priya@library.edu',
      issueDate: addDays(t, -33),
      dueDate: addDays(t, -19),
      loanDays: 14,
      returnDate: addDays(t, -18),
      returnNotes: 'Returned on desk',
      status: 'returned',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 1,
      fineAmount: 2,
      fineStatus: 'paid',
      finePaidDate: addDays(t, -18),
      issuedBy: 'admin'
    },
    {
      id: 'LN-1003',
      bookId: 3,
      bookName: 'A Brief History of Time',
      author: 'Stephen Hawking',
      category: 'Science',
      price: 399,
      readerId: 103,
      readerName: 'Rahul M',
      readerCode: 'RDR-103',
      readerPhone: '9876543212',
      readerEmail: 'rahul@library.edu',
      issueDate: addDays(t, -19),
      dueDate: addDays(t, -5),
      loanDays: 14,
      returnDate: addDays(t, -3),
      returnNotes: 'Clean copy returned',
      status: 'returned',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 2,
      fineAmount: 4,
      fineStatus: 'paid',
      finePaidDate: addDays(t, -3),
      issuedBy: 'admin'
    },
    {
      id: 'LN-1004',
      bookId: 1,
      bookName: 'Clean Code',
      author: 'Robert C. Martin',
      category: 'Technology',
      price: 520,
      readerId: 101,
      readerName: 'Arjun K',
      readerCode: 'RDR-101',
      readerPhone: '9876543210',
      readerEmail: 'arjun@library.edu',
      issueDate: addDays(t, -20),
      dueDate: addDays(t, -6),
      loanDays: 14,
      returnDate: null,
      returnNotes: '',
      status: 'borrowed',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 0,
      fineAmount: 0,
      fineStatus: 'none',
      finePaidDate: null,
      issuedBy: 'admin'
    },
    {
      id: 'LN-1005',
      bookId: 2,
      bookName: 'Wings of Fire',
      author: 'A.P.J. Abdul Kalam',
      category: 'Self-Help',
      price: 250,
      readerId: 102,
      readerName: 'Priya S',
      readerCode: 'RDR-102',
      readerPhone: '9876543211',
      readerEmail: 'priya@library.edu',
      issueDate: addDays(t, -5),
      dueDate: addDays(t, 9),
      loanDays: 14,
      returnDate: null,
      returnNotes: '',
      status: 'borrowed',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 0,
      fineAmount: 0,
      fineStatus: 'none',
      finePaidDate: null,
      issuedBy: 'admin'
    },
    {
      id: 'LN-1006',
      bookId: 4,
      bookName: 'The Alchemist',
      author: 'Paulo Coelho',
      category: 'Fiction',
      price: 299,
      readerId: 103,
      readerName: 'Rahul M',
      readerCode: 'RDR-103',
      readerPhone: '9876543212',
      readerEmail: 'rahul@library.edu',
      issueDate: addDays(t, -12),
      dueDate: addDays(t, 2),
      loanDays: 14,
      returnDate: null,
      returnNotes: '',
      status: 'borrowed',
      renewals: [],
      finePerDay: FINE_PER_DAY,
      lateDays: 0,
      fineAmount: 0,
      fineStatus: 'none',
      finePaidDate: null,
      issuedBy: 'admin'
    }
  ];

  const requests = [
    {
      id: 'REQ-1001',
      bookId: 3,
      bookName: 'A Brief History of Time',
      author: 'Stephen Hawking',
      category: 'Science',
      price: 399,
      readerId: 102,
      readerName: 'Priya S',
      readerCode: 'RDR-102',
      readerPhone: '9876543211',
      readerEmail: 'priya@library.edu',
      requestedDays: 14,
      requestNote: 'Would like to borrow for weekend reading.',
      requestedAt: t,
      status: 'pending',
      decidedAt: null,
      decidedBy: null,
      loanId: null
    }
  ];

  const adminNotifications = [
    {
      id: 'ANTF-1001',
      type: 'request',
      requestId: 'REQ-1001',
      bookId: 3,
      readerId: 102,
      title: 'New Book Request: A Brief History of Time',
      message: 'Priya S (RDR-102) requested "A Brief History of Time" for 14 days.',
      createdAt: t,
      read: false
    }
  ];

  return {
    code: 'LIB-4829-SL',
    name: 'Smart Central Library',
    createdAt: t,
    admin: { username: 'admin', password: 'admin123' },
    readers,
    books,
    loans,
    requests,
    bookOffers: [],
    notifications: [],
    adminNotifications
  };
}

function seedSecondaryLibraryData() {
  const t = today();
  return {
    code: 'LIB-9034-SC',
    name: 'Science & Tech Annex',
    createdAt: t,
    admin: { username: 'admin', password: 'admin123' },
    readers: [
      {
        id: 201,
        readerCode: 'RDR-101',
        name: 'Rahul M',
        email: 'rahul@library.edu',
        phone: '9876543212',
        address: 'Mech Dept, Block C',
        pin: '1234',
        createdAt: t
      }
    ],
    books: [
      { id: 101, name: 'Deep Learning', author: 'Ian Goodfellow', price: 890, category: 'Technology', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: null },
      { id: 102, name: 'Astrophysics for People in a Hurry', author: 'Neil deGrasse Tyson', price: 340, category: 'Science', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: null },
      { id: 103, name: 'Atomic Habits', author: 'James Clear', price: 420, category: 'Self-Help', status: 'available', currentLoanId: null, readerId: null, member: null, issueDate: null, dueDate: null, returnDate: null }
    ],
    loans: [],
    requests: [],
    bookOffers: [],
    notifications: [],
    adminNotifications: []
  };
}

function seedStore() {
  const mainLib = seedMainLibraryData();
  const secLib = seedSecondaryLibraryData();
  return {
    activeLibraryCode: mainLib.code,
    libraries: [mainLib, secLib]
  };
}

function normalizeLibrary(lib, fallbackCode = 'LIB-4829-SL') {
  return {
    code: String(lib.code || fallbackCode).toUpperCase(),
    name: lib.name || 'Smart Central Library',
    createdAt: lib.createdAt || today(),
    admin: lib.admin || { username: 'admin', password: 'admin123' },
    readers: Array.isArray(lib.readers) ? lib.readers : [],
    books: Array.isArray(lib.books) ? lib.books : [],
    loans: Array.isArray(lib.loans) ? lib.loans : [],
    requests: Array.isArray(lib.requests) ? lib.requests : [],
    bookOffers: Array.isArray(lib.bookOffers) ? lib.bookOffers : [],
    notifications: Array.isArray(lib.notifications) ? lib.notifications : [],
    adminNotifications: Array.isArray(lib.adminNotifications) ? lib.adminNotifications : []
  };
}

function migrateLegacyIfNeeded() {
  const rawLegacy = localStorage.getItem(LEGACY_KEY);
  if (!rawLegacy) return null;
  try {
    const oldBooks = JSON.parse(rawLegacy);
    if (!Array.isArray(oldBooks)) return null;
    const baseLib = seedMainLibraryData();
    const readers = [...baseLib.readers];
    const loans = [];
    let nextReaderId = 200;
    let nextLoanNum = 2000;

    const books = oldBooks.map(ob => {
      let readerId = null;
      let currentLoanId = null;
      if (ob.status === 'issued' && ob.member) {
        let r = readers.find(x => x.name.toLowerCase() === String(ob.member).trim().toLowerCase());
        if (!r) {
          nextReaderId += 1;
          r = {
            id: nextReaderId,
            readerCode: `RDR-${nextReaderId}`,
            name: String(ob.member).trim(),
            email: `${String(ob.member).trim().toLowerCase().replace(/[^a-z0-9]/g, '')}@library.edu`,
            phone: 'Not provided',
            address: 'General Member',
            pin: '1234',
            createdAt: today()
          };
          readers.push(r);
        }
        readerId = r.id;
        nextLoanNum += 1;
        currentLoanId = `LN-${nextLoanNum}`;
        loans.push({
          id: currentLoanId,
          bookId: ob.id,
          bookName: ob.name,
          author: ob.author,
          category: ob.category,
          price: ob.price,
          readerId: r.id,
          readerName: r.name,
          readerCode: r.readerCode,
          readerPhone: r.phone,
          readerEmail: r.email,
          issueDate: ob.issueDate || today(),
          dueDate: ob.dueDate || addDays(today(), 14),
          loanDays: Math.max(1, diffDays(ob.dueDate || addDays(today(), 14), ob.issueDate || today())),
          returnDate: null,
          returnNotes: '',
          status: 'borrowed',
          renewals: [],
          finePerDay: FINE_PER_DAY,
          lateDays: 0,
          fineAmount: 0,
          fineStatus: 'none',
          finePaidDate: null,
          issuedBy: 'admin'
        });
      }
      return { ...ob, readerId, currentLoanId };
    });

    const migratedLib = normalizeLibrary({
      ...baseLib,
      readers,
      books,
      loans
    });
    return {
      activeLibraryCode: migratedLib.code,
      libraries: [migratedLib, seedSecondaryLibraryData()]
    };
  } catch {
    return null;
  }
}

function loadStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      // Upgrade single-library v2 format automatically
      if (parsed && !Array.isArray(parsed.libraries) && Array.isArray(parsed.books)) {
        const upgradedMain = normalizeLibrary(parsed, 'LIB-4829-SL');
        const next = {
          activeLibraryCode: upgradedMain.code,
          libraries: [upgradedMain, seedSecondaryLibraryData()]
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      }
      if (parsed && Array.isArray(parsed.libraries) && parsed.libraries.length) {
        const libs = parsed.libraries.map((l, idx) => normalizeLibrary(l, `LIB-100${idx}-SL`));
        const active = libs.some(l => l.code === parsed.activeLibraryCode)
          ? parsed.activeLibraryCode
          : libs[0].code;
        return { activeLibraryCode: active, libraries: libs };
      }
    } catch {
      // fall through
    }
  }
  const migrated = migrateLegacyIfNeeded();
  const initial = migrated || seedStore();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

let store = loadStore();
let db = store.libraries.find(l => l.code === store.activeLibraryCode) || store.libraries[0];
let session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); // { role: 'admin'|'reader', libraryCode, readerId? }

let adminTab = 'books';
let readerTab = 'borrowed';
let filter = 'All';
let editingBookId = null;
let issuingBookId = null;
let returningBookId = null;
let editingReaderId = null;
let borrowingBookId = null;
let pendingBorrowBookId = null;
let pendingAuthTab = null;
let qrStream = null;
let qrScanTimer = null;
let currentQrPayload = null;

function saveDb() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function saveSession(nextSession) {
  session = nextSession;
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function findLibraryByCode(code) {
  const norm = String(code || '').trim().toUpperCase();
  return store.libraries.find(l => l.code.toUpperCase() === norm) || null;
}

function connectToLibrary(code, bookId = null, silent = false, action = null) {
  const target = findLibraryByCode(code);
  if (!target) {
    if (!silent) toast(`Library code "${code}" not found.`, 'err');
    return false;
  }
  const changedLib = db.code !== target.code;
  store.activeLibraryCode = target.code;
  db = target;
  if (changedLib && session && session.libraryCode !== target.code) {
    saveSession(null);
  }
  if (bookId) {
    pendingBorrowBookId = Number(bookId);
  }
  if (action === 'donate') {
    pendingAuthTab = 'donateSell';
  }
  saveDb();
  renderApp();
  if (!silent) {
    toast(`Connected to ${target.name} (${target.code}) 🔗`);
  }
  if (action === 'donate' && session?.role === 'reader') {
    switchReaderTab('donate');
  } else {
    maybeHandlePendingBorrow();
  }
  return true;
}

function buildConnectUrl(libCode = db.code, bookId = null, action = null) {
  const loc = window.location;
  let base = 'index.html';
  if (loc && loc.href) {
    base = loc.href.split('?')[0].split('#')[0];
  }
  const params = new URLSearchParams();
  params.set('lib', libCode);
  if (bookId) params.set('book', String(bookId));
  if (action) params.set('action', action);
  return `${base}?${params.toString()}`;
}

function parseQrPayload(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  try {
    if (text.includes('lib=')) {
      const queryPart = text.includes('?') ? text.split('?')[1].split('#')[0] : text;
      const params = new URLSearchParams(queryPart);
      const lib = params.get('lib');
      const book = params.get('book');
      const action = params.get('action');
      if (lib) return { lib: lib.trim().toUpperCase(), book: book ? Number(book) : null, action: action || null };
    }
  } catch {
    // ignore parse error
  }
  if (/^LIB-[A-Z0-9-]+$/i.test(text)) {
    return { lib: text.toUpperCase(), book: null, action: null };
  }
  return { lib: text.toUpperCase(), book: null, action: null };
}

function applyUrlConnectParams() {
  const search = window.location?.search || '';
  if (!search) return;
  const parsed = parseQrPayload(search);
  if (parsed && parsed.lib) {
    connectToLibrary(parsed.lib, parsed.book, true, parsed.action);
  }
}

/* ==================== HELPERS ==================== */
function bookState(b) {
  if (b.status === 'available') return 'available';
  const left = diffDays(b.dueDate, today());
  if (left < 0) return 'overdue';
  if (left <= 2) return 'dueSoon';
  return 'issued';
}

function loanEffectiveFine(loan) {
  if (loan.status === 'returned') {
    return {
      lateDays: loan.lateDays || 0,
      fineAmount: loan.fineAmount || 0,
      fineStatus: loan.fineStatus || 'none'
    };
  }
  const lateDays = Math.max(0, diffDays(today(), loan.dueDate));
  const fineAmount = lateDays * (loan.finePerDay || FINE_PER_DAY);
  return {
    lateDays,
    fineAmount,
    fineStatus: fineAmount > 0 ? 'pending' : 'none'
  };
}

const bookFineOf = b => (b.status === 'issued' ? Math.max(0, diffDays(today(), b.dueDate)) * FINE_PER_DAY : 0);
const colorOf = id => COVERS[Math.abs(Number(id) || 0) % COVERS.length];

function nextReaderCode() {
  const maxNum = db.readers.reduce((m, r) => {
    const n = parseInt(String(r.readerCode || '').replace(/\D+/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 100);
  return `RDR-${maxNum + 1}`;
}

function nextLoanId() {
  const maxNum = db.loans.reduce((m, l) => {
    const n = parseInt(String(l.id || '').replace(/\D+/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `LN-${maxNum + 1}`;
}

function nextRequestId() {
  const maxNum = db.requests.reduce((m, r) => {
    const n = parseInt(String(r.id || '').replace(/\D+/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `REQ-${maxNum + 1}`;
}

function nextOfferId() {
  const maxNum = db.bookOffers.reduce((m, o) => {
    const n = parseInt(String(o.id || '').replace(/\D+/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `OFR-${maxNum + 1}`;
}

function pushAdminNotification(notif) {
  db.adminNotifications.unshift({
    id: 'ANTF-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    createdAt: today(),
    read: false,
    ...notif
  });
}

function toast(msg, type = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'err' || type === true ? ' err' : type === 'warn' ? ' warn' : '');
  t.textContent = msg;
  document.getElementById('toasts').appendChild(t);
  setTimeout(() => {
    t.style.opacity = 0;
    t.style.transition = '.4s';
    setTimeout(() => t.remove(), 400);
  }, 3200);
}

function countUp(el, to, prefix = '') {
  const start = performance.now();
  const dur = 750;
  (function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(to * e).toLocaleString('en-IN');
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

function getActiveReader() {
  if (!session || session.role !== 'reader') return null;
  if (session.libraryCode && session.libraryCode !== db.code) return null;
  return db.readers.find(r => r.id === session.readerId) || null;
}

function getReaderStats(readerId) {
  const readerLoans = db.loans.filter(l => l.readerId === readerId);
  const activeLoans = readerLoans.filter(l => l.status === 'borrowed');
  const returnedLoans = readerLoans.filter(l => l.status === 'returned');
  const dueSoonLoans = activeLoans.filter(l => {
    const left = diffDays(l.dueDate, today());
    return left >= 0 && left <= 2;
  });
  const overdueLoans = activeLoans.filter(l => diffDays(l.dueDate, today()) < 0);

  let unpaidFine = 0;
  let paidFine = 0;
  let finedLoansCount = 0;

  readerLoans.forEach(l => {
    const f = loanEffectiveFine(l);
    if (f.fineAmount > 0) finedLoansCount += 1;
    if (f.fineStatus === 'paid') paidFine += f.fineAmount;
    else if (f.fineStatus === 'pending') unpaidFine += f.fineAmount;
  });

  return {
    totalLoans: readerLoans.length,
    activeCount: activeLoans.length,
    returnedCount: returnedLoans.length,
    dueSoonCount: dueSoonLoans.length,
    overdueCount: overdueLoans.length,
    unpaidFine,
    paidFine,
    totalFineEver: unpaidFine + paidFine,
    finedLoansCount
  };
}

/* ==================== 2-DAY NOTIFICATION ENGINE ==================== */
function pushNotification(notif) {
  if (notif.dedupeKey && db.notifications.some(n => n.dedupeKey === notif.dedupeKey)) {
    return false;
  }
  db.notifications.unshift({
    id: 'NTF-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    createdAt: today(),
    read: false,
    ...notif
  });
  return true;
}

function syncNotifications(triggerDesktopForReaderId = null) {
  const t = today();
  let changed = false;

  db.loans
    .filter(l => l.status === 'borrowed')
    .forEach(loan => {
      const left = diffDays(loan.dueDate, t);
      if (left >= 0 && left <= 2) {
        const whenText = left === 2 ? 'in 2 days' : left === 1 ? 'tomorrow' : 'today';
        const added = pushNotification({
          dedupeKey: `due_soon:${loan.id}:${left}`,
          readerId: loan.readerId,
          loanId: loan.id,
          bookId: loan.bookId,
          type: 'due_soon',
          title: `Due ${whenText}: ${loan.bookName}`,
          message: `Reminder: "${loan.bookName}" (borrowed on ${fmt(loan.issueDate)}) is due ${whenText} on ${fmt(loan.dueDate)}. Return or renew before ${fmt(loan.dueDate)} to avoid ₹${loan.finePerDay || FINE_PER_DAY}/day late fine.`
        });
        if (added) {
          changed = true;
          if (triggerDesktopForReaderId === loan.readerId && 'Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`Smart Library Reminder: Due ${whenText}`, {
                body: `"${loan.bookName}" is due on ${fmt(loan.dueDate)}.`
              });
            } catch {
              // ignore browser notification block
            }
          }
        }
      } else if (left < 0) {
        const lateDays = -left;
        const fine = lateDays * (loan.finePerDay || FINE_PER_DAY);
        const added = pushNotification({
          dedupeKey: `overdue:${loan.id}:${t}`,
          readerId: loan.readerId,
          loanId: loan.id,
          bookId: loan.bookId,
          type: 'overdue',
          title: `Overdue by ${lateDays} day(s): ${loan.bookName}`,
          message: `"${loan.bookName}" was due on ${fmt(loan.dueDate)}. Current late fine is ${inr(fine)} (₹${loan.finePerDay || FINE_PER_DAY}/day). Please return it soon.`
        });
        if (added) changed = true;
      }
    });

  if (changed) saveDb();
}

/* ==================== NAVIGATION & HEADER ==================== */
function renderHeader() {
  const head = document.getElementById('headActions');
  const subtitle = document.getElementById('headerSubtitle');
  head.innerHTML = '';

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'btn ghost';
  themeBtn.id = 'themeBtn';
  themeBtn.textContent = document.documentElement.dataset.theme === 'light' ? '🌙 Dark' : '☀️ Light';
  themeBtn.onclick = toggleTheme;
  head.appendChild(themeBtn);

  const connectBtn = document.createElement('button');
  connectBtn.type = 'button';
  connectBtn.className = 'btn ghost';
  connectBtn.textContent = `🔗 ${db.code}`;
  connectBtn.title = 'Connect to another library via Code or QR';
  connectBtn.onclick = openConnectLibraryModal;
  head.appendChild(connectBtn);

  if (!session) {
    subtitle.textContent = `${db.name} (${db.code}) · Connect via Library Code or QR`;
    return;
  }

  if (session.role === 'admin') {
    subtitle.textContent = `${db.name} (${db.code}) · Admin Circulation Dashboard`;

    const pill = document.createElement('span');
    pill.className = 'session-pill admin';
    pill.innerHTML = `<span class="dot"></span>🛡️ Admin: ${esc(db.admin.username)}`;

    const pendingReqCount = db.requests.filter(r => r.status === 'pending').length;
    const pendingOfferCount = db.bookOffers.filter(o => o.status === 'pending').length;
    const unreadAdminCount = db.adminNotifications.filter(n => !n.read).length;
    const alertBadgeCount = (pendingReqCount + pendingOfferCount) || unreadAdminCount;

    const reqBellBtn = document.createElement('button');
    reqBellBtn.type = 'button';
    reqBellBtn.className = 'btn ghost notif-btn';
    reqBellBtn.innerHTML = `🔔 Requests${alertBadgeCount ? `<span class="notif-count">${alertBadgeCount}</span>` : ''}`;
    reqBellBtn.onclick = () => switchAdminTab('requests');

    const qrBtn = document.createElement('button');
    qrBtn.type = 'button';
    qrBtn.className = 'btn ghost';
    qrBtn.textContent = '📱 Library QR';
    qrBtn.onclick = () => openLibraryQrModal(db);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn';
    addBtn.textContent = '＋ Add Book';
    addBtn.onclick = openAddBookModal;

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'btn ghost';
    exportBtn.textContent = '⬇ Export CSV';
    exportBtn.onclick = exportBooksCsv;

    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'btn ghost';
    settingsBtn.textContent = '⚙️ Settings';
    settingsBtn.onclick = openAdminSettings;

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn bad sm';
    logoutBtn.textContent = 'Logout';
    logoutBtn.onclick = logout;

    head.append(pill, reqBellBtn, qrBtn, exportBtn, settingsBtn, addBtn, logoutBtn);
  } else if (session.role === 'reader') {
    const reader = getActiveReader();
    if (!reader) {
      logout();
      return;
    }
    subtitle.textContent = `${db.name} (${db.code}) · Reader Portal`;
    const unread = db.notifications.filter(n => n.readerId === reader.id && !n.read).length;

    const pill = document.createElement('span');
    pill.className = 'session-pill';
    pill.innerHTML = `<span class="dot"></span>🎓 ${esc(reader.name)} (${esc(reader.readerCode)})`;

    const borrowQuickBtn = document.createElement('button');
    borrowQuickBtn.type = 'button';
    borrowQuickBtn.className = 'btn ok sm';
    borrowQuickBtn.textContent = '📩 Request Books';
    borrowQuickBtn.onclick = () => switchReaderTab('catalog');

    const notifBtn = document.createElement('button');
    notifBtn.type = 'button';
    notifBtn.className = 'btn ghost notif-btn';
    notifBtn.innerHTML = `🔔 Alerts${unread ? `<span class="notif-count">${unread}</span>` : ''}`;
    notifBtn.onclick = () => switchReaderTab('notifications');

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn bad sm';
    logoutBtn.textContent = 'Logout';
    logoutBtn.onclick = logout;

    head.append(pill, borrowQuickBtn, notifBtn, logoutBtn);
  }
}

function logout() {
  saveSession(null);
  renderApp();
  toast('Logged out safely 👋');
}

function renderApp() {
  if (session?.libraryCode && session.libraryCode !== db.code) {
    const sessLib = findLibraryByCode(session.libraryCode);
    if (sessLib) {
      db = sessLib;
      store.activeLibraryCode = sessLib.code;
    } else {
      saveSession(null);
    }
  }

  syncNotifications(session?.role === 'reader' ? session.readerId : null);

  const authView = document.getElementById('authView');
  const adminView = document.getElementById('adminView');
  const readerView = document.getElementById('readerView');

  if (session?.role === 'reader' && !getActiveReader()) {
    saveSession(null);
  }

  renderHeader();

  if (!session) {
    authView.classList.remove('hidden');
    adminView.classList.add('hidden');
    readerView.classList.add('hidden');
    renderAuthConnectedBox();
    renderDemoReaderPills();
    renderDonateSellAuthBanner();
    if (pendingAuthTab) {
      const targetTab = pendingAuthTab;
      pendingAuthTab = null;
      switchAuthTab(targetTab);
    }
    return;
  }

  if (session.role === 'admin') {
    authView.classList.add('hidden');
    adminView.classList.remove('hidden');
    readerView.classList.add('hidden');
    renderAdminPortal();
  } else {
    authView.classList.add('hidden');
    adminView.classList.add('hidden');
    readerView.classList.remove('hidden');
    renderReaderPortal();
  }
}

/* ==================== AUTH PORTAL & CONNECT ==================== */
function renderAuthConnectedBox() {
  const box = document.getElementById('authConnectedLibBox');
  const pendingBook = pendingBorrowBookId ? db.books.find(b => b.id === pendingBorrowBookId) : null;
  box.innerHTML = `
    <div class="lib-meta">
      <small>Connected Library</small>
      <b>🏛️ ${esc(db.name)}</b>
      <span class="code-pill">${esc(db.code)}</span>
      ${pendingBook ? `<small style="display:block;color:var(--ok);margin-top:4px">📖 QR Book ready to borrow after login: <b>${esc(pendingBook.name)}</b></small>` : ''}
    </div>
    <div class="head-actions">
      <button type="button" class="btn ghost sm" id="authShowQrBtn">📱 Show QR</button>
      <button type="button" class="btn sm" id="authConnectOtherBtn">🔗 Enter Code / Scan QR</button>
    </div>
  `;
  document.getElementById('authShowQrBtn').onclick = () => openLibraryQrModal(db);
  document.getElementById('authConnectOtherBtn').onclick = openConnectLibraryModal;
}

function switchAuthTab(target) {
  document.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('active', b.dataset.authTab === target));
  document.getElementById('readerLoginForm').classList.toggle('hidden', target !== 'readerLogin');
  document.getElementById('readerRegisterForm').classList.toggle('hidden', target !== 'readerRegister');
  document.getElementById('donateSellAuthForm').classList.toggle('hidden', target !== 'donateSell');
  document.getElementById('adminLoginForm').classList.toggle('hidden', target !== 'adminLogin');
  if (target === 'donateSell') renderDonateSellAuthBanner();
}

document.querySelectorAll('[data-auth-tab]').forEach(btn => {
  btn.onclick = () => switchAuthTab(btn.dataset.authTab);
});

function renderDonateSellAuthBanner() {
  const banner = document.getElementById('dsAuthLibBanner');
  if (!banner) return;
  banner.innerHTML = `🏛️ Submitting to: <b>${esc(db.name)}</b> (<span class="code-pill" style="margin:0 4px;padding:2px 8px;font-size:11px">${esc(db.code)}</span>) — <button type="button" class="btn ghost sm" id="dsSwitchLibBtn" style="padding:3px 8px;margin-left:4px">Change Library</button>`;
  document.getElementById('dsSwitchLibBtn').onclick = openConnectLibraryModal;
}

document.getElementById('dsType').onchange = e => {
  const isSell = e.target.value === 'sell';
  document.getElementById('dsPriceLabel').textContent = isSell ? 'Asking Sell Price (₹)' : 'Estimated Value (₹)';
  if (isSell && document.getElementById('dsPrice').value === '0') {
    document.getElementById('dsPrice').value = '';
  }
};

function submitBookOffer(payload) {
  const offerId = nextOfferId();
  const isSell = payload.type === 'sell';
  const offer = {
    id: offerId,
    type: payload.type,
    bookName: payload.bookName,
    author: payload.author,
    category: payload.category,
    condition: payload.condition,
    price: isSell ? Number(payload.price || 0) : Number(payload.price || 0),
    askingPrice: isSell ? Number(payload.price || 0) : 0,
    isbn: payload.isbn || '',
    notes: payload.notes || '',
    contributorName: payload.contributorName,
    contributorEmail: payload.contributorEmail,
    contributorPhone: payload.contributorPhone,
    contributorAddress: payload.contributorAddress,
    readerId: payload.readerId || null,
    readerCode: payload.readerCode || null,
    submittedAt: today(),
    status: 'pending',
    decidedAt: null,
    decidedBy: null,
    addedBookId: null
  };

  db.bookOffers.push(offer);
  pushAdminNotification({
    type: 'offer',
    offerId,
    readerId: offer.readerId,
    title: isSell ? `Sell Offer: ${offer.bookName} (${inr(offer.askingPrice)})` : `Book Donation: ${offer.bookName}`,
    message: `${offer.contributorName}${offer.readerCode ? ` (${offer.readerCode})` : ''} wants to ${isSell ? `sell "${offer.bookName}" for ${inr(offer.askingPrice)}` : `donate "${offer.bookName}"`} (${offer.condition}).`
  });
  saveDb();
  return offer;
}

document.getElementById('donateSellAuthForm').onsubmit = e => {
  e.preventDefault();
  const type = document.getElementById('dsType').value;
  const price = +document.getElementById('dsPrice').value || 0;
  if (type === 'sell' && price <= 0) {
    toast('Enter an asking price greater than ₹0 when selling a book.', 'err');
    return;
  }
  const email = document.getElementById('dsEmail').value.trim();
  const matchedReader = db.readers.find(r => r.email.toLowerCase() === email.toLowerCase());
  const offer = submitBookOffer({
    type,
    condition: document.getElementById('dsCondition').value,
    bookName: document.getElementById('dsTitle').value.trim(),
    author: document.getElementById('dsAuthor').value.trim(),
    category: document.getElementById('dsCategory').value,
    price,
    isbn: document.getElementById('dsIsbn').value.trim(),
    contributorName: document.getElementById('dsName').value.trim(),
    contributorEmail: email,
    contributorPhone: document.getElementById('dsPhone').value.trim(),
    contributorAddress: document.getElementById('dsAddress').value.trim(),
    notes: document.getElementById('dsNote').value.trim(),
    readerId: matchedReader?.id || null,
    readerCode: matchedReader?.readerCode || null
  });

  e.target.reset();
  document.getElementById('dsPrice').value = '0';
  document.getElementById('dsPriceLabel').textContent = 'Estimated Value (₹)';
  const box = document.getElementById('dsAuthSuccessBox');
  box.classList.remove('hidden');
  box.innerHTML = `✅ Submitted <b>${esc(offer.bookName)}</b> (${offer.type === 'sell' ? `Sell for ${inr(offer.askingPrice)}` : 'Donation'}) to <b>${esc(db.name)}</b>! Offer ID: <b>${esc(offer.id)}</b>. Admin has been notified.`;
  toast(`Book ${offer.type === 'sell' ? 'sell offer' : 'donation'} sent to ${db.name} Admin 🎁`);
};

function renderDemoReaderPills() {
  const box = document.getElementById('demoReaderPills');
  box.innerHTML = '';
  if (!db.readers.length) {
    box.innerHTML = '<span class="muted" style="font-size:12px">No readers yet in this library — use "New Reader" tab to register.</span>';
    return;
  }
  db.readers.slice(0, 4).forEach(r => {
    const st = getReaderStats(r.id);
    const label = st.dueSoonCount > 0 ? `${r.name} (Due ≤2d)` : st.overdueCount > 0 ? `${r.name} (Overdue)` : r.name;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost sm';
    b.textContent = label;
    b.onclick = () => {
      document.getElementById('rlIdentifier').value = r.readerCode;
      document.getElementById('rlPin').value = r.pin;
      loginReader(r.readerCode, r.pin);
    };
    box.appendChild(b);
  });
}

function maybeHandlePendingBorrow() {
  if (!pendingBorrowBookId || !session || session.role !== 'reader') return;
  const book = db.books.find(b => b.id === pendingBorrowBookId);
  pendingBorrowBookId = null;
  if (!book) return;
  if (book.status !== 'available') {
    toast(`"${book.name}" is currently borrowed.`, 'warn');
    switchReaderTab('catalog');
    return;
  }
  switchReaderTab('catalog');
  openBorrowModal(book.id);
}

function loginReader(identifier, pin) {
  const q = identifier.trim().toLowerCase();
  const reader = db.readers.find(
    r =>
      r.readerCode.toLowerCase() === q ||
      r.email.toLowerCase() === q ||
      r.name.toLowerCase() === q
  );
  if (!reader || reader.pin !== pin) {
    toast('Invalid Reader ID/Email/Name or PIN', 'err');
    return;
  }
  saveSession({ role: 'reader', libraryCode: db.code, readerId: reader.id });
  readerTab = 'borrowed';
  syncNotifications(reader.id);
  renderApp();

  const st = getReaderStats(reader.id);
  if (st.dueSoonCount > 0) {
    toast(`⏰ Reminder: You have ${st.dueSoonCount} book(s) due within 2 days!`, 'warn');
  } else if (st.overdueCount > 0) {
    toast(`⚠️ Alert: You have ${st.overdueCount} overdue book(s) with ${inr(st.unpaidFine)} fine.`, 'err');
  } else {
    toast(`Connected to ${db.name} as ${reader.name}! 📚`);
  }
  maybeHandlePendingBorrow();
}

document.getElementById('readerLoginForm').onsubmit = e => {
  e.preventDefault();
  loginReader(
    document.getElementById('rlIdentifier').value,
    document.getElementById('rlPin').value
  );
};

document.getElementById('readerRegisterForm').onsubmit = e => {
  e.preventDefault();
  const name = document.getElementById('rrName').value.trim();
  const email = document.getElementById('rrEmail').value.trim();
  const phone = document.getElementById('rrPhone').value.trim();
  const address = document.getElementById('rrAddress').value.trim();
  const pin = document.getElementById('rrPin').value;

  if (db.readers.some(r => r.email.toLowerCase() === email.toLowerCase())) {
    toast('An account with this email already exists in this library!', 'err');
    return;
  }
  const newReader = {
    id: Date.now(),
    readerCode: nextReaderCode(),
    name,
    email,
    phone,
    address,
    pin,
    createdAt: today()
  };
  db.readers.push(newReader);
  saveDb();
  saveSession({ role: 'reader', libraryCode: db.code, readerId: newReader.id });
  readerTab = 'borrowed';
  e.target.reset();
  renderApp();
  toast(`Registered at ${db.name}! Your Reader ID is ${newReader.readerCode} 🎉`);
  maybeHandlePendingBorrow();
};

document.getElementById('adminLoginForm').onsubmit = e => {
  e.preventDefault();
  const u = document.getElementById('alUser').value.trim();
  const p = document.getElementById('alPass').value;
  if (u === db.admin.username && p === db.admin.password) {
    saveSession({ role: 'admin', libraryCode: db.code });
    adminTab = 'books';
    renderApp();
    const pendingReqs = db.requests.filter(r => r.status === 'pending').length;
    if (pendingReqs > 0) {
      toast(`Signed in! 📩 ${pendingReqs} pending book request(s) waiting in Requests & Alerts.`, 'warn');
    } else {
      toast(`Signed in as Admin for ${db.name} (${db.code}) 🛡️`);
    }
  } else {
    toast('Invalid Admin username or password for this library', 'err');
  }
};

document.getElementById('fillDemoAdminBtn').onclick = () => {
  document.getElementById('alUser').value = db.admin.username;
  document.getElementById('alPass').value = db.admin.password;
};

/* ==================== CONNECT VIA CODE / QR MODAL ==================== */
function openConnectLibraryModal() {
  document.getElementById('connectCodeInput').value = '';
  document.getElementById('qrScanStatus').textContent = 'Scan a Library QR code with your camera, upload a QR image, or pick a library below.';
  renderQuickLibraryList();
  openModal('connectLibraryModal');
}

function renderQuickLibraryList() {
  const box = document.getElementById('connectLibraryQuickList');
  box.innerHTML = '';
  store.libraries.forEach(lib => {
    const isCur = lib.code === db.code;
    const item = document.createElement('div');
    item.className = 'quick-lib-item' + (isCur ? ' active' : '');
    item.innerHTML = `
      <div>
        <b>${esc(lib.name)}</b> <span class="code-pill" style="margin:0 0 0 6px;padding:2px 8px;font-size:11px">${esc(lib.code)}</span>
        <div class="muted" style="font-size:12px;margin-top:2px">${lib.books.length} books · ${lib.readers.length} readers</div>
      </div>
      <div class="head-actions">
        <button type="button" class="btn ghost sm" data-qr>QR</button>
        <button type="button" class="btn ${isCur ? 'ghost' : 'ok'} sm" data-connect>${isCur ? 'Connected' : 'Connect'}</button>
      </div>
    `;
    item.querySelector('[data-qr]').onclick = () => openLibraryQrModal(lib);
    item.querySelector('[data-connect]').onclick = () => {
      if (!isCur) {
        connectToLibrary(lib.code);
      }
      closeModals();
    };
    box.appendChild(item);
  });
}

document.getElementById('connectCodeForm').onsubmit = e => {
  e.preventDefault();
  const parsed = parseQrPayload(document.getElementById('connectCodeInput').value);
  if (!parsed || !parsed.lib) {
    toast('Enter a valid Library Code or QR URL.', 'err');
    return;
  }
  if (connectToLibrary(parsed.lib, parsed.book, false, parsed.action)) {
    closeModals();
  }
};

function stopQrCamera() {
  if (qrScanTimer) {
    clearInterval(qrScanTimer);
    qrScanTimer = null;
  }
  if (qrStream) {
    qrStream.getTracks().forEach(t => t.stop());
    qrStream = null;
  }
  document.getElementById('qrCamWrap').classList.add('hidden');
  document.getElementById('startQrCamBtn').classList.remove('hidden');
  document.getElementById('stopQrCamBtn').classList.add('hidden');
}

document.getElementById('stopQrCamBtn').onclick = stopQrCamera;

document.getElementById('startQrCamBtn').onclick = async () => {
  const statusEl = document.getElementById('qrScanStatus');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    statusEl.textContent = 'Camera access is not available in this browser. Paste a Library Code/QR link or upload a QR image.';
    return;
  }
  try {
    qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const video = document.getElementById('qrVideo');
    video.srcObject = qrStream;
    document.getElementById('qrCamWrap').classList.remove('hidden');
    document.getElementById('startQrCamBtn').classList.add('hidden');
    document.getElementById('stopQrCamBtn').classList.remove('hidden');

    if (!('BarcodeDetector' in window)) {
      statusEl.textContent = 'Camera started, but automatic QR decoding (BarcodeDetector) is unavailable here. Use "Upload QR Image" or enter the Library Code above.';
      return;
    }

    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    statusEl.textContent = 'Scanning camera feed for Library QR code...';
    qrScanTimer = setInterval(async () => {
      try {
        const codes = await detector.detect(video);
        if (codes.length && codes[0].rawValue) {
          const parsed = parseQrPayload(codes[0].rawValue);
          if (parsed && parsed.lib && connectToLibrary(parsed.lib, parsed.book, false, parsed.action)) {
            stopQrCamera();
            closeModals();
          }
        }
      } catch {
        // ignore frame errors
      }
    }, 350);
  } catch {
    statusEl.textContent = 'Could not access camera (permission denied or no camera). You can upload a QR image or type the Library Code.';
  }
};

document.getElementById('uploadQrFile').onchange = async e => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const statusEl = document.getElementById('qrScanStatus');
  if (!('BarcodeDetector' in window)) {
    statusEl.textContent = 'QR image decoding (BarcodeDetector) is not supported in this browser; please enter the Library Code or QR URL directly.';
    toast('Paste the Library Code or QR link directly in the box above.', 'warn');
    return;
  }
  try {
    const bmp = await createImageBitmap(file);
    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    const codes = await detector.detect(bmp);
    if (!codes.length) {
      statusEl.textContent = 'No QR code detected in that image.';
      toast('No QR code detected in the uploaded image.', 'err');
      return;
    }
    const parsed = parseQrPayload(codes[0].rawValue);
    if (parsed && parsed.lib && connectToLibrary(parsed.lib, parsed.book, false, parsed.action)) {
      closeModals();
    }
  } catch {
    toast('Failed to read QR code from image.', 'err');
  }
};

/* ==================== QR CODE VIEWER MODAL ==================== */
function openQrModal({ title, subtitle, codeText, shareUrl }) {
  currentQrPayload = { title, codeText, shareUrl };
  document.getElementById('qrModalTitle').textContent = title;
  document.getElementById('qrModalSubtitle').textContent = subtitle;
  document.getElementById('qrModalCanvas').innerHTML = window.SmartQR ? window.SmartQR.toSvg(shareUrl, 210) : '';
  document.getElementById('qrModalCodeText').textContent = codeText;
  document.getElementById('qrModalUrlText').textContent = shareUrl;
  openModal('qrModal');
}

function openLibraryQrModal(lib = db) {
  openQrModal({
    title: `📱 ${lib.name} QR`,
    subtitle: 'Readers and Admins can scan this QR or enter the Library Code to connect to this library.',
    codeText: lib.code,
    shareUrl: buildConnectUrl(lib.code)
  });
}

function openBookQrModal(book) {
  openQrModal({
    title: `📖 Borrow QR: ${book.name}`,
    subtitle: `Scan to connect to ${db.name} (${db.code}) and borrow "${book.name}".`,
    codeText: `${db.code} · Book #${book.id}`,
    shareUrl: buildConnectUrl(db.code, book.id)
  });
}

document.getElementById('qrCopyCodeBtn').onclick = async () => {
  if (!currentQrPayload) return;
  try {
    await navigator.clipboard.writeText(currentQrPayload.codeText);
    toast(`Copied code: ${currentQrPayload.codeText} 📋`);
  } catch {
    toast(`Code: ${currentQrPayload.codeText}`);
  }
};

document.getElementById('qrCopyLinkBtn').onclick = async () => {
  if (!currentQrPayload) return;
  try {
    await navigator.clipboard.writeText(currentQrPayload.shareUrl);
    toast('Copied QR connect link 📋');
  } catch {
    toast('Copy the link shown below the QR code.');
  }
};

document.getElementById('qrDownloadBtn').onclick = () => {
  if (!currentQrPayload || !window.SmartQR) return;
  const svg = window.SmartQR.toSvg(currentQrPayload.shareUrl, 320);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  a.download = `${currentQrPayload.codeText.replace(/[^a-z0-9-]+/gi, '_')}-qr.svg`;
  a.click();
  toast('QR code SVG downloaded ⬇');
};

/* ==================== ADMIN PORTAL ==================== */
function switchAdminTab(tab) {
  adminTab = tab;
  document.querySelectorAll('[data-admin-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.adminTab === tab);
  });
  document.getElementById('adminTabBooks').classList.toggle('hidden', tab !== 'books');
  document.getElementById('adminTabRequests').classList.toggle('hidden', tab !== 'requests');
  document.getElementById('adminTabOffers').classList.toggle('hidden', tab !== 'offers');
  document.getElementById('adminTabHistory').classList.toggle('hidden', tab !== 'history');
  document.getElementById('adminTabReaders').classList.toggle('hidden', tab !== 'readers');
  document.getElementById('adminTabLibrary').classList.toggle('hidden', tab !== 'library');
  renderAdminPortal();
}

document.querySelectorAll('[data-admin-tab]').forEach(b => {
  b.onclick = () => switchAdminTab(b.dataset.adminTab);
});

function renderAdminPortal() {
  const pendingCount = db.requests.filter(r => r.status === 'pending').length;
  const reqBadge = document.getElementById('adminReqBadge');
  reqBadge.textContent = pendingCount;
  reqBadge.classList.toggle('hidden', pendingCount === 0);

  const pendingOfferCount = db.bookOffers.filter(o => o.status === 'pending').length;
  const offerBadge = document.getElementById('adminOfferBadge');
  offerBadge.textContent = pendingOfferCount;
  offerBadge.classList.toggle('hidden', pendingOfferCount === 0);

  if (adminTab === 'books') {
    renderAdminStats();
    renderChart();
    renderAdminAlerts();
    renderChips();
    renderAdminBooks();
  } else if (adminTab === 'requests') {
    renderAdminRequestsTab();
  } else if (adminTab === 'offers') {
    renderAdminOffersTab();
  } else if (adminTab === 'history') {
    renderAdminHistory();
  } else if (adminTab === 'readers') {
    renderAdminReaders();
  } else if (adminTab === 'library') {
    renderAdminLibraryTab();
  }
}

function renderAdminOffersTab() {
  const f = document.getElementById('adminOfferFilter').value || 'pending';
  const box = document.getElementById('adminOffersList');
  box.innerHTML = '';

  const list = db.bookOffers
    .slice()
    .sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1) || b.id.localeCompare(a.id))
    .filter(o => {
      if (f === 'all') return true;
      if (f === 'donate' || f === 'sell') return o.type === f;
      return o.status === f;
    });

  if (!list.length) {
    box.innerHTML = `<div class="empty"><div class="big">🎁</div><p>No ${f === 'all' ? '' : f + ' '}book donation or sell offers right now.</p></div>`;
    return;
  }

  list.forEach(offer => {
    const isSell = offer.type === 'sell';
    const card = document.createElement('div');
    card.className = `req-card ${offer.status}`;
    const stCls = offer.status === 'accepted' ? 'accepted' : offer.status === 'rejected' ? 'rejected' : 'reqPending';
    const stTxt = offer.status === 'accepted' ? 'Accepted & Added to Library' : offer.status === 'rejected' ? 'Declined' : 'Pending Review';

    card.innerHTML = `
      <div style="flex:1;min-width:240px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <b>${esc(offer.bookName)}</b>
          <span class="status-pill ${offer.type}">${isSell ? `💰 Sell Offer · ${inr(offer.askingPrice)}` : '🎁 Free Donation'}</span>
          <span class="status-pill ${stCls}">${stTxt}</span>
        </div>
        <div class="muted" style="font-size:12.5px;line-height:1.55">
          Author: <b>${esc(offer.author)}</b> · Category: <b>${esc(offer.category)}</b> · Condition: <b>${esc(offer.condition)}</b> · ${isSell ? `Asking Price: <b>${inr(offer.askingPrice)}</b>` : `Est. Value: <b>${inr(offer.price)}</b>`}${offer.isbn ? ` · ISBN: ${esc(offer.isbn)}` : ''}<br>
          Contributor: <b>${esc(offer.contributorName)}</b>${offer.readerCode ? ` (${esc(offer.readerCode)})` : ''} · ${esc(offer.contributorPhone)} · ${esc(offer.contributorEmail)} · ${esc(offer.contributorAddress)}<br>
          Offer ID: ${esc(offer.id)} · Submitted: ${fmt(offer.submittedAt)}
          ${offer.notes ? `<br>Notes: <i>"${esc(offer.notes)}"</i>` : ''}
          ${offer.status === 'accepted' ? `<br>Accepted on ${fmt(offer.decidedAt)} · Added to Library Catalog (Book #${offer.addedBookId})` : ''}
          ${offer.status === 'rejected' ? `<br>Declined on ${fmt(offer.decidedAt)}` : ''}
        </div>
      </div>
      <div class="actions"></div>
    `;

    const actBox = card.querySelector('.actions');
    if (offer.status === 'pending') {
      const acceptBtn = document.createElement('button');
      acceptBtn.type = 'button';
      acceptBtn.className = 'btn ok sm';
      acceptBtn.textContent = isSell ? `✓ Buy (${inr(offer.askingPrice)}) & Add Book` : '✓ Accept Donation & Add Book';
      acceptBtn.onclick = () => acceptBookOffer(offer.id);

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'btn bad sm';
      rejectBtn.textContent = '✕ Decline';
      rejectBtn.onclick = () => rejectBookOffer(offer.id);

      actBox.append(acceptBtn, rejectBtn);
    }
    box.appendChild(card);
  });
}

function acceptBookOffer(offerId) {
  const offer = db.bookOffers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'pending') return;

  const newBook = {
    id: Date.now() + Math.floor(Math.random() * 100),
    name: offer.bookName,
    author: offer.author,
    price: offer.type === 'sell' ? offer.askingPrice : (offer.price || 0),
    category: offer.category,
    condition: offer.condition,
    isbn: offer.isbn || '',
    sourceType: offer.type,
    contributorName: offer.contributorName,
    offerId: offer.id,
    status: 'available',
    currentLoanId: null,
    readerId: null,
    member: null,
    issueDate: null,
    dueDate: null,
    returnDate: null
  };

  db.books.push(newBook);
  offer.status = 'accepted';
  offer.decidedAt = today();
  offer.decidedBy = db.admin.username;
  offer.addedBookId = newBook.id;

  db.adminNotifications.forEach(n => {
    if (n.offerId === offer.id) n.read = true;
  });

  const targetReader = offer.readerId
    ? db.readers.find(r => r.id === offer.readerId)
    : db.readers.find(r => r.email.toLowerCase() === offer.contributorEmail.toLowerCase());

  if (targetReader) {
    pushNotification({
      dedupeKey: `offer_accepted:${offer.id}`,
      readerId: targetReader.id,
      bookId: newBook.id,
      type: 'request_approved',
      title: `${offer.type === 'sell' ? 'Sell Offer' : 'Donation'} Accepted: ${offer.bookName}`,
      message: `Admin accepted your ${offer.type === 'sell' ? `sell offer (${inr(offer.askingPrice)})` : 'book donation'} for "${offer.bookName}" (${offer.id}) and added it to ${db.name}!`
    });
  }

  saveDb();
  renderHeader();
  renderAdminPortal();
  toast(`Accepted & added "${offer.bookName}" to ${db.name} catalog 🎉`);
}

function rejectBookOffer(offerId) {
  const offer = db.bookOffers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'pending') return;

  offer.status = 'rejected';
  offer.decidedAt = today();
  offer.decidedBy = db.admin.username;

  db.adminNotifications.forEach(n => {
    if (n.offerId === offer.id) n.read = true;
  });

  const targetReader = offer.readerId
    ? db.readers.find(r => r.id === offer.readerId)
    : db.readers.find(r => r.email.toLowerCase() === offer.contributorEmail.toLowerCase());

  if (targetReader) {
    pushNotification({
      dedupeKey: `offer_rejected:${offer.id}`,
      readerId: targetReader.id,
      type: 'request_rejected',
      title: `${offer.type === 'sell' ? 'Sell Offer' : 'Donation'} Declined: ${offer.bookName}`,
      message: `Your ${offer.type === 'sell' ? 'sell offer' : 'donation'} (${offer.id}) for "${offer.bookName}" was declined by ${db.name} admin.`
    });
  }

  saveDb();
  renderHeader();
  renderAdminPortal();
  toast(`Declined offer ${offer.id}.`, 'warn');
}

document.getElementById('adminOfferFilter').onchange = renderAdminOffersTab;

function renderAdminRequestsTab() {
  const f = document.getElementById('adminReqFilter').value || 'pending';
  const reqBox = document.getElementById('adminRequestsList');
  reqBox.innerHTML = '';

  const list = db.requests
    .slice()
    .sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1) || (b.requestedAt || '').localeCompare(a.requestedAt || '') || b.id.localeCompare(a.id))
    .filter(r => f === 'all' || r.status === f);

  if (!list.length) {
    reqBox.innerHTML = `<div class="empty"><div class="big">📩</div><p>No ${f === 'all' ? '' : f + ' '}book requests right now.</p></div>`;
  } else {
    list.forEach(req => {
      const book = db.books.find(b => b.id === req.bookId);
      const bookAvail = book && book.status === 'available';
      const card = document.createElement('div');
      card.className = `req-card ${req.status}`;
      const pillCls = req.status === 'approved' ? 'approved' : req.status === 'rejected' ? 'rejected' : 'reqPending';
      const pillText = req.status === 'approved' ? 'Approved & Issued' : req.status === 'rejected' ? 'Rejected' : 'Pending Approval';

      card.innerHTML = `
        <div style="flex:1;min-width:220px">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
            <b>${esc(req.bookName)}</b>
            <span class="status-pill ${pillCls}">${pillText}</span>
          </div>
          <div class="muted" style="font-size:12.5px;line-height:1.5">
            Reader: <b>${esc(req.readerName)}</b> (${esc(req.readerCode)}) · ${esc(req.readerPhone)} · ${esc(req.readerEmail)}<br>
            Requested: <b>${fmt(req.requestedAt)}</b> for <b>${req.requestedDays} day(s)</b> · Request ID: ${esc(req.id)}
            ${req.requestNote ? `<br>Note: <i>"${esc(req.requestNote)}"</i>` : ''}
            ${req.status === 'approved' && req.loanId ? `<br>Issued as Loan <b>${esc(req.loanId)}</b> on ${fmt(req.decidedAt)}` : ''}
            ${req.status === 'rejected' ? `<br>Declined on ${fmt(req.decidedAt)}` : ''}
          </div>
        </div>
        <div class="actions"></div>
      `;
      const actBox = card.querySelector('.actions');
      if (req.status === 'pending') {
        const acceptBtn = document.createElement('button');
        acceptBtn.type = 'button';
        acceptBtn.className = 'btn ok sm';
        acceptBtn.textContent = bookAvail ? '✓ Accept & Issue' : 'Book Unavailable';
        acceptBtn.disabled = !bookAvail;
        if (!bookAvail) acceptBtn.style.opacity = '.55';
        acceptBtn.onclick = () => approveBookRequest(req.id);

        const rejectBtn = document.createElement('button');
        rejectBtn.type = 'button';
        rejectBtn.className = 'btn bad sm';
        rejectBtn.textContent = '✕ Reject';
        rejectBtn.onclick = () => rejectBookRequest(req.id);

        actBox.append(acceptBtn, rejectBtn);
      }
      reqBox.appendChild(card);
    });
  }

  const notifBox = document.getElementById('adminNotificationsList');
  notifBox.innerHTML = '';
  if (!db.adminNotifications.length) {
    notifBox.innerHTML = '<div class="empty"><div class="big">🔕</div><p>No admin notifications yet.</p></div>';
    return;
  }
  db.adminNotifications.forEach(n => {
    const item = document.createElement('div');
    item.className = `notif-item ${n.type || 'request'} ${n.read ? '' : 'unread'}`;
    item.innerHTML = `
      <div>
        <h4>${n.read ? '' : '● '}${esc(n.title)}</h4>
        <p>${esc(n.message)}</p>
        <small>${fmt(n.createdAt)} · ${esc(n.requestId || '')}</small>
      </div>
      <div>
        ${n.read ? '<span class="muted" style="font-size:12px">Read</span>' : `<button type="button" class="btn ghost sm" data-read>Mark Read</button>`}
      </div>
    `;
    item.querySelector('[data-read]')?.addEventListener('click', () => {
      n.read = true;
      saveDb();
      renderHeader();
      renderAdminRequestsTab();
    });
    notifBox.appendChild(item);
  });
}

function approveBookRequest(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req || req.status !== 'pending') return;
  const book = db.books.find(b => b.id === req.bookId);
  const reader = db.readers.find(r => r.id === req.readerId);
  if (!book || book.status !== 'available') {
    toast('This book is no longer available to issue.', 'err');
    return;
  }
  if (!reader) {
    toast('Reader account not found.', 'err');
    return;
  }

  const issueDate = today();
  const loanDays = Math.max(1, Math.min(60, Number(req.requestedDays) || 14));
  const dueDate = addDays(issueDate, loanDays);
  const loanId = nextLoanId();

  const loan = {
    id: loanId,
    bookId: book.id,
    bookName: book.name,
    author: book.author,
    category: book.category,
    price: book.price,
    readerId: reader.id,
    readerName: reader.name,
    readerCode: reader.readerCode,
    readerPhone: reader.phone,
    readerEmail: reader.email,
    issueDate,
    dueDate,
    loanDays,
    returnDate: null,
    returnNotes: '',
    status: 'borrowed',
    renewals: [],
    finePerDay: FINE_PER_DAY,
    lateDays: 0,
    fineAmount: 0,
    fineStatus: 'none',
    finePaidDate: null,
    issuedBy: `${db.admin.username} (approved ${req.id})`
  };

  db.loans.push(loan);
  Object.assign(book, {
    status: 'issued',
    currentLoanId: loanId,
    readerId: reader.id,
    member: reader.name,
    issueDate,
    dueDate,
    returnDate: null
  });

  Object.assign(req, {
    status: 'approved',
    decidedAt: issueDate,
    decidedBy: db.admin.username,
    loanId
  });

  db.adminNotifications.forEach(n => {
    if (n.requestId === req.id) n.read = true;
  });

  pushNotification({
    dedupeKey: `req_approved:${req.id}`,
    readerId: reader.id,
    loanId,
    bookId: book.id,
    type: 'request_approved',
    title: `Request Approved: ${book.name}`,
    message: `Good news! Admin accepted your request (${req.id}) for "${book.name}". It is now in your Currently Borrowed list. Due date: ${fmt(dueDate)}.`
  });

  syncNotifications(reader.id);
  saveDb();
  renderHeader();
  renderAdminPortal();
  toast(`Accepted request & issued "${book.name}" to ${reader.name} ✅`);
}

function rejectBookRequest(reqId) {
  const req = db.requests.find(r => r.id === reqId);
  if (!req || req.status !== 'pending') return;

  req.status = 'rejected';
  req.decidedAt = today();
  req.decidedBy = db.admin.username;

  db.adminNotifications.forEach(n => {
    if (n.requestId === req.id) n.read = true;
  });

  pushNotification({
    dedupeKey: `req_rejected:${req.id}`,
    readerId: req.readerId,
    bookId: req.bookId,
    type: 'request_rejected',
    title: `Request Declined: ${req.bookName}`,
    message: `Your borrow request (${req.id}) for "${req.bookName}" was declined by the library admin.`
  });

  saveDb();
  renderHeader();
  renderAdminPortal();
  toast(`Declined request ${req.id} for "${req.bookName}".`, 'warn');
}

document.getElementById('adminMarkNotifsReadBtn').onclick = () => {
  db.adminNotifications.forEach(n => { n.read = true; });
  saveDb();
  renderHeader();
  renderAdminRequestsTab();
  toast('All admin notifications marked read ✓');
};

document.getElementById('adminReqFilter').onchange = renderAdminRequestsTab;

function renderAdminLibraryTab() {
  const showcase = document.getElementById('adminQrShowcase');
  const shareUrl = buildConnectUrl(db.code);
  const svg = window.SmartQR ? window.SmartQR.toSvg(shareUrl, 190) : '';
  showcase.innerHTML = `
    <div class="qr-frame">${svg}</div>
    <div class="qr-details">
      <div class="field" style="margin-bottom:4px">
        <label>Library Name</label>
        <div class="input-action-row">
          <input id="editLibNameInput" value="${esc(db.name)}">
          <button type="button" class="btn ok sm" id="saveLibNameBtn">Save</button>
        </div>
      </div>
      <div>
        <small class="muted" style="display:block">Unique Library Code</small>
        <span class="code-pill">${esc(db.code)}</span>
      </div>
      <div class="muted" style="font-size:12px;word-break:break-all">QR URL: ${esc(shareUrl)}</div>
      <div class="actions">
        <button type="button" class="btn ghost sm" id="libCopyCodeBtn">Copy Code</button>
        <button type="button" class="btn ghost sm" id="libCopyUrlBtn">Copy QR Link</button>
        <button type="button" class="btn ghost sm" id="libDonateQrBtn">🎁 Donate/Sell QR</button>
        <button type="button" class="btn sm" id="libDownloadQrBtn">⬇ Download QR</button>
        <button type="button" class="btn warn sm" id="libRegenCodeBtn">🔄 Regenerate Code</button>
      </div>
    </div>
  `;

  document.getElementById('saveLibNameBtn').onclick = () => {
    const nm = document.getElementById('editLibNameInput').value.trim();
    if (!nm) return;
    db.name = nm;
    saveDb();
    renderHeader();
    renderAdminLibraryTab();
    toast('Library name updated ✅');
  };
  document.getElementById('libCopyCodeBtn').onclick = async () => {
    try { await navigator.clipboard.writeText(db.code); toast(`Copied ${db.code} 📋`); } catch { toast(db.code); }
  };
  document.getElementById('libCopyUrlBtn').onclick = async () => {
    try { await navigator.clipboard.writeText(shareUrl); toast('Copied QR link 📋'); } catch { toast('Link ready.'); }
  };
  document.getElementById('libDonateQrBtn').onclick = () => {
    openQrModal({
      title: `🎁 Donate / Sell QR — ${db.name}`,
      subtitle: 'Anyone scanning this QR connects to this library and goes straight to the Donate / Sell Book portal.',
      codeText: db.code,
      shareUrl: buildConnectUrl(db.code, null, 'donate')
    });
  };
  document.getElementById('libDownloadQrBtn').onclick = () => {
    if (!window.SmartQR) return;
    const dlSvg = window.SmartQR.toSvg(shareUrl, 320);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([dlSvg], { type: 'image/svg+xml' }));
    a.download = `${db.code}-library-qr.svg`;
    a.click();
    toast('Library QR downloaded ⬇');
  };
  document.getElementById('libRegenCodeBtn').onclick = () => {
    if (!confirm('Regenerate a new unique Library Code? Old printed QR codes for this library will stop matching.')) return;
    const newCode = generateUniqueLibraryCode(store.libraries);
    db.code = newCode;
    store.activeLibraryCode = newCode;
    if (session) saveSession({ ...session, libraryCode: newCode });
    saveDb();
    renderHeader();
    renderAdminLibraryTab();
    toast(`New Library Code generated: ${newCode} 🔄`);
  };

  const grid = document.getElementById('allLibrariesGrid');
  grid.innerHTML = '';
  store.libraries.forEach(lib => {
    const isCur = lib.code === db.code;
    const card = document.createElement('div');
    card.className = 'reader-card';
    card.innerHTML = `
      <div class="reader-head">
        <div>
          <h4>${esc(lib.name)}</h4>
          <small class="muted">Created ${fmt(lib.createdAt)}</small>
        </div>
        <span class="reader-code">${esc(lib.code)}</span>
      </div>
      <div class="meta" style="margin:0">
        <div><small>Books</small><b>${lib.books.length}</b></div>
        <div><small>Readers</small><b>${lib.readers.length}</b></div>
        <div><small>Total Loans</small><b>${lib.loans.length}</b></div>
        <div><small>Status</small><b>${isCur ? 'Connected' : 'Ready'}</b></div>
      </div>
      <div class="actions">
        <button type="button" class="btn ghost sm" data-qr>📱 View QR</button>
        ${isCur ? '' : `<button type="button" class="btn ok sm" data-switch>Connect</button>`}
      </div>
    `;
    card.querySelector('[data-qr]').onclick = () => openLibraryQrModal(lib);
    card.querySelector('[data-switch]')?.addEventListener('click', () => connectToLibrary(lib.code));
    grid.appendChild(card);
  });
}

document.getElementById('openConnectFromAdminBtn').onclick = openConnectLibraryModal;

document.getElementById('createLibraryForm').onsubmit = e => {
  e.preventDefault();
  const name = document.getElementById('newLibName').value.trim();
  const username = document.getElementById('newLibAdminUser').value.trim() || 'admin';
  const password = document.getElementById('newLibAdminPass').value || 'admin123';
  const code = generateUniqueLibraryCode(store.libraries);
  const newLib = {
    code,
    name,
    createdAt: today(),
    admin: { username, password },
    readers: [],
    books: [],
    loans: [],
    requests: [],
    bookOffers: [],
    notifications: [],
    adminNotifications: []
  };
  store.libraries.push(newLib);
  store.activeLibraryCode = code;
  db = newLib;
  saveSession({ role: 'admin', libraryCode: code });
  saveDb();
  e.target.reset();
  document.getElementById('newLibAdminUser').value = 'admin';
  document.getElementById('newLibAdminPass').value = 'admin123';
  renderApp();
  switchAdminTab('library');
  toast(`Created "${name}" with unique code ${code} 🎉`);
};

function renderAdminStats() {
  const total = db.books.length;
  const avail = db.books.filter(b => b.status === 'available').length;
  const issued = db.books.filter(b => b.status === 'issued' && bookState(b) !== 'overdue').length;
  const over = db.books.filter(b => bookState(b) === 'overdue').length;
  const activeFines = db.books.reduce((s, b) => s + bookFineOf(b), 0);

  const items = [
    ['s1', 'Total Books', '📚', total, ''],
    ['s2', 'Available', '✅', avail, ''],
    ['s3', 'Issued', '📤', issued, ''],
    ['s4', 'Overdue', '⚠️', over, ''],
    ['s4', 'Active Fines', '💰', activeFines, '₹']
  ];
  const box = document.getElementById('stats');
  box.innerHTML = '';
  items.forEach(([c, l, i, v, p]) => {
    const d = document.createElement('div');
    d.className = 'stat ' + c;
    d.innerHTML = `<div class="lbl"><span>${l}</span><span>${i}</span></div><div class="val">0</div>`;
    box.appendChild(d);
    countUp(d.querySelector('.val'), v, p);
  });
}

function renderChart() {
  const cats = {};
  db.books.forEach(b => { cats[b.category] = (cats[b.category] || 0) + 1; });
  const max = Math.max(1, ...Object.values(cats));
  const box = document.getElementById('chart');
  box.innerHTML = '';
  if (!Object.keys(cats).length) {
    box.innerHTML = '<div class="muted" style="font-size:13px">No books in this library yet. Click "+ Add Book" to add your first book.</div>';
    return;
  }
  Object.entries(cats).forEach(([c, n]) => {
    const r = document.createElement('div');
    r.className = 'bar-row';
    r.innerHTML = `<span class="n">${ICONS[c] || '📕'} ${esc(c)}</span><div class="bar"><i></i></div><b>${n}</b>`;
    box.appendChild(r);
    setTimeout(() => { r.querySelector('i').style.width = (n / max * 100) + '%'; }, 60);
  });
}

function renderAdminAlerts() {
  const box = document.getElementById('alerts');
  box.innerHTML = '';
  const pendingReqs = db.requests.filter(r => r.status === 'pending');
  const pendingOffers = db.bookOffers.filter(o => o.status === 'pending');
  const list = db.books
    .filter(b => b.status === 'issued')
    .map(b => ({ b, left: diffDays(b.dueDate, today()) }))
    .filter(x => x.left <= 2)
    .sort((a, b) => a.left - b.left);

  if (!pendingReqs.length && !pendingOffers.length && !list.length) {
    box.innerHTML = '<div class="alert none">🎉 All good! No pending requests, offers, overdue, or ≤2-day due books.</div>';
    return;
  }
  pendingReqs.forEach(req => {
    const d = document.createElement('div');
    d.className = 'alert';
    d.innerHTML = `📩 <b>Request:</b> ${esc(req.readerName)} (${esc(req.readerCode)}) requested <b>${esc(req.bookName)}</b> (${req.requestedDays}d) <button type="button" class="btn ok sm" style="margin-left:6px;padding:3px 8px" data-review>Review</button>`;
    d.querySelector('[data-review]').onclick = () => switchAdminTab('requests');
    box.appendChild(d);
  });
  pendingOffers.forEach(o => {
    const d = document.createElement('div');
    d.className = 'alert';
    d.innerHTML = `${o.type === 'sell' ? '💰 <b>Sell Offer:</b>' : '🎁 <b>Donation:</b>'} ${esc(o.contributorName)} offered <b>${esc(o.bookName)}</b>${o.type === 'sell' ? ` (${inr(o.askingPrice)})` : ''} <button type="button" class="btn ok sm" style="margin-left:6px;padding:3px 8px" data-review-offer>Review</button>`;
    d.querySelector('[data-review-offer]').onclick = () => switchAdminTab('offers');
    box.appendChild(d);
  });
  list.forEach(({ b, left }) => {
    const d = document.createElement('div');
    d.className = 'alert' + (left < 0 ? ' over' : '');
    d.innerHTML = left < 0
      ? `<b>${esc(b.name)}</b> overdue by ${-left} day(s) — ${esc(b.member)}. Fine: ${inr(-left * FINE_PER_DAY)}`
      : `<b>${esc(b.name)}</b> due ${left === 0 ? 'today' : 'in ' + left + ' day(s)'} — ${esc(b.member)} (2-day alert sent)`;
    box.appendChild(d);
  });
}

function renderChips() {
  const cats = ['All', 'Available', 'Issued', 'Due ≤ 2d', 'Overdue', ...new Set(db.books.map(b => b.category))];
  const box = document.getElementById('chips');
  box.innerHTML = '';
  cats.forEach(c => {
    const s = document.createElement('span');
    s.className = 'chip' + (c === filter ? ' active' : '');
    s.textContent = c;
    s.onclick = () => { filter = c; renderChips(); renderAdminBooks(); };
    box.appendChild(s);
  });
}

function renderAdminBooks() {
  const q = document.getElementById('search').value.toLowerCase().trim();
  const sort = document.getElementById('sort').value;
  const list = db.books.filter(b => {
    const st = bookState(b);
    const reader = b.readerId ? db.readers.find(r => r.id === b.readerId) : null;
    const okF =
      filter === 'All' ||
      b.category === filter ||
      (filter === 'Available' && st === 'available') ||
      (filter === 'Issued' && (st === 'issued' || st === 'dueSoon')) ||
      (filter === 'Due ≤ 2d' && st === 'dueSoon') ||
      (filter === 'Overdue' && st === 'overdue');
    const okQ =
      !q ||
      [b.name, b.author, b.category, b.member || '', reader?.readerCode || '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    return okF && okQ;
  });

  list.sort((a, b) => {
    switch (sort) {
      case 'author': return a.author.localeCompare(b.author);
      case 'priceHigh': return b.price - a.price;
      case 'priceLow': return a.price - b.price;
      case 'due': return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      default: return a.name.localeCompare(b.name);
    }
  });

  const box = document.getElementById('books');
  box.innerHTML = '';
  if (!list.length) {
    box.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="big">📭</div><p>No books found. Try a different search or add a new book.</p></div>';
    return;
  }

  list.forEach((b, i) => {
    const st = bookState(b);
    const [c1, c2] = colorOf(b.id);
    const fine = bookFineOf(b);
    const reader = b.readerId ? db.readers.find(r => r.id === b.readerId) : null;
    let pct = 0;
    if (b.status === 'issued') {
      const total = diffDays(b.dueDate, b.issueDate) || 1;
      pct = Math.min(100, Math.max(0, (diffDays(today(), b.issueDate) / total) * 100));
    }
    const badgeLabel = st === 'overdue' ? 'OVERDUE' : st === 'dueSoon' ? 'DUE ≤ 2D' : st === 'issued' ? 'ISSUED' : 'AVAILABLE';

    const el = document.createElement('div');
    el.className = 'book';
    el.style.animationDelay = (i * 0.04) + 's';
    el.style.setProperty('--c', c1);
    el.style.setProperty('--c1', c1);
    el.style.setProperty('--c2', c2);
    el.innerHTML = `
      <span class="badge ${st}">${badgeLabel}</span>
      <div class="top">
        <div class="cover">${ICONS[b.category] || '📕'}</div>
        <div>
          <h4>${esc(b.name)}</h4>
          <div class="au">by ${esc(b.author)}</div>
          <span class="tag">${esc(b.category)}</span>
        </div>
      </div>
      <div class="meta">
        <div><small>Price</small><b>${inr(b.price)}</b></div>
        <div><small>Reader</small><b>${b.member ? `${esc(b.member)}${reader ? ` (${esc(reader.readerCode)})` : ''}` : '—'}</b></div>
        <div><small>Borrowed Date</small><b>${fmt(b.issueDate)}</b></div>
        <div><small>${b.status === 'issued' ? 'Due Date' : 'Last Returned'}</small><b>${b.status === 'issued' ? fmt(b.dueDate) : fmt(b.returnDate)}</b></div>
      </div>
      ${b.status === 'issued' ? `<div class="progress"><i style="width:${pct}%;background:${st === 'overdue' ? 'var(--bad)' : st === 'dueSoon' || pct > 75 ? 'var(--warn)' : 'var(--ok)'}"></i></div>` : ''}
      ${fine ? `<div class="alert over" style="margin-bottom:10px">Accruing late fine: <b>${inr(fine)}</b></div>` : ''}
      <div class="actions">
        ${b.status === 'available'
          ? `<button class="btn ok sm" data-act="issue">Issue</button>`
          : `<button class="btn sm" data-act="return">Return</button><button class="btn ghost sm" data-act="renew">Renew +7d</button>`}
        <button class="btn ghost sm" data-act="qr">📱 QR</button>
        <button class="btn ghost sm" data-act="edit">Edit</button>
        <button class="btn bad sm" data-act="delete">Delete</button>
      </div>`;

    el.querySelector('[data-act="issue"]')?.addEventListener('click', () => openIssueModal(b.id));
    el.querySelector('[data-act="return"]')?.addEventListener('click', () => openReturnModal(b.id));
    el.querySelector('[data-act="renew"]')?.addEventListener('click', () => renewBook(b.id));
    el.querySelector('[data-act="qr"]').addEventListener('click', () => openBookQrModal(b));
    el.querySelector('[data-act="edit"]').addEventListener('click', () => openEditBookModal(b.id));
    el.querySelector('[data-act="delete"]').addEventListener('click', () => deleteBook(b.id));
    box.appendChild(el);
  });
}

function renderAdminHistory() {
  const q = document.getElementById('historySearch').value.toLowerCase().trim();
  const f = document.getElementById('historyFilter').value;

  const totalLoans = db.loans.length;
  const activeLoans = db.loans.filter(l => l.status === 'borrowed').length;
  const returnedLoans = db.loans.filter(l => l.status === 'returned').length;
  let totalFines = 0;
  let unpaidFines = 0;
  db.loans.forEach(l => {
    const ef = loanEffectiveFine(l);
    totalFines += ef.fineAmount;
    if (ef.fineStatus === 'pending') unpaidFines += ef.fineAmount;
  });

  const statsBox = document.getElementById('adminHistoryStats');
  statsBox.innerHTML = `
    <div class="stat s1"><div class="lbl"><span>Total Borrowed Records</span><span>📜</span></div><div class="val">${totalLoans}</div></div>
    <div class="stat s3"><div class="lbl"><span>Currently Borrowed</span><span>📤</span></div><div class="val">${activeLoans}</div></div>
    <div class="stat s2"><div class="lbl"><span>Returned (Given Back)</span><span>✅</span></div><div class="val">${returnedLoans}</div></div>
    <div class="stat s4"><div class="lbl"><span>Total Fines Recorded</span><span>💰</span></div><div class="val">${inr(totalFines)}</div><div class="sub">Unpaid: ${inr(unpaidFines)}</div></div>
  `;

  const rows = db.loans
    .slice()
    .sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || '') || b.id.localeCompare(a.id))
    .filter(l => {
      const ef = loanEffectiveFine(l);
      const left = l.status === 'borrowed' ? diffDays(l.dueDate, today()) : 999;
      const okFilter =
        f === 'all' ||
        (f === 'borrowed' && l.status === 'borrowed') ||
        (f === 'dueSoon' && l.status === 'borrowed' && left >= 0 && left <= 2) ||
        (f === 'overdue' && l.status === 'borrowed' && left < 0) ||
        (f === 'returned' && l.status === 'returned') ||
        (f === 'withFine' && ef.fineAmount > 0) ||
        (f === 'unpaidFine' && ef.fineStatus === 'pending');
      const okQ =
        !q ||
        [l.id, l.bookName, l.author, l.readerName, l.readerCode, l.readerEmail, l.readerPhone, l.returnNotes]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return okFilter && okQ;
    });

  const tbody = document.getElementById('adminHistoryBody');
  tbody.innerHTML = '';
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:30px">No circulation records match this filter.</td></tr>';
    return;
  }

  rows.forEach(l => {
    const ef = loanEffectiveFine(l);
    const left = l.status === 'borrowed' ? diffDays(l.dueDate, today()) : null;
    let statusHtml = '<span class="status-pill returned">Returned</span>';
    if (l.status === 'borrowed') {
      if (left < 0) statusHtml = `<span class="status-pill overdue">Overdue (${-left}d)</span>`;
      else if (left <= 2) statusHtml = `<span class="status-pill dueSoon">Due in ${left}d</span>`;
      else statusHtml = `<span class="status-pill borrowed">Borrowed (${left}d left)</span>`;
    }

    let fineHtml = '<span class="muted">₹0 (None)</span>';
    if (ef.fineAmount > 0) {
      fineHtml = `<b>${inr(ef.fineAmount)}</b> (${ef.lateDays}d)<br><span class="status-pill ${ef.fineStatus === 'paid' ? 'paid' : 'pending'}">${ef.fineStatus === 'paid' ? 'Paid' : 'Pending'}</span>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><b>${esc(l.id)}</b></td>
      <td><b>${esc(l.bookName)}</b><br><small class="muted">${esc(l.author)} · ${esc(l.category)} · ${inr(l.price)}</small></td>
      <td><b>${esc(l.readerName)}</b> <small class="muted">(${esc(l.readerCode)})</small><br><small class="muted">${esc(l.readerPhone)} · ${esc(l.readerEmail)}</small></td>
      <td>${fmt(l.issueDate)}<br><small class="muted">${l.loanDays} days</small></td>
      <td>${fmt(l.dueDate)}</td>
      <td>${l.returnDate ? `${fmt(l.returnDate)}${l.returnNotes ? `<br><small class="muted">${esc(l.returnNotes)}</small>` : ''}` : '<span class="muted">Not yet returned</span>'}</td>
      <td>${statusHtml}</td>
      <td>${fineHtml}</td>
      <td></td>
    `;

    const actCell = tr.lastElementChild;
    if (l.status === 'borrowed') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn sm';
      btn.textContent = 'Return';
      btn.onclick = () => openReturnModal(l.bookId);
      actCell.appendChild(btn);
    } else if (ef.fineAmount > 0 && ef.fineStatus === 'pending') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ok sm';
      btn.textContent = 'Mark Paid';
      btn.onclick = () => markLoanFinePaid(l.id);
      actCell.appendChild(btn);
    } else {
      actCell.innerHTML = '<span class="muted">—</span>';
    }
    tbody.appendChild(tr);
  });
}

function markLoanFinePaid(loanId) {
  const loan = db.loans.find(l => l.id === loanId);
  if (!loan) return;
  loan.fineStatus = 'paid';
  loan.finePaidDate = today();
  saveDb();
  renderAdminPortal();
  toast(`Fine of ${inr(loan.fineAmount)} marked paid for ${loan.readerName} ✅`);
}

function renderAdminReaders() {
  const q = document.getElementById('readerSearch').value.toLowerCase().trim();
  const grid = document.getElementById('adminReadersGrid');
  grid.innerHTML = '';

  const list = db.readers.filter(r =>
    !q || [r.readerCode, r.name, r.email, r.phone, r.address].join(' ').toLowerCase().includes(q)
  );

  if (!list.length) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="big">👥</div><p>No readers found.</p></div>';
    return;
  }

  list.forEach(r => {
    const st = getReaderStats(r.id);
    const card = document.createElement('div');
    card.className = 'reader-card';
    card.innerHTML = `
      <div class="reader-head">
        <div>
          <h4>${esc(r.name)}</h4>
          <small class="muted">Since ${fmt(r.createdAt)}</small>
        </div>
        <span class="reader-code">${esc(r.readerCode)}</span>
      </div>
      <div class="meta" style="margin:0">
        <div><small>Email</small><b>${esc(r.email)}</b></div>
        <div><small>Phone</small><b>${esc(r.phone)}</b></div>
        <div><small>Dept / Address</small><b>${esc(r.address)}</b></div>
        <div><small>Portal PIN</small><b>${esc(r.pin)}</b></div>
        <div><small>Active / Total Loans</small><b>${st.activeCount} / ${st.totalLoans}</b></div>
        <div><small>Total Fines (Unpaid)</small><b>${inr(st.totalFineEver)} (${inr(st.unpaidFine)})</b></div>
      </div>
      <div class="actions">
        <button type="button" class="btn ghost sm" data-act="editReader">Edit Details</button>
        ${st.unpaidFine > 0 ? `<button type="button" class="btn ok sm" data-act="settleFines">Settle Returned Fines</button>` : ''}
      </div>
    `;
    card.querySelector('[data-act="editReader"]').onclick = () => openReaderModal(r.id);
    card.querySelector('[data-act="settleFines"]')?.addEventListener('click', () => {
      let settled = 0;
      db.loans.forEach(l => {
        if (l.readerId === r.id && l.status === 'returned' && l.fineStatus === 'pending' && l.fineAmount > 0) {
          l.fineStatus = 'paid';
          l.finePaidDate = today();
          settled += l.fineAmount;
        }
      });
      if (settled > 0) {
        saveDb();
        renderAdminReaders();
        toast(`Settled ${inr(settled)} in returned fines for ${r.name} ✅`);
      } else {
        toast('Active overdue fines are settled upon book return.', 'warn');
      }
    });
    grid.appendChild(card);
  });
}

/* ==================== READER PORTAL ==================== */
function switchReaderTab(tab) {
  readerTab = tab;
  document.querySelectorAll('[data-reader-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.readerTab === tab);
  });
  document.getElementById('readerTabBorrowed').classList.toggle('hidden', tab !== 'borrowed');
  document.getElementById('readerTabHistory').classList.toggle('hidden', tab !== 'history');
  document.getElementById('readerTabNotifications').classList.toggle('hidden', tab !== 'notifications');
  document.getElementById('readerTabProfile').classList.toggle('hidden', tab !== 'profile');
  document.getElementById('readerTabCatalog').classList.toggle('hidden', tab !== 'catalog');
  document.getElementById('readerTabDonate').classList.toggle('hidden', tab !== 'donate');
  renderReaderPortal();
}

document.querySelectorAll('[data-reader-tab]').forEach(b => {
  b.onclick = () => switchReaderTab(b.dataset.readerTab);
});

function renderReaderPortal() {
  const reader = getActiveReader();
  if (!reader) return;

  const st = getReaderStats(reader.id);
  const unreadCount = db.notifications.filter(n => n.readerId === reader.id && !n.read).length;

  const badge = document.getElementById('notifTabBadge');
  badge.textContent = unreadCount;
  badge.classList.toggle('hidden', unreadCount === 0);

  renderReaderDueBanner(reader);
  renderReaderStats(reader, st);

  if (readerTab === 'borrowed') renderReaderBorrowed(reader);
  else if (readerTab === 'history') renderReaderHistory(reader, st);
  else if (readerTab === 'notifications') renderReaderNotifications(reader);
  else if (readerTab === 'profile') renderReaderProfile(reader, st);
  else if (readerTab === 'catalog') renderReaderCatalog();
  else if (readerTab === 'donate') renderReaderDonateTab(reader);
}

function renderReaderDonateTab(reader) {
  document.getElementById('rdLibTitle').textContent = db.name;
  document.getElementById('rdLibInfo').innerHTML = `🏛️ Connected Library: <b>${esc(db.name)}</b> (<b>${esc(db.code)}</b>) · Submitting as <b>${esc(reader.name)}</b> (${esc(reader.readerCode)})`;

  const box = document.getElementById('readerOffersList');
  box.innerHTML = '';
  const mine = db.bookOffers
    .filter(o => o.readerId === reader.id || o.contributorEmail.toLowerCase() === reader.email.toLowerCase())
    .slice()
    .sort((a, b) => b.id.localeCompare(a.id));

  if (!mine.length) {
    box.innerHTML = '<div class="empty"><div class="big">🎁</div><p>No book donations or sell offers submitted yet.</p></div>';
    return;
  }

  mine.forEach(o => {
    const stCls = o.status === 'accepted' ? 'accepted' : o.status === 'rejected' ? 'rejected' : 'reqPending';
    const stTxt = o.status === 'accepted' ? 'Accepted & Added to Library' : o.status === 'rejected' ? 'Declined' : 'Pending Review';
    const item = document.createElement('div');
    item.className = `req-card ${o.status}`;
    item.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
          <b>${esc(o.bookName)}</b>
          <span class="status-pill ${o.type}">${o.type === 'sell' ? `💰 Sell · ${inr(o.askingPrice)}` : '🎁 Donation'}</span>
          <span class="status-pill ${stCls}">${stTxt}</span>
        </div>
        <div class="muted" style="font-size:12px">
          by ${esc(o.author)} · ${esc(o.category)} · Condition: ${esc(o.condition)} · Offer ${esc(o.id)} · ${fmt(o.submittedAt)}
        </div>
      </div>
    `;
    box.appendChild(item);
  });
}

document.getElementById('roType').onchange = e => {
  const isSell = e.target.value === 'sell';
  document.getElementById('roPriceLabel').textContent = isSell ? 'Asking Sell Price (₹)' : 'Estimated Value (₹)';
  if (isSell && document.getElementById('roPrice').value === '0') {
    document.getElementById('roPrice').value = '';
  }
};

document.getElementById('readerOfferForm').onsubmit = e => {
  e.preventDefault();
  const reader = getActiveReader();
  if (!reader) return;
  const type = document.getElementById('roType').value;
  const price = +document.getElementById('roPrice').value || 0;
  if (type === 'sell' && price <= 0) {
    toast('Enter an asking sell price greater than ₹0.', 'err');
    return;
  }
  const offer = submitBookOffer({
    type,
    condition: document.getElementById('roCondition').value,
    bookName: document.getElementById('roTitle').value.trim(),
    author: document.getElementById('roAuthor').value.trim(),
    category: document.getElementById('roCategory').value,
    price,
    isbn: document.getElementById('roIsbn').value.trim(),
    notes: document.getElementById('roNote').value.trim(),
    contributorName: reader.name,
    contributorEmail: reader.email,
    contributorPhone: reader.phone,
    contributorAddress: reader.address,
    readerId: reader.id,
    readerCode: reader.readerCode
  });
  e.target.reset();
  document.getElementById('roPrice').value = '0';
  document.getElementById('roPriceLabel').textContent = 'Estimated Value (₹)';
  renderReaderDonateTab(reader);
  toast(`Submitted "${offer.bookName}" (${offer.id}) to ${db.name} Admin 🎁`);
};

function renderReaderDueBanner(reader) {
  const box = document.getElementById('readerDueBanner');
  const activeLoans = db.loans.filter(l => l.readerId === reader.id && l.status === 'borrowed');
  const dueSoon = activeLoans
    .map(l => ({ l, left: diffDays(l.dueDate, today()) }))
    .filter(x => x.left <= 2)
    .sort((a, b) => a.left - b.left);

  if (!dueSoon.length) {
    box.innerHTML = '';
    return;
  }

  const hasOverdue = dueSoon.some(x => x.left < 0);
  const lines = dueSoon.map(({ l, left }) => {
    if (left < 0) return `• <b>${esc(l.bookName)}</b> is overdue by <b>${-left} day(s)</b> (Fine: <b>${inr(-left * (l.finePerDay || FINE_PER_DAY))}</b>)`;
    if (left === 0) return `• <b>${esc(l.bookName)}</b> is <b>due TODAY</b> (${fmt(l.dueDate)})`;
    return `• <b>${esc(l.bookName)}</b> is <b>due in ${left} day(s)</b> on ${fmt(l.dueDate)}`;
  });

  box.innerHTML = `
    <div class="due-banner ${hasOverdue ? 'over' : ''}">
      <div>
        <h4>${hasOverdue ? '⚠️ Urgent Due & Overdue Notice' : '⏰ 2-Day Due Reminder'}</h4>
        <p>${lines.join('<br>')}</p>
      </div>
      <div class="head-actions">
        <button type="button" class="btn warn sm" id="bannerViewNotifsBtn">View Notifications</button>
      </div>
    </div>
  `;
  document.getElementById('bannerViewNotifsBtn').onclick = () => switchReaderTab('notifications');
}

function renderReaderStats(reader, st) {
  const box = document.getElementById('readerStats');
  box.innerHTML = `
    <div class="stat s1">
      <div class="lbl"><span>Currently Borrowed</span><span>📖</span></div>
      <div class="val">${st.activeCount}</div>
      <div class="sub">Total borrowed ever: ${st.totalLoans}</div>
    </div>
    <div class="stat s3">
      <div class="lbl"><span>Due Within 2 Days</span><span>⏰</span></div>
      <div class="val">${st.dueSoonCount}</div>
      <div class="sub">${st.overdueCount ? `${st.overdueCount} overdue right now` : 'Auto-notified 2 days early'}</div>
    </div>
    <div class="stat s4">
      <div class="lbl"><span>Current Unpaid Fine</span><span>⚠️</span></div>
      <div class="val">${inr(st.unpaidFine)}</div>
      <div class="sub">Rate: ₹${FINE_PER_DAY}/day after due date</div>
    </div>
    <div class="stat s2">
      <div class="lbl"><span>Total Fines Ever Had</span><span>💰</span></div>
      <div class="val">${inr(st.totalFineEver)}</div>
      <div class="sub">Across ${st.finedLoansCount} fined loan(s) · Paid ${inr(st.paidFine)}</div>
    </div>
  `;
}

function renderReaderBorrowed(reader) {
  const activeLoans = db.loans
    .filter(l => l.readerId === reader.id && l.status === 'borrowed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const box = document.getElementById('readerBorrowedList');
  box.innerHTML = '';

  if (!activeLoans.length) {
    box.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="big">📚</div><p>You have no books currently borrowed from this library. Open "Browse &amp; Borrow Books" to borrow available books!</p></div>';
    return;
  }

  activeLoans.forEach((l, i) => {
    const left = diffDays(l.dueDate, today());
    const ef = loanEffectiveFine(l);
    const [c1, c2] = colorOf(l.bookId);
    const total = diffDays(l.dueDate, l.issueDate) || 1;
    const pct = Math.min(100, Math.max(0, (diffDays(today(), l.issueDate) / total) * 100));

    let badgeClass = 'issued';
    let badgeText = `${left}D LEFT`;
    if (left < 0) {
      badgeClass = 'overdue';
      badgeText = `OVERDUE ${-left}D`;
    } else if (left <= 2) {
      badgeClass = 'dueSoon';
      badgeText = left === 0 ? 'DUE TODAY' : `DUE IN ${left}D`;
    }

    const el = document.createElement('div');
    el.className = 'book';
    el.style.animationDelay = (i * 0.05) + 's';
    el.style.setProperty('--c', c1);
    el.style.setProperty('--c1', c1);
    el.style.setProperty('--c2', c2);
    el.innerHTML = `
      <span class="badge ${badgeClass}">${badgeText}</span>
      <div class="top">
        <div class="cover">${ICONS[l.category] || '📕'}</div>
        <div>
          <h4>${esc(l.bookName)}</h4>
          <div class="au">by ${esc(l.author)}</div>
          <span class="tag">${esc(l.category)} · ${esc(l.id)}</span>
        </div>
      </div>
      <div class="meta">
        <div><small>Borrowed Date</small><b>${fmt(l.issueDate)}</b></div>
        <div><small>Due Date</small><b>${fmt(l.dueDate)}</b></div>
        <div><small>Loan Period</small><b>${l.loanDays} days</b></div>
        <div><small>Book Price</small><b>${inr(l.price)}</b></div>
      </div>
      <div class="progress"><i style="width:${pct}%;background:${left < 0 ? 'var(--bad)' : left <= 2 ? 'var(--warn)' : 'var(--ok)'}"></i></div>
      ${left >= 0 && left <= 2 ? `<div class="alert">⏰ <b>2-Day Reminder:</b> Please return by <b>${fmt(l.dueDate)}</b> (${left === 0 ? 'today' : `in ${left} day(s)`}).</div>` : ''}
      ${ef.fineAmount > 0 ? `<div class="alert over">⚠️ Overdue fine: <b>${inr(ef.fineAmount)}</b> (${ef.lateDays} late day(s))</div>` : ''}
    `;
    box.appendChild(el);
  });
}

function renderReaderHistory(reader, st) {
  const summaryPanel = document.getElementById('readerFineSummaryPanel');
  summaryPanel.innerHTML = `
    <h3>💰 Fine &amp; Borrow Summary (${esc(db.name)})</h3>
    <div class="fine-strip">
      <div class="fine-box"><small>Total Books Borrowed</small><b>${st.totalLoans}</b></div>
      <div class="fine-box"><small>Returned Books</small><b>${st.returnedCount}</b></div>
      <div class="fine-box"><small>Loans With Fines</small><b>${st.finedLoansCount}</b></div>
      <div class="fine-box"><small>Fines Paid</small><b style="color:var(--ok)">${inr(st.paidFine)}</b></div>
      <div class="fine-box"><small>Pending / Unpaid Fines</small><b style="color:var(--bad)">${inr(st.unpaidFine)}</b></div>
      <div class="fine-box"><small>Total Fines Had</small><b style="color:var(--primary2)">${inr(st.totalFineEver)}</b></div>
    </div>
  `;

  const f = document.getElementById('readerHistoryFilter').value;
  const rows = db.loans
    .filter(l => l.readerId === reader.id)
    .sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || '') || b.id.localeCompare(a.id))
    .filter(l => {
      const ef = loanEffectiveFine(l);
      if (f === 'borrowed') return l.status === 'borrowed';
      if (f === 'returned') return l.status === 'returned';
      if (f === 'fined') return ef.fineAmount > 0;
      return true;
    });

  const tbody = document.getElementById('readerHistoryBody');
  tbody.innerHTML = '';
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:28px">No borrow records match this filter.</td></tr>';
    return;
  }

  rows.forEach(l => {
    const ef = loanEffectiveFine(l);
    const left = l.status === 'borrowed' ? diffDays(l.dueDate, today()) : null;
    let statusHtml = '<span class="status-pill returned">Returned</span>';
    if (l.status === 'borrowed') {
      if (left < 0) statusHtml = `<span class="status-pill overdue">Overdue (${-left}d)</span>`;
      else if (left <= 2) statusHtml = `<span class="status-pill dueSoon">Due in ${left}d</span>`;
      else statusHtml = `<span class="status-pill borrowed">Borrowed</span>`;
    }

    let fineHtml = '<span class="muted">₹0 (On time)</span>';
    if (ef.fineAmount > 0) {
      fineHtml = `<b>${inr(ef.fineAmount)}</b> (${ef.lateDays}d late)<br><span class="status-pill ${ef.fineStatus === 'paid' ? 'paid' : 'pending'}">${ef.fineStatus === 'paid' ? `Paid ${l.finePaidDate ? fmt(l.finePaidDate) : ''}` : l.status === 'borrowed' ? 'Accruing / Unpaid' : 'Pending'}</span>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><b>${esc(l.id)}</b></td>
      <td><b>${esc(l.bookName)}</b><br><small class="muted">by ${esc(l.author)}</small></td>
      <td>${esc(l.category)}<br><small class="muted">${inr(l.price)}</small></td>
      <td>${fmt(l.issueDate)}<br><small class="muted">${l.loanDays} days</small></td>
      <td>${fmt(l.dueDate)}</td>
      <td>${l.returnDate ? `${fmt(l.returnDate)}${l.returnNotes ? `<br><small class="muted">${esc(l.returnNotes)}</small>` : ''}` : '<span class="muted">Currently with you</span>'}</td>
      <td>${statusHtml}</td>
      <td>${fineHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderReaderNotifications(reader) {
  const list = db.notifications.filter(n => n.readerId === reader.id);
  const box = document.getElementById('readerNotificationsList');
  box.innerHTML = '';

  if (!list.length) {
    box.innerHTML = '<div class="empty"><div class="big">🔕</div><p>No notifications yet. You will automatically receive an alert here 2 days before any borrowed book is due.</p></div>';
    return;
  }

  list.forEach(n => {
    const item = document.createElement('div');
    item.className = `notif-item ${n.type} ${n.read ? '' : 'unread'}`;
    item.innerHTML = `
      <div>
        <h4>${n.read ? '' : '● '}${esc(n.title)}</h4>
        <p>${esc(n.message)}</p>
        <small>Alert Date: ${fmt(n.createdAt)} · Loan ${esc(n.loanId || '—')}</small>
      </div>
      <div>
        ${n.read ? '<span class="muted" style="font-size:12px">Read</span>' : `<button type="button" class="btn ghost sm" data-read>Mark Read</button>`}
      </div>
    `;
    item.querySelector('[data-read]')?.addEventListener('click', () => {
      n.read = true;
      saveDb();
      renderHeader();
      renderReaderPortal();
    });
    box.appendChild(item);
  });
}

document.getElementById('markAllReadBtn').onclick = () => {
  const reader = getActiveReader();
  if (!reader) return;
  db.notifications.forEach(n => {
    if (n.readerId === reader.id) n.read = true;
  });
  saveDb();
  renderHeader();
  renderReaderPortal();
  toast('All notifications marked read ✓');
};

document.getElementById('enableBrowserNotifBtn').onclick = async () => {
  if (!('Notification' in window)) {
    toast('Browser desktop notifications are not supported in this browser.', 'warn');
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    toast('Desktop 2-day due alerts enabled 🔔');
    const reader = getActiveReader();
    if (reader) {
      const due = db.loans.filter(l => l.readerId === reader.id && l.status === 'borrowed' && diffDays(l.dueDate, today()) <= 2);
      if (due.length) {
        new Notification('Smart Library — Due Alert', {
          body: `${due.length} book(s) need attention (due within 2 days or overdue).`
        });
      }
    }
  } else {
    toast('Desktop notification permission was not granted.', 'warn');
  }
};

function renderReaderProfile(reader, st) {
  document.getElementById('rpCode').value = reader.readerCode;
  document.getElementById('rpCreated').value = fmt(reader.createdAt);
  document.getElementById('rpName').value = reader.name;
  document.getElementById('rpEmail').value = reader.email;
  document.getElementById('rpPhone').value = reader.phone;
  document.getElementById('rpAddress').value = reader.address;
  document.getElementById('rpPin').value = '';

  document.getElementById('readerStandingInfo').innerHTML = `
    <div class="info">Connected Library: <b>${esc(db.name)}</b> (<b>${esc(db.code)}</b>)<br>All details you submit during registration, profile updates, borrowing, and returning are stored permanently.</div>
    <div class="meta">
      <div><small>Reader ID</small><b>${esc(reader.readerCode)}</b></div>
      <div><small>Member Since</small><b>${fmt(reader.createdAt)}</b></div>
      <div><small>Total Books Borrowed</small><b>${st.totalLoans}</b></div>
      <div><small>Currently Borrowed</small><b>${st.activeCount}</b></div>
      <div><small>Total Fines Paid</small><b>${inr(st.paidFine)}</b></div>
      <div><small>Pending / Accruing Fine</small><b>${inr(st.unpaidFine)}</b></div>
    </div>
  `;
}

document.getElementById('readerProfileForm').onsubmit = e => {
  e.preventDefault();
  const reader = getActiveReader();
  if (!reader) return;
  const newName = document.getElementById('rpName').value.trim();
  const newEmail = document.getElementById('rpEmail').value.trim();
  const newPhone = document.getElementById('rpPhone').value.trim();
  const newAddress = document.getElementById('rpAddress').value.trim();
  const newPin = document.getElementById('rpPin').value;

  if (db.readers.some(r => r.id !== reader.id && r.email.toLowerCase() === newEmail.toLowerCase())) {
    toast('Another reader already uses this email!', 'err');
    return;
  }

  reader.name = newName;
  reader.email = newEmail;
  reader.phone = newPhone;
  reader.address = newAddress;
  if (newPin && newPin.length >= 4) reader.pin = newPin;

  db.books.forEach(b => {
    if (b.readerId === reader.id && b.status === 'issued') b.member = reader.name;
  });
  db.loans.forEach(l => {
    if (l.readerId === reader.id) {
      l.readerName = reader.name;
      l.readerEmail = reader.email;
      l.readerPhone = reader.phone;
    }
  });

  saveDb();
  renderHeader();
  renderReaderPortal();
  toast('Your stored details have been updated ✅');
};

function renderReaderCatalog() {
  const activeReader = getActiveReader();
  const libBanner = document.getElementById('readerCatalogLibBanner');
  libBanner.innerHTML = `🏛️ Connected to <b>${esc(db.name)}</b> (<span class="code-pill" style="margin:0 4px;padding:2px 8px;font-size:12px">${esc(db.code)}</span>) — Request any available book below; once the Admin accepts, it will appear in your <b>Currently Borrowed</b> books!`;

  const reqPanel = document.getElementById('readerRequestsPanel');
  const reqList = document.getElementById('readerRequestsList');
  const myReqs = activeReader
    ? db.requests.filter(r => r.readerId === activeReader.id).slice().sort((a, b) => b.id.localeCompare(a.id))
    : [];

  if (myReqs.length) {
    reqPanel.classList.remove('hidden');
    reqList.innerHTML = '';
    myReqs.slice(0, 6).forEach(req => {
      const pillCls = req.status === 'approved' ? 'approved' : req.status === 'rejected' ? 'rejected' : 'reqPending';
      const pillTxt = req.status === 'approved' ? 'Approved — Borrowed' : req.status === 'rejected' ? 'Rejected' : 'Waiting Admin Approval';
      const item = document.createElement('div');
      item.className = `req-card ${req.status}`;
      item.innerHTML = `
        <div>
          <b>${esc(req.bookName)}</b> <span class="status-pill ${pillCls}">${pillTxt}</span>
          <div class="muted" style="font-size:12px;margin-top:4px">
            Request ${esc(req.id)} · ${fmt(req.requestedAt)} · ${req.requestedDays} day(s)${req.loanId ? ` · Issued Loan: <b>${esc(req.loanId)}</b>` : ''}
          </div>
        </div>
        <div>
          ${req.status === 'pending' ? `<button type="button" class="btn ghost sm" data-cancel>Cancel Request</button>` : ''}
        </div>
      `;
      item.querySelector('[data-cancel]')?.addEventListener('click', () => cancelBookRequest(req.id));
      reqList.appendChild(item);
    });
  } else {
    reqPanel.classList.add('hidden');
    reqList.innerHTML = '';
  }

  const q = document.getElementById('readerCatalogSearch').value.toLowerCase().trim();
  const list = db.books.filter(b =>
    !q || [b.name, b.author, b.category].join(' ').toLowerCase().includes(q)
  );
  const box = document.getElementById('readerCatalogList');
  box.innerHTML = '';
  if (!list.length) {
    box.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="big">📭</div><p>No catalog books match your search.</p></div>';
    return;
  }

  list.forEach((b, i) => {
    const [c1, c2] = colorOf(b.id);
    const avail = b.status === 'available';
    const isMine = activeReader && b.readerId === activeReader.id && !avail;
    const pendingReq = activeReader ? db.requests.find(r => r.bookId === b.id && r.readerId === activeReader.id && r.status === 'pending') : null;

    const badgeCls = avail ? (pendingReq ? 'dueSoon' : 'available') : isMine ? 'dueSoon' : 'issued';
    const badgeTxt = avail ? (pendingReq ? 'REQUESTED' : 'AVAILABLE') : isMine ? 'BORROWED BY YOU' : 'BORROWED';

    const el = document.createElement('div');
    el.className = 'book';
    el.style.animationDelay = (i * 0.04) + 's';
    el.style.setProperty('--c', c1);
    el.style.setProperty('--c1', c1);
    el.style.setProperty('--c2', c2);
    el.innerHTML = `
      <span class="badge ${badgeCls}">${badgeTxt}</span>
      <div class="top">
        <div class="cover">${ICONS[b.category] || '📕'}</div>
        <div>
          <h4>${esc(b.name)}</h4>
          <div class="au">by ${esc(b.author)}</div>
          <span class="tag">${esc(b.category)}</span>
        </div>
      </div>
      <div class="meta">
        <div><small>Price</small><b>${inr(b.price)}</b></div>
        <div><small>Availability</small><b>${avail ? (pendingReq ? 'Pending Admin Approval' : 'Available to Request') : `Due back ${fmt(b.dueDate)}`}</b></div>
      </div>
      <div class="actions">
        ${avail
          ? (pendingReq
            ? `<button type="button" class="btn warn sm" data-cancel-req>⏳ Cancel Request</button>`
            : `<button type="button" class="btn ok sm" data-borrow>📩 Request Book</button>`)
          : `<button type="button" class="btn ghost sm" disabled style="opacity:.6;cursor:not-allowed">${isMine ? 'In Your Borrowed List' : 'Currently Borrowed'}</button>`}
      </div>
    `;
    el.querySelector('[data-borrow]')?.addEventListener('click', () => openBorrowModal(b.id));
    el.querySelector('[data-cancel-req]')?.addEventListener('click', () => cancelBookRequest(pendingReq.id));
    box.appendChild(el);
  });
}

function cancelBookRequest(reqId) {
  const reader = getActiveReader();
  if (!reader) return;
  db.requests = db.requests.filter(r => !(r.id === reqId && r.readerId === reader.id && r.status === 'pending'));
  db.adminNotifications = db.adminNotifications.filter(n => n.requestId !== reqId);
  saveDb();
  renderReaderPortal();
  toast('Book request cancelled.');
}

/* ==================== READER REQUEST BOOK FLOW ==================== */
function openBorrowModal(bookId) {
  const reader = getActiveReader();
  const book = db.books.find(b => b.id === bookId);
  if (!reader || !book || book.status !== 'available') {
    toast('This book is not available to request.', 'err');
    return;
  }
  if (db.requests.some(r => r.bookId === bookId && r.readerId === reader.id && r.status === 'pending')) {
    toast('You already have a pending request for this book.', 'warn');
    return;
  }
  borrowingBookId = bookId;
  const st = getReaderStats(reader.id);

  document.getElementById('borrowBookInfo').innerHTML = `
    🏛️ Library: <b>${esc(db.name)}</b> (<b>${esc(db.code)}</b>)<br>
    📘 Book: <b>${esc(book.name)}</b> — ${esc(book.author)} (${inr(book.price)})<br>
    🎓 Reader: <b>${esc(reader.name)}</b> (${esc(reader.readerCode)})
  `;

  const warnBox = document.getElementById('borrowOverdueWarn');
  if (st.overdueCount > 0) {
    warnBox.classList.remove('hidden');
    warnBox.innerHTML = `⚠️ Note: You currently have ${st.overdueCount} overdue book(s) (${inr(st.unpaidFine)} fine). Please return overdue books soon.`;
  } else {
    warnBox.classList.add('hidden');
    warnBox.innerHTML = '';
  }

  document.getElementById('bDate').value = today();
  document.getElementById('bDays').value = 14;
  document.getElementById('bNote').value = '';
  updateBorrowPreview();
  openModal('borrowModal');
}

function updateBorrowPreview() {
  const reqDate = document.getElementById('bDate').value || today();
  const days = Math.max(1, Math.min(60, +document.getElementById('bDays').value || 14));
  const estDue = addDays(reqDate, days);
  const alertDate = addDays(estDue, -2);
  document.getElementById('borrowDuePreview').innerHTML = `
    📩 Sent to <b>${esc(db.name)}</b> Admin for approval.<br>
    📅 If approved today: Due Date <b>${fmt(estDue)}</b> · 2-Day Reminder starts <b>${fmt(alertDate)}</b>
  `;
}

document.getElementById('bDays').oninput = updateBorrowPreview;

document.getElementById('borrowForm').onsubmit = e => {
  e.preventDefault();
  const reader = getActiveReader();
  const b = db.books.find(x => x.id === borrowingBookId);
  if (!reader || !b || b.status !== 'available') {
    closeModals();
    toast('Book is no longer available.', 'err');
    return;
  }
  if (db.requests.some(r => r.bookId === b.id && r.readerId === reader.id && r.status === 'pending')) {
    closeModals();
    toast('Request already pending.', 'warn');
    return;
  }

  const requestedAt = document.getElementById('bDate').value || today();
  const requestedDays = Math.max(1, Math.min(60, +document.getElementById('bDays').value || 14));
  const requestNote = document.getElementById('bNote').value.trim();
  const reqId = nextRequestId();

  const req = {
    id: reqId,
    bookId: b.id,
    bookName: b.name,
    author: b.author,
    category: b.category,
    price: b.price,
    readerId: reader.id,
    readerName: reader.name,
    readerCode: reader.readerCode,
    readerPhone: reader.phone,
    readerEmail: reader.email,
    requestedDays,
    requestNote,
    requestedAt,
    status: 'pending',
    decidedAt: null,
    decidedBy: null,
    loanId: null
  };

  db.requests.push(req);
  pushAdminNotification({
    type: 'request',
    requestId: reqId,
    bookId: b.id,
    readerId: reader.id,
    title: `New Book Request: ${b.name}`,
    message: `${reader.name} (${reader.readerCode}) requested "${b.name}" for ${requestedDays} day(s).${requestNote ? ` Note: "${requestNote}"` : ''}`
  });

  saveDb();
  closeModals();
  switchReaderTab('catalog');
  toast(`Request ${reqId} sent to Admin! You will get "${b.name}" once Admin accepts 📩`);
};

/* ==================== MODALS & ADMIN ACTIONS ==================== */
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModals() {
  stopQrCamera();
  document.querySelectorAll('.modal-bg').forEach(m => m.classList.remove('show'));
}
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = closeModals; });
document.querySelectorAll('.modal-bg').forEach(m => {
  m.addEventListener('mousedown', e => { if (e.target === m) closeModals(); });
});

function openAddBookModal() {
  editingBookId = null;
  document.getElementById('bookTitle').textContent = 'Add Book';
  document.getElementById('bookForm').reset();
  openModal('bookModal');
}

function openEditBookModal(id) {
  const b = db.books.find(x => x.id === id);
  if (!b) return;
  editingBookId = id;
  document.getElementById('bookTitle').textContent = 'Edit Book';
  document.getElementById('fName').value = b.name;
  document.getElementById('fAuthor').value = b.author;
  document.getElementById('fPrice').value = b.price;
  document.getElementById('fCat').value = b.category;
  openModal('bookModal');
}

document.getElementById('bookForm').onsubmit = e => {
  e.preventDefault();
  const data = {
    name: document.getElementById('fName').value.trim(),
    author: document.getElementById('fAuthor').value.trim(),
    price: +document.getElementById('fPrice').value,
    category: document.getElementById('fCat').value
  };
  if (editingBookId) {
    const b = db.books.find(x => x.id === editingBookId);
    Object.assign(b, data);
    db.loans.forEach(l => {
      if (l.bookId === editingBookId && l.status === 'borrowed') {
        l.bookName = data.name;
        l.author = data.author;
        l.category = data.category;
        l.price = data.price;
      }
    });
    toast('Book updated ✏️');
  } else {
    if (db.books.some(b => b.name.toLowerCase() === data.name.toLowerCase() && b.author.toLowerCase() === data.author.toLowerCase())) {
      return toast('This book already exists in this library!', 'err');
    }
    db.books.push({
      id: Date.now(),
      ...data,
      status: 'available',
      currentLoanId: null,
      readerId: null,
      member: null,
      issueDate: null,
      dueDate: null,
      returnDate: null
    });
    toast('Book added 🎉');
  }
  saveDb();
  closeModals();
  renderAdminPortal();
};

function openIssueModal(id) {
  issuingBookId = id;
  const b = db.books.find(x => x.id === id);
  if (!b) return;
  document.getElementById('issueInfo').innerHTML = `📘 <b>${esc(b.name)}</b> — ${esc(b.author)} (${inr(b.price)})`;

  const sel = document.getElementById('iReaderSelect');
  sel.innerHTML = '';
  db.readers.forEach(r => {
    const opt = document.createElement('option');
    opt.value = String(r.id);
    opt.textContent = `${r.name} (${r.readerCode}) — ${r.phone}`;
    sel.appendChild(opt);
  });
  const newOpt = document.createElement('option');
  newOpt.value = '__new__';
  newOpt.textContent = '＋ Register & Issue to New Reader...';
  sel.appendChild(newOpt);

  if (!db.readers.length) sel.value = '__new__';
  toggleNewReaderFields();

  document.getElementById('iMember').value = '';
  document.getElementById('iEmail').value = '';
  document.getElementById('iPhone').value = '';
  document.getElementById('iAddress').value = '';
  document.getElementById('iPin').value = '1234';
  document.getElementById('iDate').value = today();
  document.getElementById('iDays').value = 14;
  updateDuePreview();
  openModal('issueModal');
}

function toggleNewReaderFields() {
  const isNew = document.getElementById('iReaderSelect').value === '__new__';
  document.getElementById('newReaderFields').classList.toggle('hidden', !isNew);
  document.getElementById('iMember').required = isNew;
  document.getElementById('iEmail').required = isNew;
  document.getElementById('iPhone').required = isNew;
  document.getElementById('iAddress').required = isNew;
}

document.getElementById('iReaderSelect').onchange = toggleNewReaderFields;

function updateDuePreview() {
  const d = document.getElementById('iDate').value;
  const days = +document.getElementById('iDays').value || 14;
  if (d) {
    const due = addDays(d, days);
    const alertStart = addDays(due, -2);
    document.getElementById('dueInfo').innerHTML = `📅 Due date: <b>${fmt(due)}</b><br>🔔 Reader gets 2-day due alert starting: <b>${fmt(alertStart)}</b>`;
  }
}

document.getElementById('iDate').oninput = updateDuePreview;
document.getElementById('iDays').oninput = updateDuePreview;

document.getElementById('issueForm').onsubmit = e => {
  e.preventDefault();
  const b = db.books.find(x => x.id === issuingBookId);
  if (!b) return;

  const selVal = document.getElementById('iReaderSelect').value;
  let reader = null;
  let createdNew = false;

  if (selVal === '__new__') {
    const name = document.getElementById('iMember').value.trim();
    const email = document.getElementById('iEmail').value.trim();
    const phone = document.getElementById('iPhone').value.trim();
    const address = document.getElementById('iAddress').value.trim();
    const pin = document.getElementById('iPin').value.trim() || '1234';
    reader = {
      id: Date.now(),
      readerCode: nextReaderCode(),
      name,
      email,
      phone,
      address,
      pin,
      createdAt: today()
    };
    db.readers.push(reader);
    createdNew = true;
  } else {
    reader = db.readers.find(r => String(r.id) === selVal);
  }
  if (!reader) return;

  const issueDate = document.getElementById('iDate').value;
  const loanDays = Math.max(1, +document.getElementById('iDays').value || 14);
  const dueDate = addDays(issueDate, loanDays);
  const loanId = nextLoanId();

  const loan = {
    id: loanId,
    bookId: b.id,
    bookName: b.name,
    author: b.author,
    category: b.category,
    price: b.price,
    readerId: reader.id,
    readerName: reader.name,
    readerCode: reader.readerCode,
    readerPhone: reader.phone,
    readerEmail: reader.email,
    issueDate,
    dueDate,
    loanDays,
    returnDate: null,
    returnNotes: '',
    status: 'borrowed',
    renewals: [],
    finePerDay: FINE_PER_DAY,
    lateDays: 0,
    fineAmount: 0,
    fineStatus: 'none',
    finePaidDate: null,
    issuedBy: db.admin.username
  };

  db.loans.push(loan);
  Object.assign(b, {
    status: 'issued',
    currentLoanId: loanId,
    readerId: reader.id,
    member: reader.name,
    issueDate,
    dueDate,
    returnDate: null
  });

  pushNotification({
    dedupeKey: `issued:${loanId}`,
    readerId: reader.id,
    loanId,
    bookId: b.id,
    type: 'issued',
    title: `Book Borrowed: ${b.name}`,
    message: `You borrowed "${b.name}" on ${fmt(issueDate)}. Due date is ${fmt(dueDate)}. You will be notified 2 days before the due date.`
  });

  syncNotifications();
  saveDb();
  closeModals();
  renderAdminPortal();
  toast(createdNew
    ? `Issued to ${reader.name} (${reader.readerCode}, PIN: ${reader.pin}) 📤`
    : `Issued "${b.name}" to ${reader.name} 📤`);
};

function openReturnModal(bookId) {
  returningBookId = bookId;
  const b = db.books.find(x => x.id === bookId);
  if (!b) return;
  const loan = db.loans.find(l => l.id === b.currentLoanId) || db.loans.find(l => l.bookId === bookId && l.status === 'borrowed');

  document.getElementById('returnInfo').innerHTML = `
    📘 <b>${esc(b.name)}</b> — Reader: <b>${esc(b.member || loan?.readerName || 'Unknown')}</b><br>
    Borrowed: <b>${fmt(b.issueDate)}</b> · Due: <b>${fmt(b.dueDate)}</b>
  `;
  document.getElementById('rDate').value = today();
  document.getElementById('rFineStatus').value = 'paid';
  document.getElementById('rNotes').value = '';
  updateReturnPreview();
  openModal('returnModal');
}

function updateReturnPreview() {
  const b = db.books.find(x => x.id === returningBookId);
  if (!b) return;
  const retDate = document.getElementById('rDate').value || today();
  const lateDays = Math.max(0, diffDays(retDate, b.dueDate));
  const fine = lateDays * FINE_PER_DAY;
  const box = document.getElementById('returnFinePreview');
  const fineSel = document.getElementById('rFineStatus');
  fineSel.disabled = fine === 0;
  if (fine === 0) {
    box.innerHTML = '✅ Returned on or before due date. <b>No late fine (₹0).</b>';
  } else {
    box.innerHTML = `⚠️ Late by <b>${lateDays} day(s)</b>. Calculated Fine: <b>${inr(fine)}</b> (₹${FINE_PER_DAY}/day).`;
  }
}

document.getElementById('rDate').oninput = updateReturnPreview;

document.getElementById('returnForm').onsubmit = e => {
  e.preventDefault();
  const b = db.books.find(x => x.id === returningBookId);
  if (!b) return;
  const retDate = document.getElementById('rDate').value || today();
  const notes = document.getElementById('rNotes').value.trim() || 'Returned to library desk';
  const fineChoice = document.getElementById('rFineStatus').value;

  const loan = db.loans.find(l => l.id === b.currentLoanId) || db.loans.find(l => l.bookId === b.id && l.status === 'borrowed');
  const lateDays = Math.max(0, diffDays(retDate, b.dueDate));
  const fineAmount = lateDays * FINE_PER_DAY;
  const fineStatus = fineAmount === 0 ? 'none' : fineChoice;

  if (loan) {
    Object.assign(loan, {
      status: 'returned',
      returnDate: retDate,
      returnNotes: notes,
      lateDays,
      fineAmount,
      fineStatus,
      finePaidDate: fineStatus === 'paid' ? retDate : null
    });

    pushNotification({
      dedupeKey: `returned:${loan.id}`,
      readerId: loan.readerId,
      loanId: loan.id,
      bookId: b.id,
      type: 'returned',
      title: `Book Returned: ${b.name}`,
      message: `Returned "${b.name}" on ${fmt(retDate)}. ${fineAmount > 0 ? `Late fine: ${inr(fineAmount)} (${fineStatus === 'paid' ? 'Paid' : 'Pending'}).` : 'Returned with no fine.'}`
    });
  }

  Object.assign(b, {
    status: 'available',
    returnDate: retDate,
    currentLoanId: null,
    readerId: null,
    member: null,
    issueDate: null,
    dueDate: null
  });

  saveDb();
  closeModals();
  renderAdminPortal();
  toast(fineAmount > 0
    ? `Book returned & stored. Fine ${inr(fineAmount)} (${fineStatus}) 💰`
    : 'Book returned & history stored ✅');
};

function renewBook(id) {
  const b = db.books.find(x => x.id === id);
  if (!b) return;
  if (bookState(b) === 'overdue') {
    return toast('Overdue books cannot be renewed. Return it first.', 'err');
  }
  const newDue = addDays(b.dueDate, 7);
  b.dueDate = newDue;
  const loan = db.loans.find(l => l.id === b.currentLoanId);
  if (loan) {
    loan.dueDate = newDue;
    loan.loanDays += 7;
    loan.renewals.push({ date: today(), newDueDate: newDue });
  }
  syncNotifications();
  saveDb();
  renderAdminPortal();
  toast(`Renewed for 7 more days (New due: ${fmt(newDue)}) 🔄`);
}

function deleteBook(id) {
  if (!confirm('Delete this book from catalog? Past borrow history records will remain preserved.')) return;
  db.books = db.books.filter(b => b.id !== id);
  saveDb();
  renderAdminPortal();
  toast('Book deleted 🗑️');
}

/* Reader Management Modal (Admin) */
document.getElementById('addReaderBtn').onclick = () => openReaderModal(null);

function openReaderModal(readerId) {
  editingReaderId = readerId;
  const r = readerId ? db.readers.find(x => x.id === readerId) : null;
  document.getElementById('readerModalTitle').textContent = r ? `Edit Reader (${r.readerCode})` : 'Add New Reader';
  document.getElementById('rmName').value = r ? r.name : '';
  document.getElementById('rmEmail').value = r ? r.email : '';
  document.getElementById('rmPhone').value = r ? r.phone : '';
  document.getElementById('rmAddress').value = r ? r.address : '';
  document.getElementById('rmPin').value = r ? r.pin : '1234';
  openModal('readerModal');
}

document.getElementById('readerForm').onsubmit = e => {
  e.preventDefault();
  const data = {
    name: document.getElementById('rmName').value.trim(),
    email: document.getElementById('rmEmail').value.trim(),
    phone: document.getElementById('rmPhone').value.trim(),
    address: document.getElementById('rmAddress').value.trim(),
    pin: document.getElementById('rmPin').value.trim()
  };
  if (editingReaderId) {
    const r = db.readers.find(x => x.id === editingReaderId);
    Object.assign(r, data);
    db.books.forEach(b => { if (b.readerId === r.id && b.status === 'issued') b.member = r.name; });
    db.loans.forEach(l => {
      if (l.readerId === r.id) {
        l.readerName = r.name;
        l.readerEmail = r.email;
        l.readerPhone = r.phone;
      }
    });
    toast(`Reader ${r.readerCode} updated ✅`);
  } else {
    const nr = {
      id: Date.now(),
      readerCode: nextReaderCode(),
      ...data,
      createdAt: today()
    };
    db.readers.push(nr);
    toast(`Reader ${nr.name} (${nr.readerCode}) added 🎉`);
  }
  saveDb();
  closeModals();
  renderAdminReaders();
};

/* Admin Settings Modal */
function openAdminSettings() {
  document.getElementById('asLibName').value = db.name;
  document.getElementById('asUser').value = db.admin.username;
  document.getElementById('asPass').value = '';
  openModal('adminSettingsModal');
}

document.getElementById('adminSettingsForm').onsubmit = e => {
  e.preventDefault();
  const libName = document.getElementById('asLibName').value.trim();
  const u = document.getElementById('asUser').value.trim();
  const p = document.getElementById('asPass').value;
  if (libName) db.name = libName;
  if (u) db.admin.username = u;
  if (p && p.length >= 4) db.admin.password = p;
  saveDb();
  closeModals();
  renderHeader();
  renderAdminPortal();
  toast('Library & Admin settings saved ⚙️');
};

document.getElementById('resetDemoBtn').onclick = () => {
  if (!confirm('Reset all libraries, books, readers, borrow history, and notifications back to demo data?')) return;
  store = seedStore();
  db = store.libraries[0];
  saveSession(null);
  saveDb();
  syncNotifications();
  closeModals();
  renderApp();
  toast('Demo libraries & data restored 🔄');
};

/* ==================== EXPORTS & EXTRAS ==================== */
function exportBooksCsv() {
  const rows = [['Library Code', 'Name', 'Author', 'Category', 'Price', 'Status', 'Reader', 'Distribution Date', 'Due Date', 'Return Date', 'Active Fine']];
  db.books.forEach(b => rows.push([db.code, b.name, b.author, b.category, b.price, bookState(b), b.member || '', b.issueDate || '', b.dueDate || '', b.returnDate || '', bookFineOf(b)]));
  downloadCsv(rows, `${db.code}-books-report.csv`);
  toast('Books report exported ⬇');
}

document.getElementById('exportHistoryBtn').onclick = () => {
  const rows = [['Library Code', 'Loan ID', 'Book Name', 'Author', 'Category', 'Price', 'Reader ID', 'Reader Name', 'Phone', 'Email', 'Borrowed Date', 'Due Date', 'Returned Date', 'Status', 'Late Days', 'Fine Amount', 'Fine Status', 'Return Notes']];
  db.loans.forEach(l => {
    const ef = loanEffectiveFine(l);
    rows.push([db.code, l.id, l.bookName, l.author, l.category, l.price, l.readerCode, l.readerName, l.readerPhone, l.readerEmail, l.issueDate, l.dueDate, l.returnDate || '', l.status, ef.lateDays, ef.fineAmount, ef.fineStatus, l.returnNotes || '']);
  });
  downloadCsv(rows, `${db.code}-borrow-history.csv`);
  toast('Circulation history exported ⬇');
};

function downloadCsv(rows, filename) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = filename;
  a.click();
}

function toggleTheme() {
  const r = document.documentElement;
  const light = r.dataset.theme === 'light';
  r.dataset.theme = light ? 'dark' : 'light';
  localStorage.setItem('sl_theme', r.dataset.theme);
  renderHeader();
}

document.documentElement.dataset.theme = localStorage.getItem('sl_theme') || 'dark';

document.getElementById('search').oninput = renderAdminBooks;
document.getElementById('sort').onchange = renderAdminBooks;
document.getElementById('historySearch').oninput = renderAdminHistory;
document.getElementById('historyFilter').onchange = renderAdminHistory;
document.getElementById('readerSearch').oninput = renderAdminReaders;
document.getElementById('readerHistoryFilter').onchange = () => {
  const r = getActiveReader();
  if (r) renderReaderHistory(r, getReaderStats(r.id));
};
document.getElementById('readerCatalogSearch').oninput = renderReaderCatalog;

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModals();
  if (e.key === '/' && session?.role === 'admin' && adminTab === 'books' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault();
    document.getElementById('search').focus();
  }
});

applyUrlConnectParams();
renderApp();
