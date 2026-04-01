"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      currentHonorId: ""
    };
  },
  onLoad() {
    this.fetch();
  },
  onShow() {
    if (this.list.length)
      this.fetch();
  },
  methods: {
    async fetch() {
      this.loading = true;
      const res = await utils_api.getMyHonors();
      this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        this.list = res.object.list || res.object || [];
      }
    },
    formatTime(time) {
      if (!time)
        return "--";
      const date = new Date(time);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },
    selectHonor(item) {
    },
    async useHonor(item) {
      if (item.defaultActive === "A")
        return;
      common_vendor.index.showLoading({ title: "设置中...", mask: true });
      const res = await utils_api.useHonor(item.id);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "已设置为当前背景卡", icon: "success" });
        this.fetch();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "设置失败", icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    c: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: item.defaultActive === "A"
      }, item.defaultActive === "A" ? {} : {}, {
        b: item.imageUrl || "/static/logo.png",
        c: common_vendor.t(item.honorName || "--"),
        d: common_vendor.t($options.formatTime(item.createTime)),
        e: item.defaultActive === "A"
      }, item.defaultActive === "A" ? {} : {
        f: common_vendor.o(($event) => $options.useHonor(item), item.id)
      }, {
        g: item.id,
        h: item.defaultActive === "A" ? 1 : "",
        i: common_vendor.o(($event) => $options.selectHonor(item), item.id)
      });
    })
  }, {
    b: !$data.list.length
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f35b53d9"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/my-honors/my-honors.js.map
