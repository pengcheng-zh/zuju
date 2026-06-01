<template>
	<view class="page">
		<!-- 搜索框 -->
		<view class="search-bar">
			<input 
				class="search-input" 
				v-model="keyword" 
				placeholder="搜索用户名称或ID" 
				@confirm="onSearch"
			/>
			<view class="search-btn" @tap="onSearch">搜索</view>
		</view>

		<view v-if="loading && !list.length" class="loading">加载中...</view>
		<scroll-view
			v-else
			class="user-list-scroll"
			scroll-y
			:style="{ height: scrollViewHeightPx + 'px' }"
			:lower-threshold="120"
			@scrolltolower="loadMore"
		>
			<view v-if="!list.length" class="empty">{{ keyword ? '未找到匹配用户' : '暂无用户' }}</view>
			<view v-else class="user-list">
		<view v-for="item in list" :key="item.id" class="user-item">
			<!-- 用户信息头部 -->
			<view class="user-header">
				<image class="avatar" :src="item.avatar || '/static/logo.png'" mode="aspectFill" />
				<view class="user-info">
					<view class="name">{{ item.username || '--' }}</view>
					<view class="user-meta-row">
						<text class="user-id">ID: {{ item.userNo || '--' }}</text>
						<text class="user-origin-score">基础分：{{ item.originScore != null ? item.originScore : '--' }}</text>
					</view>
				</view>
			</view>
			<!-- 操作按钮行 -->
			<view class="action-row">
				<view class="action-item gift" @tap="openGiftPopup(item, 'gift')">
					<text class="action-icon">＋</text>
					<text class="action-label">赠送</text>
				</view>
				<view class="action-item deduct" @tap="openGiftPopup(item, 'deduct')">
					<text class="action-icon">－</text>
					<text class="action-label">扣除</text>
				</view>
				<view v-if="isPlatformAdmin" class="action-item score" @tap="openScorePopup(item)">
					<text class="action-icon">分</text>
					<text class="action-label">积分</text>
				</view>
				<view v-if="isPlatformAdmin" class="action-item honor" @tap="goUserHonor(item)">
					<text class="action-icon">★</text>
					<text class="action-label">荣誉</text>
				</view>
			</view>
				<!-- 店铺余额列表 -->
				<view class="store-list" v-if="item.balanceList && item.balanceList.length">
					<view class="store-row" v-for="store in item.balanceList" :key="store.storeId">
						<view class="store-info">
							<text class="store-name">{{ store.storeName || '--' }}</text>
							<view class="balance-info">
								<text class="balance">余额: ¥{{ store.balance || 0 }}</text>
								<text class="ticket">门票: {{ store.ticket || 0 }}张</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			</view>
			<view v-if="list.length && loadingMore" class="load-more-tip">加载中...</view>
			<view v-else-if="list.length && !listHasMore" class="load-more-tip muted">没有更多了</view>
		</scroll-view>

	<!-- 赠送弹窗 -->
	<uni-popup ref="giftPopup" type="center" background-color="#141414" border-radius="16rpx">
		<view class="gift-popup">
			<view class="popup-title" :class="popupMode === 'deduct' ? 'deduct-title' : ''">
				{{ popupMode === 'deduct' ? '扣除' : '赠送' }}
			</view>
			<view class="popup-user-info">
				<text class="popup-user-label">用户：</text>
				<text class="popup-user-name">{{ giftUser.username || '--' }}</text>
			</view>

			<!-- 选择店铺：点击后在底部弹窗中选择（样式对齐 store-manage 店铺相关弹层） -->
			<view class="popup-field">
				<text class="field-label">选择店铺</text>
				<view class="select-trigger" @tap="openStorePicker">
					<text class="select-value">{{ giftStore.storeName || '请选择店铺' }}</text>
					<text class="select-arrow">▼</text>
				</view>
			</view>

			<!-- 选择类型 -->
			<view class="popup-field">
				<text class="field-label">{{ popupMode === 'deduct' ? '扣除类型' : '赠送类型' }}</text>
				<view class="type-options">
					<view class="type-option" :class="{ active: giftType === 'money' }" @tap="giftType = 'money'">
						{{ popupMode === 'deduct' ? '扣余额' : '赠金额' }}
					</view>
					<view class="type-option ticket-type" :class="{ active: giftType === 'ticket' }" @tap="giftType = 'ticket'">
						{{ popupMode === 'deduct' ? '扣门票' : '赠门票' }}
					</view>
				</view>
			</view>

			<!-- 输入数量 -->
			<view class="popup-field">
				<text class="field-label">{{ giftType === 'money' ? '金额（元）' : '票数（张）' }}</text>
				<input 
					class="input-field" 
					v-model="giftAmount" 
					:placeholder="giftType === 'money' ? (popupMode === 'deduct' ? '请输入扣除金额' : '请输入赠送金额') : (popupMode === 'deduct' ? '请输入扣除票数' : '请输入赠送票数')" 
					type="number" 
				/>
			</view>

			<view class="popup-btns">
				<view class="popup-btn cancel" @tap="closeGiftPopup">取消</view>
				<view class="popup-btn confirm" :class="popupMode === 'deduct' ? 'deduct' : ''" @tap="confirmGift">
					{{ popupMode === 'deduct' ? '确认扣除' : '确认赠送' }}
				</view>
			</view>
		</view>
	</uni-popup>

	<!-- 用户基础分 -->
	<uni-popup ref="scorePopup" type="center" background-color="#141414" border-radius="16rpx">
		<view class="gift-popup score-popup">
			<view class="popup-title">用户基础分</view>
			<view class="popup-user-info">
				<text class="popup-user-label">用户：</text>
				<text class="popup-user-name">{{ scoreUser.username || '--' }}</text>
			</view>
			<view class="popup-field">
				<text class="field-label">当前基础分</text>
				<view class="score-current">{{ scoreDisplayCurrent }}</view>
			</view>
			<view class="popup-field">
				<text class="field-label">设置为（保存后生效）</text>
				<input
					class="input-field"
					v-model="scoreInput"
					placeholder="请输入基础分"
					type="digit"
				/>
			</view>
			<view class="popup-btns">
				<view class="popup-btn cancel" @tap="closeScorePopup">取消</view>
				<view class="popup-btn confirm" @tap="confirmScore">保存</view>
			</view>
		</view>
	</uni-popup>

	<!-- 选择店铺底部弹窗（与 store-manage / match-list picker 一致） -->
	<uni-popup ref="storePickerPopup" type="bottom" background-color="#141414" border-radius="24rpx 24rpx 0 0">
		<view class="store-picker-popup">
			<view class="picker-header">
				<text class="picker-title">选择店铺</text>
			</view>
			<view class="picker-search-row">
				<input
					class="picker-search-input picker-search-input--full"
					v-model="storePickerKeyword"
					placeholder="搜索店铺名称或地址"
				/>
			</view>
			<scroll-view class="picker-list picker-list--store" scroll-y>
				<view v-if="!filteredStoresForPicker.length" class="picker-empty">
					{{ storeList.length ? '无匹配店铺' : '暂无店铺' }}
				</view>
				<view
					v-for="store in filteredStoresForPicker"
					:key="store.id"
					class="picker-item picker-item--store"
					:class="{ active: isPendingGiftStore(store) }"
					@tap="onStorePickerItemTap(store)"
				>
					<view class="picker-item-main">
						<text class="picker-text">{{ store.name || '--' }}</text>
						<text v-if="store.address" class="picker-sub">{{ store.address }}</text>
					</view>
					<text v-if="isPendingGiftStore(store)" class="picker-check">✓</text>
				</view>
			</scroll-view>
			<view class="picker-btns">
				<view class="picker-btn cancel" @tap="closeStorePicker">取消</view>
				<view class="picker-btn confirm" @tap="confirmStorePicker">确定</view>
			</view>
		</view>
	</uni-popup>
	</view>
</template>

<script>
import {
	getUserInfo,
	getAdminUserList,
	getAdminSimpleStores,
	giftBalance,
	giftTicket,
	deductBalance,
	deductTicket,
	setAdminUserBaseScore
} from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			listPage: 1,
			pageSize: 15,
			listHasMore: true,
			loadingMore: false,
			keyword: '',
			storeList: [],
			popupMode: 'gift',
			giftType: 'money',
			giftUser: {},
			giftStore: {},
			/** 底部店铺弹窗内待确认的选项 */
			pendingGiftStore: { storeId: '', storeName: '' },
			storePickerKeyword: '',
			giftAmount: '',
			scoreUser: {},
			scoreCurrent: null,
			scoreInput: '',
			currentUserInfo: {},
			/** 小程序 scroll-view 须明确高度，flex:1 在真机易只显示一半 */
			scrollViewHeightPx: 500
		}
	},
	computed: {
		/** 与「我的」页一致：roleId === 1 为平台管理员 */
		isPlatformAdmin() {
			return Number(this.currentUserInfo?.roleId) === 1
		},
		scoreDisplayCurrent() {
			const v = this.scoreCurrent
			if (v === null || v === undefined || v === '') return '--'
			return String(v)
		},
		/** 店铺弹窗内本地过滤（数据来自 fetchStores / getAdminSimpleStores） */
		filteredStoresForPicker() {
			const kw = (this.storePickerKeyword || '').trim().toLowerCase()
			const list = this.storeList || []
			if (!kw) return list
			return list.filter((s) => {
				const name = (s.name || '').toLowerCase()
				const addr = (s.address || '').toLowerCase()
				const idStr = String(s.id ?? '')
				return name.includes(kw) || addr.includes(kw) || idStr.includes(kw)
			})
		}
	},
	onLoad() {
		this.currentUserInfo = uni.getStorageSync('userInfo') || {}
		this.refreshCurrentUserRole()
		this.fetch('', false)
		this.fetchStores()
	},
	onReady() {
		this.calcScrollHeight()
	},
	methods: {
		calcScrollHeight() {
			try {
				const sys = uni.getSystemInfoSync()
				const winH = sys.windowHeight || sys.screenHeight || 667
				const winW = sys.windowWidth || 375
				const rpx2px = (r) => (r / 750) * winW
				// 页面 padding 顶 + 搜索栏 + 搜索区下边距 + 少量余量
				const header = rpx2px(24 + 72 + 24 + 24)
				const bottom = rpx2px(24) + (Number(sys.safeAreaInsets?.bottom) || 0)
				this.scrollViewHeightPx = Math.max(220, Math.floor(winH - header - bottom))
			} catch (e) {
				this.scrollViewHeightPx = 500
			}
		},
		async refreshCurrentUserRole() {
			const res = await getUserInfo()
			if (res?.result && res.object) {
				this.currentUserInfo = res.object
				uni.setStorageSync('userInfo', res.object)
			}
		},
		onSearch() {
			this.fetch(this.keyword.trim(), false)
		},
		loadMore() {
			if (!this.listHasMore || this.loadingMore || this.loading) return
			this.fetch(this.keyword.trim(), true)
		},
		async fetch(keyword = '', append = false) {
			const kw = keyword !== undefined && keyword !== null ? String(keyword) : this.keyword
			if (append) {
				if (!this.listHasMore || this.loadingMore) return
				this.loadingMore = true
			} else {
				this.loading = true
				this.listPage = 1
				this.listHasMore = true
			}
			const page = append ? this.listPage : 1
			const res = await getAdminUserList({ keyword: kw, page, limit: this.pageSize })
			if (append) this.loadingMore = false
			else this.loading = false

			if (!res?.result) {
				if (!append) {
					this.list = []
					this.listHasMore = false
				}
				return
			}
			const obj = res.object
			let rows = []
			if (obj && Array.isArray(obj.list)) rows = obj.list
			else if (Array.isArray(obj)) rows = obj

			if (append) {
				this.list = [...this.list, ...rows]
				this.listPage += 1
			} else {
				this.list = rows
				this.listPage = 2
			}
			this.listHasMore = rows.length >= this.pageSize
		},
		async fetchStores() {
			const res = await getAdminSimpleStores()
			if (res?.result) {
				const data = res.object
				this.storeList = Array.isArray(data) ? data : (data?.list || [])
			}
		},
		goUserHonor(user) {
			if (!this.isPlatformAdmin) return
			const avatar = encodeURIComponent(user.avatar || '')
			const name = encodeURIComponent(user.username || '')
			uni.navigateTo({
				url: `/pages/mine/admin/user-honor/user-honor?userId=${user.id}&userName=${name}&userNo=${user.userNo || ''}&userAvatar=${avatar}`
			})
		},
		openGiftPopup(user, mode = 'gift') {
			this.giftUser = user
			this.popupMode = mode
			this.giftStore = {}
			this.giftType = 'money'
			this.giftAmount = ''
			this.$refs.giftPopup?.open()
		},
		openStorePicker() {
			this.storePickerKeyword = ''
			this.pendingGiftStore = {
				storeId: this.giftStore.storeId || '',
				storeName: this.giftStore.storeName || ''
			}
			this.$refs.storePickerPopup?.open()
		},
		onStorePickerItemTap(store) {
			this.pendingGiftStore = {
				storeId: store.id,
				storeName: store.name || ''
			}
		},
		isPendingGiftStore(store) {
			return String(this.pendingGiftStore.storeId || '') === String(store.id || '')
		},
		closeStorePicker() {
			this.$refs.storePickerPopup?.close()
		},
		confirmStorePicker() {
			if (!this.pendingGiftStore.storeId) {
				uni.showToast({ title: '请选择店铺', icon: 'none' })
				return
			}
			this.giftStore = {
				storeId: this.pendingGiftStore.storeId,
				storeName: this.pendingGiftStore.storeName
			}
			this.closeStorePicker()
		},
		closeGiftPopup() {
			this.$refs.giftPopup?.close()
		},
		openScorePopup(user) {
			if (!this.isPlatformAdmin) return
			this.scoreUser = user || {}
			const v = user?.originScore
			this.scoreCurrent = v !== undefined && v !== null ? v : null
			this.scoreInput =
				this.scoreCurrent !== null && this.scoreCurrent !== '' ? String(this.scoreCurrent) : ''
			this.$refs.scorePopup?.open()
		},
		closeScorePopup() {
			this.$refs.scorePopup?.close()
		},
		async confirmScore() {
			if (!this.scoreUser?.id) return
			const raw = String(this.scoreInput ?? '').trim()
			if (raw === '') {
				uni.showToast({ title: '请输入基础分', icon: 'none' })
				return
			}
			const num = Number(raw)
			if (Number.isNaN(num)) {
				uni.showToast({ title: '请输入有效数字', icon: 'none' })
				return
			}
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await setAdminUserBaseScore({ userId: this.scoreUser.id, score: num })
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: '已保存', icon: 'success' })
				this.closeScorePopup()
				this.fetch(this.keyword.trim(), false)
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
			}
		},
		async confirmGift() {
			if (!this.giftStore?.storeId) {
				uni.showToast({ title: '请选择店铺', icon: 'none' })
				return
			}
			const amount = Number(this.giftAmount)
			if (!amount || amount <= 0) {
				uni.showToast({ title: '请输入有效数量', icon: 'none' })
				return
			}
			const isDeduct = this.popupMode === 'deduct'
			uni.showLoading({ title: '处理中...', mask: true })
			let res
			const payload = { userId: this.giftUser.id, storeId: this.giftStore.storeId }
			if (this.giftType === 'money') {
				res = isDeduct
					? await deductBalance({ ...payload, amount })
					: await giftBalance({ ...payload, amount })
			} else {
				res = isDeduct
					? await deductTicket({ ...payload, ticket: amount })
					: await giftTicket({ ...payload, ticket: amount })
			}
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: isDeduct ? '扣除成功' : '赠送成功', icon: 'success' })
				this.closeGiftPopup()
				this.fetch(this.keyword.trim(), false)
			} else {
				uni.showToast({ title: res?.message || '赠送失败', icon: 'none' })
			}
		}
	}
}
</script>

<style lang="scss" scoped>
.page {
	height: 100vh;
	min-height: 100vh;
	background: #0a0a0a;
	color: #ffffff;
	padding: 24rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}
.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.35); }

.user-list-scroll {
	flex-shrink: 0;
	width: 100%;
	box-sizing: border-box;
}
.load-more-tip {
	text-align: center;
	padding: 24rpx 0 48rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.5);
	&.muted {
		color: #9a7a8a;
	}
}

.search-bar {
	flex-shrink: 0;
	display: flex;
	gap: 16rpx;
	margin-bottom: 24rpx;

	.search-input {
		flex: 1;
		height: 72rpx;
		padding: 0 24rpx;
		background: #141414;
		border-radius: 12rpx;
		color: #ffffff;
		font-size: 28rpx;
	}

	.search-btn {
		padding: 0 32rpx;
		height: 72rpx;
		line-height: 72rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 28rpx;
		border-radius: 12rpx;
	}
}

.user-list .user-item {
	background: #141414;
	border-radius: 12rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;

	.user-header {
		display: flex;
		align-items: center;
		padding-bottom: 20rpx;
		border-bottom: 1rpx solid #333333;
		margin-bottom: 16rpx;

		.avatar {
			width: 80rpx;
			height: 80rpx;
			border-radius: 50%;
			margin-right: 20rpx;
		}
		.user-info {
			flex: 1;
			.name {
				font-size: 32rpx;
				font-weight: 500;
				color: #ffffff;
				margin-bottom: 6rpx;
			}
			.user-meta-row {
				display: flex;
				flex-direction: row;
				align-items: center;
				flex-wrap: wrap;
				gap: 20rpx 24rpx;
				margin-top: 4rpx;
			}
			.user-id {
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.5);
			}
			.user-origin-score {
				font-size: 24rpx;
				color: #b45309;
			}
		}
	}

	.action-row {
		display: flex;
		gap: 0;
		margin-top: 16rpx;
		border-top: 1rpx solid #333333;
		padding-top: 16rpx;

		.action-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 6rpx;
			padding: 14rpx 0;
			border-radius: 10rpx;

			.action-icon {
				font-size: 32rpx;
				font-weight: 700;
				line-height: 1;
			}
			.action-label {
				font-size: 22rpx;
				font-weight: 500;
			}

			&.gift {
				.action-icon, .action-label { color: #81c784; }
				background: rgba(34, 197, 94, 0.08);
			}
			&.deduct {
				.action-icon, .action-label { color: #ef4444; }
				background: rgba(239, 68, 68, 0.08);
				margin: 0 8rpx;
			}
			&.score {
				.action-icon, .action-label { color: #d97706; }
				background: rgba(234, 179, 8, 0.12);
				margin: 0 4rpx;
			}
			&.honor {
				.action-icon, .action-label { color: #a855f7; }
				background: rgba(168, 85, 247, 0.08);
			}
		}
	}

	.store-list {
		.store-row {
			padding: 16rpx 0;
			border-bottom: 1rpx solid #333333;
			&:last-child { border-bottom: none; }

			.store-info {
				.store-name {
					font-size: 28rpx;
					color: #ffffff;
					margin-bottom: 8rpx;
					display: block;
				}
				.balance-info {
					display: flex;
					gap: 24rpx;
					.balance {
						font-size: 24rpx;
						color: #81c784;
					}
					.ticket {
						font-size: 24rpx;
						color: #eab308;
					}
				}
			}
		}
	}
}

.gift-popup {
	padding: 40rpx 32rpx;
	width: 580rpx;

	.popup-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #ffffff;
		text-align: center;
		margin-bottom: 20rpx;
	}

	.popup-user-info {
		display: flex;
		align-items: center;
		padding: 16rpx 20rpx;
		background: #1e1e1e;
		border-radius: 10rpx;
		margin-bottom: 24rpx;

		.popup-user-label {
			font-size: 26rpx;
			color: rgba(255, 255, 255, 0.5);
		}
		.popup-user-name {
			font-size: 28rpx;
			color: #ffffff;
			font-weight: 500;
		}
	}

	.popup-field {
		margin-bottom: 24rpx;

		.field-label {
			font-size: 26rpx;
			color: rgba(255, 255, 255, 0.5);
			margin-bottom: 12rpx;
			display: block;
		}

		.select-trigger {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			border: 1rpx solid #333333;

			.select-value {
				font-size: 28rpx;
				color: #5a2040;
			}
			.select-arrow {
				font-size: 22rpx;
				color: rgba(255, 255, 255, 0.35);
			}
		}

		.type-options {
			display: flex;
			gap: 16rpx;

			.type-option {
				flex: 1;
				height: 72rpx;
				line-height: 72rpx;
				text-align: center;
				font-size: 28rpx;
				border-radius: 10rpx;
				background: #1e1e1e;
				color: rgba(255, 255, 255, 0.5);
				border: 1rpx solid #333333;
				&.active {
					background: rgba(76, 175, 80, 0.15);
					color: #81c784;
					border-color: #81c784;
				}
				&.ticket-type.active {
					background: rgba(234, 179, 8, 0.15);
					color: #eab308;
					border-color: #eab308;
				}
			}
		}

		.input-field {
			width: 100%;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			box-sizing: border-box;
		}
	}

	.popup-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 8rpx;

		.popup-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel {
				background: #333333;
				color: rgba(255, 255, 255, 0.45);
			}
			&.confirm {
				background: #2e7d32;
				color: #fff;
				font-weight: 600;
			}
			&.confirm.deduct {
				background: #ef4444;
			}
		}
	}

	.score-current {
		height: 80rpx;
		line-height: 80rpx;
		padding: 0 24rpx;
		background: rgba(234, 179, 8, 0.12);
		border-radius: 12rpx;
		font-size: 32rpx;
		font-weight: 600;
		color: #b45309;
	}
}

/* 底部店铺选择（与 store-manage / match-list 弹层一致） */
.store-picker-popup {
	padding: 32rpx;
	padding-bottom: calc(24rpx + env(safe-area-inset-bottom));

	.picker-header {
		margin-bottom: 20rpx;
		.picker-title {
			font-size: 32rpx;
			font-weight: 600;
			color: #ffffff;
			text-align: center;
		}
	}

	.picker-search-row {
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
	}
	.picker-search-input {
		height: 72rpx;
		padding: 0 24rpx;
		background: #1e1e1e;
		border-radius: 12rpx;
		border: 1rpx solid #333333;
		font-size: 28rpx;
		color: #ffffff;
		box-sizing: border-box;
		&.picker-search-input--full {
			width: 100%;
		}
	}

	.picker-list {
		max-height: 38vh;
		.picker-empty {
			text-align: center;
			padding: 48rpx 24rpx;
			font-size: 28rpx;
			color: rgba(255, 255, 255, 0.5);
		}
		.picker-item {
			display: flex;
			align-items: flex-start;
			justify-content: space-between;
			padding: 28rpx 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			margin-bottom: 16rpx;
			&.active {
				background: rgba(76, 175, 80, 0.15);
				border: 2rpx solid #81c784;
			}
			.picker-text {
				font-size: 28rpx;
				color: #ffffff;
			}
			.picker-check {
				color: #81c784;
				font-size: 28rpx;
				font-weight: 600;
				flex-shrink: 0;
				margin-left: 16rpx;
			}
		}
		.picker-item--store .picker-item-main {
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

	.picker-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 24rpx;
		.picker-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel {
				background: #333333;
				color: rgba(255, 255, 255, 0.45);
			}
			&.confirm {
				background: #2e7d32;
				color: #fff;
				font-weight: 600;
			}
		}
	}
}
</style>
