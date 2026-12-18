import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  Menu,
  X,
  Mail,
  ArrowUpRight,
  ArrowDown,
  Download,
  MapPin,
  Layers,
  CodeXml,
  GraduationCap,
  Star,
} from "lucide-react";
import {
  siGithub,
  siExpress,
  siReact,
  siNodedotjs,
  siMongodb,
} from "simple-icons";
import "@fontsource-variable/inter";
import "./style.css";
import Projects, { projectCount } from "./Projects.jsx";
import Certificates from "./Certificates.jsx";
import Knot from "./Knot.jsx";
import Coding, { useProfiles } from "./Coding.jsx";
import { Sports, SportsTeaser } from "./Sports.jsx";
const email = "gurwindergogi0786@gmail.com",
  github = "https://github.com/gogijawanda";
const icon = (i) => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor">
    <path d={i.path} />
  </svg>
);
const nav = {
  home: "Home",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  certificates: "Certificates",
  coding: "DSA & CP",
  sports: "Sports",
};
function Contact() {
  const [status, set] = useState("");
  async function send(e) {
    e.preventDefault();
    const f = e.target;
    set("Sending…");
    try {
      if (location.protocol === "file:" || window.portfolioPreview)
        throw Error();
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(f))),
      });
      if (r.status !== 201) throw Error();
      set("Message received. Thank you!");
      f.reset();
    } catch {
      const data = new FormData(f);
      set(
        "Please send the draft in your email app. If it didn’t open, use the email link above.",
      );
      location.href =
        "mailto:" +
        email +
        "?subject=" +
        encodeURIComponent("Portfolio enquiry from " + data.get("name")) +
        "&body=" +
        encodeURIComponent(data.get("message") + "\n" + data.get("email"));
    }
  }
  return (
    <section id="contact" className="grid">
      <div>
        <h2>Get in touch</h2>
        <p>
          Have a project in mind or a development opportunity? I’d love to hear
          from you.
        </p>
        <a href={"mailto:" + email}>{email} ↗</a>
      </div>
      <form onSubmit={send}>
        <input
          required
          name="name"
          placeholder="Your name"
          aria-label="Name"
          maxLength="100"
        />
        <input
          required
          name="email"
          type="email"
          placeholder="Email address"
          aria-label="Email"
          maxLength="254"
        />
        <textarea
          required
          name="message"
          placeholder="Your message"
          aria-label="Message"
          maxLength="2500"
        />
        <button disabled={status === "Sending…"} className="primary">
          Send message <Mail />
        </button>
        <p role="status">{status}</p>
      </form>
    </section>
  );
}
function Home() {
  const data = useProfiles();
  const lc = data.LeetCode.metrics[0];
  const java = data.HackerRank.badges.find((b) => b.type === "java");

  return (
    <>
      <div className="hero">
        <div>
          <small>
            <i />
            Open to opportunities
          </small>
          <h1>
            Gurwinder
            <br />
            <span>Singh.</span>
          </h1>
          <h3>Full Stack Web Developer</h3>
          <p>
            I build web applications with the MERN stack. I’m pursuing an MCA at
            Chandigarh University and looking for a full-stack development role.
          </p>
          <div className="actions">
            <a className="primary" href="#projects">
              View projects <ArrowDown />
            </a>
            <a
              className="btn"
              href="/resume.pdf"
              download="Gurwinder-Singh.pdf"
            >
              <Download /> Resume
            </a>
          </div>
          <div className="social">
            <a aria-label="GitHub" href={github}>
              {icon(siGithub)}
            </a>
            <a
              aria-label="LinkedIn"
              href="https://www.linkedin.com/in/gurwinder-singh-645722261"
            >
              <b>in</b>
            </a>
            <a aria-label="Email" href={"mailto:" + email}>
              <Mail />
            </a>
            <label>
              <MapPin size={16} /> Fatehgarh Sahib, Punjab
            </label>
          </div>
        </div>
        <Knot />
      </div>
      <div className="stats">
        {[
          [
            CodeXml,
            lc.value,
            lc.label === "Solved"
              ? "LeetCode problems solved"
              : "LeetCode solves in Java",
            "coding",
          ],
          [GraduationCap, "MCA", "Chandigarh University", "about"],
          [
            Layers,
            projectCount + " projects",
            "Web, ML & desktop apps",
            "projects",
          ],
          [
            Star,
            java
              ? java.stars + " stars"
              : data.HackerRank.badges.length + " badges",
            java ? "HackerRank Java" : "HackerRank",
            "coding",
          ],
        ].map(([I, t, d, id]) => (
          <a key={t} href={"#" + id}>
            <I />
            <div>
              {t}
              <sub>{d}</sub>
            </div>
          </a>
        ))}
      </div>
      <section id="about" className="grid">
        <div>
          <h2>About me</h2>
          <p>
            I’m a web developer from Fatehgarh Sahib, Punjab, India. I enjoy
            building React interfaces and connecting them to Express APIs that
            store and retrieve data in MongoDB.
          </p>
          <p>
            From January 2021 to June 2022, I volunteered with Nehru Yuva Kendra
            in Fatehgarh Sahib on social work and youth development. Outside of
            coding, I read novels and self-help books.
          </p>
          <a href="/resume.pdf" target="_blank">
            View résumé ↗
          </a>
        </div>
        <article>
          <h3>Education</h3>
          <p>
            MCA · Chandigarh University
            <br />
            2025 – Present · 6.55 CGPA
          </p>
          <p>
            BCA · Punjabi University, Patiala
            <br />
            2022 – 2025 · 77.3%
          </p>
          <p>
            Class XII · G.D.S.M. Government Senior Secondary School, Nandpur
            Kalour · PSEB · 2018 · 68.7%
          </p>
        </article>
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        <div className="grid">
          {Object.entries({
            "Web development": (
              <div className="mern-tech">
                {[
                  [siMongodb, "MongoDB", "#38ba78"],
                  [siExpress, "Express.js", "currentColor"],
                  [siReact, "React", "#57c6f7"],
                  [siNodedotjs, "Node.js", "#75bc52"],
                ].map(([logo, label, shade]) => (
                  <div key={label} style={{ "--shade": shade }}>
                    {icon(logo)}
                    {label}
                  </div>
                ))}
              </div>
            ),
            Languages: "JavaScript · Java · C · C++ · Python",
            "Databases & tools":
              "MySQL · Oracle SQL · JDBC · Git · VS Code · NetBeans · Eclipse",
            "Computer science":
              "DSA · Object-oriented programming · DBMS · Networks · Operating systems",
          }).map(([k, v]) => (
            <article key={k}>
              <h3>{k}</h3>
              {typeof v === "string" ? <p>{v}</p> : v}
            </article>
          ))}
        </div>
      </section>
      <Projects />
      <Certificates />
      <Coding data={data} />
      <SportsTeaser />
    </>
  );
}
function App() {
  const [light, toggle] = useState(localStorage.theme === "light"),
    [menu, open] = useState(false),
    [id, set] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    window.onhashchange = () => set(location.hash.slice(1) || "home");
  }, []);
  useEffect(() => {
    document.title =
      "Gurwinder Singh | " +
      (id === "sports" ? "My sports journey" : "Full Stack Web Developer");
    document.getElementById(id === "sports" ? "home" : id)?.scrollIntoView();
  }, [id]);
  return (
    <main
      className={light ? "light" : ""}
      id="home"
      onClick={() => menu && open(false)}
    >
      <header>
        <a className="logo" href="#home">
          G<span>S.</span>
        </a>
        <nav className={menu ? "show" : ""}>
          {Object.entries(nav).map(([k, v]) => (
            <a key={k} className={id === k ? "active" : ""} href={"#" + k}>
              {v}
            </a>
          ))}
        </nav>
        <button
          aria-label="Switch theme"
          onClick={() => {
            localStorage.theme = light ? "dark" : "light";
            toggle(!light);
          }}
        >
          {light ? <Moon /> : <Sun />}
        </button>
        <a className="btn" href="#contact">
          Contact <ArrowUpRight />
        </a>
        <button className="menu" aria-label="Menu" onClick={() => open(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      {id === "sports" ? <Sports /> : <Home />}
      <Contact />
      <footer>
        © Gurwinder Singh <a href="#home">Back home ↑</a>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
