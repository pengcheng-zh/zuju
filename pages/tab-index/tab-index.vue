<template>
	<view class="tab-container">
		<!-- 自定义导航栏：仅标题，无返回按钮 -->
		<view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="navbar-title">{{ tabTitles[current] || '沉默的筹码' }}</view>
		</view>
		<view class="tab-views" :style="{ '--nav-height': navBarHeight + 'px' }">
			<tab-square ref="squareRef" :active="current === 0" />
			<tab-rank :active="current === 1" />
			<tab-record :active="current === 2" />
			<tab-mine :active="current === 3" />
		</view>
		<custom-tabbar :current="current" single-page @change="onTabChange" />
	</view>
</template>

<script>
import CustomTabbar from '@/components/custom-tabbar/custom-tabbar.vue'
import TabSquare from '@/components/tab-views/tab-square.vue'
import TabRank from '@/components/tab-views/tab-rank.vue'
import TabRecord from '@/components/tab-views/tab-record.vue'
import TabMine from '@/components/tab-views/tab-mine.vue'

export default {
	components: {
		CustomTabbar,
		TabSquare,
		TabRank,
		TabRecord,
		TabMine
	},
	data() {
		return {
			current: 0,
			tabTitles: ['广场', '排行榜', '对局记录', '我的'],
			statusBarHeight: 20,
			navBarHeight: 44,
			_tabPageShowCount: 0
		}
	},
	onShow() {
		// 从子页面返回时广场 tab 仍为 active，watch 不会触发，需手动刷新
		this._tabPageShowCount += 1
		this.$nextTick(() => {
			if (this.current === 0 && this._tabPageShowCount > 1) {
				this.$refs.squareRef?.refresh?.()
			}
		})
	},
	onLoad(options) {
		const sys = uni.getSystemInfoSync()
		this.statusBarHeight = sys.statusBarHeight || 20
		this.navBarHeight = (sys.statusBarHeight || 20) + 44
		const tab = parseInt(options.tab, 10)
		if (!isNaN(tab) && tab >= 0 && tab <= 3) {
			this.current = tab
		}
	},
	/** 必须在页面根节点注册，子组件内无效 */
	onShareAppMessage() {
		return {
			title: '尽心对局，智者无声。',
			imageUrl: '/static/logo.png',
			path: '/pages/tab-index/tab-index?tab=0'
		}
	},
	methods: {
		onTabChange(index) {
			this.current = index
		}
	}
}
</script>

<style lang="scss" scoped>
.tab-container {
	width: 100%;
	height: 100vh;
	background: #ffd6e8;
	position: relative;
}
.custom-navbar {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	z-index: 999;
	background: #ffd6e8;
	height: 44px;
	display: flex;
	align-items: center;
	justify-content: center;
}
.navbar-title {
	font-size: 17px;
	color: #2a1218;
	font-weight: 500;
}
.tab-views {
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	box-sizing: border-box;
}
/* 内容区从自定义导航栏下方开始，避免被遮挡 */
.tab-views :deep(.tab-view-root) {
	position: absolute;
	left: 0;
	right: 0;
	top: var(--nav-height, 64px);
	bottom: 0;
	overflow-y: auto;
}
</style>
