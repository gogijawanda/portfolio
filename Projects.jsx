import React, { useState } from "react";
import {
  ArrowUpRight,
  Plane,
  BookOpen,
  CodeXml,
  ChartNoAxesCombined,
  Terminal,
  Sparkles,
} from "lucide-react";
import { siGithub } from "simple-icons";
import "./projects.css";

const projects = [
  {
    name: "Smart Academic Intelligence System",
    icon: ChartNoAxesCombined,
    tint: "98,125,255",
    description:
      "A dashboard that predicts student performance, highlights academic risk and explains which factors influenced each prediction.",
    tools: ["React", "TypeScript", "FastAPI", "scikit-learn"],
    repo: "StudentPerformanceML",
  },
  {
    name: "TravelX",
    icon: Plane,
    tint: "20,172,177",
    description:
      "A travel booking app where visitors can browse properties, check listing details and manage their reservations.",
    tools: ["Java", "JSP", "JDBC", "MySQL"],
    repo: "TravelXWebApp",
  },
  {
    name: "Library Management System",
    icon: BookOpen,
    tint: "148,88,255",
    description:
      "A desktop app for managing library books and member records. The Swing interface reads and updates records in Oracle SQL.",
    tools: ["Java Swing", "JDBC", "Oracle SQL"],
    repo: "LibraryManagementSystem",
  },
  {
    name: "Developer portfolio",
    icon: CodeXml,
    tint: "225,106,128",
    description:
      "This portfolio brings five coding profiles into one dashboard. The server refreshes stats automatically and keeps the last result if a platform is unavailable.",
    tools: ["React", "Express.js", "Node.js", "MongoDB"],
    link: "#coding",
  },
];
export const projectCount = projects.length + 1;
const examples = {
  Python: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`,
  JavaScript: `function twoSum(nums, target) {
  const seen = new Map();
  for (const [i, n] of nums.entries()) {
    const k = target - n;
    if (seen.has(k)) return [seen.get(k), i];
    seen.set(n, i);
  }
  return [];
}`,
  "C++": `vector<int> twoSum(vector<int> a, int t) {
  unordered_map<int, int> seen;
  for (int i = 0; i < a.size(); ++i) {
    int k = t - a[i];
    if (seen.count(k)) return {seen[k], i};
    seen[a[i]] = i;
  }
  return {};
}`,
};
function CodeExample() {
  const [language, select] = useState("Python");
  return (
    <div className="snippet">
      <div className="snippet-bar">
        <Terminal size={17} />
        Two Sum
        <div className="snippet-dots" />
      </div>
      <div className="snippet-tabs" role="group" aria-label="Example language">
        {Object.keys(examples).map((lang) => (
          <button
            key={lang}
            aria-pressed={lang === language}
            onClick={() => select(lang)}
          >
            {lang}
          </button>
        ))}
      </div>
      <pre aria-label={language + " solution"} tabIndex={0}>
        {examples[language].split("\n").map((line, i) => (
          <div key={i}>
            <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            {line
              .split(
                /(\b(?:vector|int|unordered_map|function|const|new|def|for|of|in|if|return)\b|\b\w+(?=\())/,
              )
              .map((chunk, j) =>
                j % 2 ? <strong key={j}>{chunk}</strong> : chunk,
              )}
          </div>
        ))}
      </pre>
      <div className="snippet-case">
        <span>Input</span> [2, 7, 11, 15], 9 <span>Output</span> [0, 1]
      </div>
    </div>
  );
}
function Tags({ tools }) {
  return (
    <ul className="project-tags">
      {tools.map((tool) => (
        <li key={tool}>{tool}</li>
      ))}
    </ul>
  );
}
export default function Projects() {
  return (
    <section id="projects">
      <h2>Selected projects</h2>
      <article className="featured-project">
        <div>
          <small>
            <Sparkles size={16} /> Featured project
          </small>
          <h3>
            Compile<span>X</span>
          </h3>
          <p>
            Practice data structures and algorithms in five languages. Run a
            solution against sample inputs, submit it for hidden tests, or ask
            the AI tutor for a hint.
          </p>
          <Tags
            tools={["MongoDB", "Express.js", "React", "Node.js", "Judge0"]}
          />
          <a
            href="https://compile--x.vercel.app/"
            className="primary"
            target="_blank"
            rel="noreferrer"
          >
            Open CompileX <ArrowUpRight size={18} />
          </a>
        </div>
        <CodeExample />
      </article>
      <div className="grid work-grid">
        {projects.map(
          ({ icon: Icon, name, tint, description, tools, repo, link }) => (
            <article className="work-card" key={name} style={{ "--rgb": tint }}>
              <div className="stack" aria-hidden="true">
                <div>
                  <b />
                  <b />
                  <b>
                    <Icon />
                  </b>
                </div>
              </div>
              <h3>{name}</h3>
              <p>{description}</p>
              <Tags tools={tools} />
              {repo ? (
                <a
                  href={"https://github.com/gogijawanda/" + repo}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={"View " + name + " source on GitHub"}
                >
                  <svg
                    width="17"
                    height="17"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path d={siGithub.path} />
                  </svg>
                  View source <ArrowUpRight size={16} />
                </a>
              ) : (
                <a href={link}>
                  Explore coding stats <ArrowUpRight size={16} />
                </a>
              )}
            </article>
          ),
        )}
      </div>
    </section>
  );
}
