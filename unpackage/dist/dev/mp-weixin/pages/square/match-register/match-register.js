"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      id: "",
      detail: null,
      loading: true,
      payType: "ticket",
      // ticket | balance
      submitLoading: false,
      selectedSeat: null,
      // 1-10，未选为 null
      selectedDesk: null
      // 桌号，未选为 null
    };
  },
  computed: {
    statusClass() {
      var _a;
      const s = (((_a = this.detail) == null ? void 0 : _a.status) || "").toLowerCase();
      if (s.includes("结束") || s === "ended")
        return "status-end";
      if (s.includes("进行") || s === "ongoing" || s === "p")
        return "status-ongoing";
      return "";
    },
    ticketInsufficient() {
      if (!this.detail)
        return false;
      return (this.detail.userTicket ?? 0) < (this.detail.joinTicket ?? 1);
    },
    balanceInsufficient() {
      if (!this.detail)
        return false;
      return (this.detail.userBalance ?? 0) < (this.detail.joinAmount ?? 0);
    },
    submitDisabled() {
      return this.submitLoading || !this.detail || this.detail.joined || !this.selectedSeat || !this.selectedDesk || this.payType === "ticket" && this.ticketInsufficient || this.payType === "balance" && this.balanceInsufficient;
    },
    // 已占用的座位：按桌号分组
    occupiedByDesk() {
      var _a;
      const list = ((_a = this.detail) == null ? void 0 : _a.deskPositionList) || [];
      const map = {};
      list.forEach((item) => {
        const desk = item.deskNum;
        if (!map[desk])
          map[desk] = /* @__PURE__ */ new Set();
        map[desk].add(Number(item.position));
      });
      return map;
    },
    // 配置的桌数全部展示，可同时选任意一桌的空位
    visibleDesks() {
      var _a;
      const total = Math.max(1, Number((_a = this.detail) == null ? void 0 : _a.deskCount) || 1);
      return Array.from({ length: total }, (_, i) => i + 1);
    }
  },
  onLoad(options) {
    this.id = options.id || "";
    if (this.id) {
      this.fetchDetail();
    } else {
      this.loading = false;
    }
  },
  methods: {
    onSelectSeat(deskNum, n) {
      if (this.isSeatOccupied(deskNum, n))
        return;
      if (this.selectedDesk === deskNum && this.selectedSeat === n) {
        this.selectedSeat = null;
        this.selectedDesk = null;
      } else {
        this.selectedDesk = deskNum;
        this.selectedSeat = n;
      }
    },
    isSeatOccupied(deskNum, n) {
      var _a;
      return ((_a = this.occupiedByDesk[deskNum]) == null ? void 0 : _a.has(Number(n))) ?? false;
    },
    seatStyle(seat) {
      const pos = this.getSeatPosition(seat);
      return {
        left: pos.x + "%",
        top: pos.y + "%",
        transform: "translate(-50%, -50%)"
      };
    },
    getSeatPosition(seat) {
      const posMap = {
        1: { x: 70, y: 11 },
        2: { x: 91, y: 34 },
        3: { x: 91, y: 56 },
        4: { x: 78, y: 84 },
        5: { x: 62, y: 88 },
        6: { x: 38, y: 88 },
        7: { x: 22, y: 84 },
        8: { x: 9, y: 56 },
        9: { x: 9, y: 34 },
        10: { x: 30, y: 11 }
      };
      return posMap[seat] || { x: 50, y: 50 };
    },
    goRecharge() {
      var _a;
      const url = ((_a = this.detail) == null ? void 0 : _a.storeId) ? `/pages/mine/recharge/recharge?storeId=${this.detail.storeId}` : "/pages/mine/recharge/recharge";
      common_vendor.index.navigateTo({ url });
    },
    async fetchDetail() {
      const res = await utils_api.getMatchDetailToJoin(this.id);
      this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object)
        this.detail = res.object;
    },
    async fetchAssets() {
      if (!this.id)
        return;
      const res = await getMyMatchAssets(this.id);
      if ((res == null ? void 0 : res.result) && res.object) {
        this.assets = {
          ticketCount: res.object.ticketCount ?? res.object.ticket ?? 0,
          balance: res.object.balance ?? 0
        };
      }
    },
    async onSubmit() {
      if (this.submitLoading || !this.id)
        return;
      if (this.payType === "ticket" && (this.detail.userTicket || 0) < this.detail.joinTicket) {
        common_vendor.index.showToast({ title: "门票不足", icon: "none" });
        return;
      }
      if (this.payType === "balance" && (this.detail.userBalance || 0) < this.detail.joinAmount) {
        common_vendor.index.showToast({ title: "余额不足", icon: "none" });
        return;
      }
      this.submitLoading = true;
      try {
        const res = await utils_api.joinMatch(this.id, { payType: this.payType, position: this.selectedSeat, deskNum: this.selectedDesk });
        if (res == null ? void 0 : res.result) {
          common_vendor.index.showToast({ title: "报名成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.redirectTo({ url: `/pages/square/match-detail/match-detail?id=${this.id}` });
          }, 1500);
        } else {
          common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "报名失败", icon: "none" });
        }
      } finally {
        this.submitLoading = false;
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.detail ? {} : common_vendor.e({
    c: common_vendor.t($data.detail.status === "P" ? "进行中" : "已结束"),
    d: common_vendor.n($options.statusClass),
    e: $data.detail.storeName
  }, $data.detail.storeName ? {
    f: common_vendor.t($data.detail.storeName)
  } : {}, {
    g: common_vendor.t($data.detail.name || "未命名比赛"),
    h: common_vendor.t($data.detail.typeName || "-"),
    i: common_vendor.t($data.detail.originChips ?? "-"),
    j: common_vendor.t($data.detail.totalPlayerCount ?? 0),
    k: common_vendor.t($data.detail.currentPlayerCount ?? 0),
    l: common_vendor.t($data.detail.joinAmount || "1张门票（80元）"),
    m: common_vendor.t($data.detail.originChips ?? "30000"),
    n: common_vendor.t($data.detail.userReliveCount ?? 2),
    o: common_vendor.t($data.detail.mushReliveCount ?? 2),
    p: common_vendor.t($data.detail.remainReliveCount ?? 5),
    q: common_vendor.t($data.detail.currentLevel ?? "-"),
    r: common_vendor.t($data.detail.minChips ?? "-"),
    s: common_vendor.t($data.detail.maxChips ?? "-"),
    t: common_vendor.t($data.detail.userTicket ?? 0),
    v: common_vendor.t($data.detail.userBalance ?? 0),
    w: common_vendor.f($options.visibleDesks, (deskNum, k0, i0) => {
      return {
        a: common_vendor.t(deskNum),
        b: common_vendor.f(10, (seat, k1, i1) => {
          return {
            a: common_vendor.t($options.isSeatOccupied(deskNum, seat) ? "已占" : seat),
            b: seat,
            c: $data.selectedDesk === deskNum && $data.selectedSeat === seat ? 1 : "",
            d: $options.isSeatOccupied(deskNum, seat) ? 1 : "",
            e: common_vendor.s($options.seatStyle(seat)),
            f: common_vendor.o(($event) => $options.onSelectSeat(deskNum, seat), seat)
          };
        }),
        c: deskNum
      };
    }),
    x: $data.selectedSeat
  }, $data.selectedSeat ? {
    y: common_vendor.t($data.selectedDesk),
    z: common_vendor.t($data.selectedSeat)
  } : {}, {
    A: $options.ticketInsufficient
  }, $options.ticketInsufficient ? {
    B: common_vendor.t($data.detail.userTicket ?? 0)
  } : {}, {
    C: common_vendor.t($data.detail.joinTicket ?? 1),
    D: $data.payType === "ticket" ? 1 : "",
    E: $options.ticketInsufficient ? 1 : "",
    F: common_vendor.o(($event) => $data.payType = "ticket", "41"),
    G: $options.balanceInsufficient
  }, $options.balanceInsufficient ? {
    H: common_vendor.t($data.detail.userBalance ?? 0)
  } : {}, {
    I: common_vendor.t($data.detail.joinAmount ?? 0),
    J: $options.balanceInsufficient
  }, $options.balanceInsufficient ? {
    K: common_vendor.o((...args) => $options.goRecharge && $options.goRecharge(...args), "46")
  } : {}, {
    L: $data.payType === "balance" ? 1 : "",
    M: $options.balanceInsufficient ? 1 : "",
    N: common_vendor.o(($event) => $data.payType = "balance", "6e"),
    O: $data.submitLoading,
    P: common_vendor.o((...args) => $options.onSubmit && $options.onSubmit(...args), "59"),
    Q: $options.submitDisabled
  }), {
    b: !$data.detail
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-516f62f2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/square/match-register/match-register.js.map
