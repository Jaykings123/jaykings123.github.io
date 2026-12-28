import { useRef, useState } from 'react';
import './reel.css';

const chapters = [
  { start: 0, title: 'Introduction' },
  { start: 4.51, title: 'Agent harness' },
  { start: 8.51, title: 'Agent memory' },
  { start: 12.51, title: 'Semantic search' },
  { start: 15.71, title: 'Text to SQL' },
  { start: 18.51, title: 'Private inference' },
  { start: 21.57, title: 'My stack' },
  { start: 25.58, title: 'Sign-off' },
];

const timecode = (seconds) => '0:' + String(Math.floor(seconds)).padStart(2, '0');
const full = '/reel/agents-and-memory.mp4';
const small = '/reel/agents-and-memory-720.mp4';

export default function AgentReel({ onOpen }) {
  const dialog = useRef(null);
  const video = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [failed, setFailed] = useState(false);

  function play() {
    // Browsers can require a second gesture. Keep native playback controls available.
    video.current.play().catch((error) => {
      if (error.name === 'NotSupportedError' && dialog.current?.open) setFailed(true);
    });
  }

  function open() {
    dialog.current.showModal();
    // Assign the URL inside the click so the homepage never preloads the movie.
    const compact = window.matchMedia('(max-width: 600px), (max-height: 540px)').matches;
    video.current.src = compact || navigator.connection?.saveData ? small : full;
    play();
  }

  function reset() {
    const player = video.current;
    player.pause();
    player.removeAttribute('src');
    player.load();
    setFailed(false);
    setChapter(0);
  }

  function jump(index) {
    video.current.currentTime = chapters[index].start;
    play();
  }

  return (
    <>
      <button className="reel-trigger" type="button" aria-haspopup="dialog" onClick={open}
        aria-label="Watch my portfolio reel, 32 seconds">
        <span className="reel-stills" aria-hidden="true">
          <img src="/reel/chip.jpg" width="144" height="192" alt="" />
          <img src="/reel/ring.jpg" width="144" height="192" alt="" />
          <img src="/reel/tools.jpg" width="144" height="192" alt="" />
          <svg width="22" height="22" viewBox="0 0 22 22"><path fill="currentColor" d="M5 2.8Q5 1.1 6.6 2L20 10q1.6 1 0 2L6.6 20Q5 20.9 5 19Z" /></svg>
        </span>
        <span>Watch reel<span className="reel-duration">0:32</span></span>
      </button>

      <dialog className="reel-dialog" ref={dialog} aria-labelledby="reel-title" onClose={reset}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className="reel-player">
          <button type="button" className="reel-close" aria-label="Close reel" onClick={() => dialog.current.close()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" />
            </svg>
          </button>
          <div className="reel-screen">
            <video ref={video} width="1080" height="1920" controls playsInline preload="none"
              aria-label="Jay Viramgami, Agents and memory" aria-describedby="reel-description"
              onTimeUpdate={(e) => {
                const time = e.currentTarget.currentTime;
                setChapter(chapters.findLastIndex((item) => time >= item.start));
              }}
              onError={() => { if (dialog.current.open) setFailed(true); }}>
              <track kind="captions" src="/reel/agents-and-memory.vtt" srcLang="en" label="English" />
            </video>
            {failed && (
              <p className="reel-error" role="alert">
                This video couldn’t play here. <a href={full} target="_blank" rel="noreferrer">Open the MP4</a>
              </p>
            )}
          </div>
          <h2 id="reel-title">Agents and memory</h2>
          <p id="reel-description" className="visually-hidden">
            A line portrait of Jay introduces five animations. An agent discovers 144 tools and requests two approvals.
            Two users keep separate preferences for kilometres and miles. A search finds a solitaire ring in a catalog
            of two million products. A read-only SQL evaluation matches 158 audited results. A private GLM-5.2
            deployment retrieves a target in 215,000 tokens. A scroll of skills gives way to Jay’s portrait.
          </p>
          <div className="reel-chapters" role="group" aria-label="Jump to a scene">
            {chapters.map((item, i) => (
              <button type="button" key={item.title} aria-current={chapter === i ? 'time' : undefined}
                disabled={failed} onClick={() => jump(i)}>
                <span>{timecode(item.start)}</span>
                {item.title}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 1 11 6 2 11Z" fill="currentColor" />
                </svg>
              </button>
            ))}
          </div>
          <div className="reel-select">
            <select aria-label="Jump to a scene" value={chapter} onChange={(e) => jump(Number(e.target.value))} disabled={failed}>
              {chapters.map((item, i) => (
                <option key={item.title} value={i}>{timecode(item.start)} {item.title}</option>
              ))}
            </select>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <button className="reel-projects" type="button" onClick={() => {
            dialog.current.close();
            onOpen({ type: 'anchor', id: 'projects' });
          }}>
            Projects <span aria-hidden="true">↘</span>
          </button>
        </div>
      </dialog>
    </>
  );
}
