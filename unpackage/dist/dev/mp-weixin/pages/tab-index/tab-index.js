"use strict";
const common_vendor = require("../../common/vendor.js");
const CustomTabbar = () => "../../components/custom-tabbar/custom-tabbar.js";
const TabSquare = () => "../../components/tab-views/tab-square.js";
const TabRank = () => "../../components/tab-views/tab-rank.js";
const TabRecord = () => "../../components/tab-views/tab-record.js";
const TabMine = () => "../../components/tab-views/tab-mine.js";
const _sfc_main = {
  components: {
    CustomTabbar,
    TabSquare,
    TabRank,
    TabRecord,
    TabMine
  },
  data() {
    return {
      current: 0,
      tabTitles: ["广场", "排行榜", "对局记录", "我的"],
      statusBarHeight: 20,
      navBarHeight: 44,
      _tabPageShowCount: 0
    };
  },
  onShow() {
    this._tabPageShowCount += 1;
    this.$nextTick(() => {
      var _a, _b;
      if (this.current === 0 && this._tabPageShowCount > 1) {
        (_b = (_a = this.$refs.squareRef) == null ? void 0 : _a.refresh) == null ? void 0 : _b.call(_a);
      }
    });
  },
  onLoad(options) {
    const sys = common_vendor.index.getSystemInfoSync();
    this.statusBarHeight = sys.statusBarHeight || 20;
    this.navBarHeight = (sys.statusBarHeight || 20) + 44;
    const tab = parseInt(options.tab, 10);
    if (!isNaN(tab) && tab >= 0 && tab <= 3) {
      this.current = tab;
    }
  },
  /** 必须在页面根节点注册，子组件内无效 */
  onShareAppMessage() {
    return {
      title: "尽心对局，智者无声。",
      imageUrl: "/static/logo.png",
      path: "/pages/tab-index/tab-index?tab=0"
    };
  },
  methods: {
    onTabChange(index) {
      this.current = index;
    }
  }
};
if (!Array) {
  const _component_tab_square = common_vendor.resolveComponent("tab-square");
  const _component_tab_rank = common_vendor.resolveComponent("tab-rank");
  const _component_tab_record = common_vendor.resolveComponent("tab-record");
  const _component_tab_mine = common_vendor.resolveComponent("tab-mine");
  const _easycom_custom_tabbar2 = common_vendor.resolveComponent("custom-tabbar");
  (_component_tab_square + _component_tab_rank + _component_tab_record + _component_tab_mine + _easycom_custom_tabbar2)();
}
const _easycom_custom_tabbar = () => "../../components/custom-tabbar/custom-tabbar.js";
if (!Math) {
  _easycom_custom_tabbar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.t($data.tabTitles[$data.current] || "沉默的筹码"),
    b: $data.statusBarHeight + "px",
    c: common_vendor.sr("squareRef", "49e8c611-0"),
    d: common_vendor.p({
      active: $data.current === 0
    }),
    e: common_vendor.p({
      active: $data.current === 1
    }),
    f: common_vendor.p({
      active: $data.current === 2
    }),
    g: common_vendor.p({
      active: $data.current === 3
    }),
    h: $data.navBarHeight + "px",
    i: common_vendor.o($options.onTabChange),
    j: common_vendor.p({
      current: $data.current,
      ["single-page"]: true
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-49e8c611"]]);
_sfc_main.__runtimeHooks = 2;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/tab-index/tab-index.js.map
