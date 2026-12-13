import { useEffect, useRef, useState } from 'react';
import { projects } from '../data/portfolio';
import { createPointScene } from '../lib/pointScene';
import ThreadPortrait from './ThreadPortrait';

const shapes = [{ id: 'thread', title: 'One-line portrait' }, null, ...projects];

const paths = {
  thread: 'M2 15c5-1 7-11 4-10S2 20 10 18c7-2 9-15 5-15s-5 22 7 9',
  portrait: 'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 21a7.5 6.5 0 0 1 15 0',
  'agent-harness': 'M9.5 4.5a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM18.5 19.5a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM7.5 6.5v3a7 7 0 0 0 7 7h2v1M16.5 13V3m-4 4 4-4 4 4M7.5 14v7',
  tallyask: 'M20 6c0 4.5-16 4.5-16 0s16-4.5 16 0Zm0 0v12c0 4.5-16 4.5-16 0V6m0 6c0 4.5 16 4.5 16 0',
  'glm-inference': 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  'catalog-search': 'M2 9l4-5h12l4 5-10 12L2 9Zm0 0h20M12 21 8 9l4-5 4 5-4 12',
  loomai: 'M2 7q5-6 10 0t10 0M2 12q5-6 10 0t10 0M2 17q5-6 10 0t10 0',
  'rag-eval': 'M3 17V3h13M7 7h13v14H7zM10.5 12h6m-6 4h4',
  buztle: 'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4V6Zm13 0v2m0 3v2m0 3v2',
};

export function ProjectIcon({ id }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[id ?? 'portrait']} />
    </svg>
  );
}

export function PointCloud({ id, reduced }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  useEffect(() => {
    scene.current = createPointScene(canvas.current, reduced);
    return () => scene.current.dispose();
  }, [reduced]);

  useEffect(() => {
    scene.current.select(id);
  }, [id, reduced]);

  return <canvas ref={canvas} aria-hidden="true" />;
}

export default function ProjectArt({ reduced, onOpen }) {
  const hoverTimer = useRef(null);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const [index, setIndex] = useState(0);
  const project = shapes[index];
  const id = project?.id ?? null;

  const next = () => setIndex((i) => (i + 1) % shapes.length);

  return (
    <div className="art">
      {index === 0 ? (
        <ThreadPortrait reduced={reduced} />
      ) : (
        <button className="art-canvas" type="button" onClick={next} aria-label="Show next illustration">
          <PointCloud id={id} reduced={reduced} />
        </button>
      )}
      <div
        className="art-picker"
        role="group"
        aria-label="Project illustrations"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
          e.preventDefault();
          clearTimeout(hoverTimer.current);
          const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
          const i = (index + step + shapes.length) % shapes.length;
          e.currentTarget.children[i].focus();
          setIndex(i);
        }}
      >
        {shapes.map((item, i) => (
          <button
            key={item?.id ?? 'portrait'}
            type="button"
            title={item?.title ?? 'Dot portrait'}
            aria-label={item?.title ?? 'Dot portrait'}
            aria-pressed={index === i}
            tabIndex={index === i ? 0 : -1}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !reduced) {
                hoverTimer.current = setTimeout(() => setIndex(i), 110);
              }
            }}
            onPointerLeave={() => clearTimeout(hoverTimer.current)}
            onClick={() => {
              clearTimeout(hoverTimer.current);
              setIndex(i);
            }}
          >
            <ProjectIcon id={item?.id} />
          </button>
        ))}
      </div>
      {index !== 0 && (
        <div className="art-caption" aria-live="polite">
          {project ? (
            <a
              key={id}
              href={`#project-${id}`}
              onClick={(event) => {
                event.preventDefault();
                onOpen({ type: 'project', id });
              }}
            >
              {project.title} <span aria-hidden="true">↘</span>
            </a>
          ) : (
            <span>Explore my projects</span>
          )}
        </div>
      )}
    </div>
  );
}
