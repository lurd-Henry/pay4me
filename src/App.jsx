import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import WorkspacePages from './WorkspacePages.jsx';
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Cable, ChevronDown,
  ChevronRight, CircleHelp, CreditCard, Eye, EyeOff, FileText, Gift, LayoutDashboard,
  LockKeyhole, LogOut, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck, Smartphone,
  Sparkles, UserRound, Wifi, X, Zap,
} from 'lucide-react';

function Brand() { return <div className="brand"><span className="brand-mark"><span/><span/><span/></span><span>pay<span className="brand-four">4</span>me</span></div>; }

const navItems = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Cards', icon: CreditCard, badge: '1' }, { label: 'Airtime & data', icon: Smartphone },
  { label: 'Pay bills', icon: Zap }, { label: 'Beneficiaries', icon: UserRound },
];

function App() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [route, setRoute] = useState(window.location.pathname);
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const go = path => { window.history.pushState({}, '', path); setRoute(window.location.pathname); setAuthMessage(''); };

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPop);
    fetch('/api/auth/me', { cache: 'no-store' }).then(async response => {
      if (response.ok) { const data = await response.json(); setUser(data.user); }
    }).catch(() => {}).finally(() => setChecked(true));
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!checked) return;
    const protectedRoute = route === '/app' || route.startsWith('/app/');
    if (protectedRoute && !user) go(`/login?next=${encodeURIComponent(route)}`);
    else if (user && !protectedRoute) go('/app');
  }, [checked, route, user]);

  async function authenticate(event, mode) {
    event.preventDefault(); setAuthBusy(true); setAuthMessage('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not sign in.');
      setUser(result.user); go('/app');
    } catch (error) { setAuthMessage(error.message || 'Could not reach Pay4me. Try again.'); }
    finally { setAuthBusy(false); }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null); go('/');
  }

  if (!checked || ((route === '/app' || route.startsWith('/app/')) && !user)) return <div className="auth-loading"><Brand/><span>Loading your secure session…</span></div>;
  if (route === '/login' || route === '/signup') return <AuthPage mode={route.slice(1)} go={go} submit={authenticate} busy={authBusy} message={authMessage}/>;
  if (route === '/app' || route.startsWith('/app/')) return <WalletApp user={user} onLogout={logout}/>;
  return <PublicHome go={go}/>;
}

function PublicHome({ go }) {
  return <main className="public-home"><header className="public-nav"><button className="brand-button" onClick={() => go('/')}><Brand/></button><nav><a href="#features">Why Pay4me</a><a href="#security">Security</a></nav><div className="public-nav-actions"><button className="quiet-action" onClick={() => go('/login')}>Log in</button><button className="workspace-button" onClick={() => go('/signup')}>Open an account <ArrowUpRight size={15}/></button></div></header><section className="public-hero"><div className="hero-copy"><span className="hero-kicker"><span className="status-dot"/> BANKING THAT MOVES WITH YOU</span><h1>Your money,<br/><em>your momentum.</em></h1><p>One wallet for the everyday. Keep track of your money, stay on top of your spending and make your next move with confidence.</p><div className="hero-actions"><button className="workspace-button hero-primary" onClick={() => go('/signup')}>Get started <ArrowUpRight size={16}/></button><button className="hero-secondary" onClick={() => go('/login')}>I already have an account <ChevronRight size={15}/></button></div><div className="hero-proof"><ShieldCheck size={15}/> Your account is private and protected</div></div><div className="hero-visual"><div className="hero-glow"/><div className="hero-wallet-card"><div className="hero-card-top"><Brand/><span>NGN WALLET</span></div><div className="hero-card-label">AVAILABLE BALANCE</div><div className="hero-card-balance">₦ ————</div><div className="hero-card-bottom"><span>PAY4ME WALLET</span><span>••••  ••••</span></div></div><div className="hero-float float-top"><span>↗</span><div><b>Stay in control</b><small>See your money clearly</small></div></div><div className="hero-float float-bottom"><span>✓</span><div><b>One simple wallet</b><small>Built for your everyday</small></div></div><span className="hero-orbit orbit-one"/><span className="hero-orbit orbit-two"/></div></section><section className="public-features" id="features"><div className="feature-intro"><span className="eyebrow">THE PAY4ME WAY</span><h2>Everyday money,<br/>made easier.</h2><p>A clear place to manage your wallet and keep up with the details that matter.</p></div><article><span className="feature-icon"><CreditCard size={19}/></span><h3>One wallet view</h3><p>See your available balance and recent account activity together.</p></article><article><span className="feature-icon lavender"><Activity size={19}/></span><h3>Know where you stand</h3><p>Review your transactions, download statements and stay organized.</p></article><article id="security"><span className="feature-icon amber"><ShieldCheck size={19}/></span><h3>Private by design</h3><p>Your account pages require sign in, and account data is scoped to your user.</p></article></section><footer className="public-footer"><Brand/><span>© 2026 Pay4me Financial Technologies</span><span>Everyday finance, with clarity.</span></footer></main>;
}

function AuthPage({ mode, go, submit, busy, message }) {
  const signup = mode === 'signup';
  return <main className="auth-page"><section className="auth-story"><button className="brand-button" onClick={() => go('/')}><Brand/></button><div className="auth-story-copy"><span className="hero-kicker"><span className="status-dot"/> YOUR MONEY, MOVING WITH YOU</span><h1>A calmer way<br/>to manage money.</h1><p>Sign in to your wallet to view your real account balance and activity.</p><div className="auth-story-quote"><ShieldCheck size={17}/><span>Private account access, protected by secure sign in.</span></div></div><span className="auth-watermark">p4</span><span className="auth-legal">© 2026 Pay4me Financial Technologies</span></section><section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><Brand/></div><span className="auth-eyebrow">{signup ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</span><h2>{signup ? 'Get started with Pay4me' : 'Sign in to Pay4me'}</h2><p className="auth-subtitle">{signup ? 'Set up your personal wallet account.' : 'Enter your details to continue to your wallet.'}</p><form className="auth-form" onSubmit={event => submit(event, signup ? 'signup' : 'login')}>{signup && <label>Full name<input name="fullName" autoComplete="name" required minLength="2" maxLength="100" placeholder="Your full name"/></label>}<label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com"/></label><label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 12 : 1} maxLength="72" placeholder={signup ? 'At least 12 characters' : 'Your password'}/></label>{signup && <small className="password-hint">Use at least 12 characters. A longer unique passphrase is best.</small>}{message && <div className="auth-error" role="alert">{message}</div>}<button className="workspace-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'} <ArrowUpRight size={16}/></button></form><div className="auth-switch">{signup ? 'Already have an account?' : 'New to Pay4me?'} <button onClick={() => go(signup ? '/login' : '/signup')}>{signup ? 'Sign in' : 'Create an account'}</button></div><p className="auth-disclaimer"><LockKeyhole size={13}/> Never share your password or one-time codes.</p></div></section></main>;
}

function WalletApp({ user, onLogout }) {
  const [active, setActive] = useState('Overview');
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [apiStatus, setApiStatus] = useState('loading');
  const [form, setForm] = useState({ amount: '', recipient: '' });
  const displayName = user.fullName;
  const initials = displayName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  const formattedBalance = Number(wallet?.availableBalance || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const walletSuffix = wallet?.id?.slice(-4)?.toUpperCase() || '----';
  const today = new Intl.DateTimeFormat('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' }).format(new Date());

  async function refreshAccount() {
    const [walletResponse, transactionsResponse] = await Promise.all([
      fetch('/api/wallet', { cache: 'no-store' }), fetch('/api/transactions?limit=100', { cache: 'no-store' }),
    ]);
    if (walletResponse.status === 401 || transactionsResponse.status === 401) { onLogout(); return; }
    if (!walletResponse.ok || !transactionsResponse.ok) throw new Error('Account data is unavailable.');
    const [walletData, transactionData] = await Promise.all([walletResponse.json(), transactionsResponse.json()]);
    setWallet(walletData.wallet);
    setTransactions(transactionData.transactions.map(t => ({
      id: t.id, name: t.description, detail: `${t.category || 'Transfer'} · ${new Date(t.created_at).toLocaleString('en-NG')}`,
      amount: `${t.direction === 'in' ? '+' : '-'}₦${Number(t.amount).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      icon: t.direction === 'in' ? '↙' : '↗', type: t.direction, color: t.direction === 'in' ? 'blue' : 'purple', status: t.status,
    })));
    setApiStatus('connected');
  }

  useEffect(() => { refreshAccount().catch(() => setApiStatus('unavailable')); }, []);
  useEffect(() => {
    const socket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });
    socket.on('transaction.updated', () => refreshAccount().catch(() => setApiStatus('unavailable')));
    return () => socket.disconnect();
  }, []);

  function showNotice(message) { setNotice(message); window.setTimeout(() => setNotice(''), 3400); }

  async function submitTransfer(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount < 100 || !form.recipient.trim()) return showNotice('Add a recipient and an amount of at least ₦100.');
    try {
      const response = await fetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount, recipient: form.recipient }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Transfer is unavailable.');
      await refreshAccount(); showNotice('Transfer request received.'); setModal(null); setForm({ amount: '', recipient: '' });
    } catch (error) {
      showNotice(error.message);
    }
  }

  const openModal = kind => { setForm({ amount: '', recipient: '' }); setModal(kind); setMenuOpen(false); };
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="side-top"><Brand/><button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
      <div className="profile-switch"><div className="avatar avatar-user">{initials}</div><div className="profile-copy"><b>{displayName}</b><span>Personal account</span></div><ChevronDown size={15} className="muted"/></div>
      <div className="nav-caption">MENU</div><nav className="main-nav">{navItems.map(({ label, icon: Icon, badge }) => <button key={label} className={`nav-link ${active === label ? 'active' : ''}`} onClick={() => { setActive(label); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</button>)}</nav>
      <div className="nav-caption tools-caption">YOUR SPACE</div><nav className="main-nav"><button className={`nav-link ${active === 'Statements' ? 'active' : ''}`} onClick={() => { setActive('Statements'); setMenuOpen(false); }}><FileText size={18}/><span>Statements</span></button><button className={`nav-link ${active === 'Settings' ? 'active' : ''}`} onClick={() => { setActive('Settings'); setMenuOpen(false); }}><Settings size={18}/><span>Settings</span></button></nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>We’re always a message away.</p><button onClick={() => showNotice('Support chat will be available soon.')}>Get support <ChevronRight size={14}/></button></div><button className="nav-link logout" onClick={onLogout}><LogOut size={17}/><span>Log out</span></button><div className="version">PAY4ME FINANCIAL · V1.0.0</div></div>
    </aside>
    {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="mobile-brand"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button><Brand/></div><div className="breadcrumbs"><span>My account</span><ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"><button className="icon-button search-button" aria-label="Search" onClick={() => showNotice('Search is coming soon.')}><Search size={18}/></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => showNotice('You’re all caught up!')}><Bell size={18}/><i/></button><span className="top-divider"/><div className="avatar avatar-user top-avatar">{initials}</div><div className="top-user"><b>{displayName}</b><span>Personal</span></div><ChevronDown size={15} className="muted"/></div></header>
      <div className="page-content">{active === 'Overview' ? <><div className="welcome-row"><div><div className="eyebrow"><span className="status-dot"/> YOUR MONEY, MOVING WITH YOU</div><h1>Welcome, {displayName.split(' ')[0]} <span className="wave">✳</span></h1><p className="welcome-sub">Here’s what’s happening with your money today.</p></div><button className="date-pill"><span className="calendar-icon">▦</span> {today} <ChevronDown size={14}/></button></div>
        <section className="overview-grid"><article className="balance-card"><div className="balance-orb orb-one"/><div className="balance-orb orb-two"/><div className="balance-top"><span className="balance-label">TOTAL BALANCE <span className="balance-lock"><ShieldCheck size={12}/> Secured</span></span><button className="balance-eye" onClick={() => setBalanceVisible(!balanceVisible)} aria-label="Toggle balance visibility">{balanceVisible ? <Eye size={17}/> : <EyeOff size={17}/>}</button></div><div className="balance-amount">{balanceVisible ? `₦ ${formattedBalance.split('.')[0]}` : '₦ •••••••••'}<span>{balanceVisible ? `.${formattedBalance.split('.')[1]}` : ''}</span></div><div className="balance-foot"><span>Available balance</span></div><div className="balance-line"/><div className="account-number"><span>Pay4me wallet</span><b>••••  ••••  {walletSuffix}</b></div><div className="balance-watermark">p4</div></article>
          <article className="quick-card"><div className="section-heading"><div><h2>Quick actions</h2><p>Move your money in a tap</p></div><span className="sparkle"><Sparkles size={16}/></span></div><div className="quick-actions"><button onClick={() => openModal('transfer')}><span className="quick-icon transfer"><ArrowUpRight size={20}/></span><b>Transfer</b><small>Send money</small></button><button onClick={() => openModal('fund')}><span className="quick-icon fund"><Plus size={20}/></span><b>Add money</b><small>Top up wallet</small></button><button onClick={() => openModal('airtime')}><span className="quick-icon airtime"><Smartphone size={20}/></span><b>Airtime</b><small>Buy airtime</small></button><button onClick={() => openModal('bills')}><span className="quick-icon bills"><Zap size={20}/></span><b>Pay bills</b><small>Utilities & more</small></button></div></article></section>
        <section className="promo-banner"><div className="promo-glow"/><div className="promo-art"><div className="gift-box"><ShieldCheck size={25}/></div><span className="orbit orbit-a"/><span className="orbit orbit-b"/><span className="promo-star">✦</span><span className="promo-star star-b">✧</span></div><div className="promo-copy"><span className="promo-kicker">YOUR PAY4ME WALLET</span><h2>Keep your money <em>in view.</em></h2><p>Your balance and account activity are loaded securely from your wallet.</p><button onClick={() => setActive('Statements')}>View account activity <ArrowUpRight size={15}/></button></div><span className="banner-decoration decor-one"/><span className="banner-decoration decor-two"/></section>
        <section className="lower-grid"><article className="transactions-card"><div className="card-heading"><div><h2>Recent transactions</h2><p>Your latest money moves</p></div><button className="text-action" onClick={() => setActive('Transactions')}>View all <ArrowUpRight size={15}/></button></div><div className="transaction-list">{transactions.length ? transactions.slice(0, 4).map((item, index) => <div className="transaction-row" key={item.id || `${item.name}-${index}`}><span className={`transaction-avatar ${item.color}`}>{item.icon}</span><span className="transaction-copy"><b>{item.name}</b><small>{item.detail}</small></span><span className={`transaction-amount ${item.type}`}>{item.amount}</span><button className="row-more" aria-label={`More about ${item.name}`} onClick={() => showNotice(`${item.name} · ${item.amount}`)}><MoreHorizontal size={19}/></button></div>) : <div className="dashboard-empty">{apiStatus === 'unavailable' ? 'Wallet data is temporarily unavailable.' : 'No account activity yet.'}</div>}</div><div className="transaction-footer"><span><span className={`api-dot ${apiStatus}`}/>{apiStatus === 'connected' ? 'Account activity is up to date' : apiStatus === 'unavailable' ? 'Connection unavailable' : 'Loading account activity'}</span><button onClick={() => setActive('Transactions')}>See all transactions <ChevronRight size={14}/></button></div></article>
          <article className="card-panel"><div className="card-heading"><div><h2>Your cards</h2><p>Cards issued to your account</p></div><CreditCard size={18} className="muted"/></div><div className="overview-empty-card"><CreditCard size={20}/><b>No cards linked yet</b><span>Card services will appear here when available.</span></div></article></section>
        <footer className="page-footer"><span>© 2026 Pay4me Financial Technologies</span><span className="footer-links"><button onClick={() => showNotice('Privacy policy coming soon.')}>Privacy</button><button onClick={() => showNotice('Terms coming soon.')}>Terms</button><button onClick={() => showNotice('Security information coming soon.')}>Security</button></span><span className="footer-secure"><ShieldCheck size={13}/> Your account is private</span></footer>
      </> : <WorkspacePages active={active} transactions={transactions} showNotice={showNotice} user={user}/>}
      </div>
    </main>
    {notice && <div className="toast"><span className="toast-check">✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
    {modal && <div className="modal-backdrop" onClick={() => setModal(null)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="modal-kicker">PAY4ME WALLET</span><h2>{modal === 'transfer' ? 'Send money' : modal === 'fund' ? 'Add money' : modal === 'airtime' ? 'Buy airtime' : 'Pay a bill'}</h2></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close"><X size={19}/></button></div><p className="modal-info">{modal === 'transfer' ? 'Send money securely to any Nigerian bank.' : modal === 'fund' ? 'Choose an amount to add to your wallet.' : 'This feature is ready to connect to your payment provider.'}</p><form onSubmit={modal === 'transfer' ? submitTransfer : e => { e.preventDefault(); showNotice('Payment provider setup is needed to complete this action.'); setModal(null); }}><label>{modal === 'transfer' ? 'Recipient account or name' : modal === 'airtime' ? 'Phone number' : modal === 'bills' ? 'Customer or meter number' : 'Amount'}</label><input autoFocus placeholder={modal === 'transfer' ? 'e.g. 0123456789 or Tunde' : modal === 'airtime' ? '080 0000 0000' : modal === 'bills' ? 'Enter your account number' : '₦ 0.00'} value={modal === 'transfer' ? form.recipient : form.recipient} onChange={e => setForm({ ...form, recipient: e.target.value })}/>{modal !== 'transfer' && <><label className="amount-label">Amount</label><div className="amount-input"><span>₦</span><input type="number" min="100" step="50" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></div></>} {modal === 'transfer' && <><label className="amount-label">Amount</label><div className="amount-input"><span>₦</span><input type="number" min="100" step="50" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></div></>}<div className="available-note">Available balance <b>₦2,485,500.00</b></div><button className="primary-button" type="submit">{modal === 'transfer' ? 'Continue transfer' : modal === 'fund' ? 'Continue to fund' : 'Continue'}<ArrowUpRight size={17}/></button></form><div className="modal-secure"><ShieldCheck size={14}/> Protected with bank-grade security</div></section></div>}
  </div>;
}

export default App;
