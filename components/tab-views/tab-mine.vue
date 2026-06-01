<template>
	<view class="mine-page tab-view-root" v-show="active">
		<view class="user-info-card">
			<view class="user-top-icons">
				<view class="icon-btn icon-setting" @tap="goSettings" title="设置" />
				<view v-if="userInfo && (userInfo.roleId == 1 || userInfo.roleId == 2)" class="icon-btn icon-admin" @tap="goAdmin" title="管理员入口" />
				<view class="icon-btn icon-stealth-wrap" :class="{ 'is-stealth': userInfo && userInfo.stealth == 'A' }" @tap="toggleStealth" :title="userInfo && userInfo.isStealth ? '显示在线' : '隐身'">
					<view class="icon-stealth" />
					<view v-if="userInfo && userInfo.stealth == 'A'" class="stealth-line" />
				</view>
			</view>
			<view class="user-avatar">
				<image :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill" />
			</view>
			<view class="user-name">{{ userInfo.username || '--' }}</view>
			<view class="user-level">ID: {{ userInfo.userNo || '--' }}</view>
		</view>
		<view class="stats-card">
			<view class="stat"><text class="num">{{ userInfo.joinMatchCount }}</text><text class="label">总对局数</text></view>
			<view class="stat"><text class="num">{{ userInfo.winnerCount }}</text><text class="label">获胜次数</text></view>
			<view class="stat"><text class="num">{{ userInfo.winnerRate }}%</text><text class="label">胜率</text></view>
			<view class="stat"><text class="num">{{ userInfo.enterFinalCount }}</text><text class="label">奖励圈</text></view>
		</view>
		<view class="asset-section">
			<view class="asset-section-title">我的资产</view>
			<view class="asset-section-border">
				<view class="asset-recharge-row">
					<view class="asset-recharge-btn" @tap="openRechargePopup">充值</view>
				</view>
				<view v-if="userInfo && userInfo.balanceList && userInfo.balanceList.length" class="asset-list">
					<view v-for="item in userInfo.balanceList" :key="item.storeId" class="asset-item" @tap="goConsumeRecord(item)">
						<text class="store-name">{{ item.storeName }}</text>
						<view class="asset-rows">
							<view class="asset-cell">
								<text class="asset-label">余额</text>
								<text class="asset-value">{{ item.balance ?? 0 }}元</text>
							</view>
							<view class="asset-cell">
								<text class="asset-label">门票</text>
								<text class="asset-value">{{ item.ticket ?? 0 }}张</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<uni-popup ref="rechargePopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="recharge-popup">
				<view class="recharge-popup-title">选择店铺</view>
				<scroll-view scroll-y class="recharge-popup-list">
					<view
						v-for="item in rechargeStoreList"
						:key="item.id"
						class="recharge-popup-item"
						:class="{ active: selectedStoreId === item.id }"
						@tap="selectedStoreId = item.id"
					>
						<view class="recharge-store-info">
							<text class="recharge-store-title">{{ item.name }}</text>
							<text class="recharge-store-address">{{ item.address }}</text>
						</view>
						<text v-if="selectedStoreId === (item.id)" class="recharge-popup-check">✓</text>
					</view>
				</scroll-view>
				<view v-if="!rechargeStoreList.length && !rechargeListLoading" class="recharge-popup-empty">暂无店铺</view>
				<view v-if="rechargeListLoading" class="recharge-popup-loading">加载中...</view>
				<view class="recharge-popup-actions">
					<view class="recharge-popup-btn cancel" @tap="closeRechargePopup">取消</view>
					<view class="recharge-popup-btn confirm" @tap="confirmRecharge">确认充值</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getUserInfo, getStoreListForRecharge, toggleStealth } from '@/utils/api.js'

export default {
	name: 'TabMine',
	props: { active: { type: Boolean, default: false } },
	data() {
		return {
			userInfo: {},
			rechargeStoreList: [],
			rechargeListLoading: false,
			selectedStoreId: null,
		}
	},
	watch: {
		active(v) {
			if (v) {
				this.syncUserInfo()
			}
		}
	},
	mounted() {
		this.syncUserInfo()
	},
	methods: {
		async syncUserInfo() {
			const res = await getUserInfo()
			if (res?.result && res.object) {
				this.userInfo = res.object
				uni.setStorageSync('userInfo', res.object)
			}
			this.checkAdmin()
		},
		goSettings() {
			uni.navigateTo({ url: '/pages/mine/settings/settings' })
		},
		async toggleStealth() {
			const res = await toggleStealth()
			if (res?.result) {
				await this.syncUserInfo()
				const isHidden = this.userInfo.stealth === 'A'
				uni.showToast({ title: isHidden ? '已隐身' : '已显示在线', icon: 'none' })
			} else {
				uni.showToast({ title: res?.message || '操作失败', icon: 'none' })
			}
		},
		checkAdmin() {
			this.isAdmin = !!(this.userInfo.roleId == 1)
		},
		openRechargePopup() {
			this.selectedStoreId = null
			this.$refs.rechargePopup?.open()
			this.fetchRechargeStoreList()
		},
		closeRechargePopup() {
			this.$refs.rechargePopup?.close()
		},
		async fetchRechargeStoreList() {
			this.rechargeListLoading = true
			const res = await getStoreListForRecharge()
			this.rechargeListLoading = false
			if (res?.result && res.object?.list) this.rechargeStoreList = res.object.list
			else this.rechargeStoreList = []
		},
		confirmRecharge() {
			if (!this.selectedStoreId) {
				uni.showToast({ title: '请选择店铺', icon: 'none' })
				return
			}
			this.closeRechargePopup()
			const url = '/pages/mine/recharge/recharge?storeId=' + encodeURIComponent(this.selectedStoreId)
			uni.navigateTo({ url })
		},
		goConsumeRecord(item) {
			const storeId = item?.id || ''
			const storeName = item?.name || ''
			let url = '/pages/mine/consume-record/consume-record'
			if (storeId) url += '?storeId=' + encodeURIComponent(storeId)
			if (storeName) url += (storeId ? '&' : '?') + 'storeName=' + encodeURIComponent(storeName)
			uni.navigateTo({ url })
		},
		goAdmin() {
			uni.navigateTo({ url: '/pages/mine/admin/admin' })
		}
	}
}
</script>

<style lang="scss" scoped>
.mine-page {
	height: 100%;
	min-height: 0;
	box-sizing: border-box;
	background: #0a0a0a;
	color: rgba(255, 255, 255, 0.92);
	padding: 24rpx 24rpx calc(360rpx + env(safe-area-inset-bottom));
}
.stats-card {
	display: flex;
	justify-content: space-between;
	background: #141414;
	border: 1rpx solid rgba(76, 175, 80, 0.25);
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 32rpx;
	.stat {
		text-align: center;
		.num {
			display: block;
			font-size: 36rpx;
			color: #81c784;
		}
		.label {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.5);
		}
	}
}
.user-info-card {
	background: #141414;
	border: 1rpx solid rgba(76, 175, 80, 0.25);
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	text-align: center;
	.user-top-icons {
		display: flex; justify-content: center; align-items: center; gap: 48rpx; margin-bottom: 24rpx;
		.icon-btn {
			width: 56rpx; height: 56rpx; background-size: contain; background-position: center; background-repeat: no-repeat;
				&.icon-setting { background-image: url('@/static/icons/icon-setting.png'); }
			&.icon-admin { background-image: url('@/static/icons/icon-admin.png'); }
			&.icon-stealth-wrap {
				position: relative; border-radius: 50%; border: 2rpx solid rgba(224, 224, 224, 0.8); box-sizing: border-box;
				.icon-stealth {
					position: absolute; left: 50%; top: 50%; width: 36rpx; height: 36rpx; margin: -18rpx 0 0 -18rpx;
					background: url('@/static/icons/icon-eye.png') no-repeat center / contain;
				}
				.stealth-line {
					position: absolute; left: 4rpx; right: 4rpx; top: 50%; height: 2rpx; background: #e53935;
					transform: rotate(-45deg);
				}
				&.is-stealth { border-color: rgba(136, 136, 136, 0.6); }
			}
		}
	}
	.user-avatar {
		width: 120rpx; height: 120rpx; margin: 0 auto 16rpx; border-radius: 50%; overflow: hidden; background: #2e2e2e;
		image { width: 100%; height: 100%; }
	}
	.user-name { font-size: 38rpx; font-weight: bold; color: #fff; margin-bottom: 8rpx; }
	.user-level { font-size: 24rpx; color: rgba(255, 255, 255, 0.5); }
}
.asset-section {
	margin-bottom: 32rpx;
	.asset-section-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #fff;
		margin-bottom: 16rpx;
		padding-left: 4rpx;
	}
	.asset-section-border {
		border: 2rpx solid rgba(76, 175, 80, 0.35);
		border-radius: 16rpx;
		padding: 24rpx;
		background: rgba(76, 175, 80, 0.06);
	}
	.asset-recharge-row {
		display: flex;
		justify-content: center;
		margin-bottom: 20rpx;
		.asset-recharge-btn {
			padding: 16rpx 48rpx;
			font-size: 28rpx;
			color: #81c784;
			border: 2rpx solid #43a047;
			border-radius: 12rpx;
		}
	}
	.asset-list .asset-item {
		display: flex;
		flex-direction: column;
		padding: 20rpx 28rpx;
		background: #141414;
		border-radius: 12rpx;
		margin-bottom: 12rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.06);
		.store-name { font-size: 28rpx; color: #fff; margin-bottom: 12rpx; }
		.asset-rows {
			display: flex;
			flex-direction: row;
			justify-content: space-between;
			gap: 24rpx;
			.asset-cell {
				flex: 1;
				display: flex;
				flex-direction: column;
				gap: 6rpx;
				.asset-label { font-size: 24rpx; color: rgba(255, 255, 255, 0.45); }
				.asset-value { font-size: 32rpx; font-weight: 500; color: #81c784; }
			}
		}
		&:last-child { margin-bottom: 0; }
	}
}

.recharge-popup {
	padding: 0 0 env(safe-area-inset-bottom);
	.recharge-popup-title {
		padding: 32rpx;
		font-size: 36rpx;
		color: #fff;
		text-align: center;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
	}
	.recharge-popup-list { max-height: 50vh; padding: 16rpx 0; }
	.recharge-popup-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 32rpx;
		color: rgba(255, 255, 255, 0.85);
		.recharge-store-info {
			display: flex;
			flex-direction: column;
			gap: 6rpx;
		}
		.recharge-store-title { font-size: 30rpx; color: #fff; }
		.recharge-store-address { font-size: 24rpx; color: rgba(255, 255, 255, 0.45); }
		&.active { color: #81c784; }
		.recharge-popup-check { color: #66bb6a; font-size: 32rpx; }
	}
	.recharge-popup-empty, .recharge-popup-loading {
		text-align: center;
		padding: 32rpx;
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.45);
	}
	.recharge-popup-actions {
		display: flex;
		border-top: 1rpx solid rgba(255, 255, 255, 0.08);
		padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		.recharge-popup-btn {
			flex: 1;
			padding: 28rpx;
			font-size: 30rpx;
			text-align: center;
			&.cancel { color: rgba(255, 255, 255, 0.45); }
			&.confirm { color: #81c784; font-weight: 500; }
		}
	}
}
</style>
