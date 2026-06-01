"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      storeId: "",
      summary: {
        totalRecharge: 0,
        monthRecharge: 0,
        todayRecharge: 0,
        todayGiftBalance: 0,
        todayGiftTicket: 0
      },
      summaryLoading: true,
      list: [],
      listLoading: true,
      startDate: "",
      endDate: "",
      activeQuick: "",
      page: 1,
      pageSize: 20,
      total: 0,
      hasMore: false,
      quickOptions: [
        { label: "今天", days: 0 },
        { label: "近7天", days: 7 },
        { label: "近30天", days: 30 },
        { label: "近3个月", days: 90 }
      ]
    };
  },
  onLoad(options) {
    this.storeId = options.storeId || "";
    const name = options.storeName ? decodeURIComponent(options.storeName) : "";
    if (name) {
      common_vendor.index.setNavigationBarTitle({ title: `${name} · 账单` });
    }
    if (this.storeId) {
      this.fetchSummary();
      this.fetchList(true);
    } else {
      this.summaryLoading = false;
      this.listLoading = false;
    }
  },
  methods: {
    async fetchSummary() {
      this.summaryLoading = true;
      const res = await utils_api.getStoreBillingSummary(this.storeId);
      this.summaryLoading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        const o = res.object;
        this.summary = {
          totalRecharge: o.totalRecharge ?? 0,
          monthRecharge: o.monthRecharge ?? 0,
          todayRecharge: o.todayRecharge ?? 0,
          todayGiftBalance: o.todayGiftBalance ?? o.todayGiftAmount ?? 0,
          todayGiftTicket: o.todayGiftTicket ?? 0
        };
      }
    },
    async fetchList(reset = false) {
      if (!this.storeId)
        return;
      if (reset) {
        this.page = 1;
        this.list = [];
      }
      this.listLoading = true;
      const params = {
        page: this.page,
        limit: this.pageSize,
        startDate: this.startDate || "",
        endDate: this.endDate || ""
      };
      const res = await utils_api.getStoreRechargeRecords(this.storeId, params);
      this.listLoading = false;
      if (res == null ? void 0 : res.result) {
        const data = res.object || {};
        const newList = data.list || [];
        this.list = reset ? newList : [...this.list, ...newList];
        this.hasMore = newList.length < this.pageSize;
      }
    },
    loadMore() {
      if (!this.hasMore || this.listLoading)
        return;
      this.page++;
      this.fetchList(false);
    },
    onStartDateChange(e) {
      this.startDate = e.detail.value;
      this.activeQuick = "";
    },
    onEndDateChange(e) {
      this.endDate = e.detail.value;
      this.activeQuick = "";
    },
    onQuery() {
      this.fetchList(true);
    },
    onClear() {
      this.startDate = "";
      this.endDate = "";
      this.activeQuick = "";
      this.fetchList(true);
    },
    onQuickFilter(q) {
      this.activeQuick = q.label;
      const now = /* @__PURE__ */ new Date();
      const end = this.formatDate(now);
      if (q.days === 0) {
        this.startDate = end;
      } else {
        const start = new Date(now);
        start.setDate(now.getDate() - q.days);
        this.startDate = this.formatDate(start);
      }
      this.endDate = end;
      this.fetchList(true);
    },
    formatDate(d) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    },
    formatTime(t) {
      if (!t)
        return "--";
      return String(t).replace("T", " ").slice(0, 19);
    },
    formatMoney(n) {
      if (n === null || n === void 0 || n === "")
        return "0";
      const num = Number(n);
      if (Number.isNaN(num))
        return String(n);
      return num.toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    },
    formatTicket(n) {
      if (n === null || n === void 0 || n === "")
        return "0";
      const num = Number(n);
      if (Number.isNaN(num))
        return String(n);
      return String(Math.round(num));
    },
    formatRecordAmount(item) {
      const t = item.recordType;
      const isTicket = t === "gift_ticket" || t === "giftTicket" || item.balanceType === "ticket";
      const n = item.amount;
      if (isTicket)
        return `${this.formatTicket(n)} 张`;
      return `¥${this.formatMoney(n)}`;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: !$data.storeId
  }, !$data.storeId ? {} : common_vendor.e({
    b: $data.summaryLoading
  }, $data.summaryLoading ? {} : {
    c: common_vendor.t($options.formatMoney($data.summary.totalRecharge)),
    d: common_vendor.t($options.formatMoney($data.summary.monthRecharge)),
    e: common_vendor.t($options.formatMoney($data.summary.todayRecharge)),
    f: common_vendor.t($options.formatMoney($data.summary.todayGiftBalance)),
    g: common_vendor.t($options.formatTicket($data.summary.todayGiftTicket))
  }, {
    h: common_vendor.t($data.startDate || "开始日期"),
    i: $data.startDate ? 1 : "",
    j: $data.startDate,
    k: common_vendor.o((...args) => $options.onStartDateChange && $options.onStartDateChange(...args), "f5"),
    l: common_vendor.t($data.endDate || "结束日期"),
    m: $data.endDate ? 1 : "",
    n: $data.endDate,
    o: common_vendor.o((...args) => $options.onEndDateChange && $options.onEndDateChange(...args), "19"),
    p: common_vendor.o((...args) => $options.onQuery && $options.onQuery(...args), "7a"),
    q: $data.startDate || $data.endDate
  }, $data.startDate || $data.endDate ? {
    r: common_vendor.o((...args) => $options.onClear && $options.onClear(...args), "72")
  } : {}, {
    s: common_vendor.f($data.quickOptions, (q, k0, i0) => {
      return {
        a: common_vendor.t(q.label),
        b: q.label,
        c: $data.activeQuick === q.label ? 1 : "",
        d: common_vendor.o(($event) => $options.onQuickFilter(q), q.label)
      };
    }),
    t: $data.listLoading
  }, $data.listLoading ? {} : !$data.list.length ? {} : {
    w: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: item.avatar,
        b: common_vendor.t(item.username || "--"),
        c: common_vendor.t(item.userNo != null ? item.userNo : "--"),
        d: common_vendor.t($options.formatTime(item.createTime)),
        e: common_vendor.t($options.formatRecordAmount(item)),
        f: item.remark
      }, item.remark ? {
        g: common_vendor.t(item.remark)
      } : {}, {
        h: item.id || item.recordId
      });
    })
  }, {
    v: !$data.list.length,
    x: $data.hasMore && !$data.listLoading
  }, $data.hasMore && !$data.listLoading ? {
    y: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args), "29")
  } : {}, {
    z: !$data.hasMore && $data.list.length
  }, !$data.hasMore && $data.list.length ? {} : {}));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-38dcc069"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/store-billing/store-billing.js.map
