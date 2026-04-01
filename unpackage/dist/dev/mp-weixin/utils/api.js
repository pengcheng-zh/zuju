"use strict";
const utils_request = require("./request.js");
function getUserInfo() {
  return utils_request.apiRequest("/user/info", "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function toggleStealth() {
  return utils_request.apiRequest("/user/stealth", "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function updateUserInfo(data) {
  return utils_request.apiRequest("/user/profile-update", "POST", data).catch(() => ({
    result: false,
    message: "更新失败"
  }));
}
function getStoresWithMatches() {
  return utils_request.apiRequest("/store/live-list", "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function getOngoingMatches(params = {}) {
  return utils_request.apiRequest("/match/list?status=P", "GET", params).catch(() => ({
    result: false,
    object: null
  }));
}
function getStoreAllianceList(params = {}) {
  return utils_request.apiRequest("/store/list", "GET", params).catch(() => ({
    result: true,
    object: { list: [] }
  }));
}
function getMatchDetail(id) {
  return utils_request.apiRequest(`/match/detail/${id}`, "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function getMatchDetailToJoin(id) {
  return utils_request.apiRequest(`/match/detail-to-join/${id}`, "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function joinMatch(matchId, data = {}) {
  return utils_request.apiRequest(`/match-user/${matchId}/join`, "POST", data).catch(() => ({
    result: false,
    message: "加入失败"
  }));
}
function reviveInMatch(matchId, data = {}) {
  return utils_request.apiRequest(`/match-user/${matchId}/relive`, "POST", data).catch(() => ({
    result: false,
    message: "复活失败"
  }));
}
function kickPlayerFromMatch(matchId, userId) {
  return utils_request.apiRequest(`/match-user/${matchId}/kick-out/${userId}`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function recallPlayerToMatch(matchId, userId) {
  return utils_request.apiRequest(`/match-user/${matchId}/pull-back/${userId}`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function leaveDeskFromMatch(matchId, userId) {
  return utils_request.apiRequest(`/match-user/${matchId}/leave-desk/${userId}`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function getMatchUserList(matchId) {
  return utils_request.apiRequest(`/match-user/${matchId}/list`, "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function getStoreDetail(id) {
  return utils_request.apiRequest(`/store/detail/${id}`, "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function getStorePlayerList(storeId, params = {}) {
  return utils_request.apiRequest(`/store/${storeId}/user-list`, "GET", params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }));
}
function getRankingInfo(params = {}) {
  return utils_request.apiRequest("/user-ranking/info", "GET", params).catch(() => ({
    result: true,
    object: {
      userRanking: {},
      userListRanking: [],
      seasonOptions: [],
      rankingTypeOptions: []
    }
  }));
}
function getMatchStats() {
  return utils_request.apiRequest("/match-user/match-summary", "GET", {}).catch(() => ({
    result: true,
    object: { total: 0, wins: 0, winRate: 0, rewardCircle: 0 }
  }));
}
function getMatchRecordList(params = {}) {
  return utils_request.apiRequest("/match-user/match-record", "GET", params).catch(() => ({
    result: true,
    object: { list: [] }
  }));
}
function getMatchRecordDetail(matchId) {
  return utils_request.apiRequest(`/match/record-detail/${matchId}`, "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function getAnnouncementList(params = {}) {
  return utils_request.apiRequest("/announcement/list", "GET", params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }));
}
function saveAnnouncement(data) {
  return utils_request.apiRequest("/announcement/create", "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function stopAnnouncement(id) {
  return utils_request.apiRequest(`/announcement/${id}/stop`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function getLatestAnnouncement() {
  return utils_request.apiRequest("/announcement/recent", "GET", {}).catch(() => ({
    result: true,
    object: null
  }));
}
function getMyConsumeRecord(params = {}) {
  return utils_request.apiRequest("/balance/records", "GET", params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }));
}
function rechargeToStore(storeId, amount) {
  return utils_request.apiRequest(`/balance/recharge`, "POST", { storeId, amount }).catch(() => ({
    result: false,
    object: null
  }));
}
function getStoreListForRecharge() {
  return utils_request.apiRequest("/store/list", "GET", {}).catch(() => ({
    result: true,
    object: { list: [] }
  }));
}
function getStoreInfoForRecharge(storeId) {
  return utils_request.apiRequest(`/store/${storeId}/to-recharge`, "GET", {}).catch(() => ({
    result: true,
    object: {}
  }));
}
function saveMatch(data) {
  return utils_request.apiRequest("/match/create", "POST", data);
}
function getAdminMatchList(params = {}) {
  return utils_request.apiRequest("/match/manage-list", "GET", params);
}
function getAdminStores(params = {}) {
  return utils_request.apiRequest("/store/manage-list", "GET", params);
}
function getAdminSimpleStores(params = {}) {
  return utils_request.apiRequest("/store/simple-list", "GET", params);
}
function getAdminUserList(params = {}) {
  return utils_request.apiRequest("/user/list", "GET", params).catch(() => ({
    result: true,
    object: { list: [] }
  }));
}
function getSeasonList(params = {}) {
  return utils_request.apiRequest("/match-season/list", "GET", params).catch(() => ({
    result: true,
    object: { list: [] }
  }));
}
function saveSeason(data) {
  return utils_request.apiRequest("/match-season/create", "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function deleteSeason(id) {
  return utils_request.apiRequest(`/match-season/${id}/delete`, "POST", {}).catch(() => ({
    result: false,
    message: "删除失败"
  }));
}
function saveStore(data) {
  return utils_request.apiRequest("/store/create", "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function getStoreBillingSummary(storeId) {
  return utils_request.apiRequest(`/store/${storeId}/billing-summary`, "GET", {}).catch(() => ({
    result: true,
    object: {
      totalRecharge: 0,
      monthRecharge: 0,
      todayRecharge: 0,
      todayGiftBalance: 0,
      todayGiftTicket: 0
    }
  }));
}
function getStoreRechargeRecords(storeId, params = {}) {
  return utils_request.apiRequest(`/store/${storeId}/recharge-records`, "GET", params).catch(() => ({
    result: true,
    object: { list: [], total: 0 }
  }));
}
function saveStoreOwner(storeId, data) {
  return utils_request.apiRequest(`/store/${storeId}/add-owner`, "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function endMatch(matchId) {
  return utils_request.apiRequest(`/match/${matchId}/end`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function resetMatch(matchId) {
  return utils_request.apiRequest(`/match/${matchId}/reset`, "POST", {}).catch(() => ({
    result: false,
    message: "操作失败"
  }));
}
function getMatchRules() {
  return utils_request.apiRequest("/match/rule", "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function giftBalance(data) {
  return utils_request.apiRequest("/balance/gift-balance", "POST", data).catch(() => ({
    result: false,
    message: "赠送失败"
  }));
}
function giftTicket(data) {
  return utils_request.apiRequest("/balance/gift-ticket", "POST", data).catch(() => ({
    result: false,
    message: "赠送失败"
  }));
}
function deductBalance(data) {
  return utils_request.apiRequest("/balance/deduct-balance", "POST", data).catch(() => ({
    result: false,
    message: "扣除失败"
  }));
}
function deductTicket(data) {
  return utils_request.apiRequest("/balance/deduct-ticket", "POST", data).catch(() => ({
    result: false,
    message: "扣除失败"
  }));
}
function setAdminUserBaseScore(data) {
  return utils_request.apiRequest("/user/base-score", "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function getHonorList(params = {}) {
  return utils_request.apiRequest("/honor/list", "GET", params).catch(() => ({
    result: false,
    object: null
  }));
}
function saveHonor(data) {
  return utils_request.apiRequest("/honor/create", "POST", data).catch(() => ({
    result: false,
    message: "保存失败"
  }));
}
function getUserHonorList(userId) {
  return utils_request.apiRequest(`/user-honor/list`, "GET", { userId }).catch(() => ({
    result: false,
    object: null
  }));
}
function assignHonorToUser(data) {
  return utils_request.apiRequest("/user-honor/create", "POST", data).catch(() => ({
    result: false,
    message: "赋予失败"
  }));
}
function removeUserHonor(data) {
  return utils_request.apiRequest("/user-honor/remove", "POST", data).catch(() => ({
    result: false,
    message: "删除失败"
  }));
}
function getMyHonors() {
  return utils_request.apiRequest("/user-honor/my-list", "GET", {}).catch(() => ({
    result: false,
    object: null
  }));
}
function useHonor(honorId) {
  return utils_request.apiRequest(`/user-honor/${honorId}/use`, "POST", {}).catch(() => ({
    result: false,
    message: "设置失败"
  }));
}
exports.assignHonorToUser = assignHonorToUser;
exports.deductBalance = deductBalance;
exports.deductTicket = deductTicket;
exports.deleteSeason = deleteSeason;
exports.endMatch = endMatch;
exports.getAdminMatchList = getAdminMatchList;
exports.getAdminSimpleStores = getAdminSimpleStores;
exports.getAdminStores = getAdminStores;
exports.getAdminUserList = getAdminUserList;
exports.getAnnouncementList = getAnnouncementList;
exports.getHonorList = getHonorList;
exports.getLatestAnnouncement = getLatestAnnouncement;
exports.getMatchDetail = getMatchDetail;
exports.getMatchDetailToJoin = getMatchDetailToJoin;
exports.getMatchRecordDetail = getMatchRecordDetail;
exports.getMatchRecordList = getMatchRecordList;
exports.getMatchRules = getMatchRules;
exports.getMatchStats = getMatchStats;
exports.getMatchUserList = getMatchUserList;
exports.getMyConsumeRecord = getMyConsumeRecord;
exports.getMyHonors = getMyHonors;
exports.getOngoingMatches = getOngoingMatches;
exports.getRankingInfo = getRankingInfo;
exports.getSeasonList = getSeasonList;
exports.getStoreAllianceList = getStoreAllianceList;
exports.getStoreBillingSummary = getStoreBillingSummary;
exports.getStoreDetail = getStoreDetail;
exports.getStoreInfoForRecharge = getStoreInfoForRecharge;
exports.getStoreListForRecharge = getStoreListForRecharge;
exports.getStorePlayerList = getStorePlayerList;
exports.getStoreRechargeRecords = getStoreRechargeRecords;
exports.getStoresWithMatches = getStoresWithMatches;
exports.getUserHonorList = getUserHonorList;
exports.getUserInfo = getUserInfo;
exports.giftBalance = giftBalance;
exports.giftTicket = giftTicket;
exports.joinMatch = joinMatch;
exports.kickPlayerFromMatch = kickPlayerFromMatch;
exports.leaveDeskFromMatch = leaveDeskFromMatch;
exports.recallPlayerToMatch = recallPlayerToMatch;
exports.rechargeToStore = rechargeToStore;
exports.removeUserHonor = removeUserHonor;
exports.resetMatch = resetMatch;
exports.reviveInMatch = reviveInMatch;
exports.saveAnnouncement = saveAnnouncement;
exports.saveHonor = saveHonor;
exports.saveMatch = saveMatch;
exports.saveSeason = saveSeason;
exports.saveStore = saveStore;
exports.saveStoreOwner = saveStoreOwner;
exports.setAdminUserBaseScore = setAdminUserBaseScore;
exports.stopAnnouncement = stopAnnouncement;
exports.toggleStealth = toggleStealth;
exports.updateUserInfo = updateUserInfo;
exports.useHonor = useHonor;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/api.js.map
