<template>
	<view class="page">
		<view class="tip-bar">
			<text>📍 在地图上点击或拖动选择位置</text>
		</view>
		<map
			id="locationMap"
			class="location-map"
			:latitude="center.latitude"
			:longitude="center.longitude"
			:markers="markers"
			:scale="16"
			show-location
			@tap="onMapTap"
			@regionchange="onRegionChange"
		/>
		<view class="center-marker">📍</view>
		<view class="result-card">
			<view class="result-row" v-if="selectedLat && selectedLng">
				<text class="result-label">已选位置</text>
				<text class="result-value">{{ selectedLng.toFixed(6) }}, {{ selectedLat.toFixed(6) }}</text>
			</view>
			<view class="result-row" v-else>
				<text class="result-tip">请在地图上点击选择位置</text>
			</view>
		</view>
		<view class="footer">
			<view class="btn-cancel" @tap="onCancel">取消</view>
			<view class="btn-confirm" :class="{ disabled: !canConfirm }" @tap="onConfirm">确认选择</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			center: {
				latitude: 39.908823,
				longitude: 116.397470
			},
			markers: [],
			selectedLat: '',
			selectedLng: ''
		}
	},
	computed: {
		canConfirm() {
			return this.selectedLat && this.selectedLng
		}
	},
	onLoad() {
		this.getCurrentLocation()
	},
	methods: {
		getCurrentLocation() {
			uni.getLocation({
				type: 'gcj02',
				success: (res) => {
					this.center = { latitude: res.latitude, longitude: res.longitude }
					this.selectedLat = res.latitude
					this.selectedLng = res.longitude
					this.updateMarker(res.latitude, res.longitude)
				},
				fail: () => {
					// 使用默认位置
				}
			})
		},
		updateMarker(latitude, longitude) {
			this.markers = [{
				id: 1,
				latitude,
				longitude,
				width: 30,
				height: 30
			}]
		},
		onMapTap(e) {
			const { latitude, longitude } = e.detail
			this.selectedLat = latitude
			this.selectedLng = longitude
			this.updateMarker(latitude, longitude)
		},
		onRegionChange(e) {
			if (e.type === 'end' && e.causedBy === 'drag') {
				const mapCtx = uni.createMapContext('locationMap', this)
				mapCtx.getCenterLocation({
					success: (res) => {
						this.selectedLat = res.latitude
						this.selectedLng = res.longitude
						this.updateMarker(res.latitude, res.longitude)
					}
				})
			}
		},
		onCancel() {
			uni.navigateBack()
		},
		onConfirm() {
			if (!this.selectedLat || !this.selectedLng) {
				uni.showToast({ title: '请在地图上选择位置', icon: 'none' })
				return
			}
			const pages = getCurrentPages()
			const prevPage = pages[pages.length - 2]
			if (prevPage && prevPage.$vm) {
				prevPage.$vm.onLocationSelected({
					latitude: this.selectedLat,
					longitude: this.selectedLng
				})
			}
			uni.navigateBack()
		}
	}
}
</script>

<style lang="scss" scoped>
.page {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #0a0a0a;
	position: relative;
}
.tip-bar {
	padding: 20rpx 24rpx;
	background: #141414;
	text-align: center;
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.5);
}
.location-map {
	flex: 1;
	width: 100%;
}
.center-marker {
	position: absolute;
	left: 50%;
	top: 45%;
	transform: translate(-50%, -100%);
	font-size: 56rpx;
	pointer-events: none;
	z-index: 10;
}
.result-card {
	background: #141414;
	padding: 28rpx 24rpx;
	.result-row {
		display: flex;
		align-items: center;
	}
	.result-label {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.5);
		margin-right: 16rpx;
	}
	.result-value {
		font-size: 28rpx;
		color: #81c784;
	}
	.result-tip {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.35);
	}
}
.footer {
	display: flex;
	gap: 24rpx;
	padding: 24rpx;
	padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
	background: #141414;
	.btn-cancel, .btn-confirm {
		flex: 1;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		font-size: 32rpx;
		border-radius: 12rpx;
	}
	.btn-cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
	.btn-confirm { background: #2e7d32; color: #fff; font-weight: 600; }
	.btn-confirm.disabled { background: #eba3b8; color: rgba(255, 255, 255, 0.35); pointer-events: none; }
}
</style>
