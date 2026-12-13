import { useEffect, useId, useRef, useState } from "react";
import { X, RotateCcw } from "lucide-react";
import { futurePlansApi } from "../lib/api";

export default function FutureOrbitVideo({ media, onClose }) {
  const titleId = useId();
  const modalRef = useRef(null);
  const [url, setUrl] = useState(media.url);
  const [failed, setFailed] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const dialog = modalRef.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus?.({ preventScroll: true });
    };
  }, []);

  async function retry() {
    setRetrying(true);
    try {
      // Private Storage URLs can expire on a page that's been open for a while.
      if (media.planId) {
        const result = await futurePlansApi.list();
        const refreshed = result.plans?.find(plan => plan._id === media.planId)?.video?.url;
        if (!refreshed) return;
        setUrl(refreshed);
      }
      setFailed(false);
      setAttempt(previous => previous + 1);
    } catch {
      setFailed(true);
    } finally {
      setRetrying(false);
    }
  }

  return <dialog ref={modalRef} className="future-video-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.currentTarget === event.target) onClose(); }}>
    <div className="future-video-panel">
      <header>
        <div><p>MISSION PLAYBACK</p><h2 id={titleId}>{media.title}</h2></div>
        <button type="button" onClick={onClose} aria-label="Close mission video"><X size={22} /></button>
      </header>
      {failed ? <div className="future-video-error" role="alert">
        <p>This video couldn’t play. Try reloading it or opening the file directly.</p>
        <button type="button" className="future-media-action" disabled={retrying} onClick={retry}>
          <RotateCcw size={16} aria-hidden="true" />{retrying ? "Reloading…" : "Retry playback"}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer">Open video in new tab</a>
      </div> : <video key={attempt} src={url} controls autoPlay playsInline preload="metadata"
        aria-label={`Mission video: ${media.title}`} onError={() => setFailed(true)} />}
    </div>
  </dialog>;
}
