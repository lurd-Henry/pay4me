import { useEffect, useState } from 'react';
import WorkspacePages from './WorkspacePages.jsx';
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Cable, ChevronDown,
  ChevronRight, CircleHelp, CreditCard, Eye, EyeOff, FileText, Gift, LayoutDashboard,
  LogOut, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck, Smartphone,
  Sparkles, UserRound, Wifi, X, Zap,
} from 'lucide-react';

const initialTransactions = [
  { name: 'Netflix subscription', detail: 'Entertainment · Today, 10:42 AM', amount: '-₦4,400.00', icon: 'N', type: 'out', color: 'netflix' },
  { name: 'From Tunde Adebayo', detail: 'Transfer received · Today, 9:18 AM', amount: '+₦25,000.00', icon: 'TA', type: 'in', color: 'blue' },
  { name: 'Airtime purchase', detail: 'MTN · Yesterday, 4:30 PM', amount: '-₦2,000.00', icon: 'M', type: 'out', color: 'yellow' },
  { name: 'From Olamide Bello', detail: 'Transfer received · Yesterday, 1:06 PM', amount: '+₦12,500.00', icon: 'OB', type: 'in', color: 'purple' },
];

function Brand() { return <div className="brand"><span className="brand-mark"><span/><span/><span/></span><span>pay<span className="brand-four">4</span>me</span></div>; }

const navItems = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Cards', icon: CreditCard, badge: '1' }, { label: 'Airtime & data', icon: Smartphone },
  { label: 'Pay bills', icon: Zap }, { label: 'Beneficiaries', icon: UserRound },
];

function App() {
  const [active, setActive] = useState('Overview');
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [transactions, setTransactions] = useState(initialTransactions);
  const [apiStatus, setApiStatus] = useState('demo');
  const [form, setForm] = useState({ amount: '', recipient: '' });
  const today = new Intl.DateTimeFormat('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' }).format(new Date());

  useEffect(() => {
    fetch('/api/transactions').then(r => r.ok ? r.json() : Promise.reject()).then(data => {
      if (data.transactions?.length) setTransactions(data.transactions.map(t => ({
        name: t.description, detail: `${t.category || 'Transfer'} · ${new Date(t.created_at).toLocaleString()}`,
        amount: `${t.direction === 'in' ? '+' : '-'}₦${Number(t.amount).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
        icon: t.direction === 'in' ? '↙' : '↗', type: t.direction, color: t.direction === 'in' ? 'blue' : 'purple',
      })));
      setApiStatus('connected');
    }).catch(() => setApiStatus('demo'));
  }, []);

  function showNotice(message) { setNotice(message); window.setTimeout(() => setNotice(''), 3400); }

  async function submitTransfer(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount < 100 || !form.recipient.trim()) return showNotice('Add a recipient and an amount of at least ₦100.');
    try {
      const response = await fetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount, recipient: form.recipient }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Transfer could not be completed.');
      setTransactions([{ name: `To ${form.recipient}`, detail: `Transfer sent · Just now`, amount: `-₦${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`, icon: form.recipient.slice(0, 2).toUpperCase(), type: 'out', color: 'purple' }, ...transactions]);
      setApiStatus('connected'); showNotice('Transfer request created successfully.'); setModal(null); setForm({ amount: '', recipient: '' });
    } catch (error) {
      if (apiStatus === 'demo') {
        setTransactions([{ name: `To ${form.recipient}`, detail: 'Demo transfer · Just now', amount: `-₦${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`, icon: form.recipient.slice(0, 2).toUpperCase(), type: 'out', color: 'purple' }, ...transactions]);
        showNotice('Demo transfer added. Connect the API to process real payments.'); setModal(null); setForm({ amount: '', recipient: '' });
      } else showNotice(error.message);
    }
  }

  const openModal = kind => { setForm({ amount: '', recipient: '' }); setModal(kind); setMenuOpen(false); };
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="side-top"><Brand/><button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
      <div className="profile-switch"><div className="avatar avatar-user">AO</div><div className="profile-copy"><b>Amara Okafor</b><span>Personal account</span></div><ChevronDown size={15} className="muted"/></div>
      <div className="nav-caption">MENU</div><nav className="main-nav">{navItems.map(({ label, icon: Icon, badge }) => <button key={label} className={`nav-link ${active === label ? 'active' : ''}`} onClick={() => { setActive(label); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</button>)}</nav>
      <div className="nav-caption tools-caption">YOUR SPACE</div><nav className="main-nav"><button className={`nav-link ${active === 'Statements' ? 'active' : ''}`} onClick={() => { setActive('Statements'); setMenuOpen(false); }}><FileText size={18}/><span>Statements</span></button><button className={`nav-link ${active === 'Settings' ? 'active' : ''}`} onClick={() => { setActive('Settings'); setMenuOpen(false); }}><Settings size={18}/><span>Settings</span></button></nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>We’re always a message away.</p><button onClick={() => showNotice('Support chat will be available soon.')}>Get support <ChevronRight size={14}/></button></div><button className="nav-link logout" onClick={() => showNotice('You’re all caught up.')}><LogOut size={17}/><span>Log out</span></button><div className="version">PAY4ME FINANCIAL · V1.0.0</div></div>
    </aside>
    {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="mobile-brand"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button><Brand/></div><div className="breadcrumbs"><span>My account</span><ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"><button className="icon-button search-button" aria-label="Search" onClick={() => showNotice('Search is coming soon.')}><Search size={18}/></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => showNotice('You’re all caught up!')}><Bell size={18}/><i/></button><span className="top-divider"/><div className="avatar avatar-user top-avatar">AO</div><div className="top-user"><b>Amara Okafor</b><span>Personal</span></div><ChevronDown size={15} className="muted"/></div></header>
      <div className="page-content">{active === 'Overview' ? <><div className="welcome-row"><div><div className="eyebrow"><span className="status-dot"/> YOUR MONEY, MOVING WITH YOU</div><h1>Good morning, Amara <span className="wave">✳</span></h1><p className="welcome-sub">Here’s what’s happening with your money today.</p></div><button className="date-pill"><span className="calendar-icon">▦</span> {today} <ChevronDown size={14}/></button></div>
        <section className="overview-grid"><article className="balance-card"><div className="balance-orb orb-one"/><div className="balance-orb orb-two"/><div className="balance-top"><span className="balance-label">TOTAL BALANCE <span className="balance-lock"><ShieldCheck size={12}/> Secured</span></span><button className="balance-eye" onClick={() => setBalanceVisible(!balanceVisible)} aria-label="Toggle balance visibility">{balanceVisible ? <Eye size={17}/> : <EyeOff size={17}/>}</button></div><div className="balance-amount">{balanceVisible ? '₦ 2,485,500' : '₦ •••••••••'}<span>{balanceVisible ? '.00' : ''}</span></div><div className="balance-foot"><span>Available balance</span><span className="balance-change">↗ 12.8% <span>this month</span></span></div><div className="balance-line"/><div className="account-number"><span>Pay4me account</span><b>••••  ••••  9084</b></div><div className="balance-watermark">p4</div></article>
          <article className="quick-card"><div className="section-heading"><div><h2>Quick actions</h2><p>Move your money in a tap</p></div><span className="sparkle"><Sparkles size={16}/></span></div><div className="quick-actions"><button onClick={() => openModal('transfer')}><span className="quick-icon transfer"><ArrowUpRight size={20}/></span><b>Transfer</b><small>Send money</small></button><button onClick={() => openModal('fund')}><span className="quick-icon fund"><Plus size={20}/></span><b>Add money</b><small>Top up wallet</small></button><button onClick={() => openModal('airtime')}><span className="quick-icon airtime"><Smartphone size={20}/></span><b>Airtime</b><small>Buy airtime</small></button><button onClick={() => openModal('bills')}><span className="quick-icon bills"><Zap size={20}/></span><b>Pay bills</b><small>Utilities & more</small></button></div></article></section>
        <section className="promo-banner"><div className="promo-glow"/><div className="promo-art"><div className="gift-box"><Gift size={25}/></div><span className="orbit orbit-a"/><span className="orbit orbit-b"/><span className="promo-star">✦</span><span className="promo-star star-b">✧</span></div><div className="promo-copy"><span className="promo-kicker">A LITTLE SOMETHING FOR YOU</span><h2>Good things come to those who <em>refer.</em></h2><p>Invite your friends and earn up to ₦5,000 for every successful referral.</p><button onClick={() => showNotice('Your referral link is being prepared.')}>Invite a friend <ArrowUpRight size={15}/></button></div><div className="promo-count"><strong>₦5,000</strong><span>PER REFERRAL</span></div><span className="banner-decoration decor-one"/><span className="banner-decoration decor-two"/></section>
        <section className="lower-grid"><article className="transactions-card"><div className="card-heading"><div><h2>Recent transactions</h2><p>Your latest money moves</p></div><button className="text-action" onClick={() => setActive('Transactions')}>View all <ArrowUpRight size={15}/></button></div><div className="transaction-list">{transactions.slice(0, 4).map((item, index) => <div className="transaction-row" key={`${item.name}-${index}`}><span className={`transaction-avatar ${item.color}`}>{item.icon}</span><span className="transaction-copy"><b>{item.name}</b><small>{item.detail}</small></span><span className={`transaction-amount ${item.type}`}>{item.amount}</span><button className="row-more" aria-label={`More about ${item.name}`} onClick={() => showNotice(`${item.name} · ${item.amount}`)}><MoreHorizontal size={19}/></button></div>)}</div><div className="transaction-footer"><span><span className={`api-dot ${apiStatus}`}/>{apiStatus === 'connected' ? 'Live account activity' : 'Preview account activity'}</span><button onClick={() => setActive('Transactions')}>See all transactions <ChevronRight size={14}/></button></div></article>
          <article className="card-panel"><div className="card-heading"><div><h2>Your cards</h2><p>Manage your virtual cards</p></div><button className="more-circle" onClick={() => showNotice('Card settings are coming soon.')} aria-label="Card options"><MoreHorizontal size={19}/></button></div><div className="bank-card"><div className="bank-card-top"><Brand/><span className="contactless"><Wifi size={18}/></span></div><span className="card-chip"><i/><i/><i/><i/></span><div className="card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;4082</div><div className="bank-card-bottom"><span><small>CARD HOLDER</small><b>AMARA OKAFOR</b></span><span><small>EXPIRES</small><b>09/27</b></span><b className="mastercard"><i/><i/></b></div><div className="card-shine"/></div><div className="card-bottom"><div><span className="card-status-dot"/>Active <span className="card-last4">···· 4082</span></div><button onClick={() => showNotice('Your card controls are coming soon.')}>Manage card <ArrowUpRight size={14}/></button></div></article></section>
        <footer className="page-footer"><span>© 2024 Pay4me Financial Technologies</span><span className="footer-links"><button onClick={() => showNotice('Privacy policy coming soon.')}>Privacy</button><button onClick={() => showNotice('Terms coming soon.')}>Terms</button><button onClick={() => showNotice('Security information coming soon.')}>Security</button></span><span className="footer-secure"><ShieldCheck size={13}/> Your money is protected</span></footer>
      </> : <WorkspacePages active={active} transactions={transactions} showNotice={showNotice}/>}
      </div>
    </main>
    {notice && <div className="toast"><span className="toast-check">✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
    {modal && <div className="modal-backdrop" onClick={() => setModal(null)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="modal-kicker">PAY4ME WALLET</span><h2>{modal === 'transfer' ? 'Send money' : modal === 'fund' ? 'Add money' : modal === 'airtime' ? 'Buy airtime' : 'Pay a bill'}</h2></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close"><X size={19}/></button></div><p className="modal-info">{modal === 'transfer' ? 'Send money securely to any Nigerian bank.' : modal === 'fund' ? 'Choose an amount to add to your wallet.' : 'This feature is ready to connect to your payment provider.'}</p><form onSubmit={modal === 'transfer' ? submitTransfer : e => { e.preventDefault(); showNotice('Payment provider setup is needed to complete this action.'); setModal(null); }}><label>{modal === 'transfer' ? 'Recipient account or name' : modal === 'airtime' ? 'Phone number' : modal === 'bills' ? 'Customer or meter number' : 'Amount'}</label><input autoFocus placeholder={modal === 'transfer' ? 'e.g. 0123456789 or Tunde' : modal === 'airtime' ? '080 0000 0000' : modal === 'bills' ? 'Enter your account number' : '₦ 0.00'} value={modal === 'transfer' ? form.recipient : form.recipient} onChange={e => setForm({ ...form, recipient: e.target.value })}/>{modal !== 'transfer' && <><label className="amount-label">Amount</label><div className="amount-input"><span>₦</span><input type="number" min="100" step="50" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></div></>} {modal === 'transfer' && <><label className="amount-label">Amount</label><div className="amount-input"><span>₦</span><input type="number" min="100" step="50" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></div></>}<div className="available-note">Available balance <b>₦2,485,500.00</b></div><button className="primary-button" type="submit">{modal === 'transfer' ? 'Continue transfer' : modal === 'fund' ? 'Continue to fund' : 'Continue'}<ArrowUpRight size={17}/></button></form><div className="modal-secure"><ShieldCheck size={14}/> Protected with bank-grade security</div></section></div>}
  </div>;
}

export default App;
