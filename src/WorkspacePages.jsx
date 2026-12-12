import { useMemo, useState } from 'react';
import {
  ArrowDownLeft, ArrowUpRight, CalendarDays, Check, CheckCircle2, ChevronDown,
  ChevronRight, CircleHelp, CreditCard, Download, FileText, Filter, Landmark,
  LockKeyhole, Mail, MoreHorizontal, Pause, Phone, Plus, Search, Settings,
  ShieldCheck, Smartphone, ToggleLeft, Tv, Wifi, Zap,
} from 'lucide-react';

const pageInfo = {
  Transactions: ['Transactions', 'Track every payment, transfer and wallet movement.'],
  Cards: ['Cards', 'Manage your virtual cards and card security.'],
  'Airtime & data': ['Airtime & data', 'Top up any Nigerian network in a few taps.'],
  'Pay bills': ['Pay bills', 'Take care of utilities and everyday services.'],
  Beneficiaries: ['Beneficiaries', 'Your saved people and accounts, all in one place.'],
  Statements: ['Statements', 'Review and download your account activity.'],
  Settings: ['Settings', 'Manage your profile, preferences and security.'],
};

const initialBeneficiaries = [];

function PageTitle({ name, action }) {
  const [title, subtitle] = pageInfo[name];
  return <div className="workspace-heading"><div><div className="eyebrow"><span className="status-dot"/> PAY4ME WALLET</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Metric({ label, value, note, icon: Icon }) {
  return <article className="workspace-metric"><span className="metric-icon"><Icon size={17}/></span><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>;
}

function TransactionsPage({ transactions, showNotice }) {
  const [query, setQuery] = useState('');
  const [direction, setDirection] = useState('All activity');
  const filtered = useMemo(() => transactions.filter(item => {
    const matchesQuery = `${item.name} ${item.detail}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (direction === 'All activity' || item.type === (direction === 'Money in' ? 'in' : 'out'));
  }), [transactions, query, direction]);
  const incoming = transactions.filter(item => item.type === 'in').length;
  const outgoing = transactions.filter(item => item.type === 'out').length;
  return <><PageTitle name="Transactions" action={<button className="workspace-button secondary-button" onClick={() => showNotice('Your transaction export is ready from Statements.')}><Download size={15}/> Export</button>}/>
    <div className="workspace-metrics"><Metric label="TOTAL ACTIVITY" value={transactions.length} note="Transactions in your activity" icon={Filter}/><Metric label="MONEY IN" value={incoming} note="Incoming payments" icon={ArrowDownLeft}/><Metric label="MONEY OUT" value={outgoing} note="Outgoing payments" icon={ArrowUpRight}/></div>
    <section className="workspace-panel"><div className="workspace-panel-head"><div><h2>All transactions</h2><p>Search and filter your account activity</p></div><span className="period-chip"><span className="api-dot connected"/> Updated just now</span></div><div className="filter-row"><label className="table-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search transactions"/></label><label className="select-wrap"><Filter size={15}/><select value={direction} onChange={e => setDirection(e.target.value)}><option>All activity</option><option>Money in</option><option>Money out</option></select><ChevronDown size={14}/></label><button className="select-wrap date-filter" onClick={() => showNotice('Date range filters are coming soon.')}><CalendarDays size={15}/> This month <ChevronDown size={14}/></button></div>
      {filtered.length ? <div className="transaction-table"><div className="table-header"><span>DESCRIPTION</span><span>DATE</span><span>AMOUNT</span><span>STATUS</span></div>{filtered.map((item,index)=><button className="table-row" key={`${item.name}-${index}`} onClick={() => showNotice(`${item.name} · ${item.amount}`)}><span className="table-description"><span className={`transaction-avatar ${item.color}`}>{item.icon}</span><span><b>{item.name}</b><small>{item.detail.split('·')[0]}</small></span></span><span className="table-date">{item.detail.split('·').at(-1)?.trim()}</span><span className={`table-amount transaction-amount ${item.type}`}>{item.amount}</span><span className="table-status"><CheckCircle2 size={13}/> Successful</span></button>)}</div> : <div className="empty-state"><Search size={21}/><b>No transactions found</b><span>Try another search or filter.</span></div>}
    </section>
  </>;
}

function CardsPage() {
  return <><PageTitle name="Cards"/><section className="workspace-panel no-data-panel"><span className="no-data-icon"><CreditCard size={23}/></span><h2>No cards linked to this account</h2><p>When card issuing is connected to Pay4me, your active cards and security controls will appear here.</p></section></>;
}

function AirtimePage({ showNotice }) {
  const [product, setProduct] = useState('Airtime');
  const [network, setNetwork] = useState('MTN');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('1000');
  const networks = [['MTN','yellow'],['Airtel','red'],['Glo','green'],['9mobile','teal']];
  return <><PageTitle name="Airtime & data"/><div className="service-layout"><section className="workspace-panel service-form-panel"><div className="service-tabs"><button className={product === 'Airtime' ? 'selected' : ''} onClick={() => setProduct('Airtime')}><Smartphone size={16}/> Airtime</button><button className={product === 'Data' ? 'selected' : ''} onClick={() => setProduct('Data')}><Wifi size={16}/> Data bundles</button></div><div className="form-section-label">SELECT NETWORK</div><div className="network-grid">{networks.map(([name,color])=><button key={name} onClick={() => setNetwork(name)} className={`network-option ${network === name ? 'chosen' : ''}`}><span className={`network-logo ${color}`}>{name === '9mobile' ? '9' : name[0]}</span><b>{name}</b>{network === name && <Check size={14}/>}</button>)}</div><label className="field-label">Phone number</label><div className="form-input-with-icon"><Phone size={16}/><input inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="080 0000 0000"/></div>{product === 'Data' && <><label className="field-label">Choose a bundle</label><select className="workspace-select"><option>1.5 GB · 30 days · ₦1,000</option><option>3 GB · 30 days · ₦2,000</option><option>10 GB · 30 days · ₦5,000</option></select></>}<label className="field-label">{product === 'Data' ? 'Bundle price' : 'Amount'}</label><div className="amount-input workspace-amount"><span>₦</span><input type="number" min="50" step="50" value={amount} onChange={e => setAmount(e.target.value)}/></div>{product === 'Airtime' && <div className="amount-presets">{['500','1000','2000','5000'].map(value=><button className={amount === value ? 'chosen' : ''} key={value} onClick={() => setAmount(value)}>₦{Number(value).toLocaleString()}</button>)}</div>}<button className="workspace-button service-submit" onClick={() => { if (!/^0\d{10}$/.test(phone.replace(/\s/g,''))) return showNotice('Enter a valid 11-digit Nigerian phone number.'); if (Number(amount) < 50) return showNotice('Enter an amount of at least ₦50.'); showNotice(`${product} purchase is ready for ${phone}. Connect a payment provider to complete it.`); }}>Continue <ArrowUpRight size={16}/></button><div className="secure-caption"><ShieldCheck size={13}/> Your top-up details are encrypted</div></section><aside className="workspace-panel service-aside"><span className="aside-illustration airtime-illustration"><Smartphone size={29}/></span><h2>Instant top-ups</h2><p>Recharge your line or buy data for yourself and the people you care about.</p><div className="aside-benefit"><CheckCircle2 size={15}/> Available 24/7</div><div className="aside-benefit"><CheckCircle2 size={15}/> Works with all major networks</div><div className="aside-benefit"><CheckCircle2 size={15}/> Receipt saved to transactions</div></aside></div></>;
}

function BillsPage({ showNotice }) {
  const [category, setCategory] = useState('Electricity');
  const [provider, setProvider] = useState('Ikeja Electric');
  const [customer, setCustomer] = useState('');
  const [amount, setAmount] = useState('');
  const categories=[['Electricity',Zap],['Cable TV',Tv],['Internet',Wifi],['Education',FileText]];
  const providers = category === 'Electricity' ? ['Ikeja Electric','Eko Electric','Abuja Electric','Kano Electric'] : category === 'Cable TV' ? ['DSTV','GOtv','Startimes'] : category === 'Internet' ? ['Spectranet','Smile','Airtel broadband'] : ['JAMB','WAEC','NECO'];
  return <><PageTitle name="Pay bills"/><div className="bill-layout"><section className="workspace-panel bill-main"><h2>What would you like to pay?</h2><p className="panel-subtext">Choose a category to get started.</p><div className="bill-category-grid">{categories.map(([name,Icon])=><button className={`bill-category ${category === name ? 'selected' : ''}`} key={name} onClick={() => {setCategory(name); setProvider(name === 'Electricity' ? 'Ikeja Electric' : name === 'Cable TV' ? 'DSTV' : name === 'Internet' ? 'Spectranet' : 'JAMB');}}><span><Icon size={19}/></span><b>{name}</b>{category === name && <Check size={14}/>}</button>)}</div><div className="bill-fields"><label className="field-label">Provider</label><select className="workspace-select" value={provider} onChange={e => setProvider(e.target.value)}>{providers.map(item=><option key={item}>{item}</option>)}</select><label className="field-label">{category === 'Electricity' ? 'Meter number' : category === 'Cable TV' ? 'Smartcard / IUC number' : category === 'Internet' ? 'Account number' : 'Registration number'}</label><input className="plain-input" value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Enter your customer number"/>{category === 'Electricity' && <div className="meter-type"><button className="chosen">Prepaid meter</button><button>Postpaid meter</button></div>}<label className="field-label">Amount</label><div className="amount-input workspace-amount"><span>₦</span><input type="number" min="100" placeholder="0.00" value={amount} onChange={e=>setAmount(e.target.value)}/></div><button className="workspace-button service-submit" onClick={() => {if(customer.trim().length < 6) return showNotice('Enter a valid customer or meter number.'); if(Number(amount) < 100) return showNotice('Enter an amount of at least ₦100.'); showNotice(`${category} payment is ready to review. Connect a biller to complete it.`);}}>Review payment <ArrowUpRight size={16}/></button></div></section><aside className="workspace-panel bill-summary"><div className="summary-icon"><ShieldCheck size={19}/></div><h2>Pay with confidence</h2><p>Check your details before confirming a bill payment.</p><div className="summary-rule"/><div className="summary-row"><span>Payment category</span><b>{category}</b></div><div className="summary-row"><span>Provider</span><b>{provider}</b></div><div className="summary-row"><span>Service fee</span><b>₦0.00</b></div><div className="bill-help"><CircleHelp size={15}/><span>Need help? Contact support if your payment is delayed.</span></div></aside></div></>;
}

function BeneficiariesPage({ showNotice }) {
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newPerson, setNewPerson] = useState({ name: '', bank: '', account: '' });
  const visible = beneficiaries.filter(person => `${person.name} ${person.bank}`.toLowerCase().includes(query.toLowerCase()));
  const addBeneficiary = event => {
    event.preventDefault();
    if (!newPerson.name.trim() || !newPerson.bank.trim() || newPerson.account.replace(/\D/g,'').length !== 10) return showNotice('Enter a name, bank and valid 10-digit account number.');
    setBeneficiaries([{ ...newPerson, account: `•••• •••• ${newPerson.account.slice(-4)}`, initials: newPerson.name.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase(), color: 'blue' }, ...beneficiaries]);
    setNewPerson({ name: '', bank: '', account: '' }); setShowForm(false); showNotice('Beneficiary saved for this session.');
  };
  return <><PageTitle name="Beneficiaries" action={<button className="workspace-button" onClick={() => setShowForm(!showForm)}><Plus size={16}/> Add beneficiary</button>}/><div className="workspace-metrics"><Metric label="SAVED BENEFICIARIES" value={beneficiaries.length} note="Ready for a transfer" icon={Landmark}/><Metric label="FREQUENTLY USED" value="2" note="Your recent recipients" icon={Smartphone}/><Metric label="SECURITY" value="Protected" note="Details are masked" icon={ShieldCheck}/></div>{showForm && <form className="workspace-panel add-beneficiary-form" onSubmit={addBeneficiary}><div><h2>Add a beneficiary</h2><p>Enter the account details you want to save.</p></div><div className="beneficiary-form-fields"><input aria-label="Beneficiary name" placeholder="Account name" value={newPerson.name} onChange={e=>setNewPerson({...newPerson,name:e.target.value})}/><input aria-label="Bank name" placeholder="Bank name" value={newPerson.bank} onChange={e=>setNewPerson({...newPerson,bank:e.target.value})}/><input aria-label="Account number" inputMode="numeric" maxLength={10} placeholder="10-digit account number" value={newPerson.account} onChange={e=>setNewPerson({...newPerson,account:e.target.value.replace(/\D/g,'').slice(0,10)})}/><button className="workspace-button" type="submit">Save beneficiary <Check size={15}/></button></div></form>}<section className="workspace-panel beneficiary-panel"><div className="workspace-panel-head"><div><h2>Your beneficiaries</h2><p>Select a saved person when making a transfer</p></div><label className="table-search compact-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search people"/></label></div><div className="beneficiary-list">{visible.map(person=><div className="beneficiary-row" key={person.name}><span className={`beneficiary-avatar ${person.color}`}>{person.initials}</span><span className="beneficiary-info"><b>{person.name}</b><small>{person.bank} · {person.account}</small></span><span className="beneficiary-favorite"><CheckCircle2 size={14}/> Verified</span><button className="workspace-button secondary-button beneficiary-send" onClick={()=>showNotice(`Select ${person.name} in Send money to prepare a transfer.`)}>Send money <ArrowUpRight size={14}/></button><button className="more-circle" aria-label={`More about ${person.name}`} onClick={()=>showNotice(`${person.name} · ${person.bank} · ${person.account}`)}><MoreHorizontal size={17}/></button></div>)}</div>{visible.length === 0 && <div className="empty-state"><Search size={21}/><b>No saved people found</b><span>Try another name or bank.</span></div>}</section><p className="privacy-note"><LockKeyhole size={13}/> Account numbers are masked to protect your saved details.</p></>;
}

function StatementsPage({ transactions, showNotice }) {
  const downloadStatement = () => {
    const rows = [['Description','Details','Amount'], ...transactions.map(item=>[item.name,item.detail,item.amount])];
    const csv = rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); link.download='pay4me-transactions.csv'; link.click(); URL.revokeObjectURL(link.href);
    showNotice('Your transaction statement has been downloaded.');
  };
  const period = new Date().toLocaleDateString('en-NG', { month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' });
  return <><PageTitle name="Statements" action={<button className="workspace-button" onClick={downloadStatement} disabled={!transactions.length}><Download size={16}/> Download statement</button>}/><div className="workspace-metrics"><Metric label="ACCOUNT" value="Personal wallet" note="Private account activity" icon={Landmark}/><Metric label="PERIOD" value={period} note="Current calendar month" icon={CalendarDays}/><Metric label="TRANSACTIONS" value={transactions.length} note="Records returned by your account" icon={FileText}/></div><section className="workspace-panel statement-panel"><div className="workspace-panel-head"><div><h2>Account activity</h2><p>Statement contents are generated from your saved transactions.</p></div><span className="period-chip">CSV</span></div>{transactions.length ? <div className="statement-list"><div className="statement-row"><span className="statement-file"><FileText size={18}/></span><span className="statement-info"><b>{period} activity statement</b><small>{transactions.length} transactions · Latest account records</small></span><span className="statement-format">CSV</span><button className="download-icon" aria-label="Download statement" onClick={downloadStatement}><Download size={16}/></button></div></div> : <div className="empty-state"><FileText size={21}/><b>No statement activity yet</b><span>Your account activity will appear here when transactions are recorded.</span></div>}</section><div className="statement-note"><ShieldCheck size={16}/><span><b>Your statements stay private.</b> Downloads are prepared from the signed in account's activity.</span></div></>;
}

function SettingsPage({ showNotice, user }) {
  const [alerts, setAlerts] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [profile, setProfile] = useState({ name:user.fullName, email:user.email, phone:'' });
  const [saved, setSaved] = useState(false);
  const update = (key,value) => {setSaved(false);setProfile({...profile,[key]:value});};
  return <><PageTitle name="Settings" action={<button className="workspace-button" onClick={() => {setSaved(true);showNotice('Your profile changes have been saved in this preview.');}}>{saved ? <Check size={16}/> : null} Save changes</button>}/><div className="settings-layout"><div className="settings-main"><section className="workspace-panel settings-panel"><div className="workspace-panel-head"><div><h2>Personal information</h2><p>Update the details linked to your profile</p></div><span className="settings-complete"><CheckCircle2 size={14}/> Profile verified</span></div><div className="settings-fields"><label className="settings-field">Full name<input value={profile.name} onChange={e=>update('name',e.target.value)}/></label><label className="settings-field">Email address<span className="field-icon"><Mail size={15}/><input value={profile.email} onChange={e=>update('email',e.target.value)}/></span></label><label className="settings-field">Phone number<span className="field-icon"><Phone size={15}/><input value={profile.phone} onChange={e=>update('phone',e.target.value)}/></span></label></div></section><section className="workspace-panel settings-panel"><div className="workspace-panel-head"><div><h2>Notifications</h2><p>Choose what you want to hear from us about</p></div></div><button className="control-row" onClick={()=>setAlerts(!alerts)}><span className="control-icon"><Smartphone size={17}/></span><span><b>Transaction alerts</b><small>Get notified when money moves</small></span><span className={`switch ${alerts?'on':''}`}><i/></span></button><button className="control-row" onClick={()=>setMarketing(!marketing)}><span className="control-icon"><Mail size={17}/></span><span><b>Product updates</b><small>Tips, news and occasional offers</small></span><span className={`switch ${marketing?'on':''}`}><i/></span></button></section></div><aside className="settings-side"><section className="workspace-panel security-panel"><span className="security-illustration"><ShieldCheck size={21}/></span><h2>Security &amp; privacy</h2><p>Keep your account protected with these tools.</p><button className="security-link" onClick={()=>showNotice('Password management is coming soon.')}><LockKeyhole size={15}/><span><b>Password</b><small>Last updated 3 months ago</small></span><ChevronRight size={16}/></button><button className="security-link" onClick={()=>showNotice('Two-step verification setup is coming soon.')}><ShieldCheck size={15}/><span><b>Two-step verification</b><small>Add another layer of security</small></span><ChevronRight size={16}/></button><button className="security-link" onClick={()=>showNotice('Device management is coming soon.')}><Smartphone size={15}/><span><b>Active devices</b><small>1 device signed in</small></span><ChevronRight size={16}/></button></section><section className="workspace-panel support-panel"><CircleHelp size={18}/><b>Need help with your account?</b><p>Our support team is here to help you.</p><button onClick={()=>showNotice('Support chat will be available soon.')}>Contact support <ArrowUpRight size={14}/></button></section></aside></div></>;
}

export default function WorkspacePages({ active, transactions, showNotice }) {
  if (active === 'Transactions') return <TransactionsPage transactions={transactions} showNotice={showNotice}/>;
  if (active === 'Cards') return <CardsPage showNotice={showNotice}/>;
  if (active === 'Airtime & data') return <AirtimePage showNotice={showNotice}/>;
  if (active === 'Pay bills') return <BillsPage showNotice={showNotice}/>;
  if (active === 'Beneficiaries') return <BeneficiariesPage showNotice={showNotice}/>;
  if (active === 'Statements') return <StatementsPage transactions={transactions} showNotice={showNotice}/>;
  if (active === 'Settings') return <SettingsPage showNotice={showNotice} user={user}/>;
  return null;
}
