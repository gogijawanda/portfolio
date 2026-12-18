import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  Download,
  Eye,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Glasses,
  Trophy,
  Network,
  Layers,
  MessagesSquare,
  ScanEye,
  X,
} from "lucide-react";
import { certificates } from "./certificates.js";
import "./certificates.css";

const styles = {
  "machine-learning": [Network, "#729eff", 0],
  "ai-for-data-science": [BrainCircuit, "#b99aff", 1],
  "genesis-x": [Trophy, "#e79aba", 2],
  "realityx-bootcamp": [Glasses, "#ffad8c", 3],
  "computer-vision": [ScanEye, "#62dfd0", 4],
  "artificial-intelligence": [BrainCircuit, "#62c3ff", 5],
  "natural-language-processing": [MessagesSquare, "#ef96ce", 2],
  "robotic-process-automation": [Bot, "#a797ff", 0],
  "data-science": [ChartNoAxesCombined, "#7ed7f9", 1],
  "deep-learning": [Layers, "#6ae0a9", 4],
};
// Interlaced elliptical lines give each subject a distinct decorative motif.
function Motif({ shape }) {
  return (
    <svg
      className="cert-motif"
      viewBox="0 0 210 155"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.85"
    >
      {Array.from({ length: 34 }, (_, i) => {
        const t = i / 33;
        const v = Math.sin(t * Math.PI);
        const coords = [
          [110 + 40 * t, 65 - 9 * v, 65, 31, 150 * t],
          [125 + 25 * v, 60 + 33 * t, 70, 27 + 11 * v, 195 * t],
          [70 + 101 * t, 105 - 67 * t, 56 - 23 * v, 23, 115 + 45 * t],
          [115 + 33 * t, 45 + 61 * t, 58 - 18 * v, 34, 145 * t - 45],
          [92 + 91 * t, 95 - 55 * t, 68, 25 + 7 * v, 130 + 110 * t],
          [127, 85 - 27 * t, 50 + 21 * v, 18 + 16 * t, 205 * t],
        ][shape];
        const [x, y, rx, ry, angle] = coords;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={rx}
            ry={ry}
            opacity={0.46 + 0.46 * v}
            transform={`rotate(${angle} ${x} ${y})`}
          />
        );
      })}
    </svg>
  );
}

const gallery = certificates.filter((c) => c.file);
const years = [...new Set(gallery.map((item) => item.date.slice(-4)))];
function Preview({ items, index, choose, dialog }) {
  const item = items[index];
  const move = (step) => choose((index + step + items.length) % items.length);
  return (
    <dialog
      className="cert-dialog"
      ref={dialog}
      aria-labelledby="cert-dialog-title"
      onClose={() => choose(-1)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      {item && (
        <div>
          <div className="cert-top">
            <div>
              <h3 id="cert-dialog-title">{item.title}</h3>
              <small>
                {item.issuer} · {item.date}
              </small>
            </div>
            <button
              type="button"
              aria-label="Close certificate"
              onClick={() => dialog.current.close()}
            >
              <X size={21} />
            </button>
          </div>
          {item.preview ? (
            <img
              key={item.id}
              src={item.preview}
              alt={
                item.title +
                " certificate for Gurwinder Singh from " +
                item.issuer
              }
            />
          ) : (
            <iframe title={item.title + " certificate"} src={item.file} />
          )}
          {item.note && <p>{item.note}</p>}
          {item.qr && (
            <p>
              To verify this certificate, scan its QR code on{" "}
              <a href={item.verify} target="_blank" rel="noreferrer">
                Wingspan <ArrowUpRight size={14} />
              </a>
            </p>
          )}
          <div className="cert-links">
            <div className="cert-page">
              <button
                type="button"
                aria-label="Previous certificate"
                onClick={() => move(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <output>
                {index + 1} / {items.length}
              </output>
              <button
                type="button"
                aria-label="Next certificate"
                onClick={() => move(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            {item.verify && !item.qr && (
              <a href={item.verify} target="_blank" rel="noreferrer">
                Verify <ArrowUpRight size={16} />
              </a>
            )}
            <a href={item.file} target="_blank" rel="noreferrer">
              Open original <ArrowUpRight size={16} />
            </a>
            <a href={item.file} download={item.filename}>
              Download <Download size={16} />
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
export default function Certificates() {
  const [year, filter] = useState("All");
  const [index, choose] = useState(-1);
  const dialog = useRef(null);
  const items =
    year === "All" ? gallery : gallery.filter((c) => c.date.endsWith(year));
  return (
    <section id="certificates" aria-labelledby="cert-heading">
      <div className="cert-heading-line">
        <h2 id="cert-heading">Certifications</h2>
        <div
          className="cert-filters"
          role="group"
          aria-label="Filter certificates by year"
        >
          {["All", ...years].map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => filter(y)}
            >
              {y === "All" ? "All (" + gallery.length + ")" : y}
            </button>
          ))}
        </div>
      </div>
      <div className="cert-grid">
        {items.map((item, i) => {
          const [Icon, tint, shape] = styles[item.id] || [
            GraduationCap,
            "#8baaff",
            0,
          ];
          return (
            <article
              className="cert-card"
              key={item.id}
              style={{ "--ink": tint }}
            >
              <Motif shape={shape} />
              <div className="cert-icon">
                <Icon size={26} strokeWidth={1.65} aria-hidden="true" />
              </div>
              {item.preview && (
                <img
                  className="cert-paper"
                  src={item.preview}
                  alt=""
                  loading="lazy"
                />
              )}
              <h3>{item.title}</h3>
              <div className="cert-source">{item.issuer}</div>
              <div className="cert-links">
                <button
                  type="button"
                  aria-label={"View " + item.title + " certificate"}
                  aria-haspopup="dialog"
                  onClick={() => {
                    choose(i);
                    dialog.current.showModal();
                  }}
                >
                  <Eye size={16} />
                  View certificate
                </button>
                <time>{item.date}</time>
              </div>
            </article>
          );
        })}
      </div>
      {certificates
        .filter(
          (c) => !c.file && c.note && (year === "All" || c.date.endsWith(year)),
        )
        .map((c) => (
          <div className="cert-training" key={c.id}>
            <Trophy size={21} />
            <div>
              <strong>
                {c.title} · {c.date}
              </strong>
              <p>{c.note}</p>
            </div>
          </div>
        ))}
      {(year === "2025" || year === "All") && (
        <div className="cert-training">
          <GraduationCap size={21} />I also completed a three-day technical
          bootcamp in 2025.
        </div>
      )}
      <Preview items={items} index={index} choose={choose} dialog={dialog} />
    </section>
  );
}
