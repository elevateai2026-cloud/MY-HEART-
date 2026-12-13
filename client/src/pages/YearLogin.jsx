import { useState } from "react";
import { Navigate,useNavigate } from "react-router-dom";
import { ArrowRight,Eye,EyeOff,LockKeyhole,Pause,Play,Shield,Sparkle,UserRound } from "lucide-react";
import CelestialCardDecoration,{ CelestialCompass } from "../components/CelestialCardDecoration";
import SpinningEarth from "../components/SpinningEarth";
import { accessApi } from "../lib/api";
import "./MoniverseChapters.css";
import "./CelestialSignIn.css";

export default function YearLogin(){
  const navigate=useNavigate();
  const [admin,setAdmin]=useState(false);
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [show,setShow]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [orbitPaused,setOrbitPaused]=useState(false);
  if(localStorage.getItem("moniverseToken"))return <Navigate to="/chapters" replace/>;
  async function submit(e){
    e.preventDefault();
    setBusy(true);setError("");
    try{
      const result=await accessApi.login({username: admin?"admin":username.trim(),password});
      if(!result.token||!result.yearSlug)throw new Error("Could not open your account");
      localStorage.setItem("moniverseToken",result.token);
      localStorage.setItem("moniverseYearSlug",result.yearSlug);
      navigate("/chapters",{replace:true});
    }catch(e){setError(e instanceof Error?e.message:"Could not sign in. Try again.");}
    finally{setBusy(false);}
  }
  return <main className="moni-universal">
    <div className="moni-login-cosmos" aria-hidden="true" data-paused={orbitPaused}>
      <div className="moni-login-trajectory">
        <div className="moni-login-ring" />
        <SpinningEarth paused={orbitPaused} />
        <span className="moni-login-planet moni-planet-space"><i /></span>
        <span className="moni-login-planet moni-planet-rose"><i /></span>
        <span className="moni-login-planet moni-planet-museum"><i /></span>
      </div>
    </div>
    <header className="moni-universal-brand"><Sparkle aria-hidden="true"/>MONIVERSE</header>
    <div className="moni-universal-layout">
      <section className="moni-intro">
        <h1>One universe.<br/>A thousand moments.</h1>
        <p>Birthdays, love notes, and everything in between.</p>
      </section>
      <section className="moni-login-card" aria-labelledby="moni-login-heading">
        <CelestialCardDecoration />
        <CelestialCompass />
        <p className="moni-eyebrow">Private universe</p>
        <h2 id="moni-login-heading">{admin?"Admin sign-in":"Welcome to MoniVerse"}</h2>
        <p className="moni-login-subtitle">{admin?"Sign in to manage this universe.":"Sign in to find your occasions."}</p>
        <form onSubmit={submit}>
          <label>Username<span className="moni-engraved-field"><UserRound aria-hidden="true"/><input name="username" required readOnly={admin} disabled={busy} maxLength={40} autoComplete="username" value={admin?"admin":username} onChange={e=>setUsername(e.target.value)}/></span></label>
          <label>Password<span className="moni-engraved-field moni-password-field"><LockKeyhole aria-hidden="true"/><input required name="password" disabled={busy} autoComplete="current-password" type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(p=>!p)}>{show?<EyeOff/>:<Eye/>}</button></span></label>
          {error&&<p role="alert" className="moni-login-error">{error}</p>}
          <button className="moni-enter" disabled={busy} type="submit">{busy?"Signing in…":"Enter MoniVerse"}{!busy&&<ArrowRight aria-hidden="true"/>}</button>
        </form>
        <button type="button" disabled={busy} className="moni-admin-link" onClick={()=>{setAdmin(v=>!v);setPassword("");setError("");}}><Shield aria-hidden="true"/>{admin?"Back to member sign-in":"Admin sign-in"}</button>
        <p className="moni-invite-note">By invitation only</p>
      </section>
    </div>
    <button type="button" className="moni-login-orbit-control" onClick={()=>setOrbitPaused(paused=>!paused)}>
      {orbitPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      {orbitPaused ? "Resume animation" : "Pause animation"}
    </button>
  </main>;
}
