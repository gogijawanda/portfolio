// Completion dates (participation dates for events), taken from the originals.
const infosys = "Infosys Springboard";
const university = "Chandigarh University";
const subjects = [
  {
    id: "machine-learning",
    title: "Introduction to Machine Learning",
    issuer: "Duke University · Coursera",
    date: "3 Sep 2026",
    verify: "https://coursera.org/verify/CD935HEXWT0W",
  },
  {
    id: "ai-for-data-science",
    title: "AI for Data Science",
    issuer: infosys,
    date: "10 Apr 2026",
  },
  {
    id: "genesis-x",
    title: "Genesis X (Reality X)",
    issuer: university,
    date: "19–21 Feb 2026",
    note: "I participated in Genesis X (Reality X) at InnovFest, part of AI Fest 2026 at Chandigarh University.",
  },
  {
    id: "realityx-bootcamp",
    title: "RealityX Pre-Event Bootcamp",
    issuer: university,
    date: "2–4 Feb 2026",
    note: "A three-day bootcamp on extended reality (XR) technologies at AI Fest 2026.",
  },
  {
    id: "computer-vision",
    title: "Computer Vision 101",
    issuer: infosys,
    date: "1 Dec 2025",
  },
  {
    id: "artificial-intelligence",
    title: "Introduction to Artificial Intelligence",
    issuer: infosys,
    date: "1 Dec 2025",
  },
  {
    id: "natural-language-processing",
    title: "Introduction to Natural Language Processing",
    issuer: infosys,
    date: "1 Dec 2025",
  },
  {
    id: "robotic-process-automation",
    title: "Introduction to Robotic Process Automation",
    issuer: infosys,
    date: "1 Dec 2025",
  },
  {
    id: "data-science",
    title: "Introduction to Data Science",
    issuer: infosys,
    date: "30 Oct 2025",
  },
  {
    id: "deep-learning",
    title: "Introduction to Deep Learning",
    issuer: infosys,
    date: "30 Oct 2025",
  },
];

const files = Object.keys(
  import.meta.glob("./public/certificates/*.{pdf,jpg,jpeg,png,webp}", {
    caseSensitive: false,
  }),
);
const previews = Object.keys(
  import.meta.glob("./public/certificates/previews/*.webp"),
);
function url(path) {
  if (!path) return null;
  const src = path.slice("./public".length);
  return window.portfolioAssets?.[src] ?? src;
}
export const certificates = subjects.map((subject) => {
  const path = files.find(
    (file) =>
      file
        .split("/")
        .pop()
        .replace(/\.[^.]+$/, "")
        .toLowerCase() === subject.id,
  );
  const preview = previews.find((file) =>
    file.endsWith("/" + subject.id + ".webp"),
  );
  const pdf = /\.pdf$/i.test(path);
  return {
    ...subject,
    file: url(path),
    filename: path?.split("/").pop(),
    preview: pdf ? url(preview) : url(path),
    verify:
      subject.issuer === infosys
        ? "https://verify.onwingspan.com/"
        : subject.verify,
    qr: subject.issuer === infosys,
  };
});
