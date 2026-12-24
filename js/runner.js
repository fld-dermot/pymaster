// 主线程侧的 Pyodide 执行器：懒加载 Worker、超时重启、状态订阅
const RUN_TIMEOUT = 10000;
const LOAD_TIMEOUT = 90000;

class Runner {
  constructor() {
    this.worker = null;
    this.status = "idle";
    this.ready = false;
    this.seq = 0;
    this.pending = new Map();
    this.listeners = new Set();
  }

  onStatus(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setStatus(status, message = "") {
    this.status = status;
    for (const fn of this.listeners) {
      try { fn(status, message); } catch (e) { console.warn(e); }
    }
  }

  spawn() {
    this.setStatus("loading", "正在加载 Python 解释器…");
    let w;
    try {
      w = new Worker(new URL("./py-worker.js", import.meta.url));
    } catch (err) {
      this.setStatus("error", "无法创建解释器线程：" + err.message);
      return;
    }
    w.onmessage = (e) => {
      const d = e.data || {};
      if (d.type === "status") {
        if (d.status === "ready") {
          this.ready = true;
          // 加载完成后，把等待中的请求超时收紧为正常运行超时
          for (const p of this.pending.values()) this.armTimer(p, RUN_TIMEOUT);
        } else if (d.status === "error") {
          this.ready = false;
        }
        this.setStatus(d.status, d.message || "");
      } else if (d.type === "result") {
        const p = this.pending.get(d.id);
        if (p) {
          clearTimeout(p.timer);
          this.pending.delete(d.id);
          p.resolve(d);
        }
      }
    };
    w.onerror = (e) => {
      const msg = (e && e.message) || "网络异常或浏览器不支持 WebAssembly";
      this.ready = false;
      this.worker = null;
      this.setStatus("error", "Python 解释器加载失败：" + msg);
      for (const [id, p] of this.pending) {
        clearTimeout(p.timer);
        this.pending.delete(id);
        p.resolve({
          status: "error", stdout: "", ms: 0, testsPassed: null,
          stderr: `Python 解释器加载失败：${msg}\n\n可能原因：\n• 网页版网络无法访问 cdn.jsdelivr.net（可切换网络后重试）\n• 桌面版应用包不完整（请重新安装应用）\n• 浏览器过旧，不支持 WebAssembly\n\n课程正文与语法查询不受影响。`,
        });
      }
    };
    this.worker = w;
  }

  armTimer(p, ms) {
    clearTimeout(p.timer);
    p.timer = setTimeout(() => {
      if (!this.pending.has(p.id)) return;
      this.pending.delete(p.id);
      this.restart(p.id);
      p.resolve({
        status: "timeout", stdout: "", ms,
        stderr: "运行超时（超过 10 秒），可能是死循环或等待输入。解释器已重启，请修改代码后重试。",
      });
    }, ms);
  }

  /**
   * 运行代码。tests 非空时会追加执行隐藏测试（判定通过：testsPassed === true）
   * 返回 { status: 'ok'|'error'|'timeout', stdout, stderr, ms, testsPassed }
   */
  run(code, { stdin = "", tests = "", timeout = RUN_TIMEOUT } = {}) {
    if (!this.worker) this.spawn();
    if (!this.worker) {
      return Promise.resolve({ status: "error", stdout: "", stderr: this.lastError || "解释器不可用", ms: 0, testsPassed: null });
    }
    const id = ++this.seq;
    return new Promise((resolve) => {
      const p = { id, resolve, timer: null };
      this.pending.set(id, p);
      this.armTimer(p, this.ready ? timeout : LOAD_TIMEOUT);
      this.worker.postMessage({ id, code, stdin, tests });
    });
  }

  restart(failedId = null) {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.ready = false;
    for (const [id, p] of this.pending) {
      if (id === failedId) continue;
      clearTimeout(p.timer);
      this.pending.delete(id);
      p.resolve({ status: "error", stdout: "", stderr: "解释器已重启，请重新运行。", ms: 0, testsPassed: null });
    }
    this.setStatus("idle", "解释器已重置");
  }
}

export const runner = new Runner();
