import { Link,useNavigate } from "react-router-dom";
import { ArrowRight,Sparkle } from "lucide-react";
import { useMoniAccess } from "../lib/moni-access";
import "./MoniverseChapters.css";

const coming=[
  {id:"rose",title:"Valentine’s Day 2027",subtitle:"Rose"},
  {id:"museum",title:"Moni’s Birthday 2027",subtitle:"The Memory Museum"},
];
export default function ChapterPicker(){
  const access=useMoniAccess();
  const navigate=useNavigate();
  const firstWorld=`/year/${encodeURIComponent(access.yearSlug)}/${access.role==="admin"?"landing":"home"}`;
  function logout(){
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/",{replace:true});
  }
  return <main className="moni-chapters">
    <header className="moni-chapters-nav"><span className="moni-universal-brand"><Sparkle aria-hidden="true"/>MONIVERSE</span><button type="button" onClick={logout}>Sign out</button></header>
    <section className="moni-chapter-intro">
      <p className="moni-eyebrow">The moments we keep</p>
      <h1>Choose a chapter</h1>
      <p className="moni-chapter-subtitle">Every occasion has a universe of its own.</p>
    </section>
    <section className="moni-chapter-grid" aria-label="MoniVerse occasions">
      <article className="moni-chapter moni-space">
        <div className="moni-chapter-copy"><h2>Moni’s Birthday 2026</h2><span className="moni-available">● Available</span><Link to={firstWorld}>Open universe <ArrowRight aria-hidden="true"/></Link></div>
      </article>
      {coming.map(chapter=><article className={`moni-chapter moni-${chapter.id}`} key={chapter.id}>
        <div className="moni-chapter-copy"><h2>{chapter.title}</h2><span className="moni-upcoming">Coming soon</span><p>{chapter.subtitle}</p></div>
      </article>)}
    </section>
  </main>;
}
