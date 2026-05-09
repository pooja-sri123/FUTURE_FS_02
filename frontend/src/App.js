import React, { useState, useEffect } from 'react';
import { getLeads, addLead, updateLead, addNote, login } from './api';
import './App.css';

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [leads, setLeads] = useState([]);
  const [view, setView] = useState('dashboard');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [noteText, setNoteText] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [addForm, setAddForm] = useState({ name:'', email:'', phone:'', company:'', source:'Website Form', service:'Web Development', status:'new' });

  useEffect(() => { if (authed) fetchLeads(); }, [authed]);

  const fetchLeads = async () => {
    try { const res = await getLeads(); setLeads(res.data); }
    catch (e) { console.error(e); }
  };

  const handleLogin = async () => {
  try {
    const res = await login(loginForm);
    localStorage.setItem('token', res.data.token);
    setAuthed(true); 
    setLoginError('');
    fetchLeads();
  } catch(e) { 
    setLoginError('Invalid credentials'); 
  }
};

  const handleAddLead = async () => {
  if (!addForm.name || !addForm.email) return alert('Name and email required');
  try {
    await addLead(addForm); 
    await fetchLeads(); 
    setModal(null);
    setAddForm({ name:'', email:'', phone:'', company:'', source:'Website Form', service:'Web Development', status:'new' });
  } catch(e) {
    console.error('Add lead error:', e.response?.data || e.message);
    alert('Error: ' + (e.response?.data?.error || e.message));
  }
};

  const handleStatusChange = async (id, status) => {
    await updateLead(id, { status }); fetchLeads();
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    await addNote(selected._id, noteText); setNoteText(''); fetchLeads();
    const res = await getLeads();
    setSelected(res.data.find(l => l._id === selected._id));
  };

  const filtered = leads.filter(l => {
    const matchStatus = filterStatus === 'all' || l.status === filterStatus;
    const matchSearch = (l.name + l.email + l.company).toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const byStatus = s => leads.filter(l => l.status === s).length;
  const rate = leads.length ? Math.round(byStatus('converted') / leads.length * 100) : 0;

  if (!authed) return (
    <div style={styles.loginWrap}>
      <div style={styles.loginCard}>
        <div style={styles.brand}>⬡ LeadFlow</div>
        <div style={styles.brandSub}>MINI CRM · ADMIN PANEL</div>
        {loginError && <div style={styles.errorMsg}>{loginError}</div>}
        <input style={styles.input} placeholder="Username" value={loginForm.username}
          onChange={e => setLoginForm({...loginForm, username: e.target.value})} />
        <input style={styles.input} type="password" placeholder="Password" value={loginForm.password}
          onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
        <button style={styles.loginBtn} onClick={handleLogin}>Sign in</button>
        <div style={styles.hint}>Hint: admin / crm2026</div>
      </div>
    </div>
  );

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarBrand}><div style={styles.brand}>⬡ LeadFlow</div><div style={styles.brandSub}>MINI CRM</div></div>
        {[['📊','Dashboard','dashboard'],['👥','All Leads','leads']].map(([icon,label,v]) => (
          <div key={v} style={{...styles.navItem, ...(view===v?styles.navActive:{})}} onClick={() => setView(v)}>
            <span>{icon}</span><span>{label}</span>
          </div>
        ))}
        <div style={{flex:1}} />
        <div style={styles.navItem} onClick={() => { localStorage.removeItem('token'); setAuthed(false); }}>
          <span>→</span><span>Sign out</span>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>
        <div style={styles.topbar}>
          <span style={styles.topbarTitle}>{view === 'dashboard' ? 'Dashboard' : 'All Leads'}</span>
          <span style={styles.adminChip}>● Admin</span>
        </div>
        <div style={styles.content}>
          {view === 'dashboard' ? (
            <div>
              <div style={styles.statsRow}>
                {[['Total',leads.length,'#60a5fa'],['New',byStatus('new'),'#a78bfa'],['Contacted',byStatus('contacted'),'#fbbf24'],['Converted',byStatus('converted'),'#4ade80']].map(([l,v,c]) => (
                  <div key={l} style={styles.statCard}><div style={styles.statLabel}>{l}</div><div style={{...styles.statNum,color:c}}>{v}</div></div>
                ))}
              </div>
              <div style={styles.card}>
                <div style={styles.cardTitle}>Pipeline · {rate}% conversion</div>
                <div style={styles.pipeBar}>
                  {[['#60a5fa',byStatus('new')],['#fbbf24',byStatus('contacted')],['#4ade80',byStatus('converted')],['#f87171',byStatus('lost')]].map(([c,n],i) => (
                    <div key={i} style={{flex:n||0.1,background:c,height:'100%',borderRadius:'3px'}} />
                  ))}
                </div>
              </div>
              <div style={styles.cardTitle}>Recent Leads</div>
              {leads.slice(0,4).map(lead => <LeadRow key={lead._id} lead={lead} onView={() => { setSelected(lead); setModal('detail'); }} onStatus={handleStatusChange} />)}
            </div>
          ) : (
            <div>
              <div style={styles.bar}>
                <input style={{...styles.input,flex:1,margin:0}} placeholder="Search leads…" value={search} onChange={e => setSearch(e.target.value)} />
                {['all','new','contacted','converted','lost'].map(s => (
                  <button key={s} style={{...styles.filterBtn,...(filterStatus===s?styles.filterActive:{})}} onClick={() => setFilterStatus(s)}>{s==='all'?'All':s.charAt(0).toUpperCase()+s.slice(1)}</button>
                ))}
                <button style={styles.addBtn} onClick={() => setModal('add')}>+ Add Lead</button>
              </div>
              {filtered.map(lead => <LeadRow key={lead._id} lead={lead} onView={() => { setSelected(lead); setModal('detail'); }} onStatus={handleStatusChange} />)}
              {filtered.length === 0 && <div style={styles.empty}>No leads found</div>}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {modal === 'add' && (
        <div style={styles.backdrop} onClick={e => e.target===e.currentTarget&&setModal(null)}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}><span style={styles.cardTitle}>Add New Lead</span><button style={styles.closeBtn} onClick={() => setModal(null)}>✕</button></div>
            <div style={styles.modalBody}>
              {[['Name','name','text'],['Email','email','email'],['Phone','phone','text'],['Company','company','text']].map(([l,k,t]) => (
                <div key={k} style={styles.field}><label style={styles.label}>{l}</label>
                  <input style={styles.input} type={t} value={addForm[k]} onChange={e => setAddForm({...addForm,[k]:e.target.value})} /></div>
              ))}
              <div style={styles.field}><label style={styles.label}>Status</label>
                <select style={styles.input} value={addForm.status} onChange={e => setAddForm({...addForm,status:e.target.value})}>
                  {['new','contacted','converted','lost'].map(s => <option key={s}>{s}</option>)}
                </select></div>
            </div>
            <div style={styles.modalFooter}>
              <button style={styles.filterBtn} onClick={() => setModal(null)}>Cancel</button>
              <button style={styles.addBtn} onClick={handleAddLead}>Save Lead</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'detail' && selected && (
        <div style={styles.backdrop} onClick={e => e.target===e.currentTarget&&setModal(null)}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}><span style={styles.cardTitle}>{selected.name}</span><button style={styles.closeBtn} onClick={() => setModal(null)}>✕</button></div>
            <div style={styles.modalBody}>
              {[['Email',selected.email],['Phone',selected.phone||'—'],['Company',selected.company||'—'],['Source',selected.source],['Status',selected.status]].map(([k,v]) => (
                <div key={k} style={styles.detailRow}><span style={styles.detailKey}>{k}</span><span>{v}</span></div>
              ))}
              <div style={{marginTop:14}}><div style={styles.label}>Update Status</div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:6}}>
                  {['new','contacted','converted','lost'].map(s => (
                    <button key={s} style={{...styles.filterBtn,...(selected.status===s?styles.filterActive:{})}} onClick={() => { handleStatusChange(selected._id,s); setSelected({...selected,status:s}); }}>{s}</button>
                  ))}
                </div>
              </div>
              <div style={{marginTop:14}}><div style={styles.label}>Notes ({selected.notes?.length||0})</div>
                {selected.notes?.map((n,i) => <div key={i} style={styles.noteCard}><div style={styles.noteMeta}>{new Date(n.date).toLocaleString()}</div><div>{n.text}</div></div>)}
                <textarea style={{...styles.input,marginTop:8,minHeight:70}} placeholder="Add a note…" value={noteText} onChange={e => setNoteText(e.target.value)} />
              </div>
            </div>
            <div style={styles.modalFooter}>
              <button style={styles.filterBtn} onClick={() => setModal(null)}>Close</button>
              <button style={styles.addBtn} onClick={handleAddNote}>Save Note</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadRow({ lead, onView, onStatus }) {
  const colors = { new:'#60a5fa', contacted:'#fbbf24', converted:'#4ade80', lost:'#f87171' };
  const initials = lead.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  return (
    <div style={styles.leadRow}>
      <div style={{...styles.avatar,background:'#272b30'}}>{initials}</div>
      <div style={{flex:1}}><div style={{fontWeight:500}}>{lead.name}</div><div style={{fontSize:11,color:'#9aa0a6'}}>{lead.email}</div></div>
      <div style={{fontSize:12,color:'#9aa0a6',width:100}}>{lead.company}</div>
      <div style={{fontSize:12,color:'#9aa0a6',width:100}}>{lead.source}</div>
      <span style={{...styles.badge,color:colors[lead.status],background:colors[lead.status]+'22',width:90,textAlign:'center'}}>{lead.status}</span>
      <button style={styles.viewBtn} onClick={onView}>View</button>
    </div>
  );
}

const styles = {
  shell:{display:'flex',height:'100vh',background:'#0e0f11',color:'#e8eaed',fontFamily:'sans-serif',fontSize:14},
  sidebar:{width:210,background:'#17191c',borderRight:'1px solid #2e333a',display:'flex',flexDirection:'column'},
  sidebarBrand:{padding:'20px 18px 12px',borderBottom:'1px solid #2e333a'},
  brand:{fontWeight:700,fontSize:16,color:'#4ade80'},
  brandSub:{fontSize:10,color:'#5f6368',letterSpacing:'.5px',marginTop:2},
  navItem:{display:'flex',alignItems:'center',gap:10,padding:'9px 18px',cursor:'pointer',color:'#9aa0a6',fontSize:13},
  navActive:{color:'#4ade80',borderLeft:'2px solid #4ade80',background:'rgba(74,222,128,.07)'},
  main:{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'},
  topbar:{background:'#17191c',borderBottom:'1px solid #2e333a',padding:'14px 24px',display:'flex',alignItems:'center',justifyContent:'space-between'},
  topbarTitle:{fontWeight:600,fontSize:15},
  adminChip:{fontSize:12,color:'#4ade80',background:'#17191c',border:'1px solid #2e333a',borderRadius:20,padding:'4px 12px'},
  content:{flex:1,overflowY:'auto',padding:24},
  statsRow:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:20},
  statCard:{background:'#17191c',border:'1px solid #2e333a',borderRadius:12,padding:'16px 18px'},
  statLabel:{fontSize:11,color:'#5f6368',letterSpacing:'.5px',textTransform:'uppercase',marginBottom:8},
  statNum:{fontSize:26,fontWeight:700},
  card:{background:'#17191c',border:'1px solid #2e333a',borderRadius:12,padding:'16px 18px',marginBottom:20},
  cardTitle:{fontWeight:600,fontSize:14,marginBottom:10,color:'#e8eaed'},
  pipeBar:{display:'flex',height:8,borderRadius:4,overflow:'hidden',gap:2},
  bar:{display:'flex',alignItems:'center',gap:8,marginBottom:16,flexWrap:'wrap'},
  filterBtn:{background:'#17191c',border:'1px solid #2e333a',borderRadius:8,padding:'7px 12px',color:'#9aa0a6',fontSize:12,cursor:'pointer'},
  filterActive:{borderColor:'#4ade80',color:'#4ade80'},
  addBtn:{background:'#4ade80',color:'#000',border:'none',borderRadius:8,padding:'7px 14px',fontSize:13,fontWeight:600,cursor:'pointer'},
  leadRow:{display:'flex',alignItems:'center',gap:12,padding:'12px 16px',background:'#17191c',border:'1px solid #2e333a',borderRadius:10,marginBottom:8},
  avatar:{width:34,height:34,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:600,flexShrink:0},
  badge:{display:'inline-block',padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:500},
  viewBtn:{background:'none',border:'1px solid #4ade80',color:'#4ade80',borderRadius:8,padding:'4px 10px',fontSize:11,cursor:'pointer'},
  empty:{textAlign:'center',padding:40,color:'#5f6368'},
  backdrop:{position:'fixed',inset:0,background:'rgba(0,0,0,.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100},
  modal:{background:'#17191c',border:'1px solid #3a4048',borderRadius:14,width:460,maxHeight:'90vh',overflowY:'auto'},
  modalHeader:{padding:'18px 22px',borderBottom:'1px solid #2e333a',display:'flex',justifyContent:'space-between',alignItems:'center'},
  modalBody:{padding:'18px 22px'},
  modalFooter:{padding:'14px 22px',borderTop:'1px solid #2e333a',display:'flex',gap:10,justifyContent:'flex-end'},
  closeBtn:{background:'none',border:'none',color:'#9aa0a6',fontSize:16,cursor:'pointer'},
  field:{marginBottom:14},
  label:{fontSize:11,color:'#5f6368',letterSpacing:'.5px',textTransform:'uppercase',display:'block',marginBottom:5},
  input:{width:'100%',background:'#1f2226',border:'1px solid #2e333a',borderRadius:8,padding:'8px 12px',color:'#e8eaed',fontSize:13,outline:'none',boxSizing:'border-box'},
  detailRow:{display:'flex',padding:'7px 0',borderBottom:'1px solid #2e333a',fontSize:13},
  detailKey:{width:100,color:'#5f6368',flexShrink:0},
  noteCard:{background:'#1f2226',border:'1px solid #2e333a',borderRadius:8,padding:'10px 12px',marginBottom:8,fontSize:13},
  noteMeta:{fontSize:11,color:'#5f6368',marginBottom:4},
  loginWrap:{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#0e0f11'},
  loginCard:{background:'#17191c',border:'1px solid #2e333a',borderRadius:14,padding:36,width:360},
  loginBtn:{width:'100%',background:'#4ade80',color:'#000',border:'none',borderRadius:8,padding:11,fontSize:14,fontWeight:700,cursor:'pointer',marginTop:8},
  errorMsg:{background:'rgba(248,113,113,.1)',border:'1px solid rgba(248,113,113,.3)',borderRadius:8,padding:'8px 12px',fontSize:12,color:'#f87171',marginBottom:12},
  hint:{fontSize:11,color:'#5f6368',textAlign:'center',marginTop:12},
};