import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Expand,
  Medal,
  Mountain,
  Play,
  X,
} from "lucide-react";
import { siStrava } from "simple-icons";
import { photos } from "./profile.js";
import { milestones, strava } from "./sports.js";
import "./sports.css";

const cover = "/sports/hero.webp";

export function SportsTeaser() {
  return (
    <section className="run-teaser" aria-label="Sports">
      <img src={cover} alt="" loading="lazy" />
      <div>
        <h3>Beyond the keyboard</h3>
        <p>
          I’ve won state gold in the 800 metres and finished several
          ultramarathons.
        </p>
        <a href="#sports">
          My sports journey <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}

// The start and finish of the animated route are on the same straight.
function trackPath(radius) {
  return `M370 ${160 + radius} H176 a${radius} ${radius} 0 0 1 0 ${-2 * radius} H434 a${radius} ${radius} 0 0 1 0 ${2 * radius} Z`;
}

function Track() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="run-track">
      <svg viewBox="0 0 610 320" aria-hidden="true">
        <defs>
          <linearGradient id="lanePaint" x2="1" y2=".5">
            <stop stopColor="#7564fa" />
            <stop offset=".5" stopColor="#b35099" />
            <stop offset="1" stopColor="#fb8054" />
          </linearGradient>
          <pattern
            id="finishLine"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 0h4v4H0zM4 4h4v4H4z" fill="white" />
          </pattern>
        </defs>
        <path
          d={trackPath(110)}
          stroke="url(#lanePaint)"
          strokeWidth="72"
          fill="none"
        />
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={trackPath(74 + 12 * i)}
            stroke="#fff"
            strokeOpacity=".55"
            fill="none"
          />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(0 ${240 + i * 12})`}>
            <text fill="white" fontSize="10" fontWeight="700" x="382" y="4">
              {i + 1}
            </text>
            <path d={`M${120 + i * 10} -6 v12`} stroke="white" opacity=".75" />
          </g>
        ))}
        <rect x="362" y="234" width="10" height="72" fill="url(#finishLine)" />
        <text
          x="305"
          y="157"
          textAnchor="middle"
          fill="#fff"
          fontSize="44"
          fontWeight="800"
          letterSpacing="-2"
        >
          800 m
        </text>
        <text
          x="305"
          y="185"
          textAnchor="middle"
          fill="#cec6ee"
          fontSize="12"
          fontWeight="600"
          letterSpacing="2"
        >
          2 LAPS × 400 M
        </text>
        <path
          key={replay}
          d={trackPath(80)}
          className={replay ? "run-laps" : ""}
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray=".12 99.88"
        />
      </svg>
      <button type="button" onClick={() => setReplay(replay + 1)}>
        <Play size={13} fill="currentColor" />
        Trace two laps
      </button>
    </div>
  );
}

function Elevation() {
  return (
    <svg
      className="run-terrain"
      viewBox="0 0 660 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 34 }, (_, i) => {
        const y = i * 6;
        return (
          <path
            key={i}
            d={`M-4 ${230 + y * 0.6} Q 42 ${136 + y} 130 ${141 + y}
        C 226 ${150 + y} 237 ${40 + y} 301 ${93 + y}
        S 386 ${209 + y} 468 ${69 + y * 0.86}
        S 566 ${118 + y} 675 ${51 + y * 1.5}`}
            fill="none"
            stroke="currentColor"
            opacity={0.82 - i * 0.021}
          />
        );
      })}
    </svg>
  );
}

function Strava() {
  const { profile, activities } = strava;
  if (!profile && !activities.length) return null;
  return (
    <section className="run-strava">
      <div className="run-label">
        <svg
          width="19"
          height="19"
          fill="#fc4c02"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d={siStrava.path} />
        </svg>{" "}
        Strava
      </div>
      <h2>Training log</h2>
      {activities.map(({ title, detail, date, url }) => (
        <a
          key={url}
          href={url}
          className="run-event"
          target="_blank"
          rel="noreferrer"
        >
          <strong>{title}</strong>
          {[date, detail].filter(Boolean).join(" · ")}
          <ArrowUpRight size={18} />
        </a>
      ))}
      {profile && (
        <a href={profile} target="_blank" rel="noreferrer">
          Follow me on Strava <ArrowUpRight size={18} />
        </a>
      )}
    </section>
  );
}

function Gallery() {
  const dialog = useRef(null);
  const [photo, show] = useState(photos[0]);
  if (!photos.length) return null;
  return (
    <section className="run-gallery">
      <h2>Event photos</h2>
      <div>
        {photos.map((p) => (
          <button
            key={p.src}
            type="button"
            onClick={() => {
              show(p);
              dialog.current.showModal();
            }}
            aria-label={`Enlarge ${p.caption}`}
          >
            <img loading="lazy" alt={p.alt || p.caption} src={p.src} />
            {p.caption}
            <Expand size={17} />
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label={photo.caption}>
        <button
          type="button"
          aria-label="Close photo"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <figure>
          <img src={photo.src} alt={photo.alt || photo.caption} />
          <figcaption>{photo.caption}</figcaption>
        </figure>
      </dialog>
    </section>
  );
}

export function Sports() {
  const track = useRef(null);
  return (
    <div className="run-story">
      <a className="run-return" href="#home">
        <ArrowLeft size={17} />
        Back to portfolio
      </a>
      <div className="run-cover">
        <img src={cover} fetchPriority="high" alt="" />
        <div>
          <h1>
            My sports
            <br />
            journey.
          </h1>
          <p>
            From two laps of the track to running beyond a marathon, I’ve
            learned to race at very different speeds.
          </p>
          <button
            type="button"
            onClick={() => {
              track.current.focus({ preventScroll: true });
              track.current.scrollIntoView({
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            Explore my milestones <ArrowDown size={17} />
          </button>
        </div>
      </div>
      <section className="run-feature" aria-labelledby="gold-title">
        <div>
          <div className="run-label">
            <Medal size={20} />
            Track & field
          </div>
          <h2 id="gold-title" tabIndex={-1} ref={track}>
            State gold <br />
            in the 800 m
          </h2>
          <p>
            I won a gold medal in the 800 metres at the state level. The bell
            marks the start of the second lap. With 400 metres left, the
            question is when to make that final push.
          </p>
        </div>
        <Track />
      </section>
      <section className="run-ultra">
        <Elevation />
        <div className="run-label">
          <Mountain size={20} />
          Endurance
        </div>
        <h2>Ultramarathons</h2>
        <p>
          I’ve finished several ultramarathons. Each one took me past the 42.195
          km marathon distance. Over those extra kilometres, I had to think
          about when to eat, when to drink and how to keep a steady pace.
        </p>
      </section>
      {!!milestones.length && (
        <section className="run-list">
          <h2>Beyond the track</h2>
          {milestones.map(({ category, title, story, date, url }) => (
            <div className="run-entry" key={title}>
              <div className="run-label">
                {category}
                {date && <div>{date}</div>}
              </div>
              <div>
                <h3>{title}</h3>
                <p>{story}</p>
                {url && (
                  <a href={url} target="_blank" rel="noreferrer">
                    View event <ArrowUpRight size={18} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
      <Strava />
      <Gallery />
    </div>
  );
}
