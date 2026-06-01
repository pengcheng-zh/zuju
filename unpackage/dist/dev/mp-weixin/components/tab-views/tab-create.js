"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  name: "TabCreate",
  props: { active: { type: Boolean, default: false } },
  data() {
    const now = /* @__PURE__ */ new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const d = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const t = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return {
      roomName: "",
      ruleList: [],
      rulesLoading: false,
      selectedRuleIds: [],
      levelOptions: [
        { label: "A级别", value: 1 },
        { label: "B级别", value: 2 },
        { label: "C级别", value: 3 }
      ],
      currentLevel: 1,
      startTimestamp: now.getTime(),
      datePart: d,
      timePart: t,
      userKeyword: "",
      userList: [],
      userLoading: false,
      userPage: 1,
      userPageSize: 20,
      userHasMore: true,
      blockedUserIds: [],
      submitting: false
    };
  },
  computed: {
    startTimeDisplay() {
      return `${this.datePart} ${this.timePart}`;
    }
  },
  watch: {
    active(v) {
      if (v)
        this.onPageShow();
    }
  },
  mounted() {
    if (this.active)
      this.onPageShow();
  },
  methods: {
    onPageShow() {
      this.syncDateTimeFromTimestamp();
      if (!this.ruleList.length)
        this.fetchRules();
      if (!this.userList.length)
        this.fetchUsers(true);
    },
    syncDateTimeFromTimestamp() {
      const x = new Date(this.startTimestamp);
      const pad = (n) => String(n).padStart(2, "0");
      this.datePart = `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
      this.timePart = `${pad(x.getHours())}:${pad(x.getMinutes())}`;
    },
    async fetchRules() {
      var _a;
      this.rulesLoading = true;
      const res = await utils_api.getMatchRules();
      this.rulesLoading = false;
      let list = [];
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        list = res.object.list;
      else if ((res == null ? void 0 : res.result) && Array.isArray(res.object))
        list = res.object;
      this.ruleList = list.filter((item) => item && item.id != null);
    },
    isRuleSelected(id) {
      return this.selectedRuleIds.includes(id);
    },
    toggleRule(id) {
      const idx = this.selectedRuleIds.indexOf(id);
      if (idx >= 0) {
        this.selectedRuleIds.splice(idx, 1);
      } else {
        this.selectedRuleIds.push(id);
      }
    },
    openStartTimePicker() {
      var _a;
      this.syncDateTimeFromTimestamp();
      (_a = this.$refs.timePopup) == null ? void 0 : _a.open();
    },
    onDateChange(e) {
      this.datePart = e.detail.value;
    },
    onTimeChange(e) {
      this.timePart = e.detail.value;
    },
    confirmStartTime() {
      var _a;
      const [y, mo, d] = this.datePart.split("-").map(Number);
      const [hh, mm] = this.timePart.split(":").map(Number);
      this.startTimestamp = new Date(y, mo - 1, d, hh, mm, 0, 0).getTime();
      (_a = this.$refs.timePopup) == null ? void 0 : _a.close();
    },
    formatStartTimeParam() {
      const [y, mo, d] = this.datePart.split("-");
      return `${y}-${mo}-${d} ${this.timePart}:00`;
    },
    getUserKey(item) {
      return item.id ?? item.userId ?? item.userNo;
    },
    getUserId(item) {
      return item.id ?? item.userId;
    },
    searchUsers() {
      this.fetchUsers(true);
    },
    loadMoreUsers() {
      if (!this.userHasMore || this.userLoading)
        return;
      this.fetchUsers(false);
    },
    async fetchUsers(reset = false) {
      if (this.userLoading)
        return;
      if (!reset && !this.userHasMore)
        return;
      if (reset) {
        this.userPage = 1;
        this.userList = [];
        this.userHasMore = true;
      }
      this.userLoading = true;
      const res = await utils_api.getAdminUserList({
        keyword: (this.userKeyword || "").trim(),
        page: this.userPage,
        limit: this.userPageSize
      });
      this.userLoading = false;
      if (!(res == null ? void 0 : res.result)) {
        if (reset) {
          this.userList = [];
          this.userHasMore = false;
        }
        return;
      }
      const obj = res.object;
      let rows = [];
      if (obj && Array.isArray(obj.list))
        rows = obj.list;
      else if (Array.isArray(obj))
        rows = obj;
      this.userList = reset ? rows : [...this.userList, ...rows];
      this.userHasMore = rows.length >= this.userPageSize;
      if (this.userHasMore)
        this.userPage++;
    },
    isUserBlocked(item) {
      const id = this.getUserId(item);
      return id != null && this.blockedUserIds.includes(id);
    },
    toggleBlockUser(item) {
      const id = this.getUserId(item);
      if (id == null)
        return;
      const idx = this.blockedUserIds.indexOf(id);
      if (idx >= 0) {
        this.blockedUserIds.splice(idx, 1);
      } else {
        this.blockedUserIds.push(id);
      }
    },
    async onSubmit() {
      if (this.submitting)
        return;
      const name = (this.roomName || "").trim();
      if (!name) {
        common_vendor.index.showToast({ title: "请输入房间名", icon: "none" });
        return;
      }
      if (!this.selectedRuleIds.length) {
        common_vendor.index.showToast({ title: "请至少选择一种玩法", icon: "none" });
        return;
      }
      if (!this.currentLevel) {
        common_vendor.index.showToast({ title: "请选择级别", icon: "none" });
        return;
      }
      this.submitting = true;
      const data = {
        matchName: name,
        ruleIds: [...this.selectedRuleIds],
        currentLevel: this.currentLevel,
        startTime: this.formatStartTimeParam(),
        blockUserIds: [...this.blockedUserIds]
      };
      const res = await utils_api.createLobbyMatch(data);
      this.submitting = false;
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "组局创建成功", icon: "success" });
        this.roomName = "";
        this.selectedRuleIds = [];
        this.blockedUserIds = [];
        this.currentLevel = 1;
        const now = /* @__PURE__ */ new Date();
        this.startTimestamp = now.getTime();
        this.syncDateTimeFromTimestamp();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "创建失败", icon: "none" });
      }
    }
  }
};
if (!Array) {
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  _easycom_uni_popup2();
}
const _easycom_uni_popup = () => "../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
if (!Math) {
  _easycom_uni_popup();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.roomName,
    b: common_vendor.o(($event) => $data.roomName = $event.detail.value, "0b"),
    c: $data.rulesLoading
  }, $data.rulesLoading ? {} : !$data.ruleList.length ? {} : {
    e: common_vendor.f($data.ruleList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: item.id,
        c: $options.isRuleSelected(item.id) ? 1 : "",
        d: common_vendor.o(($event) => $options.toggleRule(item.id), item.id)
      };
    })
  }, {
    d: !$data.ruleList.length,
    f: common_vendor.f($data.levelOptions, (opt, k0, i0) => {
      return {
        a: common_vendor.t(opt.label),
        b: opt.value,
        c: $data.currentLevel === opt.value ? 1 : "",
        d: common_vendor.o(($event) => $data.currentLevel = opt.value, opt.value)
      };
    }),
    g: common_vendor.t($options.startTimeDisplay),
    h: common_vendor.o((...args) => $options.openStartTimePicker && $options.openStartTimePicker(...args), "4a"),
    i: common_vendor.t($data.blockedUserIds.length),
    j: common_vendor.o((...args) => $options.searchUsers && $options.searchUsers(...args), "47"),
    k: $data.userKeyword,
    l: common_vendor.o(($event) => $data.userKeyword = $event.detail.value, "f1"),
    m: common_vendor.o((...args) => $options.searchUsers && $options.searchUsers(...args), "a2"),
    n: $data.userLoading && !$data.userList.length
  }, $data.userLoading && !$data.userList.length ? {} : !$data.userList.length ? {} : {
    p: common_vendor.f($data.userList, (item, k0, i0) => {
      return common_vendor.e({
        a: item.avatar || "/static/logo.png",
        b: common_vendor.t(item.username || item.nickName || "--"),
        c: common_vendor.t(item.userNo || item.id || "--"),
        d: $options.isUserBlocked(item)
      }, $options.isUserBlocked(item) ? {} : {}, {
        e: $options.isUserBlocked(item) ? 1 : "",
        f: $options.getUserKey(item),
        g: $options.isUserBlocked(item) ? 1 : "",
        h: common_vendor.o(($event) => $options.toggleBlockUser(item), $options.getUserKey(item))
      });
    })
  }, {
    o: !$data.userList.length,
    q: $data.userLoading && $data.userList.length
  }, $data.userLoading && $data.userList.length ? {} : $data.userList.length && !$data.userHasMore ? {} : {}, {
    r: $data.userList.length && !$data.userHasMore,
    s: common_vendor.t($data.submitting ? "提交中..." : "创建对局"),
    t: $data.submitting,
    v: common_vendor.o((...args) => $options.onSubmit && $options.onSubmit(...args), "d5"),
    w: common_vendor.o((...args) => $options.loadMoreUsers && $options.loadMoreUsers(...args), "c7"),
    x: common_vendor.t($data.datePart),
    y: $data.datePart,
    z: common_vendor.o((...args) => $options.onDateChange && $options.onDateChange(...args), "9c"),
    A: common_vendor.t($data.timePart),
    B: $data.timePart,
    C: common_vendor.o((...args) => $options.onTimeChange && $options.onTimeChange(...args), "38"),
    D: common_vendor.o((...args) => $options.confirmStartTime && $options.confirmStartTime(...args), "87"),
    E: common_vendor.sr("timePopup", "22ac3e4b-0"),
    F: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    G: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-22ac3e4b"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-create.js.map
