import React, { useEffect, useRef } from "react";
import { CodeXml, Database, Braces } from "lucide-react";
export default function Knot() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current.getContext("2d"),
      { sin, cos, PI } = Math;
    c.translate(600, 600);
    const rows = [];
    for (let i = 0; i < 520; i++) {
      const t = (i * PI) / 260,
        x = sin(t) + 2 * sin(2 * t),
        y = cos(t) - 2 * cos(2 * t),
        z = -sin(3 * t),
        dx = cos(t) + 4 * cos(2 * t),
        dy = -sin(t) + 4 * sin(2 * t),
        dz = -3 * cos(3 * t),
        r = Math.hypot(dx, dy),
        a = dx / r,
        b = dy / r,
        h = Math.hypot(r, dz);
      for (let j = 0; j < 96; j++) {
        const u = (j * PI) / 48 + 0.32 * sin(t * 6),
          v = 0.69 * cos(u),
          w = 0.69 * sin(u);
        rows.push([
          (x - b * v - (a * dz * w) / h) * 158,
          (y + a * v - (b * dz * w) / h + 0.28) * 158,
          z + (w * r) / h,
          j,
          sin(u),
        ]);
      }
    }
    rows.sort((a, b) => a[2] - b[2]);
    for (const [x, y, z, j, n] of rows) {
      const l = 46 + z * 10 + 13 * Math.cos(j * 0.39) + 9 * n;
      c.fillStyle = "hsl(" + (239 + x * 0.083 + y * 0.03) + " 100% " + l + "%)";
      c.beginPath();
      c.arc(x, y, 2.6 + 0.52 * z, 0, 7);
      c.fill();
    }
  }, []);
  return (
    <div
      className="art"
      aria-hidden
      onPointerMove={(e) => {
        let r = e.currentTarget.getBoundingClientRect();
        ref.current.style.transform =
          "rotateY(" + ((e.clientX - r.left) / r.width - 0.5) * 28 + "deg)";
      }}
      onPointerLeave={() => (ref.current.style.transform = "")}
    >
      <canvas width="1200" height="1200" ref={ref} />
      <CodeXml />
      <Database />
      <Braces />
    </div>
  );
}
