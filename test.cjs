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
    await p.locator("main .task").waitFor();
    assert.equal(await p.evaluate(() => Object.keys(window.lex).length), 21246);
    assert(await p.evaluate(() => typeof ExcelJS?.Workbook === "function"));
    let click = (a) =>
        p
          .locator('[data-do="' + a + '"]')
          .filter({ visible: true })
          .first()
          .click(),
      state = () =>
        p.evaluate(() =>
          JSON.parse(
            localStorage.getItem(localStorage.getItem("wcz1.last") || "wcz1"),
          ),
        );
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator("#learnerName").waitFor();
    assert(
      await p.evaluate(() =>
        [".welcome-art", ".scene"].every((selector) =>
          getComputedStyle(
            document.querySelector(selector),
          ).backgroundImage.includes("url("),
        ),
      ),
    );
    await p.screenshot({ path: ".cache/welcome.png" });
    await p.fill("#learnerName", "   ");
    await p.press("#learnerName", "Enter");
    assert.match(await p.innerText("#profileError"), /用户名/);
    await p.fill("#learnerName", " 小满 ");
    await p.press("#learnerName", "Enter");
    assert.equal((await state()).name, "小满");
    await p.reload();
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert.match(await p.innerText("header h1"), /小满/);
    for (let width of [1366, 390]) {
      await p.setViewportSize({ width, height: 880 });
      await p.evaluate(() =>
        Promise.all(
          document.getAnimations().map((a) => a.finished.catch(() => {})),
        ),
      );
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
    await click("p0");
    await click("p6");
    await p.fill("#nickname", "夏天");
    await click("rename");
    assert.equal(await p.innerText("#backupName"), "夏天");
    assert.equal((await state()).name, "夏天");
    await click("save");
    const original = await state();
    assert.equal(original.name, "夏天");
    assert.equal(original.cards.island.reps, 2);
    await click("p6");
    const download = p.waitForEvent("download");
    await click("export");
    const backup = await download;
    assert.match(backup.suggestedFilename(), /夏天/);
    await click("profiles");
    await p.fill("#learnerName", "夏天");
    await p.press("#learnerName", "Enter");
    assert.match(await p.innerText("#profileError"), /已有档案/);
    await p.fill("#learnerName", "冬青");
    await Promise.all([
      p.waitForEvent("load"),
      p.press("#learnerName", "Enter"),
    ]);
    assert.equal((await state()).name, "冬青");
    assert.deepEqual((await state()).log, []);
    assert.deepEqual((await state()).books, {});
    await click("p1");
    await click("star");
    await click("familiar");
    await p.reload();
    assert.equal((await state()).log.length, 1);
    assert.equal((await state()).stars.length, 1);
    assert.match(await p.innerText("header h1"), /冬青/);
    await click("p6");
    p.once("dialog", (d) => d.accept());
    await Promise.all([
      p.waitForEvent("load"),
      p.setInputFiles("#restore", await backup.path()),
    ]);
    assert.deepEqual(await state(), { ...original, name: "冬青" });
    await click("p6");
    await click("profiles");
    await p.screenshot({ path: ".cache/profiles.png" });
    await Promise.all([p.waitForEvent("load"), click("learner:wcz1")]);
    assert.deepEqual(await state(), original);
    assert.match(await p.innerText("header h1"), /夏天/);
    // Simulate an existing installation with only the original save key.
    const old = await b.newPage();
    await old.addInitScript(
      (data) => localStorage.setItem("wcz1", JSON.stringify(data)),
      original,
    );
    await old.goto(p.url());
    assert.equal(await old.locator("dialog[open]").count(), 0);
    assert.match(await old.innerText("header h1"), /夏天/);
    assert.deepEqual(
      await old.evaluate(() => JSON.parse(localStorage.wcz1)),
      original,
    );
    await old.close();
    const guest = await b.newPage();
    await guest.goto(p.url());
    await guest.locator('[data-do="guest"]').click();
    await guest.reload();
    assert.equal(await guest.locator("dialog[open]").count(), 0);
    assert.match(await guest.innerText("header h1"), /学习者/);
    await guest.close();
    assert.deepEqual(errors, []);
    console.log("Passed");
  } finally {
    await b.close();
  }
})();
