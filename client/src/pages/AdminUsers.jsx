import { useEffect,useRef,useState } from "react";
import { Link,useParams } from "react-router-dom";
import { ArrowLeft,Ban,Gift,Image,Layers,Mail,Orbit,Plus,RotateCcw,Sparkles,Users,Waypoints,X,Heart,Map } from "lucide-react";
import { usersApi } from "../lib/api";
import { chapterNames, defaultChapters } from "../lib/moni-access";
import "./AdminUsers.css";

const groups=[
  [["gallery","Gallery",Image],["moments","Moments Planet",Orbit],["parallel-universe","Parallel Universe",Heart],["quiz","Birthday Quest",Gift]],
  [["future-plans","Future Orbit",Sparkles],["timeline","Memory Timeline",Waypoints],["letters","Letter Vault",Mail]],
];
const emptyForm={displayName:"",username:"",password:""};
const message=e=>e instanceof Error?e.message:"Something went wrong. Try again.";

function Dialog({title,onCancel,busy,children}){
  const ref=useRef(null);
  useEffect(()=>{
    const panel=ref.current;
    panel.showModal();
    return ()=>panel.close();
  },[]);
  return <dialog className="moni-dialog" ref={ref} aria-labelledby="moni-dialog-title" onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}>
    <header><h2 id="moni-dialog-title">{title}</h2><button type="button" aria-label="Close" disabled={busy} onClick={onCancel}><X size={21}/></button></header>
    {children}
  </dialog>;
}
function Badge({suspended}) {return <span className={`moni-badge ${suspended?"moni-suspended":"moni-active"}`}>{suspended?"Suspended":"Active"}</span>;}
export default function AdminUsers(){
  const {slug}=useParams();
  const [data,setData]=useState({users:[],loading:true,error:""});
  const [selected,setSelected]=useState(null);
  const [draft,setDraft]=useState([]);
  const [chapters,setChapters]=useState(defaultChapters);
  const [dialog,setDialog]=useState(null);
  const [form,setForm]=useState(emptyForm);
  const [busy,setBusy]=useState(false);
  const [dialogError,setDialogError]=useState("");
  const [feedback,setFeedback]=useState(null);
  useEffect(()=>{
    const c=new AbortController();
    usersApi.list(c.signal).then(result=>{
      if(c.signal.aborted)return;
      setData({users:result.users,loading:false,error:""});
      if(result.users[0]){setSelected(result.users[0].id);setDraft(result.users[0].worlds);setChapters(result.users[0].chapters??defaultChapters);}
    }).catch(e=>{if(!c.signal.aborted)setData({users:[],loading:false,error:message(e)});});
    return ()=>c.abort();
  },[slug]);
  const user=data.users.find(u=>u.id===selected);
  const supportsChapters=Array.isArray(user?.chapters);
  const originalChapters=user?.chapters??defaultChapters;
  const changed=Boolean(user)&&(draft.length!==user.worlds.length||draft.some(id=>!user.worlds.includes(id))||chapters.length!==originalChapters.length||chapters.some(id=>!originalChapters.includes(id)));
  function select(u){setSelected(u.id);setDraft(u.worlds);setChapters(u.chapters??defaultChapters);setFeedback(null);}
  function open(kind){setForm({...emptyForm});setDialogError("");setFeedback(null);setDialog(kind);}
  function updateUser(u){setData(old=>({...old,users:old.users.some(x=>x.id===u.id)?old.users.map(x=>x.id===u.id?u:x):[...old.users,u]}));select(u);}
  async function save(){
    setBusy(true);setFeedback(null);
    try{const r=await usersApi.update(user.id,supportsChapters?{worlds:draft,chapters}:{worlds:draft});updateUser(r.user);setFeedback({text:supportsChapters?"Chapter and world access saved.":"World access saved."});}
    catch(e){setFeedback({text:message(e),error:true});}
    finally{setBusy(false);}
  }
  async function submit(e){
    e.preventDefault();setBusy(true);setDialogError("");
    try{
      const r=dialog==="add"?await usersApi.create({...form,worlds:[]}):await usersApi.update(user.id,dialog==="reset"?{password:form.password}:{suspended:!user.suspended});
      updateUser(r.user);
      setFeedback({text:dialog==="add"?"User added. Choose their chapters and worlds below.":dialog==="reset"?"Password reset. Existing sessions were signed out.":r.user.suspended?"User suspended.":"User reactivated."});
      setDialog(null);setForm({...emptyForm});
    }catch(e){setDialogError(message(e));}
    finally{setBusy(false);}
  }
  return <main className="moni-users">
    <span className="moni-users-orbit" aria-hidden="true"/>
    <header className="moni-users-nav">
      <span className="moni-wordmark"><Sparkles aria-hidden="true"/>MONIVERSE</span>
      <Link to={`/year/${slug}/home`}><ArrowLeft size={20}/> Back to worlds</Link>
      <span className="moni-admin-label">Admin</span>
    </header>
    <section className="moni-users-body">
      <div className="moni-users-title">
        <div><h1>Users</h1><p>Choose who can enter your universe.</p></div>
        <div><button type="button" className="moni-gold" onClick={()=>open("add")} disabled={busy||data.loading||Boolean(data.error)}><Plus className="moni-plus"/>Add user</button><p className="moni-setup-hint">Create an account with a temporary password.</p></div>
      </div>
      {data.error&&<p className="moni-error" role="alert">{data.error} <button type="button" onClick={()=>window.location.reload()}>Try again</button></p>}
      <div className="moni-users-grid">
        <section className="moni-glass moni-members" aria-labelledby="moni-members-title">
          <h2 id="moni-members-title"><Users/>Members</h2>
          <div className="moni-member-head"><span>User</span><span>Status</span></div>
          {data.loading&&<p role="status" className="moni-empty">Loading members…</p>}
          {!data.loading&&!data.users.length&&!data.error&&<p className="moni-empty">No members yet. Add someone to get started.</p>}
          {data.users.map(u=><button type="button" disabled={busy} aria-pressed={u.id===selected} className="moni-member" key={u.id} onClick={()=>select(u)}>
            <div><Orbit className="moni-member-icon" aria-hidden="true"/><span><strong>{u.displayName}</strong><small>@{u.username}</small></span></div><Badge suspended={u.suspended}/>
          </button>)}
        </section>
        <section className="moni-glass moni-access" aria-labelledby="moni-access-title">
          {user?<><div className="moni-access-top">
            <div className="moni-user-heading"><Orbit/><h2>{user.displayName}</h2><Badge suspended={user.suspended}/></div>
            <div className="moni-user-actions">
              <button type="button" disabled={busy} onClick={()=>open("reset")}><RotateCcw size={19}/>Reset password</button>
              <button type="button" className={user.suspended?"":"moni-danger"} disabled={busy} onClick={()=>open("suspend")}><Ban size={19}/>{user.suspended?"Reactivate user":"Suspend user"}</button>
            </div>
          </div>
          <div className="moni-world-title"><Gift/><div><h3>Chapter visibility</h3><p>Choose which cards this member sees. Coming-soon chapters remain locked.{!supportsChapters&&" These controls are unavailable until the server update is deployed."}</p></div></div>
          <div className="moni-world-groups">
            {chapterNames.map(([key,label])=><div key={key}>
              <button type="button" role="switch" aria-checked={chapters.includes(key)} aria-label={label} disabled={busy||!supportsChapters} className="moni-world-switch" onClick={()=>setChapters(prev=>prev.includes(key)?prev.filter(id=>id!==key):[...prev,key])}><Gift aria-hidden="true"/><span>{label}</span><i aria-hidden="true"/></button>
            </div>)}
          </div>
          <div className="moni-world-title"><Layers/><div><h3 id="moni-access-title">World access</h3><p>Can upload in Moments Planet when enabled. Only admins can delete.</p></div></div>
          <div className="moni-world-groups">
            {groups.map((group,i)=><div key={i}>{group.map(([key,label,Icon])=>{
              const checked=draft.includes(key);
              return <button type="button" key={key} role="switch" aria-checked={checked} aria-label={label} disabled={busy} className="moni-world-switch" onClick={()=>setDraft(prev=>checked?prev.filter(x=>x!==key):[...prev,key])}><Icon aria-hidden="true"/><span>{label}</span><i aria-hidden="true"/></button>;
            })}</div>)}
          </div>
          <footer className="moni-access-foot"><span role={feedback?.error?"alert":"status"} className={feedback?.error?"moni-error":""}>{feedback?.text}</span><button type="button" className="moni-gold" disabled={busy||!changed} onClick={save}>{busy?"Saving…":"Save access"}</button></footer></>:<div className="moni-access-empty"><Map aria-hidden="true"/><h2 id="moni-access-title">World access</h2><p>Select a member to choose which worlds they can open.</p></div>}
        </section>
      </div>
    </section>
    {dialog&&<Dialog busy={busy} onCancel={()=>{setDialog(null);setForm({...emptyForm});}} title={dialog==="add"?"Add user":dialog==="reset"?"Reset password":user.suspended?"Reactivate user":"Suspend user"}>
      <form onSubmit={submit}>
        {dialog==="add"&&<><label>Display name<input required maxLength={60} autoFocus autoComplete="off" value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})}/></label>
        <label>Username<input required pattern="[a-zA-Z0-9][a-zA-Z0-9_.\-]{2,39}" maxLength={40} autoComplete="off" value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/></label></>}
        {dialog!=="suspend"?<label>{dialog==="add"?"Temporary password":"New password"}<input required minLength={12} maxLength={72} autoFocus={dialog==="reset"} autoComplete="new-password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><small>At least 12 characters. Share it privately; it won’t be shown again.</small></label>:
          <p>{user.suspended?`${user.displayName} can sign in again with their existing world permissions.`:`${user.displayName} will be signed out and unable to sign in until reactivated.`}</p>}
        {dialogError&&<p role="alert" className="moni-error">{dialogError}</p>}
        <footer><button type="button" disabled={busy} onClick={()=>setDialog(null)}>Cancel</button><button className="moni-gold" disabled={busy} type="submit">{busy?"Saving…":dialog==="add"?"Add user":dialog==="reset"?"Reset password":user.suspended?"Reactivate user":"Suspend user"}</button></footer>
      </form>
    </Dialog>}
  </main>;
}
