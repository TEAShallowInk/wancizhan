const fs = require("fs"),
  read = (p) => fs.readFileSync(p, "utf8");
let css = read("style.css").replaceAll("url(forest.png)", "var(--art)");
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
    () =>
      "<style>:root{--art:url(data:image/png;base64," +
      fs.readFileSync("forest.png").toString("base64") +
      ")}" +
      css +
      "</style>",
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
