import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { auth, db } from './firebase';
import { PRIORITY, STATUS, ticketCounts } from './logic';
import './App.css';

// Each ticket has its own reply box.
function TicketCard({ ticket, role, userId, agents, saveTicket }) {
  const [reply, setReply] = useState(ticket.reply || '');
  const canEdit = role === 'admin' || (role === 'agent' && ticket.assignedTo === userId);

  return (
    <article className="ticket">
      <div className="ticket-heading">
        <h3>{ticket.subject}</h3>
        <span className="tag">{ticket.status}</span>
      </div>
      <p>{ticket.details}</p>
      <small>From: {ticket.customerEmail} · Priority: {ticket.priority}</small>

      {role === 'admin' && (
        <label>Assign an agent
          <select value={ticket.assignedTo} onChange={(e) => saveTicket(ticket.id, { assignedTo: e.target.value })}>
            <option value="">Unassigned</option>
            {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
          </select>
        </label>
      )}

      {canEdit && (
        <div className="edit-ticket">
          <label>Ticket status
            <select value={ticket.status} onChange={(e) => saveTicket(ticket.id, { status: e.target.value })}>
              {STATUS.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>Reply to customer
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength="1000" rows="2" />
          </label>
          <button onClick={() => saveTicket(ticket.id, { reply })}>Save reply</button>
        </div>
      )}

      {!canEdit && ticket.reply && <div className="reply"><strong>Support response:</strong> {ticket.reply}</div>}
      {role === 'agent' && !canEdit && <small>Waiting for an administrator to assign this ticket.</small>}
    </article>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [people, setPeople] = useState([]);
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [notice, setNotice] = useState('');

  // Firebase tells us who is logged in.
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // A user's Firestore profile tells us their role.
  useEffect(() => {
    if (!user) { setProfile(null); return; }
    return onSnapshot(doc(db, 'users', user.uid),
      (snapshot) => setProfile(snapshot.data() || null),
      (error) => setNotice(error.message));
  }, [user]);

  // Customers see their own tickets. Staff can see the support queue.
  useEffect(() => {
    if (!user || !profile) { setTickets([]); return; }
    const ticketsRef = collection(db, 'tickets');
    const source = profile.role === 'customer'
      ? query(ticketsRef, where('ownerId', '==', user.uid)) : ticketsRef;
    return onSnapshot(source, (snapshot) => {
      const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      setTickets(items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    }, (error) => setNotice(error.message));
  }, [user, profile?.role]);

  // Administrators can see users and assign agents.
  useEffect(() => {
    if (profile?.role !== 'admin') { setPeople([]); return; }
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      setPeople(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    }, (error) => setNotice(error.message));
  }, [profile?.role]);

  async function submitLogin(event) {
    event.preventDefault();
    setNotice('');
    try {
      if (register) {
        if (name.trim().length < 2) {
          setNotice('Please enter a name with at least 2 characters.');
          return;
        }
        const account = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', account.user.uid), {
          name: name.trim(), email: account.user.email, role: 'customer',
        });
        await signOut(auth);
        setRegister(false);
        setNotice('Account created. Please log in.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error) { setNotice(error.message); }
  }

  async function createTicket(event) {
    event.preventDefault();
    if (subject.trim().length < 3 || details.trim().length < 10) {
      setNotice('Enter a longer subject and description before submitting.');
      return;
    }
    try {
      await addDoc(collection(db, 'tickets'), {
        ownerId: user.uid, customerEmail: user.email,
        subject: subject.trim(), details: details.trim(), priority,
        status: 'Open', assignedTo: '', reply: '', createdAt: serverTimestamp(),
      });
      setSubject(''); setDetails(''); setPriority('Normal');
      setNotice('Your ticket has been submitted.');
    } catch (error) { setNotice(error.message); }
  }

  async function saveTicket(id, changes) {
    try {
      await updateDoc(doc(db, 'tickets', id), changes);
      setNotice('Changes saved.');
    } catch (error) { setNotice(error.message); }
  }

  async function changeRole(id, role) {
    try {
      await updateDoc(doc(db, 'users', id), { role });
      setNotice('User role updated.');
    } catch (error) { setNotice(error.message); }
  }

  const counts = ticketCounts(tickets);
  const agents = people.filter((person) => person.role === 'agent');

  if (!user) return (
    <main className="auth-page">
      <section className="panel auth-box">
        <h1>Evolving Ltd</h1>
        <p>Customer Support Service Desk</p>
        <h2>{register ? 'Create a customer account' : 'Sign in'}</h2>
        <form onSubmit={submitLogin}>
          {register && <label>Full name<input required minLength="2" maxLength="80" value={name} onChange={(e) => setName(e.target.value)} /></label>}
          <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" required minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button type="submit">{register ? 'Register' : 'Log in'}</button>
        </form>
        <button className="link-button" onClick={() => { setRegister(!register); setNotice(''); }}>
          {register ? 'Already registered? Sign in' : 'New customer? Create an account'}
        </button>
        <p className="hint">Agents and admins use the same login. Firebase decides their role.</p>
        {notice && <p className="notice">{notice}</p>}
      </section>
    </main>
  );

  if (!profile) return <main className="auth-page"><section className="panel"><h2>Loading account...</h2><p>If this stays visible, check that your user document exists in Firestore.</p><button onClick={() => signOut(auth)}>Sign out</button></section></main>;

  return (
    <main className="layout">
      <header className="topbar">
        <div><h1>Evolving Ltd</h1><p>Customer Support Portal</p></div>
        <div className="account"><span>{profile.name} · <strong>{profile.role}</strong></span><button onClick={() => signOut(auth)}>Sign out</button></div>
      </header>
      {notice && <p className="notice">{notice}</p>}

      <section className="stats">
        <div className="panel"><strong>{counts.total}</strong><span>Total tickets</span></div>
        <div className="panel"><strong>{counts.open}</strong><span>Open</span></div>
        <div className="panel"><strong>{counts.resolved}</strong><span>Resolved</span></div>
      </section>

      {profile.role === 'customer' && (
        <section className="panel">
          <h2>Submit a support ticket</h2>
          <form onSubmit={createTicket}>
            <label>Subject<input required minLength="3" maxLength="100" value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
            <label>Describe your problem<textarea required minLength="10" maxLength="1500" rows="4" value={details} onChange={(e) => setDetails(e.target.value)} /></label>
            <label>Priority<select value={priority} onChange={(e) => setPriority(e.target.value)}>{PRIORITY.map((value) => <option key={value}>{value}</option>)}</select></label>
            <button type="submit">Submit ticket</button>
          </form>
        </section>
      )}

      {profile.role === 'admin' && (
        <section className="panel">
          <h2>Manage user roles</h2>
          <p className="hint">Only administrators can promote customers to support agents.</p>
          <div className="users">
            {people.map((person) => <div className="user-row" key={person.id}>
              <span>{person.name} <small>({person.email})</small></span>
              <select value={person.role} disabled={person.id === user.uid}
                onChange={(e) => changeRole(person.id, e.target.value)}>
                <option value="customer">Customer</option><option value="agent">Agent</option><option value="admin">Admin</option>
              </select>
            </div>)}
          </div>
        </section>
      )}

      <section className="panel">
        <h2>{profile.role === 'customer' ? 'My tickets' : 'Support queue'}</h2>
        {tickets.length === 0 && <p>No support tickets yet.</p>}
        <div className="ticket-list">
          {tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket}
            role={profile.role} userId={user.uid} agents={agents} saveTicket={saveTicket} />)}
        </div>
      </section>
    </main>
  );
}
