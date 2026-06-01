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
      leaveLoading: false,
      kickLoading: false,
      selectedKickIds: [],
      matchUserList: []
    };
  },
  computed: {
    playerList() {
      return this.matchUserList;
    },
    roomCover() {
      const d = this.detail || {};
      return d.roomImage || "/static/logo.png";
    },
    roomName() {
      var _a;
      return ((_a = this.detail) == null ? void 0 : _a.name) || "未命名房间";
    },
    matchStatusText() {
      var _a;
      const s = (_a = this.detail) == null ? void 0 : _a.status;
      if (s === "P")
        return "进行中";
      if (s === "A")
        return "组局中";
      if (s === "E" || s === "F")
        return "已结束";
      return "进行中";
    },
    statusTagClass() {
      var _a;
      const s = (_a = this.detail) == null ? void 0 : _a.status;
      if (s === "P")
        return "tag--ongoing";
      if (s === "A")
        return "tag--waiting";
      return "tag--ended";
    },
    levelLabel() {
      var _a, _b, _c;
      const map = { 1: "A级别", 2: "B级别", 3: "C级别" };
      const lv = Number((_a = this.detail) == null ? void 0 : _a.currentLevel);
      if (map[lv])
        return map[lv];
      if (((_b = this.detail) == null ? void 0 : _b.currentLevel) != null && ((_c = this.detail) == null ? void 0 : _c.currentLevel) !== "") {
        return `级别 ${this.detail.currentLevel}`;
      }
      return "--";
    },
    levelStarCount() {
      var _a;
      const lv = Number((_a = this.detail) == null ? void 0 : _a.currentLevel) || 0;
      return Math.min(5, Math.max(0, lv));
    },
    matchRuleList() {
      var _a;
      const rules = (_a = this.detail) == null ? void 0 : _a.matchRules;
      if (!Array.isArray(rules))
        return [];
      return rules.filter((r) => r && (r.name || r.ruleName)).map((r) => ({
        id: r.id,
        name: String(r.name || r.ruleName).trim()
      }));
    },
    inGameCount() {
      var _a;
      return (_a = this.detail) == null ? void 0 : _a.currentPlayerCount;
    },
    showJoinBtn() {
      var _a;
      if ((_a = this.detail) == null ? void 0 : _a.joined)
        return false;
      return true;
    },
    showLeaveBtn() {
      var _a, _b, _c;
      return !!((_a = this.detail) == null ? void 0 : _a.joined) && (((_b = this.detail) == null ? void 0 : _b.status) === "P" || ((_c = this.detail) == null ? void 0 : _c.status) === "A");
    },
    isMatchOwner() {
      var _a;
      return ((_a = this.detail) == null ? void 0 : _a.owner) === true;
    },
    canKickPlayers() {
      var _a;
      return ((_a = this.detail) == null ? void 0 : _a.status) === "A" && this.isMatchOwner;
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
    async fetch(showLoading = true) {
      if (showLoading)
        this.loading = true;
      const res = await utils_api.getMatchDetail(this.id);
      if (showLoading)
        this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        this.detail = res.object;
        this.selectedKickIds = [];
        this.loadMatchUserList();
      }
    },
    async loadMatchUserList() {
      if (!this.id)
        return;
      const res = await utils_api.getMatchUserList(this.id);
      if ((res == null ? void 0 : res.result) && res.object) {
        const list = res.object ?? [];
        this.matchUserList = Array.isArray(list) ? list : [];
      }
    },
    playerUserId(p) {
      return p.userId;
    },
    isPlayerAlive(p) {
      return p.status === "A";
    },
    isKickSelected(p) {
      const uid = this.playerUserId(p);
      return uid != null && this.selectedKickIds.includes(String(uid));
    },
    onPlayerRowTap(p) {
      if (!this.canKickPlayers)
        return;
      const uid = String(this.playerUserId(p));
      const idx = this.selectedKickIds.indexOf(uid);
      if (idx >= 0) {
        this.selectedKickIds.splice(idx, 1);
      } else {
        this.selectedKickIds.push(uid);
      }
    },
    playerNo(p) {
      return p.userNo || "--";
    },
    playerStatusText(p) {
      if (p.status === "A")
        return "在局";
      if (p.status === "C")
        return "已离开";
      if (p.status === "K")
        return "已踢出";
      return "离局";
    },
    playerTagClass(p) {
      if (p.status === "K")
        return "tag--kicked";
      if (this.isPlayerAlive(p))
        return "tag--alive";
      return "tag--out";
    },
    async onJoinRoom() {
      if (this.joinLoading || !this.id)
        return;
      this.joinLoading = true;
      try {
        const res = await utils_api.joinMatch(this.id, {});
        if (res == null ? void 0 : res.result) {
          common_vendor.index.showToast({ title: "加入成功", icon: "success" });
          await this.fetch(false);
        } else {
          common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "加入失败", icon: "none" });
        }
      } catch (e) {
        common_vendor.index.showToast({ title: "加入失败", icon: "none" });
      } finally {
        this.joinLoading = false;
      }
    },
    onKickSelected() {
      if (this.kickLoading || !this.id || !this.selectedKickIds.length)
        return;
      const count = this.selectedKickIds.length;
      common_vendor.index.showModal({
        title: "踢出玩家",
        content: `确定踢出选中的 ${count} 名玩家？被踢出的玩家将无法再次加入本组局。`,
        confirmColor: "#ef4444",
        success: async (res) => {
          if (!res.confirm)
            return;
          this.kickLoading = true;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          try {
            const result = await utils_api.kickPlayerFromMatch(this.id, this.selectedKickIds);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已踢出", icon: "success" });
              this.selectedKickIds = [];
              await this.fetch(false);
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "踢出失败", icon: "none" });
            }
          } catch (e) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ title: "踢出失败", icon: "none" });
          } finally {
            this.kickLoading = false;
          }
        }
      });
    },
    async onLeaveRoom() {
      if (this.leaveLoading || !this.id)
        return;
      common_vendor.index.showModal({
        title: "退出房间",
        content: "确定退出当前房间吗？",
        success: async (res) => {
          if (!res.confirm)
            return;
          this.leaveLoading = true;
          try {
            const result = await utils_api.leaveMatch(this.id);
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已退出", icon: "success" });
              this.fetch();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "退出失败", icon: "none" });
            }
          } finally {
            this.leaveLoading = false;
          }
        }
      });
    },
    onEndMatch() {
      if (!this.id)
        return;
      common_vendor.index.showModal({
        title: "结束比赛",
        content: "确定要结束当前比赛吗？",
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
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.detail ? {} : common_vendor.e({
    c: $options.roomCover,
    d: common_vendor.t($options.roomName),
    e: common_vendor.t($options.matchStatusText),
    f: common_vendor.n($options.statusTagClass),
    g: $data.detail.storeName
  }, $data.detail.storeName ? {
    h: common_vendor.t($data.detail.storeName)
  } : {}, {
    i: common_vendor.t($options.levelLabel),
    j: !$options.matchRuleList.length
  }, !$options.matchRuleList.length ? {} : {
    k: common_vendor.f($options.matchRuleList, (rule, idx, i0) => {
      return {
        a: common_vendor.t(rule.name),
        b: rule.id ?? idx
      };
    })
  }, {
    l: common_vendor.t($options.inGameCount),
    m: common_vendor.f(5, (n, k0, i0) => {
      return {
        a: n,
        b: n <= $options.levelStarCount ? 1 : ""
      };
    }),
    n: common_vendor.t($data.detail.costTime),
    o: common_vendor.t($data.detail.startTime),
    p: $options.showJoinBtn
  }, $options.showJoinBtn ? {
    q: common_vendor.t($data.joinLoading ? "加入中..." : "加入房间"),
    r: $data.joinLoading,
    s: common_vendor.o((...args) => $options.onJoinRoom && $options.onJoinRoom(...args), "5e")
  } : {}, {
    t: $options.showLeaveBtn
  }, $options.showLeaveBtn ? {
    v: common_vendor.t($data.leaveLoading ? "退出中..." : "退出房间"),
    w: $data.leaveLoading,
    x: common_vendor.o((...args) => $options.onLeaveRoom && $options.onLeaveRoom(...args), "1c")
  } : {}, {
    y: $options.isMatchOwner && $data.detail.status === "P"
  }, $options.isMatchOwner && $data.detail.status === "P" ? {
    z: common_vendor.o((...args) => $options.onEndMatch && $options.onEndMatch(...args), "67")
  } : {}, {
    A: common_vendor.t($options.playerList.length),
    B: $options.canKickPlayers
  }, $options.canKickPlayers ? {} : {}, {
    C: !$options.playerList.length
  }, !$options.playerList.length ? {} : {
    D: common_vendor.f($options.playerList, (p, index, i0) => {
      return common_vendor.e($options.canKickPlayers ? {
        a: $options.isKickSelected(p) ? 1 : ""
      } : {}, {
        b: p.avatar || "/static/logo.png",
        c: common_vendor.t($options.playerNo(p)),
        d: common_vendor.t($options.playerStatusText(p)),
        e: common_vendor.n($options.playerTagClass(p)),
        f: $options.playerUserId(p) || index,
        g: !$options.isPlayerAlive(p) ? 1 : "",
        h: $options.isKickSelected(p) ? 1 : "",
        i: p.userId !== $data.detail.creatorId ? 1 : "",
        j: common_vendor.o(($event) => $options.onPlayerRowTap(p), $options.playerUserId(p) || index)
      });
    }),
    E: $options.canKickPlayers
  }, {
    F: $options.canKickPlayers && $data.selectedKickIds.length
  }, $options.canKickPlayers && $data.selectedKickIds.length ? {
    G: common_vendor.t($data.kickLoading ? "踢出中..." : `踢出选中（${$data.selectedKickIds.length}）`),
    H: $data.kickLoading,
    I: common_vendor.o((...args) => $options.onKickSelected && $options.onKickSelected(...args), "b0")
  } : {}), {
    b: !$data.detail
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c2148284"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/square/match-detail/match-detail.js.map
