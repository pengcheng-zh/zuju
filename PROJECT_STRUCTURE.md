# 沉默的筹码 - 项目结构说明

线下德州棋牌比赛小程序，主要功能：展示与加入比赛。

## 主要 Tab 页面

| Tab     | 路径                    | 说明 |
|---------|-------------------------|------|
| 广场    | `pages/square/square`   | 地图 + 进行中对局 / 店铺联盟 |
| 排行榜  | `pages/rank/rank`       | 我的排名 + 按赛季排行列表 |
| 对局记录 | `pages/record/record`   | 统计 + 时间筛选对局列表 |
| 我的    | `pages/mine/mine`       | 统计、我的资产、管理员入口 |

## 页面与路由

- **广场**
  - 顶部：腾讯地图展示正在进行比赛的店铺（标点）
  - 下方 Tab：进行中的对局（列表）、店铺联盟（店铺列表）
  - 子页：对局详情 `pages/square/match-detail`、店铺详情 `pages/square/store-detail`

- **排行榜**
  - 自己的排名、段位、更新时间
  - 按赛季的全体排行列表

- **对局记录**
  - 总对局数、获胜次数、胜率、奖励圈
  - 时间筛选：全部 / 最近一周 / 最近一个月 / 今年
  - 对局列表可点进详情

- **我的**
  - 总对局数、获胜次数、胜率、奖励圈
  - 我的资产：各店铺余额，入口「在不同店铺充值」
  - 充值页：`pages/mine/recharge`
  - 管理员入口（根据角色显示）：超级管理员 / 店铺管理员
    - 管理员首页：`pages/mine/admin`
    - 新建/编辑比赛：`pages/mine/admin/match-edit`
    - 店铺管理：`pages/mine/admin/store-manage`

## 后端 API 约定（utils/api.js）

当前 `utils/api.js` 已按以下约定写好占位，需对接真实后端：

- `getStoresWithMatches()`：带经纬度的正在进行比赛的店铺列表（地图标点）
- `getOngoingMatches()`：进行中的对局列表
- `getStoreAllianceList()`：店铺联盟列表
- `getMatchDetail(id)`：对局详情
- `getStoreDetail(id)`：店铺详情
- `getMyRank()`：当前用户排名、段位、更新时间
- `getSeasonRankList({ seasonId })`：赛季排行列表
- `getMatchStats({ timeRange? })`：对局统计（总场次、胜场、胜率、奖励圈）
- `getMatchRecordList({ timeRange })`：对局记录列表（timeRange: all/week/month/year）
- `getMyAssets()`：我的资产（各店铺余额）
- `getStoreListForRecharge()`：充值用店铺列表
- 管理员：`saveMatch`、`getAdminMatchList`、`getAdminStores`

请求基础地址在 `utils/request.js` 的 `apiHost`，鉴权使用 `Authorization` 头（token 从 storage 取）。

## 地图

小程序内使用原生 `<map>` 组件，默认使用腾讯/微信地图。若需腾讯地图 SDK 更多能力，请在 `manifest.json` 的 `mp-weixin` 中配置腾讯地图 key，并在微信公众平台配置相关域名与权限。

## 登录与启动

- 启动页：`pages/middleware/middleware`（检查登录后跳转广场或 first）
- 登录逻辑与 token 存储见 `utils/login.js`；管理员角色需后端在用户信息中返回 `role` 或 `adminType`（如 `super` 表示超级管理员）。

## Tab 图标

请在 `static/tab/` 下放置 4 组图标，详见 `static/tab/README.md`。



1、 公共复活/个人复活都可以是0次
2、 初次级别是默认1
3、 费用、积分奖励、门票奖励对应不同比赛类型有默认值，积分奖励/门票奖励默认值不可修改。自定义的可以。
4、 平均筹码需要是整数
5、 座位号颜色改成白色，座位顺序从右到左
6、 1～6级别个人和公用蘑菇次数都可以用，只有自己的命消耗完了才可以使用蘑菇的。5～6级别消耗两条命，可以使用个人+蘑菇的。
7、 双倍复活给双倍筹码。
8、 只有娱乐赛和自定义赛具备双倍买活的功能。
9、 投屏：剩余蘑菇数、比赛奖励（段位分/门票）、剩余截止买入时间（7级别）、下一级别字体放大