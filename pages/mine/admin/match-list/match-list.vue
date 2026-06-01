<template>
	<view class="page">
		<view class="header-bar">
			<view class="btn-add" @tap="openCreatePopup">＋ 创建比赛</view>
		</view>
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无比赛</view>
		<view v-else class="match-list">
			<view v-for="item in list" :key="item.id" class="match-item">
				<view class="match-info" @tap="goMatchDetail(item)">
					<view class="info-row">
						<view class="name">{{ item.name || '比赛' }}</view>
						<text class="status" :class="getStatusClass(item.status)">{{ getStatusText(item.status) }}</text>
					</view>
					<view class="info-row">
						<text class="label">地点：</text>
						<text class="value">{{ item.storeName || '--' }}</text>
					</view>
					<view class="info-row">
						<text class="label">参与人数：</text>
						<text class="value">{{ item.playerCount || 0 }}人</text>
					</view>
					<view class="info-row">
						<text class="label">存活人数：</text>
						<text class="value">{{ item.currentPlayerCount || 0 }}人</text>
					</view>
					<view class="info-row">
						<text class="label">蘑菇数：</text>
						<text class="value">{{ item.mushReliveCount || 0 }}/{{ item.remainReliveCount || 0 }}</text>
					</view>
				</view>
				<view class="match-actions">
					<view class="action-btn edit" @tap.stop="openEditPopup(item)">编辑</view>
					<view class="action-btn end" @tap.stop="endMatch(item)" v-if="item.status === 'P' || item.status === 'A'">结束比赛</view>
					<view class="action-btn disabled" v-else>已结束</view>
				</view>
			</view>
		</view>

		<!-- 创建/编辑比赛弹窗 -->
		<uni-popup ref="matchPopup" type="center" background-color="#141414" border-radius="16rpx">
			<view class="match-popup">
				<view class="popup-title">{{ editingMatch.id ? '编辑比赛' : '创建比赛' }}</view>
				<scroll-view class="popup-form" scroll-y>
					<view class="form-item">
						<text class="form-label">比赛名称</text>
						<input class="form-input" v-model="editingMatch.matchName" placeholder="请输入比赛名称" />
					</view>
					<view class="form-item">
						<text class="form-label">比赛类型</text>
						<view class="form-select" @tap="openTypePicker">
							<text v-if="editingMatch.typeName">{{ editingMatch.typeName }}</text>
							<text v-else class="placeholder">请选择比赛类型</text>
							<text class="arrow">▼</text>
						</view>
					</view>
					<view class="form-item">
						<text class="form-label">开桌数量</text>
						<input class="form-input" v-model="editingMatch.deskCount" placeholder="请输入开桌数量" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">起始筹码</text>
						<input class="form-input" v-model="editingMatch.originChips" placeholder="请输入起始筹码" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">比赛地点</text>
						<view class="form-select" @tap="openStorePicker">
							<text v-if="editingMatch.storeName">{{ editingMatch.storeName }}</text>
							<text v-else class="placeholder">请选择店铺</text>
							<text class="arrow">▼</text>
						</view>
					</view>
					<view class="form-item">
						<text class="form-label">当前比赛级别</text>
						<view class="form-select" @tap="openLevelPicker">
							<text v-if="editingMatch.currentLevelName">{{ editingMatch.currentLevelName }}</text>
							<text v-else class="placeholder">请选择比赛级别</text>
							<text class="arrow">▼</text>
						</view>
					</view>
					<view class="form-item">
						<text class="form-label">小盲注</text>
						<input class="form-input" v-model="editingMatch.minChips" placeholder="请输入小盲注" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">大盲注</text>
						<input class="form-input" v-model="editingMatch.maxChips" placeholder="请输入大盲注" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">预制分</text>
						<input class="form-input" v-model="editingMatch.preChips" placeholder="请输入预制分" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">1～6级比赛时长（分钟）</text>
						<input class="form-input" v-model="editingMatch.firstHalfDuration" placeholder="请输入比赛时长" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">7～15级比赛时长（分钟）</text>
						<input class="form-input" v-model="editingMatch.secondHalfDuration" placeholder="请输入比赛时长" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">个人复活次数</text>
						<input class="form-input" v-model="editingMatch.userReliveCount" placeholder="请输入个人复活次数" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">共用蘑菇次数</text>
						<input class="form-input" v-model="editingMatch.mushReliveCount" placeholder="请输入共用蘑菇次数" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">比赛费用</text>
						<input class="form-input" v-model="editingMatch.joinAmount" placeholder="请输入比赛费用" type="number" />
					</view>
					<view class="form-item">
						<text class="form-label">比赛门票</text>
						<input class="form-input" v-model="editingMatch.joinTicket" placeholder="请输入比赛门票" type="number" />
					</view>
				<!-- 第一名奖励 -->
				<view class="form-item">
					<text class="form-label">🥇 第一名奖励</text>
					<view class="rank-reward-row">
						<view class="rank-reward-col">
							<text class="reward-sub-label">积分</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankOneScore" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
						<view class="rank-reward-col">
							<text class="reward-sub-label">门票</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankOneTicket" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
					</view>
				</view>
				<!-- 第二名奖励 -->
				<view class="form-item">
					<text class="form-label">🥈 第二名奖励</text>
					<view class="rank-reward-row">
						<view class="rank-reward-col">
							<text class="reward-sub-label">积分</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankTwoScore" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
						<view class="rank-reward-col">
							<text class="reward-sub-label">门票</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankTwoTicket" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
					</view>
				</view>
				<!-- 第三名奖励 -->
				<view class="form-item">
					<text class="form-label">🥉 第三名奖励</text>
					<view class="rank-reward-row">
						<view class="rank-reward-col">
							<text class="reward-sub-label">积分</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankThreeScore" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
						<view class="rank-reward-col">
							<text class="reward-sub-label">门票</text>
							<input class="form-input" :class="{ 'is-readonly': !canEditRankRewards }" v-model="editingMatch.rankThreeTicket" placeholder="0" type="number" :disabled="!canEditRankRewards" />
						</view>
					</view>
				</view>
				</scroll-view>
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closePopup">取消</view>
					<view class="popup-btn confirm" @tap="saveMatch">保存</view>
				</view>
			</view>
		</uni-popup>

		<!-- 比赛类型选择弹窗 -->
		<uni-popup ref="typePickerPopup" type="bottom" background-color="#141414" border-radius="24rpx 24rpx 0 0">
			<view class="picker-popup">
				<view class="picker-header">
					<text class="picker-title">选择比赛类型</text>
				</view>
				<scroll-view class="picker-list" scroll-y>
					<view v-for="item in typeOptions" :key="item.id" class="picker-item"
						:class="{ active: pendingTypeId === item.id }" @tap="onTypeItemTap(item)">
						<text class="picker-text">{{ item.name }}</text>
						<text v-if="pendingTypeId === item.id" class="picker-check">✓</text>
					</view>
				</scroll-view>
				<view class="picker-btns">
					<view class="picker-btn cancel" @tap="closeTypePicker">取消</view>
					<view class="picker-btn confirm" @tap="confirmTypePicker">确认</view>
				</view>
			</view>
		</uni-popup>

		<!-- 比赛级别选择弹窗 -->
		<uni-popup ref="levelPickerPopup" type="bottom" background-color="#141414" border-radius="24rpx 24rpx 0 0">
			<view class="picker-popup">
				<view class="picker-header">
					<text class="picker-title">选择比赛级别</text>
				</view>
				<view v-if="levelLoading" class="picker-loading">加载中...</view>
				<scroll-view v-else class="picker-list" scroll-y>
					<view v-for="item in levelOptions" :key="item.id" class="picker-item"
						:class="{ active: pendingLevelId === (item.id) }" @tap="onLevelItemTap(item)">
						<text class="picker-text">{{ item.name || `级别${item.matchLevel}` }}</text>
						<text v-if="pendingLevelId === (item.id)" class="picker-check">✓</text>
					</view>
				</scroll-view>
				<view class="picker-btns">
					<view class="picker-btn cancel" @tap="closeLevelPicker">取消</view>
					<view class="picker-btn confirm" @tap="confirmLevelPicker">确认</view>
				</view>
			</view>
		</uni-popup>

		<!-- 店铺选择：仅点击「搜索」后请求 /store/manage-list?keyword= -->
		<uni-popup ref="storePickerPopup" type="bottom" background-color="#141414" border-radius="24rpx 24rpx 0 0">
			<view class="picker-popup">
				<view class="picker-header">
					<text class="picker-title">选择店铺</text>
				</view>
				<view class="picker-search-row">
					<input
						class="picker-search-input"
						v-model="storeSearchKeyword"
						placeholder="输入关键词后点击搜索"
						confirm-type="search"
						@confirm="onStoreSearch"
					/>
					<view class="picker-search-btn" @tap="onStoreSearch">搜索</view>
				</view>
				<view v-if="storeSearchLoading" class="picker-loading">搜索中...</view>
				<scroll-view v-else class="picker-list picker-list--store" scroll-y>
					<view v-if="!storePickerResults.length" class="picker-empty">
						{{ storePickerEmptyHint }}
					</view>
					<view
						v-for="item in storePickerResults"
						:key="item.id || item.storeId"
						class="picker-item picker-item--store"
						:class="{ active: isStoreItemSelected(item) }"
						@tap="onStoreItemTap(item)"
					>
						<view class="picker-item-main">
							<text class="picker-text">{{ item.name }}</text>
							<text v-if="item.address" class="picker-sub">{{ item.address }}</text>
						</view>
						<text v-if="isStoreItemSelected(item)" class="picker-check">✓</text>
					</view>
				</scroll-view>
				<view class="picker-btns">
					<view class="picker-btn cancel" @tap="closeStorePicker">取消</view>
					<view class="picker-btn confirm" @tap="confirmStorePicker">确认</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getAdminMatchList, saveMatch, endMatch, getAdminStores, getMatchRules } from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			editingMatch: {
				id: '',
				typeId: 1,
				typeName: '娱乐赛',
				matchName: '娱乐赛',
				storeId: 0,
				storeName: '默认店铺',
				deskCount	: 1,
				originChips: 30000,
				minChips: 1000,
				maxChips: 10000,
				preChips: 1000,
				firstHalfDuration: '20',
				secondHalfDuration: '10',
				userReliveCount: 0,
				mushReliveCount: 0,
				currentLevel: 1,
				currentLevelName: '级别1',
				joinAmount: 0,
				joinTicket: 0,
				rankOneScore: 0,
				rankTwoScore: 0,
				rankThreeScore: 0,
				rankOneTicket: 5,
				rankTwoTicket: 3,
				rankThreeTicket: 1
			},
			typeOptions: [
				{ 
					id: 1, 
					name: '娱乐赛', 
					originChips: 30000, 
					joinAmount: 80,
					joinTicket: 1,
					userReliveCount: 3, 
					mushReliveCount: 5, 
					rankOneScore: 10, 
					rankTwoScore: 5, 
					rankThreeScore: 2, 
					rankOneTicket: 3, 
					rankTwoTicket: 2, 
					rankThreeTicket: 1 
				},
				{ 
					id: 2, 
					name: '一命赛', 
					originChips: 50000, 
					joinAmount: 160,
					joinTicket: 2,
					userReliveCount: 0, 
					mushReliveCount: 3, 
					rankOneScore: 15, 
					rankTwoScore: 8, 
					rankThreeScore: 4, 
					rankOneTicket: 6, 
					rankTwoTicket: 4, 
					rankThreeTicket: 2 
				},
				{ 
					id: 3, 
					name: '大师赛', 
					originChips: 50000, 
					joinAmount: 240,
					joinTicket: 3,
					userReliveCount: 0, 
					mushReliveCount: 0, 
					rankOneScore: 20, 
					rankTwoScore: 10, 
					rankThreeScore: 5, 
					rankOneTicket: 9, 
					rankTwoTicket: 6, 
					rankThreeTicket: 3 
				},
				{ 
					id: 4, 
					name: '私人局', 
					originChips: 30000,
					userReliveCount: 0, 
					mushReliveCount: 0, 
					rankOneScore: 0, 
					rankTwoScore: 0, 
					rankThreeScore: 0, 
					rankOneTicket: 0, 
					rankTwoTicket: 0, 
					rankThreeTicket: 0, 
				}
			],
			levelOptions: [],
			levelLoading: false,
			pendingTypeId: '',
			pendingTypeName: '',
			pendingLevelId: '',
			pendingLevelName: '',
			storeSearchKeyword: '',
			/** 页面预加载的店铺全量列表（getAdminStores 无 keyword） */
			adminStoresPreload: [],
			adminStoresPreloadReady: false,
			adminStoresPreloadLoading: false,
			_storesPreloadPromise: null,
			/** 弹窗内当前展示的列表：打开时默认为预加载副本，搜索后为接口结果 */
			storePickerResults: [],
			storeSearchLoading: false,
			/** 是否已在本轮弹窗内点击过搜索（用于空态文案） */
			storePickerSearched: false,
			pendingStoreId: '',
			pendingStoreName: ''
		}
	},
	computed: {
		canEditRankRewards() {
			return this.editingMatch.typeId === 4
		},
		storePickerEmptyHint() {
			if (this.storePickerSearched) return '未找到相关店铺'
			if (this.adminStoresPreloadLoading) return '店铺列表加载中...'
			return '暂无店铺'
		}
	},
	onLoad() {
		this.fetch()
		this.fetchMatchRules()
		this.fetchAdminStoresPreload()
	},
	onShow() {
		// 每次显示页面时刷新比赛列表
		if (this.list.length) this.fetch()
	},
	methods: {
		async fetch() {
			this.loading = true
			const res = await getAdminMatchList()
			this.loading = false
			if (res?.result && res.object?.list) this.list = res.object.list
			else if (res?.result && Array.isArray(res.object)) this.list = res.object
		},
		async fetchMatchRules() {
			if (this.levelOptions.length) return
			this.levelLoading = true
			const res = await getMatchRules()
			this.levelLoading = false
			if (res?.result && res.object?.list) {
				this.levelOptions = res.object.list
			} else if (res?.result && Array.isArray(res.object)) {
				this.levelOptions = res.object
			}
		},
		/** 预加载店铺列表；多次调用共用一个进行中的请求；空结果也会标记 ready 避免重复打接口 */
		async fetchAdminStoresPreload() {
			if (this.adminStoresPreloadReady) return
			if (this._storesPreloadPromise) {
				await this._storesPreloadPromise
				return
			}
			this.adminStoresPreloadLoading = true
			this._storesPreloadPromise = getAdminStores()
				.then((res) => {
					let list = []
					if (res?.result && res.object?.list) list = res.object.list
					else if (res?.result && Array.isArray(res.object)) list = res.object
					this.adminStoresPreload = list
				})
				.finally(() => {
					this.adminStoresPreloadReady = true
					this.adminStoresPreloadLoading = false
					this._storesPreloadPromise = null
				})
			await this._storesPreloadPromise
		},
		getStatusText(status) {
			const map = { 'A': '进行中', 'P': '进行中', 'F': '已结束' }
			return map[status] || '未知'
		},
		getStatusClass(status) {
			const map = { 'A': 'ongoing', 'P': 'ongoing', 'F': 'ended' }
			return map[status] || ''
		},
		resetEditingMatch() {
			this.editingMatch = {
				id: '', typeId: 0, typeName: '', matchName: '', storeId: 0, storeName: '', deskCount: 1,
				originChips: 0, minChips: 0, maxChips: 0, preChips: 0, firstHalfDuration: '20', secondHalfDuration: '10',
				userReliveCount: 0, mushReliveCount: 0, currentLevel: 1, currentLevelName: '级别1',
				joinAmount: 0, joinTicket: 0, rankOneScore: 0, rankTwoScore: 0, rankThreeScore: 0, rankOneTicket: 0, rankTwoTicket: 0, rankThreeTicket: 0
			}
		},
		openCreatePopup() {
			this.resetEditingMatch()
			this.openEditPopup(this.editingMatch)
		},
		openEditPopup(item) {
			const levelOption = this.levelOptions.find(t => t.matchLevel === item.currentLevel)
			const typeOption = this.typeOptions.find(t => t.id === item.typeId)
			this.editingMatch = {
				id: item.id || '',
				typeId: item.type || 1,
				typeName: item.typeName || typeOption?.name || '',
				matchName: item.name || '',
				storeId: item.storeId || 0,
				storeName: item.storeName || '',
				deskCount: item.deskCount || 1,
				originChips: item.originChips || typeOption?.originChips,
				minChips: item.minChips || levelOption?.minChips,
				maxChips: item.maxChips || levelOption?.maxChips,
				preChips: item.preChips || levelOption?.preChips,
				levelDuration: item.levelDuration || levelOption?.duration,
				firstHalfDuration: item.firstHalfDuration || 20,
				secondHalfDuration: item.secondHalfDuration || 10,
				userReliveCount: item.userReliveCount || 0,
				mushReliveCount: item.mushReliveCount || 0,
				currentLevel: item.currentLevel || 1,
				currentLevelName: item.currentLevelName || `级别${item.currentLevel ?? 1}`,
				joinAmount: item.joinAmount || typeOption?.joinAmount || 0,
				joinTicket: item.joinTicket || typeOption?.joinTicket || 0,
				rankOneScore: item.rankOneScore || 0,
				rankTwoScore: item.rankTwoScore || 0,
				rankThreeScore: item.rankThreeScore || 0,
				rankOneTicket: item.rankOneTicket || 0,
				rankTwoTicket: item.rankTwoTicket || 0,
				rankThreeTicket: item.rankThreeTicket || 0
			}
			this.$refs.matchPopup?.open()
		},
		// 比赛类型选择
		openTypePicker() {
			this.pendingTypeId = this.editingMatch.typeId || ''
			this.pendingTypeName = this.editingMatch.typeName || ''
			this.$refs.typePickerPopup?.open()
		},
		onTypeItemTap(item) {
			this.pendingTypeId = item.id
			this.pendingTypeName = item.name
		},
		closeTypePicker() {
			this.$refs.typePickerPopup?.close()
		},
		confirmTypePicker() {
			this.editingMatch.typeId = this.pendingTypeId
			this.editingMatch.typeName = this.pendingTypeName
			const selectedOption = this.typeOptions.find(item => item.id === this.pendingTypeId)

			this.editingMatch.originChips = selectedOption?.originChips || 0
			this.editingMatch.joinAmount = selectedOption?.joinAmount || 0
			this.editingMatch.joinTicket = selectedOption?.joinTicket || 0
			this.editingMatch.userReliveCount = selectedOption?.userReliveCount || 0
			this.editingMatch.mushReliveCount = selectedOption?.mushReliveCount || 0
			this.editingMatch.rankOneScore = selectedOption?.rankOneScore || 0
			this.editingMatch.rankTwoScore = selectedOption?.rankTwoScore || 0
			this.editingMatch.rankThreeScore = selectedOption?.rankThreeScore || 0
			this.editingMatch.rankOneTicket = selectedOption?.rankOneTicket || 0
			this.editingMatch.rankTwoTicket = selectedOption?.rankTwoTicket || 0
			this.editingMatch.rankThreeTicket = selectedOption?.rankThreeTicket || 0
			this.$refs.typePickerPopup?.close()
		},
		// 比赛级别选择
		openLevelPicker() {
			this.pendingLevelId = this.editingMatch.currentLevel || ''
			this.pendingLevelName = this.editingMatch.currentLevelName || `级别${this.editingMatch.currentLevel}`
			this.$refs.levelPickerPopup?.open()
			// 如果数据还没加载完成，再次尝试加载
			if (!this.levelOptions.length && !this.levelLoading) {
				this.fetchMatchRules()
			}
		},
		onLevelItemTap(item) {
			this.pendingLevelId = item.id
			this.pendingLevelName = `级别${item.matchLevel}`
		},
		closeLevelPicker() {
			this.$refs.levelPickerPopup?.close()
		},
		confirmLevelPicker() {
			this.editingMatch.currentLevel = this.pendingLevelId
			this.editingMatch.currentLevelName = this.pendingLevelName
			this.$refs.levelPickerPopup?.close()
			// 根据选中的级别自动填充规则信息
			const selectedRule = this.levelOptions.find(item => item.id === this.pendingLevelId)
			if (selectedRule) {
				this.editingMatch.minChips = selectedRule.minChips || 0
				this.editingMatch.maxChips = selectedRule.maxChips || 0
				this.editingMatch.preChips = selectedRule.preChips || 0
				this.editingMatch.levelDuration = selectedRule.levelDuration || 0
			}
		},
		// 店铺选择：默认展示预加载列表；点击搜索再请求 keyword
		async openStorePicker() {
			this.pendingStoreId = this.editingMatch.storeId ?? ''
			this.pendingStoreName = this.editingMatch.storeName || ''
			this.storeSearchKeyword = ''
			this.storePickerSearched = false
			await this.fetchAdminStoresPreload()
			this.storePickerResults = this.adminStoresPreload.slice()
			this.$refs.storePickerPopup?.open()
		},
		async onStoreSearch() {
			const kw = (this.storeSearchKeyword || '').trim()
			if (!kw) {
				uni.showToast({ title: '请输入搜索关键词', icon: 'none' })
				return
			}
			this.storeSearchLoading = true
			const res = await getAdminStores({ keyword: kw })
			this.storeSearchLoading = false
			this.storePickerSearched = true
			let list = []
			if (res?.result && res.object?.list) {
				list = res.object.list
			} else if (res?.result && Array.isArray(res.object)) {
				list = res.object
			}
			this.storePickerResults = list
		},
		isStoreItemSelected(item) {
			const id = item.id ?? item.storeId
			return String(this.pendingStoreId ?? '') === String(id ?? '')
		},
		onStoreItemTap(item) {
			this.pendingStoreId = item.id ?? item.storeId
			this.pendingStoreName = item.name || ''
		},
		closeStorePicker() {
			this.$refs.storePickerPopup?.close()
		},
		confirmStorePicker() {
			this.editingMatch.storeId = this.pendingStoreId
			this.editingMatch.storeName = this.pendingStoreName
			this.$refs.storePickerPopup?.close()
		},
		closePopup() {
			this.$refs.matchPopup?.close()
		},
		async saveMatch() {
			if (!this.editingMatch.matchName) {
				uni.showToast({ title: '请输入比赛名称', icon: 'none' })
				return
			}
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await saveMatch(this.editingMatch)
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: '保存成功', icon: 'success' })
				this.closePopup()
				this.fetch()
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
			}
		},
		async endMatch(item) {
			const id = item.id || item.matchId
			if (!id) return
			uni.showModal({
				title: '确认结束',
				content: `确定要结束比赛「${item.matchName || item.name || ''}」吗？`,
				success: async (res) => {
					if (res.confirm) {
						uni.showLoading({ title: '处理中...', mask: true })
						const result = await endMatch(id)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已结束', icon: 'success' })
							this.fetch()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					}
				}
			})
		},
		goMatchDetail(item) {
			const id = item.id || item.matchId
			if (!id) return
			uni.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` })
		}
	}
}
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: #0a0a0a;
	color: #ffffff;
	padding: 24rpx;
}
.header-bar {
	display: flex;
	justify-content: flex-end;
	margin-bottom: 24rpx;
	.btn-add {
		padding: 16rpx 32rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 28rpx;
		font-weight: 500;
		border-radius: 12rpx;
	}
}
.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.35); }
.match-list .match-item {
	display: flex;
	flex-direction: column;
	background: #141414;
	border-radius: 12rpx;
	padding: 24rpx;
	margin-bottom: 16rpx;
	.match-info {
		width: 100%;
		margin-bottom: 20rpx;
		.info-row {
			display: flex;
			align-items: center;
			margin-bottom: 12rpx;
			&:last-child { margin-bottom: 0; }
		}
		.name { font-size: 32rpx; color: #ffffff; font-weight: 500; flex: 1; }
		.label { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
		.value { font-size: 26rpx; color: #ffffff; }
		.status {
			font-size: 24rpx;
			padding: 6rpx 20rpx;
			border-radius: 8rpx;
			&.ongoing { background: rgba(76, 175, 80, 0.15); color: #81c784; }
			&.ended { background: rgba(156, 163, 175, 0.2); color: #9ca3af; }
			&.cancelled { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
			&.waiting { background: rgba(255, 193, 7, 0.15); color: #ffc107; border: 1rpx solid rgba(255, 193, 7, 0.35); }
		}
	}
	.match-actions {
		display: flex;
		gap: 24rpx;
		width: 100%;
		.action-btn {
			flex: 1;
			padding: 16rpx 0;
			font-size: 28rpx;
			border-radius: 10rpx;
			text-align: center;
			&.edit { background: #333333; color: #ffffff; }
			&.end { background: #ef4444; color: #fff; }
			&.disabled { background: #1e1e1e; color: rgba(255, 255, 255, 0.35); }
		}
	}
}

.match-popup {
	padding: 40rpx 32rpx;
	width: 600rpx;
	max-height: 70vh;
	.popup-title { font-size: 34rpx; font-weight: 600; color: #ffffff; margin-bottom: 32rpx; text-align: center; }
	.popup-form {
		max-height: 50vh;
		.form-item { margin-bottom: 24rpx; }
		.form-label { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); margin-bottom: 12rpx; display: block; }
		.form-input {
			width: 100%;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			box-sizing: border-box;
			&.is-readonly {
				opacity: 0.75;
				background: #e8c4cf;
				color: rgba(255, 255, 255, 0.35);
			}
		}

		.rank-reward-row {
			display: flex;
			gap: 16rpx;

			.rank-reward-col {
				flex: 1;

				.reward-sub-label {
					display: block;
					font-size: 22rpx;
					color: rgba(255, 255, 255, 0.35);
					margin-bottom: 8rpx;
					padding-left: 4rpx;
				}
			}
		}
		.form-select {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			box-sizing: border-box;
			.placeholder { color: rgba(255, 255, 255, 0.35); }
			.arrow { color: rgba(255, 255, 255, 0.5); font-size: 24rpx; }
		}
	}
	.popup-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 32rpx;
		.popup-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}

.picker-popup {
	padding: 32rpx;
	.picker-header {
		margin-bottom: 24rpx;
		.picker-title {
			font-size: 32rpx;
			font-weight: 600;
			color: #ffffff;
		}
	}
	.picker-search-row {
		display: flex;
		align-items: center;
		gap: 16rpx;
		margin-bottom: 20rpx;
	}
	.picker-search-input {
		flex: 1;
		height: 72rpx;
		padding: 0 24rpx;
		background: #1e1e1e;
		border-radius: 12rpx;
		border: 1rpx solid #333333;
		font-size: 28rpx;
		color: #ffffff;
		box-sizing: border-box;
	}
	.picker-search-btn {
		flex-shrink: 0;
		padding: 0 28rpx;
		height: 72rpx;
		line-height: 72rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 28rpx;
		border-radius: 12rpx;
	}
	.picker-loading {
		text-align: center;
		padding: 48rpx;
		color: rgba(255, 255, 255, 0.35);
		font-size: 28rpx;
	}
	.picker-list {
		max-height: 500rpx;
		&.picker-list--store {
			max-height: 38vh;
		}
		.picker-empty {
			text-align: center;
			padding: 48rpx 24rpx;
			font-size: 28rpx;
			color: rgba(255, 255, 255, 0.5);
		}
		.picker-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 28rpx 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			margin-bottom: 16rpx;
			&.active {
				background: rgba(76, 175, 80, 0.15);
				border: 2rpx solid #81c784;
			}
			.picker-text { font-size: 28rpx; color: #ffffff; }
			.picker-check { color: #81c784; font-size: 28rpx; font-weight: 600; flex-shrink: 0; margin-left: 16rpx; }
		}
		.picker-item--store {
			align-items: flex-start;
			.picker-item-main {
				flex: 1;
				min-width: 0;
				display: flex;
				flex-direction: column;
				gap: 8rpx;
			}
			.picker-sub {
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.5);
				line-height: 1.35;
				word-break: break-all;
			}
		}
	}
	.picker-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 32rpx;
		.picker-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}
</style>
