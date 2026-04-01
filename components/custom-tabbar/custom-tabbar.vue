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
				{ text: '广场', path: '/pages/tab-index/tab-index' },
				{ text: '排行榜', path: '/pages/tab-index/tab-index' },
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
	height: 100rpx;
	padding-bottom: env(safe-area-inset-bottom);
	background: #f0c4d8;
	display: flex;
	align-items: center;
	justify-content: space-around;
	border-top: 1rpx solid rgba(145, 120, 120, 0.06);
	z-index: 999;
}

.tab-item {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 100%;
	.tab-text {
		font-size: 28rpx;
		color: #854058;
	}
	&.active .tab-text {
		color: #c9a227;
		font-weight: 500;
	}
}
</style>
