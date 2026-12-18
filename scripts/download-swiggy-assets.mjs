import fs from "node:fs";
import path from "node:path";

const STEP_13_PATH =
  "C:\\Users\\User\\.gemini\\antigravity\\brain\\be7ddfc8-aa37-428e-ab94-1f2e77158b8d\\browser_sandbox\\outputs\\step_13.json";

const raw = JSON.parse(fs.readFileSync(STEP_13_PATH, "utf8"));
const uniqueImgs = raw.value.uniqueImgs;

const INSTAMART_LABELS = [
  "Fresh Vegetables",
  "Fresh Fruits",
  "Dairy, Bread and Eggs",
  "Rice, Atta and Dals",
  "Masalas and Dry Fruits",
  "Oils and Ghee",
  "Munchies",
  "Sweet Tooth",
  "Cold Drinks and Juices",
  "Biscuits and Cakes",
  "Instant and Frozen Food",
  "Meat and Seafood",
  "Cereals and Breakfast",
  "Sauces and Spreads",
  "Tea, Coffee and More",
  "Cleaning Essentials",
  "Pharma and Hygiene",
  "Bath, Body and Hair",
  "Paan Corner",
  "Home and Kitchen",
  "Office and Electricals",
  "Baby Care",
  "Pet Supplies",
  "Beauty and Grooming",
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function detectExt(buf, fallback = ".png") {
  if (buf.length < 12) return fallback;
  const head = buf.subarray(0, 12);
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return ".png";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return ".jpg";
  if (head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WEBP")
    return ".webp";
  if (head.subarray(4, 8).toString("ascii") === "ftyp") return ".avif";
  const text = buf.subarray(0, 200).toString("utf8").trimStart();
  if (text.startsWith("<svg") || text.startsWith("<?xml")) return ".svg";
  return fallback;
}

const outManifest = {
  brand: {},
  food: [],
  instamart: [],
};

let instamartIdx = 0;

for (const item of uniqueImgs) {
  const url = item.src;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Accept: "image/webp,image/png,image/jpeg,image/svg+xml,*/*",
    },
  });
  if (!res.ok) {
    console.error(`Failed ${res.status}: ${url}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const ext = detectExt(buf, url.endsWith(".svg") ? ".svg" : ".png");

  if (url.includes("_dark_pc.png")) {
    const rawName = decodeURIComponent(url.split("/").pop().replace(/_dark_pc\.png$/, "").replace(/^[a-f0-9-]+_/, ""));
    const label = rawName === "Parathadarkpc.png" ? "Paratha" : rawName.replace(/darkpc\.png$/i, "");
    const slug = slugify(label);
    const rel = `/sites/swiggy/food/${slug}${ext}`;
    fs.writeFileSync(path.join(process.cwd(), "public", rel), buf);
    outManifest.food.push({ label, slug, src: rel, sourceUrl: url });
  } else if (url.includes("/NI_CATALOG/IMAGES/CIW/")) {
    const label = INSTAMART_LABELS[instamartIdx] ?? `Item ${instamartIdx + 1}`;
    const slug = slugify(label);
    const rel = `/sites/swiggy/instamart/${slug}${ext}`;
    fs.writeFileSync(path.join(process.cwd(), "public", rel), buf);
    outManifest.instamart.push({ label, slug, src: rel, sourceUrl: url });
    instamartIdx++;
  } else {
    let key = item.alt || path.basename(url.split("?")[0]);
    if (url.includes("swiggy_logo_white")) key = "swiggy-logo-white";
    else if (url.includes("Veggies_new")) key = "hero-left-veggies";
    else if (url.includes("Sushi_replace")) key = "hero-right-sushi";
    else if (url.includes("_Food3BU")) key = "card-food-delivery";
    else if (url.includes("_IM3BU")) key = "card-instamart";
    else if (url.includes("_DO3BU")) key = "card-dineout";
    else if (url.includes("OFFER.png")) key = "dineout-offer-icon";
    else if (url.includes("App_download_banner")) key = "app-download-banner";
    else if (url.includes("Group.svg")) key = "swiggy-footer-logo";
    else if (url.includes("Linkedin.svg")) key = "social-linkedin";
    else if (url.includes("icon-instagram.svg")) key = "social-instagram";
    else if (url.includes("icon-facebook.svg")) key = "social-facebook";
    else if (url.includes("icon-pinterest.svg")) key = "social-pinterest";
    else if (url.includes("Twitter.svg")) key = "social-twitter";
    else if (url.includes("icon-AppStore")) key = "badge-app-store";
    else if (url.includes("icon-GooglePlay")) key = "badge-google-play";
    else key = slugify(key);

    const folder = ext === ".svg" ? "icons" : "images";
    const rel = `/sites/swiggy/${folder}/${key}${ext}`;
    fs.writeFileSync(path.join(process.cwd(), "public", rel), buf);
    outManifest.brand[key] = { src: rel, sourceUrl: url };
  }
}

fs.mkdirSync(path.join(process.cwd(), "docs/research/swiggy"), { recursive: true });
fs.writeFileSync(
  path.join(process.cwd(), "docs/research/swiggy/assets-manifest.json"),
  JSON.stringify(outManifest, null, 2)
);
console.log(
  `Downloaded: ${Object.keys(outManifest.brand).length} brand, ${outManifest.food.length} food, ${outManifest.instamart.length} instamart`
);
