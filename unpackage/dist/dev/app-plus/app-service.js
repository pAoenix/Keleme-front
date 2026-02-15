if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$1 = {
    data() {
      return {
        currentDate: "",
        todayAmount: 0,
        nextReminderTime: "",
        drinkHistory: [],
        reminderInterval: null,
        checkInterval: null,
        lastReminderTime: null
      };
    },
    onLoad() {
      this.initApp();
    },
    onUnload() {
      if (this.reminderInterval) {
        clearInterval(this.reminderInterval);
      }
      if (this.checkInterval) {
        clearInterval(this.checkInterval);
      }
    },
    methods: {
      initApp() {
        this.updateCurrentDate();
        this.loadTodayAmount();
        this.calculateNextReminder();
        this.startReminders();
        this.startCheckInterval();
      },
      updateCurrentDate() {
        const now = /* @__PURE__ */ new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        this.currentDate = `${year}-${month}-${day}`;
      },
      loadTodayAmount() {
        const storageKey = `drinkAmount_${this.currentDate}`;
        const storedAmount = uni.getStorageSync(storageKey);
        this.todayAmount = storedAmount || 0;
        const historyKey = `drinkHistory_${this.currentDate}`;
        const storedHistory = uni.getStorageSync(historyKey);
        this.drinkHistory = storedHistory || [];
      },
      saveTodayAmount() {
        const storageKey = `drinkAmount_${this.currentDate}`;
        uni.setStorageSync(storageKey, this.todayAmount);
        const historyKey = `drinkHistory_${this.currentDate}`;
        uni.setStorageSync(historyKey, this.drinkHistory);
      },
      recordDrink() {
        const amount = 200;
        this.todayAmount += amount;
        const now = /* @__PURE__ */ new Date();
        const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        this.drinkHistory.unshift({ time, amount });
        if (this.drinkHistory.length > 10) {
          this.drinkHistory = this.drinkHistory.slice(0, 10);
        }
        this.saveTodayAmount();
        this.calculateNextReminder();
        uni.showToast({
          title: "已记录饮水量",
          icon: "success"
        });
      },
      calculateNextReminder() {
        const now = /* @__PURE__ */ new Date();
        const nextReminder = new Date(now.getTime() + 120 * 60 * 1e3);
        const hours = String(nextReminder.getHours()).padStart(2, "0");
        const minutes = String(nextReminder.getMinutes()).padStart(2, "0");
        this.nextReminderTime = `${hours}:${minutes}`;
        this.lastReminderTime = nextReminder;
      },
      startReminders() {
        this.reminderInterval = setInterval(() => {
          this.checkReminder();
        }, 60 * 1e3);
      },
      startCheckInterval() {
        this.checkInterval = setInterval(() => {
          this.checkFollowUpReminder();
        }, 60 * 1e3);
      },
      checkReminder() {
        const now = /* @__PURE__ */ new Date();
        if (this.lastReminderTime && now >= this.lastReminderTime) {
          this.showReminder();
        }
      },
      checkFollowUpReminder() {
      },
      showReminder() {
        uni.showModal({
          title: "喝水提醒",
          content: "该喝水了！保持健康的饮水习惯",
          confirmText: "已喝水",
          cancelText: "稍后提醒",
          success: (res) => {
            if (res.confirm) {
              this.recordDrink();
            } else {
              setTimeout(() => {
                this.showReminder();
              }, 10 * 60 * 1e3);
            }
          }
        });
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("text", { class: "title" }, "渴了么 🥤"),
        vue.createElementVNode(
          "text",
          { class: "date" },
          vue.toDisplayString($data.currentDate),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "status-card" }, [
        vue.createElementVNode("view", { class: "status-item" }, [
          vue.createElementVNode("text", { class: "status-label" }, "今日饮水量"),
          vue.createElementVNode(
            "text",
            { class: "status-value" },
            vue.toDisplayString($data.todayAmount) + "ml",
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "status-item" }, [
          vue.createElementVNode("text", { class: "status-label" }, "下次提醒"),
          vue.createElementVNode(
            "text",
            { class: "status-value" },
            vue.toDisplayString($data.nextReminderTime),
            1
            /* TEXT */
          )
        ])
      ]),
      vue.createElementVNode("view", { class: "action-area" }, [
        vue.createElementVNode("button", {
          class: "drink-btn",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.recordDrink && $options.recordDrink(...args))
        }, "已喝水"),
        vue.createElementVNode("text", { class: "hint" }, "每次记录增加200ml")
      ]),
      vue.createElementVNode("view", { class: "history-section" }, [
        vue.createElementVNode("text", { class: "section-title" }, "最近喝水记录"),
        vue.createElementVNode("view", { class: "history-list" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.drinkHistory, (item, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "history-item",
                key: index
              }, [
                vue.createElementVNode(
                  "text",
                  { class: "history-time" },
                  vue.toDisplayString(item.time),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "history-amount" },
                  "+" + vue.toDisplayString(item.amount) + "ml",
                  1
                  /* TEXT */
                )
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "/Users/shanwenqian/Documents/HBuilderProjects/KeLeMe/pages/index/index.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const _sfc_main = {
    onLaunch: function() {
      formatAppLog("log", "at App.vue:4", "App Launch");
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:7", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:10", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "/Users/shanwenqian/Documents/HBuilderProjects/KeLeMe/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
