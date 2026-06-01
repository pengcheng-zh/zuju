"use strict";
const utils_api = require("../../../utils/api.js");
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      id: "",
      detail: null,
      loading: true,
      playerList: [],
      playerListLoading: false,
      playerPage: 1,
      playerPageSize: 20,
      playerHasMore: true
    };
  },
  async onLoad(options) {
    this.id = options.id || "";
    if (this.id) {
      await this.fetch();
      this.fetchPlayerList();
    } else {
      this.loading = false;
    }
  },
  methods: {
    async fetch() {
      const res = await utils_api.getStoreDetail(this.id);
      this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        this.detail = res.object;
      }
    },
    async fetchPlayerList() {
      this.playerPage = 1;
      this.playerHasMore = true;
      this.playerList = [];
      await this.loadMorePlayer();
    },
    async loadMorePlayer() {
      if (this.playerListLoading || !this.playerHasMore)
        return;
      this.playerListLoading = true;
      try {
        const res = await utils_api.getStorePlayerList(this.id, {
          page: this.playerPage,
          limit: this.playerPageSize
        });
        if ((res == null ? void 0 : res.result) && res.object) {
          const list = res.object.list ?? res.object ?? [];
          const arr = Array.isArray(list) ? list : [];
          if (this.playerPage === 1) {
            this.playerList = arr;
          } else {
            if (arr.length > 0)
              this.playerList = this.playerList.concat(arr);
          }
          this.playerHasMore = arr.length >= this.playerPageSize;
          this.playerPage++;
        } else {
          this.playerHasMore = false;
        }
      } catch (e) {
        this.playerHasMore = false;
      } finally {
        this.playerListLoading = false;
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.detail ? {} : common_vendor.e({
    c: common_vendor.t($data.detail.name || "未命名店铺"),
    d: $data.detail.address
  }, $data.detail.address ? {
    e: common_vendor.t($data.detail.address)
  } : {}, {
    f: common_vendor.t($data.detail.currentPlayerCount ?? $data.playerList.length),
    g: $data.playerListLoading && !$data.playerList.length
  }, $data.playerListLoading && !$data.playerList.length ? {} : !$data.playerList.length ? {} : common_vendor.e({
    i: common_vendor.f($data.playerList, (p, index, i0) => {
      return {
        a: p.avatar || "/static/logo.png",
        b: common_vendor.t(p.username || "未知"),
        c: common_vendor.t(p.userNo || "-"),
        d: common_vendor.t(p.matchCount ?? 0),
        e: p.userId || index
      };
    }),
    j: $data.playerListLoading
  }, $data.playerListLoading ? {} : !$data.playerHasMore && $data.playerList.length > 0 ? {} : {}, {
    k: !$data.playerHasMore && $data.playerList.length > 0,
    l: common_vendor.o((...args) => $options.loadMorePlayer && $options.loadMorePlayer(...args), "c6")
  }), {
    h: !$data.playerList.length
  }), {
    b: !$data.detail
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-302d434d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/square/store-detail/store-detail.js.map
