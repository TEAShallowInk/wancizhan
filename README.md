# 万词斩

[打开万词斩，开始学习](https://teashallowink.github.io/wancizhan/)

在手机或电脑浏览器里背英语单词。无需注册。选择词书后，先回忆，再查看释义并评分。FSRS 根据每个词的学习记录安排下一次复习，学习日历显示接下来的任务。

## 使用

- 默认学习大学英语四级。在「词库」中切换或同时启用多本词书。相同单词共用记忆进度。
- 选择「创建 / 导入」，粘贴单词或选择 TXT、CSV、XLSX 文件。每行一个词，后面可附中文释义和例句。
- 电脑端用空格查看释义，数字 1 到 4 评分，Z 撤销。手机端点右上角头像打开设置。
- 学习记录和自建词书保存在当前浏览器。切换设备、从本地版迁移或清理浏览器前，请先在「设置」导出 JSON 备份。在目标浏览器的同一位置选择备份文件即可恢复。恢复会覆盖该浏览器中已有的数据。

## 本地运行

下载仓库并解压后，直接打开 `index.html`。仓库已包含网页所需的静态文件。GitHub Pages 从 `main` 分支根目录发布。

修改源码时运行 `npm ci` 和 `npm run build`。构建会更新 `app.js` 和第三方许可说明，同时生成可离线打开的单文件版 `万词斩.html`。运行 `npm test` 使用本机 Chrome 检查核心流程。

## 词典与依赖

内置词条取自 [ECDICT](https://github.com/skywind3000/ECDICT)，按词典标签和词频筛选，供学习参考。词典许可见 [ECDICT-LICENSE.txt](ECDICT-LICENSE.txt)。如需重新生成词表，将 ECDICT 的 `ecdict.csv` 放入 `.cache/` 后运行 `python dictionary.py`。

复习调度使用 ts-fsrs，图标使用 Lucide，表格读取使用 ExcelJS。详见[第三方许可说明](THIRD-PARTY-NOTICES.txt)。
