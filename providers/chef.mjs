const handle = "adroit_camp_62";
const url = "https://www.codechef.com/users/" + handle;

function badgeList(html) {
  const badges = [];
  // The zero-badges case contains an image of a padlock. It is not an award.
  const cards = html.split(/<div\b[^>]*\bclass=["']badge["'][^>]*>/i).slice(1);
  for (const card of cards) {
    const title = card.match(
      /class=["']badge__title["'][^>]*>([\s\S]*?)<\/p>/i,
    )?.[1];
    const name = title
      ?.replace(/<[^>]*>/g, "")
      .replaceAll("&amp;", "&")
      .trim();
    const src = card.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
    if (!name || !src || /no badges earned/i.test(name)) continue;
    const image = URL.parse(src, url);
    if (
      image?.protocol !== "https:" ||
      !["cdn.codechef.com", "www.codechef.com"].includes(image.hostname) ||
      image.pathname.includes("/locked.")
    )
      continue;
    if (!badges.some((b) => b.name === name))
      badges.push({ name, image: image.href });
  }
  return badges;
}

export function parseChef(html) {
  const username = html.match(
    /Username:\s*<\/label>\s*<span[^>]*>\s*([^\s<]+)/i,
  )?.[1];
  const count = html.match(/Total Problems Solved:\s*([\d,]+)\s*<\/h3>/i)?.[1];
  const solved = Number(count?.replaceAll(",", ""));
  if (username !== handle || !Number.isSafeInteger(solved)) {
    throw new Error("CodeChef profile statistics unavailable");
  }
  const metrics = [{ label: "Problems solved", value: solved }];
  const optional = [
    ["Rating", /class=["']rating-number["'][^>]*>\s*([\d,]+)/i],
    ["Peak rating", /Highest Rating\s*:?\s*([\d,]+)/i],
    ["Contests", /<h3>\s*Contests\s*\(([\d,]+)\)/i],
    ["Practice paths", /<h3>\s*Practice Paths\s*\(([\d,]+)\)/i],
  ];
  for (const [label, pattern] of optional) {
    const value = Number(html.match(pattern)?.[1].replaceAll(",", ""));
    if (Number.isSafeInteger(value)) metrics.push({ label, value });
  }
  const paths = html.match(
    /<h3>\s*Practice Paths[^<]*<\/h3>([\s\S]*?)<h3>/i,
  )?.[1];
  for (const card of paths?.split(/class=["']learning__card["']/i).slice(1) ??
    []) {
    const title = card
      .match(/class=["']card__title["'][^>]*>([^<]+)/i)?.[1]
      ?.trim();
    const progress = card.match(
      /class=["']tooltiptext[^"']*["'][^>]*>\s*(\d+(?:\.\d+)?)%/i,
    )?.[1];
    if (!title || !progress || Number(progress) > 100) continue;
    const label = title.replace(
      /^(\d+) to (\d+) difficulty problems$/i,
      "$1–$2 path",
    );
    metrics.push({ label, value: progress + "%" });
    break;
  }
  return { handle, metrics, badges: badgeList(html) };
}

export async function chef() {
  const response = await fetch(url, { signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error("CodeChef HTTP " + response.status);
  return parseChef(await response.text());
}
