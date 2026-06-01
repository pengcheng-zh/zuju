<template>
	<view class="tab-container">
		<!-- 自定义导航栏：绿色头部 -->
		<view class="custom-navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="navbar-title">{{ tabTitles[current] || '麻将组局' }}</view>
		</view>
		<view class="tab-views" :style="{ '--nav-height': navBarHeight + 'px' }">
			<tab-square ref="squareRef" :active="current === 0" />
			<tab-rank :active="current === 1" />
			<tab-create :active="current === 2" />
			<tab-record :active="current === 3" />
			<tab-mine :active="current === 4" />
		</view>
		<custom-tabbar :current="current" single-page @change="onTabChange" />
	</view>
</template>

<script>
import CustomTabbar from '@/components/custom-tabbar/custom-tabbar.vue'
import TabSquare from '@/components/tab-views/tab-square.vue'
import TabRank from '@/components/tab-views/tab-rank.vue'
import TabCreate from '@/components/tab-views/tab-create.vue'
import TabRecord from '@/components/tab-views/tab-record.vue'
import TabMine from '@/components/tab-views/tab-mine.vue'

export default {
	components: {
		CustomTabbar,
		TabSquare,
		TabRank,
		TabCreate,
		TabRecord,
		TabMine
	},
	data() {
		return {
			current: 0,
			tabTitles: ['组局大厅', '排行榜', '去组局', '对局记录', '我的'],
			statusBarHeight: 20,
			navBarHeight: 44,
			_tabPageShowCount: 0
		}
	},
	onShow() {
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
		if (!isNaN(tab) && tab >= 0 && tab <= 4) {
			this.current = tab
		}
		// #ifdef MP-WEIXIN
		uni.showShareMenu({
			withShareTicket: true,
			menus: ['shareAppMessage', 'shareTimeline']
		})
		// #endif
	},
	onShareAppMessage() {
		return {
			title: '麻将组局 — 一键约局',
			imageUrl: '/static/logo.png',
			path: `/pages/tab-index/tab-index?tab=${this.current}`
		}
	},
	onShareTimeline() {
		return {
			title: '麻将组局 — 一键约局',
			query: `tab=${this.current}`,
			imageUrl: '/static/logo.png'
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
	background: #0a0a0a;
	position: relative;
}
.custom-navbar {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	z-index: 999;
	background: #1b5e20;
	height: 44px;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.35);
}
.navbar-title {
	font-size: 17px;
	color: #ffffff;
	font-weight: 500;
}
.tab-views {
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	box-sizing: border-box;
}
.tab-views :deep(.tab-view-root) {
	position: absolute;
	left: 0;
	right: 0;
	top: var(--nav-height, 64px);
	bottom: 0;
	overflow-y: auto;
}
</style>
