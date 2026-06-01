<template>
	<view class="custom-tabbar">
		<view
			v-for="(item, index) in list"
			:key="index"
			class="tab-item"
			:class="{ active: current === index }"
			@tap="onTap(index)"
		>
			<text class="tab-text">{{ item.text }}</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'CustomTabbar',
	props: {
		current: {
			type: Number,
			default: 0
		},
		singlePage: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			list: [
				{ text: '组局大厅', path: '/pages/tab-index/tab-index' },
				{ text: '排行榜', path: '/pages/tab-index/tab-index' },
				{ text: '去组局', path: '/pages/tab-index/tab-index' },
				{ text: '对局记录', path: '/pages/tab-index/tab-index' },
				{ text: '我的', path: '/pages/tab-index/tab-index' }
			]
		}
	},
	methods: {
		onTap(index) {
			if (this.current === index) return
			if (this.singlePage) {
				this.$emit('change', index)
			} else {
				uni.reLaunch({ url: this.list[index].path })
			}
		}
	}
}
</script>

<style lang="scss" scoped>
.custom-tabbar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	min-height: 100rpx;
	padding-bottom: env(safe-area-inset-bottom);
	background: #0a0a0a;
	display: flex;
	align-items: stretch;
	justify-content: space-around;
	border-top: 1rpx solid rgba(76, 175, 80, 0.25);
	z-index: 999;
}

.tab-item {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 12rpx 4rpx;
	box-sizing: border-box;
	.tab-text {
		font-size: 22rpx;
		line-height: 1.25;
		text-align: center;
		color: rgba(255, 255, 255, 0.55);
	}
	&.active .tab-text {
		color: #81c784;
		font-weight: 600;
	}
}
</style>
