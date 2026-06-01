"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  name: "CustomTabbar",
  props: {
    current: {
      type: Number,
      default: 0
    },
    singlePage: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      list: [
        { text: "组局大厅", path: "/pages/tab-index/tab-index" },
        { text: "排行榜", path: "/pages/tab-index/tab-index" },
        { text: "去组局", path: "/pages/tab-index/tab-index" },
        { text: "对局记录", path: "/pages/tab-index/tab-index" },
        { text: "我的", path: "/pages/tab-index/tab-index" }
      ]
    };
  },
  methods: {
    onTap(index) {
      if (this.current === index)
        return;
      if (this.singlePage) {
        this.$emit("change", index);
      } else {
        common_vendor.index.reLaunch({ url: this.list[index].path });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.f($data.list, (item, index, i0) => {
      return {
        a: common_vendor.t(item.text),
        b: index,
        c: $props.current === index ? 1 : "",
        d: common_vendor.o(($event) => $options.onTap(index), index)
      };
    })
  };
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-51c48e3c"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/custom-tabbar/custom-tabbar.js.map
