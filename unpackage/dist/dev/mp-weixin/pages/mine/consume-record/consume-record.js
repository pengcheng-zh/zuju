"use strict";
const utils_api = require("../../../utils/api.js");
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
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
  onLoad() {
    this.fetchList(true);
  },
  methods: {
    async fetchList(reset = false) {
      if (reset) {
        this.page = 1;
        this.list = [];
      }
      this.loading = true;
      const params = {
        page: this.page,
        limit: this.pageSize,
        startDate: this.startDate || "",
        endDate: this.endDate || ""
      };
      const res = await utils_api.getMyConsumeRecord(params);
      this.loading = false;
      if (res == null ? void 0 : res.result) {
        const data = res.object || {};
        const newList = data.list || [];
        this.total = data.total ?? newList.length;
        this.list = reset ? newList : [...this.list, ...newList];
        this.hasMore = this.list.length < this.total;
      }
    },
    loadMore() {
      if (!this.hasMore || this.loading)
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
      return String(t).replace("T", " ").slice(0, 16);
    },
    getTypeClass(type) {
      if ([1, 3, 4, 6].includes(type))
        return "type-in";
      if ([2, 5, 7].includes(type))
        return "type-out";
      return "type-default";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.startDate || "开始日期"),
    b: $data.startDate ? 1 : "",
    c: $data.startDate,
    d: common_vendor.o((...args) => $options.onStartDateChange && $options.onStartDateChange(...args), "bb"),
    e: common_vendor.t($data.endDate || "结束日期"),
    f: $data.endDate ? 1 : "",
    g: $data.endDate,
    h: common_vendor.o((...args) => $options.onEndDateChange && $options.onEndDateChange(...args), "ea"),
    i: common_vendor.o((...args) => $options.onQuery && $options.onQuery(...args), "d7"),
    j: $data.startDate || $data.endDate
  }, $data.startDate || $data.endDate ? {
    k: common_vendor.o((...args) => $options.onClear && $options.onClear(...args), "bd")
  } : {}, {
    l: common_vendor.f($data.quickOptions, (q, k0, i0) => {
      return {
        a: common_vendor.t(q.label),
        b: q.label,
        c: $data.activeQuick === q.label ? 1 : "",
        d: common_vendor.o(($event) => $options.onQuickFilter(q), q.label)
      };
    }),
    m: !$data.loading && $data.list.length
  }, !$data.loading && $data.list.length ? {
    n: common_vendor.t($data.total)
  } : {}, {
    o: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    q: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.assumeTypeName),
        b: common_vendor.n($options.getTypeClass(item.assumeType)),
        c: common_vendor.t(item.balanceType == "balance" ? "余额" : "门票"),
        d: item.storeName
      }, item.storeName ? {
        e: common_vendor.t(item.storeName)
      } : {}, {
        f: common_vendor.t($options.formatTime(item.createTime)),
        g: common_vendor.t(item.balanceType == "balance" ? "余额" : "门票"),
        h: common_vendor.t(item.balanceAfter >= item.balanceBefore ? "+" : "-"),
        i: common_vendor.t(item.amount),
        j: common_vendor.n(item.balanceAfter >= item.balanceBefore ? "pos" : "neg"),
        k: item.balanceAfter !== void 0
      }, item.balanceAfter !== void 0 ? {
        l: common_vendor.t(item.balanceType == "balance" ? "余额" : "门票"),
        m: common_vendor.t(item.balanceAfter)
      } : {}, {
        n: item.id
      });
    })
  }, {
    p: !$data.list.length,
    r: $data.hasMore && !$data.loading
  }, $data.hasMore && !$data.loading ? {
    s: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args), "b5")
  } : {}, {
    t: !$data.hasMore && $data.list.length
  }, !$data.hasMore && $data.list.length ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-163f8075"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/consume-record/consume-record.js.map
