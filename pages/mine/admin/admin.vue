<template>
	<view class="page">
		<view class="role-tip">
			<text v-if="isSuperAdmin">超级管理员</text>
			<text v-else>店铺管理员</text>
		</view>
		<view class="menu-list">
			<view class="menu-side left">
				<view class="menu-item" @tap="goStoreManage"><text>店铺管理</text></view>
				<view class="menu-item" @tap="goUserList"><text>用户管理</text></view>
				<view v-if="isSuperAdmin" class="menu-item" @tap="goHonorList"><text>荣誉管理</text></view>
			</view>
		<view class="menu-side right">
			<view class="menu-item" @tap="goMatchList"><text>比赛管理</text></view>
			<view v-if="isSuperAdmin" class="menu-item" @tap="goSeasonList"><text>赛季管理</text></view>
			<view v-if="isSuperAdmin" class="menu-item" @tap="goAnnouncementList"><text>公告管理</text></view>
		</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			isSuperAdmin: false
		}
	},
	onLoad() {
		const userInfo = uni.getStorageSync('userInfo') || {}
		this.isSuperAdmin = (userInfo.roleId ?? userInfo.role_id) == 1
	},
	methods: {
		goStoreManage() {
			uni.navigateTo({ url: '/pages/mine/admin/store-manage/store-manage' })
		},
		goUserList() {
			uni.navigateTo({ url: '/pages/mine/admin/user-list/user-list' })
		},
		goMatchList() {
			uni.navigateTo({ url: '/pages/mine/admin/match-list/match-list' })
		},
		goSeasonList() {
			uni.navigateTo({ url: '/pages/mine/admin/season-list/season-list' })
		},
		goHonorList() {
			uni.navigateTo({ url: '/pages/mine/admin/honor-list/honor-list' })
		},
		goAnnouncementList() {
			uni.navigateTo({ url: '/pages/mine/admin/announcement/announcement' })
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
.role-tip {
	font-size: 28rpx;
	color: #81c784;
	margin-bottom: 32rpx;
}
.menu-list {
	display: flex;
	justify-content: space-between;
	gap: 24rpx;
	.menu-side {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
		.menu-item {
			height: 200rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			background: #141414;
			border: 4rpx solid #2d5a27;
			border-radius: 16rpx;
			text {
				font-size: 32rpx;
				color: #ffffff;
				font-weight: 500;
			}
		}
	}
}
</style>
