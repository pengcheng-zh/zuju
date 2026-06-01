<template>
	<view class="page">
		<view class="header-bar">
			<view v-if="roleId == 1" class="btn-add" @tap="openAddPopup">＋ 新增店铺</view>
		</view>
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无店铺</view>
		<view v-else class="store-list">
			<view v-for="item in list" :key="item.id" class="store-item">
				<view class="store-item-main" @tap="openEditPopup(item)">
					<view class="name">{{ item.name }}</view>
					<view class="address">{{ item.address || '暂无地址' }}</view>
					<view class="info">进行中对局：{{ item.ongoingCount ?? 0 }} | 参赛人数：{{ item.playerCount ?? 0 }}</view>
				</view>
				<view class="store-item-actions">
					<view class="store-action-btn edit" @tap.stop="openEditPopup(item)">编辑</view>
					<view class="store-action-btn bill" @tap.stop="goStoreBilling(item)">账单</view>
					<view class="store-action-btn admin" @tap.stop="openAdminOnlyForStore(item)">添加管理员</view>
				</view>
			</view>
		</view>

		<!-- 新增/编辑店铺弹窗 -->
		<uni-popup ref="storePopup" type="center" background-color="#141414" border-radius="16rpx">
			<view class="store-popup">
				<view class="popup-title">{{ editingStore.id ? '编辑店铺' : '新增店铺' }}</view>
				<scroll-view class="popup-form" scroll-y>
					<view class="form-item">
						<text class="form-label">店铺名称</text>
						<input class="form-input" v-model="editingStore.name" placeholder="请输入店铺名称" />
					</view>
					<view class="form-item">
						<text class="form-label">店铺地址</text>
						<view class="form-select" @tap="chooseLocation">
							<text v-if="editingStore.address" class="address-text">{{ editingStore.address }}</text>
							<text v-else class="placeholder">点击地图选择位置</text>
							<text class="icon-map">📍</text>
						</view>
					</view>
					<view class="form-item" v-if="editingStore.latitude && editingStore.longitude">
						<text class="form-label">经纬度</text>
						<text class="form-value">{{ editingStore.longitude }}, {{ editingStore.latitude }}</text>
					</view>
				</scroll-view>
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closePopup">取消</view>
					<view class="popup-btn confirm" @tap="saveStore">保存</view>
				</view>
			</view>
		</uni-popup>

		<!-- 管理员选择弹窗 -->
		<uni-popup ref="adminPickerPopup" type="bottom" background-color="#141414" border-radius="24rpx 24rpx 0 0">
			<view class="admin-picker">
				<view class="picker-header">
					<text class="picker-title">管理店铺管理员</text>
				</view>
				<view class="picker-section">
					<text class="picker-section-label">当前管理员</text>
					<view v-if="!editingStoreAdmins.length" class="picker-empty-inline">暂无，请在下方搜索添加</view>
					<view v-else class="picker-current-list">
						<view v-for="a in editingStoreAdmins" :key="a.id" class="picker-current-item">
							<view class="picker-current-info">
								<text class="picker-current-name">{{ a.username }}</text>
								<text class="picker-current-id">编号 {{ a.userNo }}</text>
							</view>
							<view class="picker-remove-btn" @tap.stop="removeStoreAdmin(a.userId)">移除</view>
						</view>
					</view>
				</view>
				<view class="picker-section">
					<text class="picker-section-label">搜索添加</text>
					<view class="picker-search-row">
						<input
							class="picker-search-input"
							v-model="adminSearchKeyword"
							placeholder="搜索用户名称或ID"
							confirm-type="search"
							@confirm="onAdminSearch"
						/>
						<view class="picker-search-btn" @tap="onAdminSearch">搜索</view>
					</view>
				</view>
				<view v-if="userListLoading" class="picker-loading">加载中...</view>
				<scroll-view v-else class="picker-list" scroll-y>
					<view v-if="!userList.length" class="picker-empty">暂无匹配用户</view>
					<view v-for="user in userList" :key="user.id" class="picker-item"
						:class="{ active: isUserInAdminList(user) }" @tap="addAdminFromSearch(user)">
						<image class="picker-avatar" :src="user.avatar || '/static/logo.png'" mode="aspectFill" />
						<view class="picker-info">
							<text class="picker-name">{{ user.username || '--' }}</text>
							<text class="picker-id">ID: {{ user.userNo || '--' }}</text>
						</view>
						<text v-if="isUserInAdminList(user)" class="picker-check">已添加</text>
						<text v-else class="picker-add-hint">+ 添加</text>
					</view>
				</scroll-view>
				<view class="picker-btns">
					<view class="picker-btn cancel" @tap="cancelAdminPicker">取消</view>
					<view class="picker-btn confirm" @tap="confirmAdminPicker">确认</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import {
		getAdminStores,
		saveStore,
		getAdminUserList,
		saveStoreOwner
	} from '@/utils/api.js'

	export default {
		data() {
			const userInfo = uni.getStorageSync('userInfo') || {}
			return {
				roleId: userInfo.roleId || 0,
				list: [],
				loading: true,
				editingStore: {
					id: '',
					name: '',
					address: '',
					latitude: '',
					longitude: ''
				},
				userList: [],
				userListLoading: false,
				adminSearchKeyword: '',
				/** 弹窗内维护的管理员列表 */
				editingStoreAdmins: []
			}
		},
		onLoad() {
			this.fetch()
		},
		methods: {
			goStoreBilling(item) {
				const id = item.id || item.storeId
				if (!id) {
					uni.showToast({ title: '店铺信息无效', icon: 'none' })
					return
				}
				const name = encodeURIComponent(item.name || '')
				uni.navigateTo({
					url: `/pages/mine/admin/store-billing/store-billing?storeId=${id}&storeName=${name}`
				})
			},
			isUserInAdminList(user) {
				const id = user?.id || 0
				if (!id) return false
				return this.editingStoreAdmins.some((a) => a.userId === id)
			},
			addAdminFromSearch(user) {
				const id = user?.id || 0
				if (!id) return
				if (this.editingStoreAdmins.some((a) => a.userId === id)) {
					uni.showToast({ title: '已在管理员列表中', icon: 'none' })
					return
				}
				this.editingStoreAdmins.push({
					userId: id,
					username: user.username || '',
					userNo: user.userNo != null ? String(user.userNo) : ''
				})
			},
			removeStoreAdmin(adminId) {
				const id = adminId || 0
				const idx = this.editingStoreAdmins.findIndex((a) => a.userId === id)
				if (idx >= 0) this.editingStoreAdmins.splice(idx, 1)
			},
			async fetch() {
				this.loading = true
				const res = await getAdminStores()
				this.loading = false
				if (res?.result && res.object?.list) this.list = res.object.list
			},
			resetEditingStore() {
				this.editingStore = {
					id: '',
					name: '',
					address: '',
					latitude: '',
					longitude: ''
				}
				this.editingStoreAdmins = []
			},
			async fetchUserList(keyword) {
				const kw = keyword !== undefined && keyword !== null ? String(keyword).trim() : (this.adminSearchKeyword || '').trim()
				this.userListLoading = true
				const res = await getAdminUserList({ keyword: kw, page: 1, limit: 50 })
				this.userListLoading = false
				if (res?.result && res.object?.list) {
					this.userList = res.object.list
				} else if (res?.result && Array.isArray(res.object)) {
					this.userList = res.object
				} else {
					this.userList = []
				}
			},
			onAdminSearch() {
				this.fetchUserList(this.adminSearchKeyword)
			},
			async openAdminOnlyForStore(item) {
				if (this.roleId != 1) {
					uni.showToast({ title: '仅超级管理员可指定店铺管理员', icon: 'none' })
					return
				}
				this.editingStore = item
				this.editingStoreAdmins = item.ownerList || []
				this.adminSearchKeyword = ''
				this.$refs.adminPickerPopup?.open()
				this.fetchUserList('')
			},
			cancelAdminPicker() {
				this.$refs.adminPickerPopup?.close()
			},
			async confirmAdminPicker() {
				if (this.roleId != 1) {
					uni.showToast({ title: '仅超级管理员可指定店铺管理员', icon: 'none' })
					return
				}
				this.$refs.adminPickerPopup?.close()
				uni.showLoading({ title: '保存中...', mask: true })
				const data = {
					ownerIds: this.editingStoreAdmins.map((a) => a.userId)
				}
				const res = await saveStoreOwner(this.editingStore.id, data)
				uni.hideLoading()
				if (res?.result) {
					uni.showToast({ title: '管理员已更新', icon: 'success' })
					this.fetch()
				} else {
					uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
				}
			},
			openAddPopup() {
				this.resetEditingStore()
				this.$refs.storePopup?.open()
			},
			async openEditPopup(store) {
				this.editingStore = {
					id: store.id || store.storeId || '',
					name: store.name || '',
					address: store.address || '',
					latitude: store.latitude || '',
					longitude: store.longitude || ''
				}
				this.editingStoreAdmins = store.ownerList || []
				this.$refs.storePopup?.open()
			},
			chooseLocation() {
				uni.chooseLocation({
					success: (res) => {
						console.log('chooseLocation success:', res)
						this.editingStore.address = res.address || res.name || ''
						this.editingStore.latitude = res.latitude || ''
						this.editingStore.longitude = res.longitude || ''
						// 重新打开弹窗
						this.$refs.storePopup?.open()
					},
					fail: (err) => {
						console.log('chooseLocation fail:', err)
					}
				})
			},
			closePopup() {
				this.$refs.storePopup?.close()
			},
			async saveStore() {
				if (!this.editingStore.name) {
					uni.showToast({
						title: '请输入店铺名称',
						icon: 'none'
					})
					return
				}
				if (!this.editingStore.address) {
					uni.showToast({
						title: '请输入店铺地址',
						icon: 'none'
					})
					return
				}
				uni.showLoading({
					title: '保存中...',
					mask: true
				})
				const res = await saveStore(this.editingStore)
				uni.hideLoading()
				if (res?.result) {
					uni.showToast({
						title: '保存成功',
						icon: 'success'
					})
					this.closePopup()
					this.fetch()
				} else {
					uni.showToast({
						title: res?.message || '保存失败',
						icon: 'none'
					})
				}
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

	.loading,
	.empty {
		text-align: center;
		padding: 48rpx;
		color: rgba(255, 255, 255, 0.35);
	}

	.store-list .store-item {
		display: flex;
		flex-direction: column;
		background: #141414;
		border-radius: 12rpx;
		padding: 0;
		margin-bottom: 16rpx;
		overflow: hidden;

		.store-item-main {
			padding: 28rpx 28rpx 20rpx;
			&:active {
				opacity: 0.85;
			}
		}

		.name {
			font-size: 30rpx;
			color: #ffffff;
			margin-bottom: 8rpx;
		}

		.address {
			font-size: 26rpx;
			color: rgba(255, 255, 255, 0.5);
			margin-bottom: 8rpx;
		}

		.info {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.5);
		}

		.store-item-actions {
			display: flex;
			border-top: 1rpx solid rgba(76, 175, 80, 0.12);
		}
		.store-action-btn {
			flex: 1;
			text-align: center;
			padding: 22rpx 12rpx;
			font-size: 26rpx;
			font-weight: 500;
			&.edit {
				color: #81c784;
				background: rgba(76, 175, 80, 0.06);
				border-right: 1rpx solid rgba(76, 175, 80, 0.1);
			}
			&.bill {
				color: #0f766e;
				background: rgba(15, 118, 110, 0.08);
				border-right: 1rpx solid rgba(76, 175, 80, 0.1);
			}
			&.admin {
				color: #81c784;
				background: rgba(201, 162, 39, 0.1);
			}
			&:active {
				opacity: 0.75;
			}
		}
	}

	.store-popup {
		padding: 40rpx 32rpx;
		width: 600rpx;
		max-height: 70vh;

		.popup-title {
			font-size: 34rpx;
			font-weight: 600;
			color: #ffffff;
			margin-bottom: 32rpx;
			text-align: center;
		}

		.popup-form {
			max-height: 50vh;

			.form-item {
				margin-bottom: 28rpx;
			}

			.form-label {
				font-size: 26rpx;
				color: rgba(255, 255, 255, 0.5);
				margin-bottom: 12rpx;
				display: block;
			}

			.form-input {
				width: 100%;
				height: 80rpx;
				padding: 0 24rpx;
				background: #1e1e1e;
				border-radius: 12rpx;
				color: #ffffff;
				font-size: 28rpx;
				box-sizing: border-box;
			}

		.form-select {
			display: flex;
			align-items: center;
			justify-content: space-between;
			min-height: 80rpx;
			padding: 16rpx 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			box-sizing: border-box;

			.placeholder {
				color: rgba(255, 255, 255, 0.35);
			}

				.address-text {
					flex: 1;
					line-height: 1.4;
					word-break: break-all;
				}

				.icon-map {
					font-size: 32rpx;
					margin-left: 16rpx;
					flex-shrink: 0;
				}
			}

			.form-value {
				font-size: 26rpx;
				color: rgba(255, 255, 255, 0.5);
				display: block;
				padding: 8rpx 0;
			}

			.form-latlng {
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.5);
				display: block;
				padding: 8rpx 0;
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

	.admin-picker {
		padding: 32rpx;

		.picker-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 20rpx;

			.picker-title {
				font-size: 32rpx;
				font-weight: 600;
				color: #ffffff;
			}

			.picker-close {
				font-size: 40rpx;
				color: rgba(255, 255, 255, 0.5);
				padding: 8rpx;
			}
		}

		.picker-section {
			margin-bottom: 20rpx;
		}
		.picker-section-label {
			display: block;
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.5);
			margin-bottom: 12rpx;
		}
		.picker-empty-inline {
			font-size: 26rpx;
			color: rgba(255, 255, 255, 0.5);
			padding: 16rpx 0 8rpx;
		}
		.picker-current-list {
			max-height: 240rpx;
			overflow-y: auto;
		}
		.picker-current-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20rpx 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			border: 1rpx solid #333333;
			margin-bottom: 12rpx;
		}
		.picker-current-info {
			flex: 1;
			min-width: 0;
		}
		.picker-current-name {
			font-size: 28rpx;
			color: #ffffff;
			display: block;
		}
		.picker-current-id {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.5);
			margin-top: 6rpx;
			display: block;
		}
		.picker-remove-btn {
			flex-shrink: 0;
			margin-left: 16rpx;
			padding: 12rpx 24rpx;
			font-size: 26rpx;
			color: #c62828;
			background: rgba(198, 40, 40, 0.08);
			border-radius: 10rpx;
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
				align-items: center;
				padding: 24rpx;
				background: #1e1e1e;
				border-radius: 12rpx;
				margin-bottom: 16rpx;

				&.active {
					border: 2rpx solid #81c784;
				}

				.picker-avatar {
					width: 80rpx;
					height: 80rpx;
					border-radius: 50%;
					margin-right: 20rpx;
				}

				.picker-info {
					flex: 1;

					.picker-name {
						font-size: 28rpx;
						color: #ffffff;
						display: block;
					}

					.picker-id {
						font-size: 24rpx;
						color: rgba(255, 255, 255, 0.5);
					}
				}

				.picker-check {
					color: #81c784;
					font-size: 26rpx;
					font-weight: 600;
					flex-shrink: 0;
				}
				.picker-add-hint {
					color: #81c784;
					font-size: 26rpx;
					font-weight: 500;
					flex-shrink: 0;
				}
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
				&.cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
				&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
			}
		}
	}
</style>