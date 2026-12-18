import React, { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Medal,
  CheckCheck,
  Star,
  BarChart3,
  Flame,
  Clock,
  X,
  Award,
} from "lucide-react";
import {
  siLeetcode,
  siGeeksforgeeks,
  siCodeforces,
  siCodechef,
  siHackerrank,
} from "simple-icons";
import { profiles } from "./profile.js";
import initial from "./initial.json";
import "./coding.css";

const platforms = {
  LeetCode: [siLeetcode, "#ffb441"],
  GeeksforGeeks: [siGeeksforgeeks, "#52cc96"],
  Codeforces: [siCodeforces, "#72a3ff"],
  CodeChef: [siCodechef, "#e6ac83"],
  HackerRank: [siHackerrank, "#44df78"],
};

// UI and homepage share a single request, even across multiple open panels.
export function useProfiles() {
  const [data, set] = useState(initial);
  useEffect(() => {
    if (location.protocol === "file:" || window.portfolioPreview) return;
    let active = true,
      busy = false;
    async function load() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const response = await fetch("/api/stats", {
          signal: AbortSignal.timeout(19000),
          cache: "no-store",
        });
        if (!response.ok) throw Error();
        const stats = await response.json();
        if (
          !Object.keys(initial).every(
            (key) =>
              stats[key]?.handle === initial[key].handle &&
              stats[key].metrics?.length &&
              Array.isArray(stats[key].badges),
          )
        )
          throw Error();
        if (active) set(stats);
      } catch {
        if (active)
          set((previous) =>
            Object.fromEntries(
              Object.entries(previous).map(([name, entry]) => [
                name,
                { ...entry, stale: true },
              ]),
            ),
          );
      } finally {
        busy = false;
      }
    }
    load();
    const interval = setInterval(load, 60_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);
  return data;
}

const badgeIcons = {
  "problem-solving": "/badges/hackerrank/problem.svg",
  java: "/badges/hackerrank/java.svg",
  sql: "/badges/hackerrank/sql.svg",
};
const badgeCopies = new Map(
  initial.LeetCode.badges.map(({ image }) => [
    image,
    "/badges/leetcode/" +
      image
        .split("/")
        .pop()
        .replace(/\.png$/, ".webp"),
  ]),
);

function HackerMedal({ badge: { name, level, stars, type } }) {
  const colors = [
    null,
    ["#f0b58d", "#cd8852", "#b67344"],
    ["#eff5fa", "#b9bed1", "#8993a6"],
    ["#f9d641", "#f8bc36", "#b78c00"],
  ][level] || ["#f9d641", "#f8bc36", "#b78c00"];
  const id = React.useId();
  return (
    <svg
      className="hr-award"
      role="img"
      aria-label={name + " " + stars + " stars"}
      viewBox="0 0 91 100"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <path
        d="M45.5 .6 C50 .6 83 19 88 25 Q93 50 88 75 C84 81 50 99.4 45.5 99.4 C41 99.4 7 81 3 75 Q-2 50 3 25 C8 19 41 .6 45.5 .6Z"
        fill={"url(#" + id + ")"}
        stroke={colors[2]}
      />
      {badgeIcons[type] ? (
        <image href={badgeIcons[type]} x="32" y="22" width="27" height="27" />
      ) : (
        <text x="45.5" y="43" textAnchor="middle" fontSize="23" fill="#39424e">
          {name.slice(0, 2)}
        </text>
      )}
      <text
        x="45.5"
        y="65"
        textAnchor="middle"
        fontSize={Math.min(10, 143 / name.length)}
        fontWeight="650"
        fill="#39424e"
      >
        {name}
      </text>
      {Array.from({ length: stars }, (_, i) => (
        <path
          key={i}
          transform={"translate(" + (45.5 + (i - (stars - 1) / 2) * 9) + " 76)"}
          fill="#39424e"
          d="M0 -4 1.2 -1.3 4 -1 2 1 2.5 3.6 0 2.3 -2.5 3.6 -2 1 -4 -1 -1.2 -1.3Z"
        />
      ))}
    </svg>
  );
}
function Artwork({ badge }) {
  const [failed, setFailed] = useState(false);
  if (badge.stars) return <HackerMedal badge={badge} />;
  if (failed) return <Award size={45} />;
  return (
    <img
      alt=""
      src={badgeCopies.get(badge.image) ?? badge.image}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function Awards({ badges, platform }) {
  const modal = useRef(null);
  const [selected, select] = useState(null);
  if (!badges.length) return null;
  return (
    <div className="award-group">
      <div className="awards-title">
        <Medal size={17} />
        Earned badges <strong>{badges.length}</strong>
      </div>
      <div className="award-shelf">
        {badges.map((badge) => (
          <button
            key={badge.image || badge.type}
            type="button"
            className="award"
            aria-label={"Enlarge " + badge.name}
            onClick={() => {
              select(badge);
              modal.current.showModal();
            }}
          >
            <Artwork badge={badge} />
            <div>
              {badge.name}
              {badge.stars ? " · " + badge.stars + "★" : ""}
            </div>
          </button>
        ))}
      </div>
      <dialog
        ref={modal}
        className="award-full"
        aria-label="Earned badge"
        onClick={(event) => {
          if (event.target === modal.current) modal.current.close();
        }}
      >
        <button
          type="button"
          aria-label="Close badge"
          onClick={() => modal.current.close()}
        >
          <X />
        </button>
        {selected && (
          <figure>
            <Artwork badge={selected} />
            <figcaption>
              {selected.name}
              {selected.stars ? " · " + selected.stars + "★" : ""}
            </figcaption>
            <a href={profiles[platform]} target="_blank" rel="noreferrer">
              View on {platform}
              <ArrowUpRight size={16} />
            </a>
          </figure>
        )}
      </dialog>
    </div>
  );
}

function Difficulty({ metrics }) {
  const [total, ...levels] = metrics;
  const colors = ["#2bc9a3", "#ffb441", "#fb677e"];
  let offset = 0;
  return (
    <div className="difficulty">
      <div className="difficulty-ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {levels.map(({ value, label }, i) => {
            const length = (100 * value) / (total.value || 1);
            const start = offset;
            offset += length;
            return (
              <circle
                key={label}
                cx={50}
                cy={50}
                r={45}
                pathLength={100}
                stroke={colors[i]}
                strokeWidth="6"
                fill="none"
                strokeDasharray={Math.max(0, length - 1.25) + " 100"}
                strokeDashoffset={-start}
                transform="rotate(-90 50 50)"
              />
            );
          })}
        </svg>
        <div>
          <strong>{total.value}</strong>Solved
        </div>
      </div>
      {levels.map(({ label, value }, i) => (
        <div key={label} className="tier" style={{ "--tier": colors[i] }}>
          <div>{label}</div>
          <strong>{value}</strong>
          <div className="bar">
            <div style={{ width: (100 * value) / (total.value || 1) + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Metrics({ metrics, platform }) {
  if (platform === "LeetCode" && metrics[0].label === "Solved")
    return <Difficulty metrics={metrics} />;
  return (
    <div className="coding-metrics">
      {metrics.map(({ label, value }, i) => {
        const Icon = [CheckCheck, BarChart3, Star, Flame][i % 4];
        return (
          <div key={label}>
            <Icon size={18} />
            <strong>{value}</strong>
            {label}
            {platform === "HackerRank" ? " challenges" : ""}
          </div>
        );
      })}
    </div>
  );
}

function Profile({ name, data }) {
  const [icon, tint] = platforms[name];
  const { metrics, badges, handle, checkedAt, stale } = data;
  const metric = metrics[0];
  const label =
    name === "HackerRank"
      ? badges.length + " badges"
      : metric.value +
        (metric.label === "Java solved" ? " in Java" : " solved");
  const time = checkedAt
    ? new Date(checkedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;
  return (
    <details
      open={name === "LeetCode"}
      className="coding-panel"
      style={{ "--tint": tint }}
    >
      <summary>
        <div className="platform-logo">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={icon.path} />
          </svg>
        </div>
        <div className="platform-name">
          {name}
          <small>@{handle}</small>
        </div>
        <div className="platform-count">{label}</div>
        <ChevronDown size={19} />
      </summary>
      <div className="platform-body">
        <Metrics metrics={metrics} platform={name} />
        <Awards platform={name} badges={badges} />
        <div className="profile-links">
          <small>
            <Clock size={14} />
            {time ? (stale ? "Saved " : "Checked ") + time : "Saved snapshot"}
          </small>
          <a href={profiles[name]} target="_blank" rel="noreferrer">
            View profile <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </details>
  );
}

export default function Coding({ data }) {
  return (
    <section id="coding">
      <h2>DSA & competitive programming</h2>
      {Object.entries(data).map(([name, entry]) => (
        <Profile key={name} name={name} data={entry} />
      ))}
    </section>
  );
}
