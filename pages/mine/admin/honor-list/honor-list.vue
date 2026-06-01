<template>
	<view class="page">
		<!-- 顶部新建按钮 -->
		<view class="header-bar">
			<view class="btn-add" @tap="openCreatePopup">＋ 新建荣誉</view>
		</view>

		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无荣誉</view>
		<view v-else class="honor-list">
			<view v-for="item in list" :key="item.id" class="honor-item">
				<image class="honor-image" :src="item.imageUrl || item.image || '/static/logo.png'" mode="aspectFill" />
				<view class="honor-footer">
					<view class="honor-meta">
						<view class="honor-name">{{ item.name || item.honorName || '--' }}</view>
						<view class="honor-time">{{ formatTime(item.createTime) }}</view>
					</view>
					<view class="action-btn edit" @tap="openEditPopup(item)">编辑</view>
				</view>
			</view>
		</view>

		<!-- 创建/编辑荣誉弹窗 -->
		<uni-popup ref="honorPopup" type="center" background-color="#141414" border-radius="16rpx">
			<view class="honor-popup">
				<view class="popup-title">{{ editingHonor.id ? '编辑荣誉' : '新建荣誉' }}</view>
				<view class="popup-form">
					<view class="form-item">
						<text class="form-label">荣誉名称</text>
						<input class="form-input" v-model="editingHonor.name" placeholder="请输入荣誉名称" />
					</view>
					<view class="form-item">
						<text class="form-label">荣誉图片</text>
						<view class="image-upload" @tap="chooseImage">
							<image v-if="editingHonor.imageUrl" class="preview-image" :src="editingHonor.imageUrl" mode="aspectFit" />
							<view v-else class="upload-placeholder">
								<text class="upload-icon">+</text>
								<text class="upload-text">点击上传</text>
							</view>
						</view>
					</view>
				</view>
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closePopup">取消</view>
					<view class="popup-btn confirm" @tap="saveHonor">保存</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getHonorList, saveHonor } from '@/utils/api.js'
import { apiUpload } from '../../../../utils/request';

export default {
	data() {
		return {
			list: [],
			loading: true,
			editingHonor: {
				id: '',
				name: '',
				imageUrl: ''
			}
		}
	},
	onLoad() {
		this.fetch()
	},
	methods: {
		async fetch() {
			this.loading = true
			const res = await getHonorList()
			this.loading = false
			if (res?.result && res.object?.list) this.list = res.object.list
			else if (res?.result && Array.isArray(res.object)) this.list = res.object
		},
		formatTime(time) {
			if (!time) return '--'
			const date = new Date(time)
			const y = date.getFullYear()
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			return `${y}-${m}-${d}`
		},
		resetEditingHonor() {
			this.editingHonor = { id: '', name: '', imageUrl: '' }
		},
		openCreatePopup() {
			this.resetEditingHonor()
			this.$refs.honorPopup?.open()
		},
		openEditPopup(item) {
			this.editingHonor = {
				id: item.id || '',
				name: item.name || item.honorName || '',
				imageUrl: item.imageUrl || item.image || ''
			}
			this.$refs.honorPopup?.open()
		},
		closePopup() {
			this.$refs.honorPopup?.close()
		},
		chooseImage() {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: async (res) => {
					const tempPath = res.tempFilePaths[0]
					uni.showLoading({ title: '上传中...', mask: true })
					const uploadRes = await apiUpload(tempPath)
					uni.hideLoading()
					if (uploadRes?.result && uploadRes.object?.url) {
						this.editingHonor.imageUrl = uploadRes.object.url
					} else if (uploadRes?.result && uploadRes.object) {
						this.editingHonor.imageUrl = uploadRes.object
					} else {
						uni.showToast({ title: '上传失败', icon: 'none' })
					}
				}
			})
		},
		async saveHonor() {
			if (!this.editingHonor.name) {
				uni.showToast({ title: '请输入荣誉名称', icon: 'none' })
				return
			}
			if (!this.editingHonor.imageUrl) {
				uni.showToast({ title: '请上传荣誉图片', icon: 'none' })
				return
			}
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await saveHonor(this.editingHonor)
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: '保存成功', icon: 'success' })
				this.closePopup()
				this.fetch()
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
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

.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.35); }

.honor-list .honor-item {
	display: flex;
	flex-direction: column;
	background: #141414;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	overflow: hidden;
	border: 1rpx solid #333333;

	.honor-image {
		width: 100%;
		height: 160rpx;
		background: #1e1e1e;
		display: block;
	}

	.honor-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 24rpx;

		.honor-meta {
			flex: 1;
			margin-right: 24rpx;

			.honor-name {
				font-size: 28rpx;
				font-weight: 600;
				color: #ffffff;
				margin-bottom: 6rpx;
			}

			.honor-time {
				font-size: 22rpx;
				color: rgba(255, 255, 255, 0.35);
			}
		}

		.action-btn {
			padding: 12rpx 28rpx;
			font-size: 24rpx;
			border-radius: 8rpx;
			flex-shrink: 0;
			&.edit {
				background: rgba(76, 175, 80, 0.15);
				color: #81c784;
				border: 1rpx solid #81c784;
			}
		}
	}
}

.honor-popup {
	padding: 40rpx 32rpx;
	width: 560rpx;

	.popup-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #ffffff;
		text-align: center;
		margin-bottom: 32rpx;
	}

	.popup-form {
		.form-item {
			margin-bottom: 24rpx;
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
		.image-upload {
			width: 100%;
			height: 300rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			overflow: hidden;

			.preview-image {
				width: 100%;
				height: 100%;
			}

			.upload-placeholder {
				display: flex;
				flex-direction: column;
				align-items: center;
				color: rgba(255, 255, 255, 0.35);
				.upload-icon {
					font-size: 64rpx;
					margin-bottom: 12rpx;
				}
				.upload-text {
					font-size: 26rpx;
				}
			}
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
</style>
