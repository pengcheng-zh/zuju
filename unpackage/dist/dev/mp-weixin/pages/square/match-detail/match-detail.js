"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      id: "",
      detail: null,
      loading: true,
      joinLoading: false,
      reviveLoading: false,
      matchUserList: [],
      // 复活相关：仅选支付方式（个人命/蘑菇由系统自动优先）；5～6 级可选单命/双命
      revivePayType: "",
      // 'balance' | 'ticket'
      reviveCountMode: "single"
      // 'single' | 'double'，仅 5～6 级有效
    };
  },
  computed: {
    playerList() {
      var _a, _b;
      if (this.matchUserList.length)
        return this.matchUserList;
      const list = ((_a = this.detail) == null ? void 0 : _a.playerList) ?? ((_b = this.detail) == null ? void 0 : _b.players) ?? [];
      return Array.isArray(list) ? list : [];
    },
    statusClass() {
      var _a;
      const s = (((_a = this.detail) == null ? void 0 : _a.status) || "").toLowerCase();
      if (s.includes("结束") || s === "ended")
        return "status-end";
      if (s.includes("进行") || s === "ongoing" || s === "p")
        return "status-ongoing";
      return "";
    },
    // 我的状态文本
    myStatusText() {
      var _a;
      if (!((_a = this.detail) == null ? void 0 : _a.joined))
        return "未加入";
      const myStatus = this.detail.joinedStatus;
      if (myStatus === "A")
        return "存活中";
      if (myStatus === "D")
        return "已出局";
      if (myStatus === "K")
        return "已淘汰";
      if (myStatus === "L")
        return "已复活";
      return this.detail.joinedStatus || "已加入";
    },
    // 我的状态样式
    myStatusClass() {
      var _a;
      if (!((_a = this.detail) == null ? void 0 : _a.joined))
        return "status-not-joined";
      const myStatus = this.detail.joinedStatus;
      if (myStatus === "A" || myStatus === "L")
        return "status-alive";
      if (myStatus === "D" || myStatus === "K")
        return "status-out";
      return "status-joined";
    },
    // 当前比赛级别
    currentLevel() {
      var _a;
      return ((_a = this.detail) == null ? void 0 : _a.currentLevel) ?? 0;
    },
    // 5～6 级可出现「单命 / 双命」选择
    showReviveModeChoice() {
      return this.currentLevel >= 5 && this.currentLevel <= 6;
    },
    // 当前为双命（仅 5～6 且选双命）
    isDoubleReviveSelected() {
      return this.showReviveModeChoice && this.reviveCountMode === "double";
    },
    // 1～6 级：1～4 与 5～6 选单命为 1 次；5～6 选双命为 2 次
    requiredReviveCount() {
      const lv = this.currentLevel;
      if (lv >= 1 && lv <= 4)
        return 1;
      if (lv >= 5 && lv <= 6)
        return this.reviveCountMode === "double" ? 2 : 1;
      return 1;
    },
    reviveCostLabel() {
      return `×${this.requiredReviveCount}`;
    },
    // 个人命是否够本次消耗
    canReviveByLife() {
      var _a;
      return (((_a = this.detail) == null ? void 0 : _a.userRemainReliveCount) ?? 0) >= this.requiredReviveCount && this.currentLevel >= 1 && this.currentLevel <= 6;
    },
    // 系统自动选择的复活次数来源：优先 life，否则 mush
    autoReviveReliveType() {
      var _a;
      if (this.currentLevel < 1 || this.currentLevel > 6)
        return "";
      if (this.canReviveByLife)
        return "life";
      if ((((_a = this.detail) == null ? void 0 : _a.remainReliveCount) ?? 0) >= this.requiredReviveCount)
        return "mush";
      return "";
    },
    // 复活次数是否满足（个人命或蘑菇其一足够）
    hasReviveCount() {
      return !!this.autoReviveReliveType;
    },
    // 支付方式：余额或门票至少有一项足够
    hasPayMethod() {
      return this.canReviveByBalance || this.canReviveByTicket;
    },
    // 复活费用：按本次所需命数（单命 ×1、双命 ×2）
    reviveCost() {
      var _a, _b;
      const joinAmount = ((_a = this.detail) == null ? void 0 : _a.joinAmount) || 0;
      const joinTicket = ((_b = this.detail) == null ? void 0 : _b.joinTicket) || 1;
      const multiplier = this.requiredReviveCount;
      return {
        balance: joinAmount * multiplier,
        ticket: joinTicket * multiplier,
        multiplier
      };
    },
    // 是否可以用余额支付
    canReviveByBalance() {
      var _a;
      return this.reviveCost.balance > 0 && ((_a = this.detail) == null ? void 0 : _a.userBalance) >= this.reviveCost.balance;
    },
    // 是否可以用门票支付
    canReviveByTicket() {
      var _a;
      return this.reviveCost.ticket > 0 && ((_a = this.detail) == null ? void 0 : _a.userTicket) >= this.reviveCost.ticket;
    },
    // 是否可以复活：复活次数 AND 支付方式 两个条件都满足
    canRevive() {
      var _a;
      if (((_a = this.detail) == null ? void 0 : _a.joinValid) !== true)
        return false;
      return this.hasReviveCount;
    },
    // 无法复活时的提示
    cannotReviveTip() {
      const level = this.currentLevel;
      if (level < 1 || level > 6)
        return `当前为第 ${level} 级，不可复活`;
      if (!this.hasReviveCount && !this.hasPayMethod)
        return "复活次数已用完，余额和门票均不足";
      if (!this.hasReviveCount)
        return "个人命和蘑菇均不足";
      if (!this.hasPayMethod)
        return "余额和门票均不足";
      return "";
    },
    // 确认按钮：次数来源可用 + 已选支付方式且余额/门票足够
    canConfirmRevive() {
      if (!this.autoReviveReliveType || !this.revivePayType)
        return false;
      const payOk = this.revivePayType === "balance" && this.canReviveByBalance || this.revivePayType === "ticket" && this.canReviveByTicket;
      return payOk;
    }
  },
  onLoad(options) {
    this.id = options.id || "";
    if (this.id)
      this.fetch();
    else
      this.loading = false;
  },
  methods: {
    async fetch() {
      const res = await utils_api.getMatchDetail(this.id);
      this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        this.detail = res.object;
        this.loadMatchUserList();
      }
    },
    async loadMatchUserList() {
      if (!this.id)
        return;
      const res = await utils_api.getMatchUserList(this.id);
      if ((res == null ? void 0 : res.result) && res.object) {
        const list = res.object.list ?? res.object.players ?? res.object ?? [];
        this.matchUserList = Array.isArray(list) ? list : [];
      }
    },
    goRegister() {
      if (!this.id)
        return;
      common_vendor.index.navigateTo({ url: `/pages/square/match-register/match-register?id=${this.id}` });
    },
    async onJoin() {
      if (this.joinLoading || !this.id)
        return;
      this.joinLoading = true;
      try {
        const res = await utils_api.joinMatch(this.id);
        if (res == null ? void 0 : res.result) {
          this.detail = { ...this.detail, joined: true };
          common_vendor.index.showToast({ title: "加入成功", icon: "success" });
        } else {
          common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "加入失败", icon: "none" });
        }
      } finally {
        this.joinLoading = false;
      }
    },
    copyCastLink() {
      if (!this.id)
        return;
      const token = common_vendor.index.getStorageSync("authToken") || "";
      const base = "https://silentstack.cn";
      const url = `${base}/cast.html?matchId=${this.id}&token=${encodeURIComponent(token)}`;
      common_vendor.index.setClipboardData({
        data: url,
        success: () => common_vendor.index.showToast({ title: "投屏链接已复制", icon: "success" })
      });
    },
    async onRevive() {
      var _a;
      if (this.reviveLoading || !this.id)
        return;
      this.reviveCountMode = "single";
      this.revivePayType = "";
      if (this.canReviveByBalance)
        this.revivePayType = "balance";
      else if (this.canReviveByTicket)
        this.revivePayType = "ticket";
      (_a = this.$refs.revivePopup) == null ? void 0 : _a.open();
    },
    selectReviveCountMode(mode) {
      if (!this.showReviveModeChoice)
        return;
      if (mode !== "single" && mode !== "double")
        return;
      this.reviveCountMode = mode;
      this.revivePayType = "";
      if (this.canReviveByBalance)
        this.revivePayType = "balance";
      else if (this.canReviveByTicket)
        this.revivePayType = "ticket";
    },
    selectRevivePayType(type) {
      if (type === "balance" && !this.canReviveByBalance)
        return;
      if (type === "ticket" && !this.canReviveByTicket)
        return;
      this.revivePayType = type;
    },
    closeRevivePopup() {
      var _a;
      (_a = this.$refs.revivePopup) == null ? void 0 : _a.close();
    },
    goRecharge() {
      var _a;
      this.closeRevivePopup();
      const storeId = (_a = this.detail) == null ? void 0 : _a.storeId;
      if (storeId) {
        common_vendor.index.navigateTo({ url: `/pages/mine/recharge/recharge?storeId=${storeId}` });
      } else {
        common_vendor.index.showToast({ title: "无法获取店铺信息", icon: "none" });
      }
    },
    async confirmRevive() {
      if (!this.canConfirmRevive || this.reviveLoading)
        return;
      if (!this.autoReviveReliveType) {
        common_vendor.index.showToast({ title: "复活次数不足", icon: "none" });
        return;
      }
      this.reviveLoading = true;
      this.closeRevivePopup();
      try {
        const result = await utils_api.reviveInMatch(this.id, {
          reliveType: this.autoReviveReliveType,
          payType: this.revivePayType,
          reviveCount: this.requiredReviveCount
        });
        if (result == null ? void 0 : result.result) {
          common_vendor.index.showToast({ title: "复活成功", icon: "success" });
          this.fetch();
        } else {
          common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "复活失败", icon: "none" });
        }
      } finally {
        this.reviveLoading = false;
      }
    },
    recallPlayer(player) {
      if (!this.id || !player)
        return;
      common_vendor.index.showModal({
        title: "拉回玩家",
        content: `确定将 ${player.username || "该玩家"} 拉回比赛？该玩家将以当前筹码重新加入。`,
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.recallPlayerToMatch(this.id, player.userId);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已拉回", icon: "success" });
              this.fetch();
              this.loadMatchUserList();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "操作失败", icon: "none" });
          }
        }
      });
    },
    kickPlayer(player) {
      if (!this.id || !player)
        return;
      common_vendor.index.showModal({
        title: "踢出玩家",
        content: `确定要将 ${player.username || "该玩家"} 踢出比赛吗？`,
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.kickPlayerFromMatch(this.id, player.userId);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已踢出", icon: "success" });
              this.fetch();
              this.loadMatchUserList();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "操作失败", icon: "none" });
          }
        }
      });
    },
    leaveDeskPlayer(player) {
      if (!this.id || !player)
        return;
      common_vendor.index.showModal({
        title: "玩家出桌",
        content: `出桌后不可复活，确定让 ${player.username || "该玩家"} 出桌吗？`,
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.leaveDeskFromMatch(this.id, player.userId);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已出桌", icon: "success" });
              this.fetch();
              this.loadMatchUserList();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "操作失败", icon: "none" });
          }
        }
      });
    },
    onResetMatch() {
      if (!this.id)
        return;
      common_vendor.index.showModal({
        title: "重新开始",
        content: "确定要重新开始当前比赛吗？",
        confirmColor: "#e91e63",
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.resetMatch(this.id);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已重新开始", icon: "success" });
              this.fetch();
              this.loadMatchUserList();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "操作失败", icon: "none" });
          }
        }
      });
    },
    onEndMatch() {
      if (!this.id)
        return;
      common_vendor.index.showModal({
        title: "结束比赛",
        content: "确定要结束当前比赛吗？结束后无法恢复",
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.endMatch(this.id);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "比赛已结束", icon: "success" });
              this.fetch();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "操作失败", icon: "none" });
          }
        }
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  _easycom_uni_popup2();
}
const _easycom_uni_popup = () => "../../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
if (!Math) {
  _easycom_uni_popup();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a, _b, _c, _d, _e, _f, _g;
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.detail ? {} : common_vendor.e({
    c: $data.detail.storeName
  }, $data.detail.storeName ? {
    d: common_vendor.t($data.detail.storeName)
  } : {}, {
    e: common_vendor.t($data.detail.status === "P" ? "进行中" : "已结束"),
    f: common_vendor.n($options.statusClass),
    g: common_vendor.t($data.detail.name || "未命名比赛"),
    h: common_vendor.t($data.detail.typeName || "-"),
    i: common_vendor.t($data.detail.originChips ?? "-"),
    j: common_vendor.t($data.detail.totalPlayerCount ?? 0),
    k: common_vendor.t($data.detail.currentPlayerCount ?? 0),
    l: common_vendor.t($options.myStatusText),
    m: common_vendor.n($options.myStatusClass),
    n: $data.detail.joinValid === true && !$data.detail.joined
  }, $data.detail.joinValid === true && !$data.detail.joined ? {
    o: common_vendor.o((...args) => $options.goRegister && $options.goRegister(...args))
  } : $options.canRevive && $data.detail.joined ? {
    q: common_vendor.t($data.reviveLoading ? "复活中..." : "复活"),
    r: common_vendor.o((...args) => $options.onRevive && $options.onRevive(...args)),
    s: $data.reviveLoading
  } : {}, {
    p: $options.canRevive && $data.detail.joined,
    t: ($data.detail.userRole == "admin" || $data.detail.userRole == "owner") && $data.detail.status === "P"
  }, ($data.detail.userRole == "admin" || $data.detail.userRole == "owner") && $data.detail.status === "P" ? {
    v: common_vendor.o((...args) => $options.copyCastLink && $options.copyCastLink(...args)),
    w: common_vendor.o((...args) => $options.onResetMatch && $options.onResetMatch(...args)),
    x: common_vendor.o((...args) => $options.onEndMatch && $options.onEndMatch(...args))
  } : {}, {
    y: common_vendor.t($data.detail.currentLevel ?? "-"),
    z: common_vendor.t($data.detail.minChips ?? "-"),
    A: common_vendor.t($data.detail.maxChips ?? "-"),
    B: common_vendor.t($data.detail.preChips ?? "-"),
    C: common_vendor.t($data.detail.avgChips ?? "-"),
    D: common_vendor.t($data.detail.totalChips ?? "-"),
    E: common_vendor.t($data.detail.currentPlayerCount ?? 0),
    F: common_vendor.t($data.detail.totalPlayerCount ?? 0),
    G: !$data.matchUserList.length
  }, !$data.matchUserList.length ? {} : {
    H: common_vendor.f($options.playerList, (p, index, i0) => {
      return common_vendor.e({
        a: p.userBackgroundUrl
      }, p.userBackgroundUrl ? {
        b: p.userBackgroundUrl
      } : {}, {
        c: p.userBackgroundUrl
      }, p.userBackgroundUrl ? {} : {}, {
        d: p.avatar
      }, p.avatar ? {
        e: p.avatar
      } : {}, {
        f: common_vendor.t(p.username || "未知"),
        g: common_vendor.t(p.currentChips || "0"),
        h: common_vendor.t(p.position || "1"),
        i: p.status === "A" || p.status === "L"
      }, p.status === "A" || p.status === "L" ? {} : {
        j: common_vendor.t(p.status == "D" ? "已离桌" : "已淘汰")
      }, ($data.detail.userRole == "admin" || $data.detail.userRole == "owner") && $data.detail.status === "P" ? common_vendor.e({
        k: p.status === "A" || p.status === "L"
      }, p.status === "A" || p.status === "L" ? {
        l: common_vendor.o(($event) => $options.kickPlayer(p), p.id || index)
      } : {}, {
        m: p.status === "A" || p.status === "L" || p.status === "K"
      }, p.status === "A" || p.status === "L" || p.status === "K" ? {
        n: common_vendor.o(($event) => $options.leaveDeskPlayer(p), p.id || index)
      } : {}, {
        o: p.status == "K"
      }, p.status == "K" ? {
        p: common_vendor.o(($event) => $options.recallPlayer(p), p.id || index)
      } : {}) : {}, {
        q: p.id || index,
        r: p.status !== "A" && p.status !== "L" ? 1 : "",
        s: !!p.userBackgroundUrl ? 1 : ""
      });
    }),
    I: ($data.detail.userRole == "admin" || $data.detail.userRole == "owner") && $data.detail.status === "P"
  }), {
    b: !$data.detail,
    J: $options.isDoubleReviveSelected
  }, $options.isDoubleReviveSelected ? {} : {}, {
    K: common_vendor.t($options.currentLevel),
    L: $options.showReviveModeChoice
  }, $options.showReviveModeChoice ? {
    M: $data.reviveCountMode === "single" ? 1 : "",
    N: common_vendor.o(($event) => $options.selectReviveCountMode("single")),
    O: $data.reviveCountMode === "double" ? 1 : "",
    P: common_vendor.o(($event) => $options.selectReviveCountMode("double"))
  } : {}, {
    Q: common_vendor.t($options.requiredReviveCount),
    R: common_vendor.t(((_a = $data.detail) == null ? void 0 : _a.userRemainReliveCount) ?? 0),
    S: $options.currentLevel >= 1 && $options.currentLevel <= 6 && (((_b = $data.detail) == null ? void 0 : _b.userRemainReliveCount) ?? 0) < $options.requiredReviveCount ? 1 : "",
    T: common_vendor.t(((_c = $data.detail) == null ? void 0 : _c.remainReliveCount) ?? 0),
    U: $options.currentLevel >= 1 && $options.currentLevel <= 6 && (((_d = $data.detail) == null ? void 0 : _d.remainReliveCount) ?? 0) < $options.requiredReviveCount && (((_e = $data.detail) == null ? void 0 : _e.userRemainReliveCount) ?? 0) < $options.requiredReviveCount ? 1 : "",
    V: $options.autoReviveReliveType === "life"
  }, $options.autoReviveReliveType === "life" ? {} : $options.autoReviveReliveType === "mush" ? {} : $options.currentLevel >= 1 && $options.currentLevel <= 6 ? {} : {}, {
    W: $options.autoReviveReliveType === "mush",
    X: $options.currentLevel >= 1 && $options.currentLevel <= 6,
    Y: common_vendor.t($options.reviveCostLabel),
    Z: $data.revivePayType === "balance" ? 1 : "",
    aa: common_vendor.t($options.reviveCost.balance),
    ab: common_vendor.t(((_f = $data.detail) == null ? void 0 : _f.userBalance) ?? 0),
    ac: !$options.canReviveByBalance ? 1 : "",
    ad: !$options.canReviveByBalance
  }, !$options.canReviveByBalance ? {} : {}, {
    ae: $data.revivePayType === "balance" ? 1 : "",
    af: !$options.canReviveByBalance ? 1 : "",
    ag: common_vendor.o(($event) => $options.selectRevivePayType("balance")),
    ah: $data.revivePayType === "ticket" ? 1 : "",
    ai: common_vendor.t($options.reviveCost.ticket),
    aj: common_vendor.t(((_g = $data.detail) == null ? void 0 : _g.userTicket) ?? 0),
    ak: !$options.canReviveByTicket ? 1 : "",
    al: !$options.canReviveByTicket
  }, !$options.canReviveByTicket ? {} : {}, {
    am: $data.revivePayType === "ticket" ? 1 : "",
    an: !$options.canReviveByTicket ? 1 : "",
    ao: common_vendor.o(($event) => $options.selectRevivePayType("ticket")),
    ap: common_vendor.t($options.cannotReviveTip),
    aq: !$options.hasPayMethod
  }, !$options.hasPayMethod ? {
    ar: common_vendor.o((...args) => $options.goRecharge && $options.goRecharge(...args))
  } : {}, {
    as: common_vendor.o((...args) => $options.closeRevivePopup && $options.closeRevivePopup(...args)),
    at: !$options.canConfirmRevive ? 1 : "",
    av: common_vendor.o((...args) => $options.confirmRevive && $options.confirmRevive(...args)),
    aw: common_vendor.sr("revivePopup", "c2148284-0"),
    ax: common_vendor.p({
      type: "center",
      ["background-color"]: "#f0c4d8",
      ["border-radius"]: "16rpx"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c2148284"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/square/match-detail/match-detail.js.map
