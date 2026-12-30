const fs = require("fs"),
  read = (p) => fs.readFileSync(p, "utf8");
let css = read("style.css").replaceAll("url(forest.png)", "var(--art)");
// Keep the large PNG out of the CSS variable, which has a browser size limit.
const forest = fs.readFileSync("forest.png").toString("base64");
let licenses = [
  "ECDICT-LICENSE.txt",
  "node_modules/ts-fsrs/LICENSE",
  "node_modules/@open-spaced-repetition/srs-kit/LICENSE",
  "node_modules/lucide/LICENSE",
  "node_modules/exceljs/LICENSE",
]
  .map((p) => p + "\n" + read(p))
  .join("\n");
fs.writeFileSync("THIRD-PARTY-NOTICES.txt", licenses);
let html = read("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => `<script>
      (() => {
        const bytes = Uint8Array.from(atob("${forest}"), c => c.charCodeAt(0));
        const art = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
        document.documentElement.style.setProperty("--art", "url(" + art + ")");
      })();
    </script><style>${css}</style>`,
  )
  .replace(
    /<script src="(.*?)"><\/script>/g,
    (_, p) =>
      "<script>\n" +
      read(p).replace(/<\/script/gi, "<\\/script") +
      "\n</script>",
  )
  .replace(
    "</body>",
    () =>
      "<template>" + licenses.replaceAll("<", "&lt;") + "</template></body>",
  );
fs.writeFileSync("万词斩.html", html);
