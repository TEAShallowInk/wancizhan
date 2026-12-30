const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage();
    p.setDefaultTimeout(process.env.TEST_URL ? 60000 : 5000);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e));
    await p.goto(
      process.env.TEST_URL ||
        require("url").pathToFileURL(process.cwd() + "/万词斩.html").href,
    );
    await p.locator('main .task').waitFor();
    assert.equal(await p.evaluate(() => Object.keys(window.lex).length), 21246);
    assert(await p.evaluate(() => typeof ExcelJS?.Workbook === "function"));
    let click = (a) =>
        p
          .locator('[data-do="' + a + '"]')
          .filter({ visible: true })
          .first()
          .click(),
      state = () => p.evaluate(() => JSON.parse(localStorage.wcz1));
    for (let width of [1366, 390]) {
      await p.setViewportSize({ width, height: 880 });
      await p.screenshot({ path: ".cache/" + width + ".png", fullPage: true });
      for (let i of [2, 3, 4, 5, 6, 0]) {
        await p.evaluate(
          (i) => document.querySelector("[data-do=p" + i + "]").click(),
          i,
        );
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          i + " overflow",
        );
      }
    }
    await click("p1");
    await click("show");
    await click("grade:3");
    await click("undo");
    await click("show");
    await click("grade:4");
    await p.reload();
    assert.equal((await state()).log.length, 1);
    await click("p2");
    await click("create");
    await p.fill("#title", "旅行");
    await p.fill("#raw", "island,岛屿\nisland\nforest");
    await click("import");
    let k = Object.keys((await state()).books)[0];
    assert.equal((await state()).books[k].words.length, 2);
    await click("only:" + k);
    await p.selectOption("#switch", "拼写训练");
    await p.fill("#spell", "island");
    await click("show");
    await click("grade:1");
    await click("show");
    await click("grade:3");
    console.log(await p.innerText("body"));
    await click("p0");
    await click("p3");
    await click("p4");
    assert((await p.innerText("body")).includes("遗忘曲线"));
    await click("p0");
    await p.clock.install();
    await p.clock.fastForward(125000);
    await click("p1");
    assert((await p.innerText("body")).includes("复习"));
    await click("show");
    await click("grade:3");
    assert.equal((await state()).cards.island.reps, 2);
    assert.deepEqual(errors, []);
    console.log("Passed");
  } finally {
    await b.close();
  }
})();
