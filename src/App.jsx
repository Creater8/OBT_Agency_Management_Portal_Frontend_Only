import React, { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, LayoutDashboard, Building2, CalendarDays, LogOut,
  ChevronDown, ArrowRight, Pencil, Trash2, X, CheckCircle2, RotateCcw,
  Users, ClipboardList, ShieldCheck, Eye, EyeOff, Save, AlertCircle
} from "lucide-react";

const INITIAL_AGENCIES = [
  {id:1,name:"M/s Manusho Uthan",strength:"EMC & Team Dynamics",lastDate:"02-Jun-2023",program:"EMC — Sh. Anoop Kumar",status:"Next Turn",usage:0},
  {id:2,name:"Everest Foundation",strength:"ET Induction & Outdoor Ops",lastDate:"26-Apr-2025",program:"ET-2023 Batch-3 Grp-A — Dr. Priti",status:"Due Soon",usage:1},
  {id:3,name:"Leading Teams (Linking Tree)",strength:"EMC & Executive Groups",lastDate:"21-Feb-2026",program:"ET-2024 Batch-1 Grp-D — Dr. Priti",status:"Available",usage:1},
  {id:4,name:"M/s Minds Eye",strength:"AMP, Women Leadership & ET",lastDate:"28-Mar-2026",program:"Women Leadership — Sayoni Mazumder",status:"Available",usage:1},
  {id:5,name:"M/s Vistaar Management",strength:"AMP, EMC & ET Batches",lastDate:"18-Apr-2026",program:"ET-2024 Batch Grp-F — Dr. Priti",status:"High Usage",usage:3},
  {id:6,name:"M/s Blue Sky Learning",strength:"AMP, EMC & KEUD OBT",lastDate:"16-May-2026",program:"ET-2024 Batch Grp-G — Dr. Priti",status:"High Usage",usage:3},
  {id:7,name:"Jaipuria Inst. of Mgmt.",strength:"Orientation & ET Induction",lastDate:"13-Jun-2026",program:"ET-2024 Batch Grp-H — Dr. Priti",status:"Available",usage:1},
  {id:8,name:"M/s Knackwalk",strength:"AMP & ET Batch Modules",lastDate:"11-Jul-2026",program:"ET-2024 Batch Grp-I — Dr. Priti",status:"Available",usage:1}
];

const INITIAL_LOGS = [
  {id:1,dates:"09–11 Jul 2026",program:"ET-2024 Batch Group-I",agency:"M/s Knackwalk",coordinator:"Dr. Priti",decision:"Followed Rotation"},
  {id:2,dates:"11–13 Jun 2026",program:"ET-2024 Batch Group-H",agency:"Jaipuria Inst. of Mgmt.",coordinator:"Dr. Priti",decision:"Followed Rotation"},
  {id:3,dates:"14–16 May 2026",program:"ET-2024 Batch Group-G",agency:"M/s Blue Sky Learning",coordinator:"Dr. Priti",decision:"Repeat Selection"},
  {id:4,dates:"16–18 Apr 2026",program:"ET-2024 Batch Group-F",agency:"M/s Vistaar Management",coordinator:"Dr. Priti",decision:"Repeat Selection"},
  {id:5,dates:"26–28 Mar 2026",program:"Women Leadership OBT",agency:"M/s Minds Eye",coordinator:"Sayoni Mazumder",decision:"Specialty Strength"}
];

const KEY = "obt-portal-state-v1";
const readSaved = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {agencies:INITIAL_AGENCIES, logs:INITIAL_LOGS};
  } catch { return {agencies:INITIAL_AGENCIES, logs:INITIAL_LOGS}; }
};

function App() {
  const [saved, setSaved] = useState(readSaved);
  const [page, setPage] = useState("login");
  const [user, setUser] = useState("Sayoni Mazumder");
  const [role, setRole] = useState("Program Coordinator");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("oldest");
  const [booking, setBooking] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(saved)); }, [saved]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  const agencies = saved.agencies || INITIAL_AGENCIES;
  const logs = saved.logs || INITIAL_LOGS;

  const visibleAgencies = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = agencies.filter(a => !q || [a.name,a.strength,a.program,a.status].join(" ").toLowerCase().includes(q));
    if (sort === "oldest") list = [...list].sort((a,b) => dateValue(a.lastDate)-dateValue(b.lastDate));
    if (sort === "newest") list = [...list].sort((a,b) => dateValue(b.lastDate)-dateValue(a.lastDate));
    if (sort === "name") list = [...list].sort((a,b) => a.name.localeCompare(b.name));
    return list;
  }, [agencies, query, sort]);

  function login(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = String(fd.get("userId") || "").trim();
    const pass = String(fd.get("password") || "").trim();
    if (!id || !pass) { setNotice("Please enter your Employee / User ID and password."); return; }
    const selectedRole = String(fd.get("role") || "Program Coordinator");
    setUser(id.toLowerCase().includes("anoop") ? "Dr. Anoop Kumar" : "Sayoni Mazumder");
    setRole(selectedRole);
    setPage("repository");
  }

  function openBooking(agency) {
    setBooking({
      agencyId: agency?.id || agencies[0]?.id || "",
      program: "Women Leadership & Executive Development (Batch-II)",
      coordinator: user,
      date: "2026-08-10",
      remark: "Selected for specialized Women Leadership OBT module"
    });
    setLastResult(null);
    setPage("book");
  }

  function submitBooking(e) {
    e.preventDefault();
    const agency = agencies.find(a => a.id === Number(booking.agencyId));
    if (!agency || !booking.program.trim() || !booking.date) {
      setNotice("Complete the program, agency and training date fields.");
      return;
    }
    const date = new Date(`${booking.date}T12:00:00`);
    const dateText = date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).replace(/ /g,"-");
    const batch = booking.program.replace(/.*\(/,"").replace(/\).*/,"") || booking.program;
    const stamp = `${batch} — ${booking.coordinator}`;
    const next = agencies.filter(a=>a.id!==agency.id);
    next.push({...agency,lastDate:dateText,program:stamp,usage:(agency.usage||0)+1,status:"Moved to End of Queue"});
    const log = {
      id: Date.now(), dates: dateRange(booking.date), program:booking.program,
      agency:agency.name, coordinator:booking.coordinator,
      decision: booking.remark.trim() ? "Specialty Strength" : "Followed Rotation"
    };
    setSaved({agencies:next,logs:[log,...logs]});
    setLastResult({agency:agency.name,date:dateText,stamp});
    setNotice("Booking submitted. Repository and rotation sequence updated.");
  }

  function saveAgency(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")||"").trim();
    const strength = String(fd.get("strength")||"").trim();
    const remark = String(fd.get("remark")||"").trim();
    if (!name || !strength || !remark) { setNotice("Complete all required fields."); return; }
    const newAgency = {
      id: editing?.id || Date.now(), name, strength,
      lastDate: editing?.lastDate || "Not booked",
      program: editing?.program || "—", status:editing?.status || "Available",
      usage:editing?.usage || 0, contact:String(fd.get("contact")||"").trim(),
      remark
    };
    const next = editing ? agencies.map(a=>a.id===editing.id?newAgency:a) : [...agencies,newAgency];
    setSaved({...saved,agencies:next});
    const immediate = fd.get("immediate") === "on";
    const immediateProgram = String(fd.get("program")||"").trim();
    const immediateDate = String(fd.get("date")||"").trim();
    if (!editing && immediate && immediateProgram && immediateDate) {
      const date = new Date(`${immediateDate}T12:00:00`);
      const dateText = date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).replace(/ /g,"-");
      const stamped = {...newAgency,lastDate:dateText,program:`${immediateProgram} — ${user}`,usage:1,status:"Moved to End of Queue"};
      setSaved(prev=>({...prev,agencies:[...prev.agencies.filter(a=>a.id!==newAgency.id),stamped],logs:[{id:Date.now(),dates:dateRange(immediateDate),program:immediateProgram,agency:name,coordinator:user,decision:"New Agency — Immediate Booking"},...(prev.logs||[])]}));
    }
    setEditing(null);
    e.currentTarget.reset();
    setNotice(editing ? "Agency details updated." : "Agency added to the master repository.");
    setPage("repository");
  }

  function deleteAgency(id) {
    const a = agencies.find(x=>x.id===id);
    if (!a) return;
    if (window.confirm(`Delete ${a.name} from the repository?`)) {
      setSaved({...saved,agencies:agencies.filter(x=>x.id!==id)});
      setNotice("Agency removed from repository.");
    }
  }

  function resetDemo() {
    if (window.confirm("Reset all local changes and restore the sample data from the presentation?")) {
      setSaved({agencies:INITIAL_AGENCIES,logs:INITIAL_LOGS});
      setNotice("Sample data restored.");
    }
  }

  if (page === "login") {
    return <div className="login-shell">
      <div className="login-top"><span>OUTBOUND TRAINING (OBT) OPERATIONS</span><span>OBT Agency Management Portal — Login Gateway</span></div>
      <div className="login-content">
        <div className="login-copy">
          <div className="eyebrow">OUTBOUND TRAINING (OBT) OPERATIONS</div>
          <h1>Centralized Agency Repository &amp; Smart Allocation Portal</h1>
          <p>Replacing physical OBT registers with transparent rotation visibility, strength-based discovery, and instant coordinator self-service stamping.</p>
          <div className="login-note"><ShieldCheck size={22}/><div><b>Why Login Authentication Matters</b><p>When a coordinator signs in and books an agency, the portal records their identity alongside the Program Name and Date—eliminating manual register signatures while giving HR complete visibility.</p></div></div>
        </div>
        <form className="login-card" onSubmit={login}>
          <h2>Portal Sign-In <small>(Role-Based Access)</small></h2>
          <label>Employee / User ID</label>
          <input name="userId" defaultValue="sayoni.mazumder@ntpc.co.in" autoComplete="username"/>
          <label>Password</label>
          <div className="password-wrap"><input name="password" type={showPassword?"text":"password"} defaultValue="ntpc-demo-password" autoComplete="current-password"/><button type="button" className="icon-btn" onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div>
          <label>Access Role</label>
          <select name="role" defaultValue="Program Coordinator"><option>Program Coordinator</option><option>DGM HR Oversight</option></select>
          <div className="autostamp"><b>Auto-Stamp Identity</b><span>Automatically logs Sayoni Mazumder upon booking</span></div>
          <button className="primary full" type="submit">Sign In as Sayoni Mazumder <ArrowRight size={17}/></button>
          <div className="demo-hint">Demo sign-in: enter any non-empty ID and password.</div>
        </form>
      </div>
      {notice && <Toast>{notice}</Toast>}
      <footer>OBT Agency Management Portal — UI Presentation Deck <span>Page 1 of 6</span></footer>
    </div>;
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">OBT</div><div><b>OBT Digital E-Register</b><small>Agency Repository &amp; Rotation Management System</small></div></div>
      <div className="profile"><span>Logged in: <b>{user}</b></span><span className="role-chip">{role}</span><button className="logout" onClick={()=>setPage("login")}><LogOut size={15}/> Logout</button></div>
    </header>
    <nav className="nav">
      <button className={page==="repository"?"active":""} onClick={()=>setPage("repository")}><Building2 size={16}/> 1. Agency Repository</button>
      <button className={page==="dashboard"?"active":""} onClick={()=>setPage("dashboard")}><LayoutDashboard size={16}/> 2. Allocation Dashboard</button>
      <button className={page==="book"?"active":""} onClick={()=>openBooking(null)}><CalendarDays size={16}/> 3. Book Agency</button>
      <button className={page==="add"?"active":""} onClick={()=>{setEditing(null);setPage("add");}}><Plus size={16}/> 4. + Add New Agency</button>
      <button className={page==="oversight"?"active":""} onClick={()=>setPage("oversight")}><ShieldCheck size={16}/> Oversight</button>
    </nav>
    <main className="main">
      {page==="repository" && <section>
        <PageHeading title="Master OBT Agency Repository (Digital Register)" subtitle="Centralized Agency Directory, Strength Search & Rotation Sequence" />
        <div className="browser-line"><span>https://obt-portal.internal/repository</span><span>Logged in: {user} (Coordinator)</span></div>
        <div className="toolbar">
          <div className="searchbox"><Search size={17}/><input placeholder={'Search by Strength / Keyword: Type "Leadership", "AMP / EMC", "ET Induction", or Agency Name...'} value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" onClick={()=>setQuery("")}>Clear</button></div>
          <label className="sort-label">Sort: <select value={sort} onChange={e=>setSort(e.target.value)}><option value="oldest">Oldest Last Used</option><option value="newest">Newest Last Used</option><option value="name">Agency Name</option></select></label>
          <button className="primary" onClick={()=>{setEditing(null);setPage("add");}}><Plus size={16}/> Add New Agency</button>
        </div>
        <div className="table-wrap"><table className="agency-table">
          <thead><tr><th>S.No</th><th>Agency Name (Empaneled)</th><th>Core Strength / Training Area</th><th>Last Booked Date</th><th>Last Program &amp; Coordinator</th><th>Rotation</th><th>Action</th></tr></thead>
          <tbody>{visibleAgencies.map((a,i)=><tr key={a.id}><td>{String(i+1).padStart(2,"0")}</td><td className="agency-name">{a.name}</td><td>{a.strength}</td><td>{a.lastDate}</td><td>{a.program}</td><td><Status value={a.status}/></td><td className="actions"><button className="book-btn" onClick={()=>openBooking(a)}>Book</button><button title="Edit agency" className="tiny-icon" onClick={()=>{setEditing(a);setPage("add");}}><Pencil size={14}/></button><button title="Delete agency" className="tiny-icon danger" onClick={()=>deleteAgency(a.id)}><Trash2 size={14}/></button></td></tr>)}</tbody>
        </table>{visibleAgencies.length===0&&<div className="empty">No agencies match your search.</div>}</div>
        <p className="footnote"><b>Live Register Digitization:</b> All {agencies.length} agencies, last execution dates, and coordinator stamps are maintained in this browser's local register data. Changes are saved automatically.</p>
      </section>}

      {page==="dashboard" && <section>
        <PageHeading title="OBT Allocation & Rotation Summary Dashboard" subtitle="Real-Time Allocation Metrics & Batch Sequence Log"/>
        <div className="browser-line"><span>https://obt-portal.internal/dashboard</span><span>Logged in: {user} (Coordinator)</span></div>
        <div className="metric-grid">
          <Metric label="Total Empaneled Agencies" value={`${String(agencies.length).padStart(2,"0")} Agencies Active`} detail="Live repository count" icon={<Building2/>}/>
          <Metric label="Next Recommended in Queue" value={nextAgency(agencies)?.name || "—"} detail="Oldest last-used agency" icon={<RotateCcw/>}/>
          <Metric label="Programs Logged (2025–27)" value={`${logs.length} Batches (AMP, EMC, ET)`} detail="Based on allocation log" icon={<ClipboardList/>}/>
          <Metric label="Most Frequently Allocated" value={mostUsed(agencies)} detail="Highest recorded usage" icon={<Users/>}/>
        </div>
        <div className="section-heading"><h3>Live Rotation Sequence &amp; Recent Allocation Log (2026–27 Cycle)</h3><span>{logs.length} records</span></div>
        <div className="table-wrap"><table className="log-table"><thead><tr><th>Training Dates</th><th>Program / Batch Name</th><th>Allocated Agency</th><th>Coordinator</th><th>Sequence Decision</th></tr></thead><tbody>{logs.map(l=><tr key={l.id}><td>{l.dates}</td><td>{l.program}</td><td className="agency-name">{l.agency}</td><td>{l.coordinator}</td><td><span className="decision">{l.decision}</span></td></tr>)}</tbody></table></div>
        <p className="footnote"><b>Decision Support Without Hard Locks:</b> The dashboard provides visibility into rotation across AMP, EMC, and ET batches while retaining coordinator autonomy for specialized requirements.</p>
      </section>}

      {page==="book" && <section>
        <PageHeading title="Book Agency & Automatic Repository Stamping" subtitle="Self-Service Allocation with Instant Auto-Stamp Update"/>
        <div className="browser-line"><span>https://obt-portal.internal/book-agency</span><span>Logged in: {user} (Coordinator)</span></div>
        <form onSubmit={submitBooking} className="booking-form">
          <h3>Step 1: Enter Program Details &amp; Select Agency</h3>
          <div className="booking-grid">
            <div className="field"><label>Select Agency</label><select required value={booking?.agencyId??""} onChange={e=>setBooking({...booking,agencyId:e.target.value})}>{agencies.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select><small>Choose an agency from the master repository.</small></div>
            <div className="field"><label>Rotation Guidance</label><div className="guidance"><b>{agencies.find(a=>a.id===Number(booking?.agencyId))?.status || "Available"}</b><span>Rotation is advisory; coordinator choice is allowed.</span></div></div>
            <div className="field"><label>Name of Program / Batch</label><input required value={booking?.program||""} onChange={e=>setBooking({...booking,program:e.target.value})}/></div>
            <div className="field"><label>Training Date</label><input required type="date" value={booking?.date||""} onChange={e=>setBooking({...booking,date:e.target.value})}/></div>
            <div className="field"><label>Coordinator (Auto-Filled)</label><input value={booking?.coordinator||user} readOnly/></div>
            <div className="field"><label>Override Remark (Optional)</label><textarea rows="2" value={booking?.remark||""} onChange={e=>setBooking({...booking,remark:e.target.value})}/></div>
          </div>
          <button className="primary submit-book" type="submit">Submit Booking &amp; Update Repository <ArrowRight size={17}/></button>
        </form>
        <div className="result-section"><h3>Step 2: Instant Live Result in Master Repository (Zero Manual Entry)</h3>
          {lastResult ? <div className="table-wrap"><table className="result-table"><thead><tr><th>Agency Name</th><th>Updated Last Booked Date</th><th>Updated Program &amp; Coordinator Stamp</th><th>New Sequence Status</th></tr></thead><tbody><tr><td>{lastResult.agency}</td><td>{lastResult.date} (Auto-Updated)</td><td>{lastResult.stamp}</td><td><Status value="Moved to End of Queue"/></td></tr></tbody></table></div> : <div className="pending-result"><AlertCircle size={18}/> Submit the booking to see the automatic repository update here.</div>}
        </div>
      </section>}

      {page==="add" && <section>
        <PageHeading title={editing?"Edit OBT Agency in Repository":"Add New OBT Agency to Repository"} subtitle="Direct Coordinator Agency Registration with Remarks"/>
        <div className="browser-line"><span>https://obt-portal.internal/add-agency</span><span>Logged in: {user} (Coordinator)</span></div>
        <div className="add-intro">When a Coordinator engages a new agency not yet listed in the master repository, they can register it directly here without waiting for Admin intervention:</div>
        <form className="add-form" onSubmit={saveAgency}>
          <div className="add-row"><label>New Agency Name *</label><input name="name" required defaultValue={editing?.name||""} placeholder="Enter agency name"/></div>
          <div className="add-row"><label>Core Strength / Specialty Keywords *</label><input name="strength" required defaultValue={editing?.strength||""} placeholder="e.g. Team Building, ET Induction"/></div>
          <div className="add-row"><label>Primary Contact Person &amp; Phone</label><input name="contact" defaultValue={editing?.contact||""} placeholder="Contact person — phone number (Optional at quick-add)"/></div>
          <div className="add-row"><label>Remark / Reason for Addition *</label><textarea name="remark" required rows="2" defaultValue={editing?.remark||""} placeholder="Reason for adding this agency"/></div>
          {!editing && <div className="immediate-box"><label className="checkline"><input type="checkbox" name="immediate"/> Immediate Booking (Optional)</label><div className="immediate-fields"><input name="program" placeholder="Program Name: ET-2025 Batch Group-A"/><input name="date" type="date"/></div></div>}
          <div className="add-actions"><button className="primary" type="submit"><Save size={16}/>{editing?"Update Agency":"Save Agency to Master Repository"}</button>{!editing&&<button className="secondary" type="submit" onClick={e=>{const form=e.currentTarget.form;const cb=form.querySelector('input[name="immediate"]');cb.checked=true;}}>Save &amp; Book Immediately <ArrowRight size={16}/></button>}<button className="secondary" type="button" onClick={()=>{setEditing(null);setPage("repository");}}>Cancel</button></div>
        </form>
        <p className="footnote"><b>Eliminates Admin Bottlenecks:</b> Add the agency and reason once; the local master repository updates immediately and is available throughout this browser session.</p>
      </section>}

      {page==="oversight" && <section>
        <PageHeading title="Admin / DGM HR Oversight & Value Summary" subtitle="Zero Daily Data-Entry Burden & Complete Audit Transparency"/>
        <div className="oversight-intro"><ShieldCheck size={22}/><p>Coordinator self-service actions are reflected in the same local repository and allocation log. The summary below describes the portal modules and oversight view.</p></div>
        <div className="table-wrap"><table className="oversight-table"><thead><tr><th>Portal Module</th><th>Coordinator Experience (Self-Service)</th><th>Admin / DGM HR Oversight (Zero Daily Burden)</th></tr></thead><tbody>
          <tr><td><b>1. Master Repository</b></td><td>Views all agencies, last booked dates, and searches by training strength keywords.</td><td>Complete real-time audit view of all empaneled and newly added agencies.</td></tr>
          <tr><td><b>2. Rotation Sequencing</b></td><td>Sees clear visual cues (Next Turn vs Used 3x) while retaining full freedom of choice.</td><td>Transparent visibility into agency distribution fairness across all training batches.</td></tr>
          <tr><td><b>3. Booking &amp; Stamping</b></td><td>Enters Program Name and Date; system auto-stamps Coordinator Name and updates list.</td><td>Zero manual data entry required from Admin after bookings are made.</td></tr>
          <tr><td><b>4. Quick-Add Agency</b></td><td>Adds new agencies on the fly with a remark; immediately available in repository.</td><td>Occasional profile enrichment (adding full vendor contact/address details when needed).</td></tr>
        </tbody></table></div>
        <div className="oversight-stats"><div><b>{agencies.length}</b><span>Agencies in local repository</span></div><div><b>{logs.length}</b><span>Allocation records</span></div><div><b>{logs.filter(x=>x.coordinator===user).length}</b><span>Bookings by current coordinator</span></div></div>
        <p className="presentation-tip"><b>Presentation Tip for Your Review Meeting:</b> Open the Master Repository and Dashboard with actual register entries filled into the fields to demonstrate how the physical register transforms into this digital workflow.</p>
      </section>}
    </main>
    <footer className="app-footer">OBT Agency Management Portal — UI Presentation Deck <span>Page {page==="repository"?2:page==="dashboard"?3:page==="book"?4:page==="add"?5:6} of 6</span></footer>
    <div className="utility-bar"><span><CheckCircle2 size={14}/> Changes saved locally in this browser</span><button onClick={resetDemo}><RotateCcw size={14}/> Reset Sample Data</button></div>
    {notice && <Toast>{notice}</Toast>}
  </div>;
}

function dateValue(s) {
  if (!s || s==="Not booked") return 0;
  const d = new Date(s.replace(/-/g," "));
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}
function dateRange(iso) {
  const d=new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).replace(/ /g,"-");
}
function nextAgency(list) { return [...list].sort((a,b)=>dateValue(a.lastDate)-dateValue(b.lastDate))[0]; }
function mostUsed(list) { return [...list].sort((a,b)=>(b.usage||0)-(a.usage||0))[0]?.name || "—"; }
function PageHeading({title,subtitle}) { return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-rule"/></div>; }
function Status({value}) {
  const cls = value==="Next Turn"?"next":value==="Due Soon"?"due":value==="High Usage"?"high":value==="Moved to End of Queue"?"moved":"available";
  return <span className={`status ${cls}`}>{value==="High Usage"?"⚠ ":""}{value}</span>;
}
function Metric({label,value,detail,icon}) { return <div className="metric"><div className="metric-head"><span>{label}</span><i>{icon}</i></div><b>{value}</b><small>{detail}</small></div>; }
function Toast({children}) { return <div className="toast"><CheckCircle2 size={17}/>{children}</div>; }

export default App;
