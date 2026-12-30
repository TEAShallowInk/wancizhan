// Keep the original save in place. A rename never moves or copies any progress.
const original = "wcz1";
const lastUsed = "wcz1.last";
const isProfile = (key) =>
  key === original || /^wcz1\.profile\.[a-f0-9-]+$/.test(key);
const storageError =
  "没有保存成功。请导出备份，并检查浏览器是否允许存储或空间是否充足。";

export function openProfiles() {
  // Pin each open tab to its own learner even if another tab switches.
  let store,
    key = original,
    raw = null,
    current = null;
  try {
    store = window.localStorage;
    const selected = store.getItem(lastUsed);
    if (isProfile(selected) && store.getItem(selected) !== null) key = selected;
    raw = store.getItem(key);
    if (raw !== null) current = JSON.parse(raw);
  } catch {
    // Do not overwrite a save that failed to load.
    store = null;
  }

  function list() {
    if (!store) return [];
    return Object.keys(store)
      .filter(isProfile)
      .sort()
      .flatMap((id) => {
        try {
          const data = JSON.parse(store.getItem(id));
          return [
            { id, name: data.name, count: Object.keys(data.cards).length },
          ];
        } catch {
          return [];
        }
      });
  }

  function write(data) {
    if (!store) throw new Error(storageError);
    if (store.getItem(key) !== raw) {
      throw new Error(
        "另一页面已更新这个档案。为避免覆盖，当前改动尚未保存，请先导出备份再刷新。",
      );
    }
    const next = JSON.stringify(data);
    try {
      store.setItem(key, next);
      raw = next;
    } catch {
      throw new Error(storageError);
    }
  }

  function select(id, data) {
    if (!store) throw new Error(storageError);
    try {
      if (data) {
        id = "wcz1.profile." + crypto.randomUUID();
        store.setItem(id, JSON.stringify(data));
      }
      if (!isProfile(id) || store.getItem(id) === null) throw new Error();
      store.setItem(lastUsed, id);
    } catch {
      throw new Error("无法切换档案，请检查浏览器的存储设置和剩余空间。");
    }
  }

  function checkName(name, rename) {
    if (!name) return "请输入用户名。";
    if (name.length > 24 && name !== current?.name)
      return "用户名最多 24 个字符。";
    const normalize = (n) => n.trim().normalize("NFKC").toLowerCase();
    if (
      list().some(
        (item) =>
          (!rename || item.id !== key) &&
          normalize(item.name) === normalize(name),
      )
    )
      return "这个名字已经有档案了，请切换到已有档案或换个名字。";
    return "";
  }

  return {
    key,
    current,
    available: Boolean(store),
    list,
    write,
    select,
    checkName,
  };
}
