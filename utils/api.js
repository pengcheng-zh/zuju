/**
 * 麻将组局小程序 - API 封装
 * 实际请求需对接后端，此处为占位与兼容空数据
 */
import { apiRequest } from './request'

// 获取当前用户信息（头像、昵称、ID、角色等）
export function getUserInfo() {
  return apiRequest('/user/info', 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 更新用户信息
export function toggleStealth() {
  return apiRequest('/user/stealth', 'POST', {}).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

export function updateUserInfo(data) {
  return apiRequest('/user/profile-update', 'POST', data).catch(() => ({
    result: false,
    message: '更新失败'
  }))
}

// 获取正在进行比赛的店铺列表（含经纬度，用于地图标点）
export function getStoresWithMatches() {
  return apiRequest('/store/live-list', 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 进行中的对局列表
export function getOngoingMatches(params = {}) {
  return apiRequest('/match/list?status=P', 'GET', params).catch(() => ({
    result: false,
    object: null
  }))
}

// 组局中的房间（招募/等待中，对接后可替换路径）
export function getPreparingMatches(params = {}) {
  return apiRequest('/match/list?status=A', 'GET', params).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

// 所有的对局列表
export function getMatches(params = {}) {
  return apiRequest('/match/list', 'GET', params).catch(() => ({
    result: false,
    object: null
  }))
}

// 店铺联盟列表
export function getStoreAllianceList(params = {}) {
  return apiRequest('/store/list', 'GET', params).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

// 对局详情（返回：status, matchName, mode, startChips, playerCount, surviveCount, joined, smallBlind, bigBlind, avgChips, totalChips, storeName, playerList 等）
export function getMatchDetail(id) {
  return apiRequest(`/match/detail/${id}`, 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

export function getMatchDetailToJoin(id) {
  return apiRequest(`/match/detail-to-join/${id}`, 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 加入比赛（data: { payType, seatNumber? }）
export function joinMatch(matchId, data = {}) {
  return apiRequest(`/match-user/${matchId}/join`, 'POST', data).catch(() => ({
    result: false,
    message: '加入失败'
  }))
}

// 退出房间 / 离开对局
export function leaveMatch(matchId) {
  return apiRequest(`/match-user/${matchId}/leave`, 'POST', {}).catch(() => ({
    result: false,
    message: '退出失败'
  }))
}

// 复活（比赛中复活）
export function reviveInMatch(matchId, data = {}) {
  return apiRequest(`/match-user/${matchId}/relive`, 'POST', data).catch(() => ({
    result: false,
    message: '复活失败'
  }))
}

// 踢出玩家（组局者，批量）
export function kickPlayerFromMatch(matchId, userIds) {
  const ids = Array.isArray(userIds) ? userIds : [userIds]
  return apiRequest(`/match-user/${matchId}/kick-out`, 'POST', { userIds: ids }).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 拉回玩家（管理员，将已淘汰/踢出的玩家以初始筹码重新拉入比赛）
export function recallPlayerToMatch(matchId, userId) {
  return apiRequest(`/match-user/${matchId}/pull-back/${userId}`, 'POST', {}).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 玩家出桌（管理员）
export function leaveDeskFromMatch(matchId, userId) {
  return apiRequest(`/match-user/${matchId}/leave-desk/${userId}`, 'POST', {}).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 更新玩家筹码（管理员）
export function updatePlayerChips(matchId, userId, chips) {
  return apiRequest(`/match-user/${matchId}/update-chips`, 'POST', { userId: userId, chips: chips }).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 报名页-我的资产（该比赛所在店铺的剩余门票、余额）
export function getMyMatchAssets(matchId) {
  return apiRequest(`/match/${matchId}/my-assets`, 'GET', {}).catch(() => ({
    result: true,
    object: { ticketCount: 0, balance: 0 }
  }))
}

// 比赛玩家列表
export function getMatchUserList(matchId) {
  return apiRequest(`/match-user/${matchId}/list`, 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 店铺详情
export function getStoreDetail(id) {
  return apiRequest(`/store/detail/${id}`, 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 店铺参赛人员列表（本店参赛人员，含头像、名称、编号、本店参赛次数）
export function getStorePlayerList(storeId, params = {}) {
  return apiRequest(`/store/${storeId}/user-list`, 'GET', params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }))
}

// 排行榜 - 当前用户排名与段位
export function getRankingInfo(params = {}) {
  return apiRequest('/user-ranking/info', 'GET', params).catch(() => ({
    result: true,
    object: {
      userRanking: {},
      userListRanking: [],
      seasonOptions: [],
      rankingTypeOptions: []
    }
  }))
}

// 对局记录 - 统计（总场次、胜场、胜率、奖励圈）
export function getMatchStats() {
  return apiRequest('/match-user/match-summary', 'GET', {}).catch(() => ({
    result: true,
    object: { total: 0, wins: 0, winRate: 0, rewardCircle: 0 }
  }))
}

// 对局记录 - 列表（支持时间筛选）
export function getMatchRecordList(params = {}) {
  return apiRequest('/match-user/match-record', 'GET', params).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

/** 对局记录 - 单场结算详情（店铺、时间、全员排名等） query: matchId */
export function getMatchRecordDetail(matchId) {
  return apiRequest(`/match/record-detail/${matchId}`, 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// ── 公告管理 ──
// 获取公告列表（管理员）
export function getAnnouncementList(params = {}) {
  return apiRequest('/announcement/list', 'GET', params).catch(() => ({
    result: true, object: { list: [], total: 0 }
  }))
}

// 发布 / 编辑公告
export function saveAnnouncement(data) {
  return apiRequest('/announcement/create', 'POST', data).catch(() => ({
    result: false, message: '保存失败'
  }))
}

// 停止公告
export function stopAnnouncement(id) {
  return apiRequest(`/announcement/${id}/stop`, 'POST', {}).catch(() => ({
    result: false, message: '操作失败'
  }))
}

// 获取最新有效公告（首页调用）
export function getLatestAnnouncement() {
  return apiRequest('/announcement/recent', 'GET', {}).catch(() => ({
    result: true, object: null
  }))
}

// 个人消费记录（支持时间筛选 startDate/endDate、分页 page/pageSize）
export function getMyConsumeRecord(params = {}) {
  return apiRequest('/balance/records', 'GET', params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }))
}

// 个人资产汇总（各店铺余额 + 门票数）
export function getMyAssetSummary() {
  return apiRequest('/balance/my-summary', 'GET', {}).catch(() => ({
    result: true,
    object: []
  }))
}

// 充值
export function rechargeToStore(storeId, amount) {
  return apiRequest(`/balance/recharge`, 'POST', { storeId: storeId, amount: amount }).catch(() => ({
    result: false,
    object: null
  }))
}

// 充值（选择店铺）
export function getStoreListForRecharge() {
  return apiRequest('/store/list', 'GET', {}).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

// 充值（选择店铺）
export function getStoreInfoForRecharge(storeId) {
  return apiRequest(`/store/${storeId}/to-recharge`, 'GET', {}).catch(() => ({
    result: true,
    object: { }
  }))
}

// 管理员 - 新建/修改比赛
export function saveMatch(data) {
  return apiRequest('/match/create', 'POST', data)
}

// 管理员 - 比赛列表
export function getAdminMatchList(params = {}) {
  return apiRequest('/match/manage-list', 'GET', params)
}

// 管理员 - 店铺管理（GET 查询参数如 keyword 由后端约定）
export function getAdminStores(params = {}) {
  return apiRequest('/store/manage-list', 'GET', params)
}

export function getAdminSimpleStores(params = {}) {
  return apiRequest('/store/simple-list', 'GET', params)
}

// 管理员 - 用户列表
export function getAdminUserList(params = {}) {
  return apiRequest('/user/list', 'GET', params).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

// 管理员 - 赛季列表
export function getSeasonList(params = {}) {
  return apiRequest('/match-season/list', 'GET', params).catch(() => ({
    result: true,
    object: { list: [] }
  }))
}

// 管理员 - 保存赛季（新建/编辑）
export function saveSeason(data) {
  return apiRequest('/match-season/create', 'POST', data).catch(() => ({
    result: false,
    message: '保存失败'
  }))
}

// 管理员 - 删除赛季
export function deleteSeason(id) {
  return apiRequest(`/match-season/${id}/delete`, 'POST', {}).catch(() => ({
    result: false,
    message: '删除失败'
  }))
}

// 管理员 - 新增/编辑店铺
export function saveStore(data) {
  return apiRequest('/store/create', 'POST', data).catch(() => ({
    result: false,
    message: '保存失败'
  }))
}

/** 管理员 - 店铺账单汇总：总/本月/当天充值；当天赠金、当天赠票 */
export function getStoreBillingSummary(storeId) {
  return apiRequest(`/store/${storeId}/billing-summary`, 'GET', {}).catch(() => ({
    result: true,
    object: {
      totalRecharge: 0,
      monthRecharge: 0,
      todayRecharge: 0,
      todayGiftBalance: 0,
      todayGiftTicket: 0
    }
  }))
}

/**
 * 管理员 - 店铺用户充值流水（含充值、赠金、赠票等；支持 startDate/endDate、分页）
 * 后端可约定 recordType：recharge | gift_balance | gift_ticket
 */
export function getStoreRechargeRecords(storeId, params = {}) {
  return apiRequest(`/store/${storeId}/recharge-records`, 'GET', params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }))
}

// 管理员 - 新增店铺管理员
export function saveStoreOwner(storeId, data) {
  return apiRequest(`/store/${storeId}/add-owner`, 'POST', data).catch(() => ({
    result: false,
    message: '保存失败'
  }))
}

// 管理员 - 结束比赛
export function endMatch(matchId) {
  return apiRequest(`/match/${matchId}/end`, 'POST', {}).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 管理员 - 重新开始比赛
export function resetMatch(matchId) {
  return apiRequest(`/match/${matchId}/reset`, 'POST', {}).catch(() => ({
    result: false,
    message: '操作失败'
  }))
}

// 获取玩法规则列表（id、name）
export function getMatchRules() {
  return apiRequest('/match/rule', 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 创建组局（大厅招募）
export function createLobbyMatch(data) {
  return apiRequest('/match/create', 'POST', data).catch(() => ({
    result: false,
    message: '创建失败'
  }))
}

// 管理员 - 赠送余额
export function giftBalance(data) {
  return apiRequest('/balance/gift-balance', 'POST', data).catch(() => ({
    result: false,
    message: '赠送失败'
  }))
}

// 管理员 - 赠送门票
export function giftTicket(data) {
  return apiRequest('/balance/gift-ticket', 'POST', data).catch(() => ({
    result: false,
    message: '赠送失败'
  }))
}

// 管理员 - 扣除余额
export function deductBalance(data) {
  return apiRequest('/balance/deduct-balance', 'POST', data).catch(() => ({
    result: false,
    message: '扣除失败'
  }))
}

// 管理员 - 扣除门票
export function deductTicket(data) {
  return apiRequest('/balance/deduct-ticket', 'POST', data).catch(() => ({
    result: false,
    message: '扣除失败'
  }))
}

/** 管理员 - 设置用户基础分 body: { userId, baseScore } */
export function setAdminUserBaseScore(data) {
  return apiRequest('/user/base-score', 'POST', data).catch(() => ({
    result: false,
    message: '保存失败'
  }))
}

// 获取荣誉列表
export function getHonorList(params = {}) {
  return apiRequest('/honor/list', 'GET', params).catch(() => ({
    result: false,
    object: null
  }))
}

// 保存荣誉（新建/编辑）
export function saveHonor(data) {
  return apiRequest('/honor/create', 'POST', data).catch(() => ({
    result: false,
    message: '保存失败'
  }))
}

// 管理员 - 获取指定用户的荣誉列表
export function getUserHonorList(userId) {
  return apiRequest(`/user-honor/list`, 'GET', { userId }).catch(() => ({
    result: false,
    object: null
  }))
}

// 管理员 - 赋予用户荣誉
export function assignHonorToUser(data) {
  return apiRequest('/user-honor/create', 'POST', data).catch(() => ({
    result: false,
    message: '赋予失败'
  }))
}

// 管理员 - 删除用户荣誉
export function removeUserHonor(data) {
  return apiRequest('/user-honor/remove', 'POST', data).catch(() => ({
    result: false,
    message: '删除失败'
  }))
}

// 获取我的荣誉列表
export function getMyHonors() {
  return apiRequest('/user-honor/my-list', 'GET', {}).catch(() => ({
    result: false,
    object: null
  }))
}

// 使用荣誉（设置为当前背景卡）
export function useHonor(honorId) {
  return apiRequest(`/user-honor/${honorId}/use`, 'POST', {}).catch(() => ({
    result: false,
    message: '设置失败'
  }))
}
