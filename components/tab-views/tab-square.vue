<template>
	<view class="hall-page tab-view-root" v-show="active">
		<view class="tabs-header">
			<view
				v-for="(t, i) in subTabs"
				:key="i"
				class="tab-item"
				:class="{ active: subTabIndex === i }"
				@tap="subTabIndex = i"
			>
				{{ t }}
			</view>
		</view>
		<view class="hall-panel">
			<scroll-view class="level-tabs" scroll-x :show-scrollbar="false">
				<view class="level-tabs-inner">
					<view
						v-for="(t, i) in hallLevelTabs"
						:key="i"
						class="level-tab"
						:class="{ active: hallLevelIndex === i }"
						@tap="onHallLevelChange(i)"
					>
						{{ t }}
					</view>
				</view>
			</scroll-view>
			<scroll-view class="list-scroll" scroll-y @scrolltolower="loadMoreCurrent">
				<view class="list-inner">
					<view v-if="currentLoading && !currentList.length" class="loading-wrap"><text>加载中...</text></view>
					<view v-if="!currentLoading && !currentList.length" class="empty">{{ hallEmptyText }}</view>
					<view
						v-for="item in currentList"
						:key="item.id"
						class="match-card"
						@tap="goMatchDetail(item.id)"
					>
						<view class="match-card-head">
							<text class="match-name">{{ displayRoomName(item) }}</text>
							<view class="match-status tag" :class="itemStatusTagClass(item)">{{ itemStatusText(item) }}</view>
						</view>
						<view class="match-rows">
							<view class="row">
								<view class="row-label">
									<image class="row-icon" src="/static/icons/paihang.png" mode="aspectFit" />
									<text class="k">级别</text>
								</view>
								<text class="v accent">{{ formatLevel(item) }}</text>
							</view>
							<view class="row">
								<view class="row-label">
									<image class="row-icon" src="/static/icons/youxiji.png" mode="aspectFit" />
									<text class="k">开始时间</text>
								</view>
								<text class="v">{{ item.startTime }}</text>
							</view>
							<view class="row">
								<view class="row-label">
									<image class="row-icon" src="/static/icons/shijian.png" mode="aspectFit" />
									<text class="k">对局时长</text>
								</view>
								<text class="v accent">{{ formatDuration(item) }}</text>
							</view>
						</view>
						<view class="match-footer">
							<text class="link-text">查看详情</text>
						</view>
					</view>
					<view v-if="currentLoading && currentList.length" class="list-footer">加载中...</view>
					<view v-else-if="currentList.length && !currentHasMore" class="list-footer muted">— 已加载全部 —</view>
				</view>
			</scroll-view>
		</view>

		<uni-popup ref="announcementPopup" type="center" background-color="#1a1a1a" border-radius="20rpx">
			<view class="announcement-popup">
				<view class="announcement-title">{{ announcement.title || '最新公告' }}</view>
				<scroll-view scroll-y class="announcement-content-wrap">
					<text class="announcement-content">{{ announcement.content || '' }}</text>
				</scroll-view>
				<view class="announcement-btn" @tap="closeAnnouncementPopup">我知道了</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getOngoingMatches, getLatestAnnouncement, getPreparingMatches } from '@/utils/api.js'

export default {
	name: 'TabSquare',
	props: { active: { type: Boolean, default: false } },
	data() {
		return {
			subTabs: ['进行中的对局', '组局中的房间'],
			subTabIndex: 0,
			hallLevelTabs: ['全部对局', 'A级别', 'B级别', 'C级别'],
			hallLevelIndex: 0,
			ongoingList: [],
			ongoingLoading: false,
			ongoingPage: 1,
			ongoingPageSize: 20,
			ongoingHasMore: true,
			lobbyList: [],
			lobbyLoading: false,
			lobbyPage: 1,
			lobbyPageSize: 20,
			lobbyHasMore: true,
			announcement: {
				id: '',
				title: '',
				content: ''
			}
		}
	},
	computed: {
		currentList() {
			return this.subTabIndex === 0 ? this.ongoingList : this.lobbyList
		},
		currentLoading() {
			return this.subTabIndex === 0 ? this.ongoingLoading : this.lobbyLoading
		},
		currentHasMore() {
			return this.subTabIndex === 0 ? this.ongoingHasMore : this.lobbyHasMore
		},
		hallEmptyText() {
			const label = this.getHallLevelLabel()
			if (this.subTabIndex === 0) {
				if (!label) return '暂无进行中的对局'
				return `暂无${label}级别进行中的对局`
			}
			if (!label) return '暂无组局中的房间'
			return `暂无${label}级别组局中的房间`
		}
	},
	watch: {
		active(v) {
			if (v) this.refresh()
		}
	},
	mounted() {
		if (this.active) {
			this.refresh()
		}
	},
	methods: {
		refresh() {
			this.loadOngoing(true)
			this.loadPreparing(true)
		},
		onHallLevelChange(index) {
			if (this.hallLevelIndex === index) return
			this.hallLevelIndex = index
			this.loadOngoing(true)
			this.loadPreparing(true)
		},
		/** A/B/C 级别对应 currentLevel 1/2/3，index 0 为全部 */
		getHallCurrentLevel() {
			if (this.hallLevelIndex <= 0) return null
			return this.hallLevelIndex
		},
		getHallLevelLabel() {
			const labels = [null, 'A', 'B', 'C']
			return labels[this.hallLevelIndex] || null
		},
		filterByLevel(list) {
			const level = this.getHallCurrentLevel()
			if (level == null) return list
			return list.filter(item => Number(item.currentLevel) === level)
		},
		async loadOngoing(reset = false) {
			if (this.ongoingLoading) return
			if (!reset && !this.ongoingHasMore) return
			if (reset) {
				this.ongoingPage = 1
				this.ongoingList = []
				this.ongoingHasMore = true
			}
			this.ongoingLoading = true
			const params = {
				page: this.ongoingPage,
				limit: this.ongoingPageSize
			}
			const level = this.getHallCurrentLevel()
			if (level != null) params.level = level
			const res = await getOngoingMatches(params)
			this.ongoingLoading = false
			if (res?.result && res.object?.list) {
				const list = res.object.list
				this.ongoingList = reset ? list : [...this.ongoingList, ...list]
				const rawLen = res.object.list.length
				if (this.hallLevelIndex > 0) {
					this.ongoingHasMore = rawLen >= this.ongoingPageSize
				} else {
					const total = res.object.total
					if (total != null) {
						this.ongoingHasMore = this.ongoingList.length < total
					} else {
						this.ongoingHasMore = rawLen >= this.ongoingPageSize
					}
				}
			} else if (reset) {
				this.ongoingList = []
				this.ongoingHasMore = false
			}
		},
		async loadPreparing(reset = false) {
			if (this.lobbyLoading) return
			if (!reset && !this.lobbyHasMore) return
			if (reset) {
				this.lobbyPage = 1
				this.lobbyList = []
				this.lobbyHasMore = true
			}
			this.lobbyLoading = true
			const params = {
				page: this.lobbyPage,
				limit: this.lobbyPageSize
			}
			const level = this.getHallCurrentLevel()
			if (level != null) params.level = level
			const res = await getPreparingMatches(params)
			this.lobbyLoading = false
			let list = []
			if (res?.result && res.object?.list?.length) {
				list = res.object.list
			}
			if (list.length) {
				this.lobbyList = reset ? list : [...this.lobbyList, ...list]
				const rawLen = res?.object?.list?.length ?? list.length
				if (this.hallLevelIndex > 0) {
					this.lobbyHasMore = rawLen >= this.lobbyPageSize
				} else {
					const total = res?.object?.total
					if (total != null) {
						this.lobbyHasMore = this.lobbyList.length < total
					} else {
						this.lobbyHasMore = rawLen >= this.lobbyPageSize
					}
				}
			} else if (reset && !this.lobbyList.length) {
				this.lobbyHasMore = false
			}
		},
		loadMoreCurrent() {
			if (this.subTabIndex === 0) {
				if (!this.ongoingHasMore || this.ongoingLoading) return
				this.ongoingPage++
				this.loadOngoing(false)
			} else {
				if (!this.lobbyHasMore || this.lobbyLoading) return
				this.lobbyPage++
				this.loadPreparing(false)
			}
		},
		displayRoomName(item) {
			return item.roomName || item.name || item.matchName || '未命名房间'
		},
		formatLevel(item) {
			if (item.levelLabel) return item.levelLabel
			const levelMap = { 1: 'A级别', 2: 'B级别', 3: 'C级别' }
			const lv = Number(item.currentLevel)
			if (levelMap[lv]) return levelMap[lv]
			if (item.currentLevel != null && item.currentLevel !== '') return `级别 ${item.currentLevel}`
			return '--'
		},
		formatDuration(item) {
			if (item.status === 'A') {
				const raw = item.matchTime || item.startTime || item.createTime
				if (!raw) return '待开始'
				const start = new Date(String(raw).replace(' ', 'T'))
				if (isNaN(start.getTime())) return '待开始'
				if (Date.now() < start.getTime()) return '待开始'
			}
			if (item.status && item.status !== 'P') {
				return item.durationText || '--'
			}
			const raw = item.matchTime || item.startTime || item.createTime
			if (!raw) return '--'
			const start = new Date(String(raw).replace(' ', 'T'))
			if (isNaN(start.getTime())) return '--'
			const diff = Date.now() - start.getTime()
			if (diff < 0) return '待开始'
			const h = Math.floor(diff / 3600000)
			const m = Math.floor((diff % 3600000) / 60000)
			if (h > 0) return `${h}小时${m}分`
			return `${Math.max(1, m)}分钟`
		},
		itemStatusText(item) {
			const s = item.status
			if (s === 'P') return '进行中'
			if (s === 'F') return '已结束'
			if (s === 'A') return '等待中'
			return item.statusText || '组局中'
		},
		itemStatusTagClass(item) {
			const s = item.status
			if (s === 'P') return 'tag--ongoing'
			if (s === 'F') return 'tag--ended'
			if (s === 'A') return 'tag--waiting'
			return 'tag--waiting'
		},
		goMatchDetail(id) {
			if (!id) return
			uni.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` })
		},
		async checkAnnouncement() {
			const res = await getLatestAnnouncement()
			const ann = res?.object
			if (!ann || (!ann.title && !ann.content)) return
			this.announcement = {
				id: ann.id || '',
				title: ann.title || '公告',
				content: ann.content || ''
			}
			this.$refs.announcementPopup?.open()
		},
		closeAnnouncementPopup() {
			this.$refs.announcementPopup?.close()
		}
	}
}
</script>

<style lang="scss" scoped>
.hall-page {
	height: 100%;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	background: #0a0a0a;
	color: rgba(255, 255, 255, 0.92);
}
.hall-panel {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
}
.level-tabs {
	flex-shrink: 0;
	width: 100%;
	background: #0a0a0a;
}
.level-tabs-inner {
	display: inline-flex;
	padding: 4rpx 24rpx 12rpx;
	gap: 32rpx;
	white-space: nowrap;
}
.level-tab {
	padding: 12rpx 0;
	font-size: 30rpx;
	font-weight: 400;
	color: rgba(255, 255, 255, 0.45);
	background: transparent;
	flex-shrink: 0;
	&.active {
		color: #81c784;
		font-weight: 600;
	}
}
.tabs-header {
	flex-shrink: 0;
	display: flex;
	background: #0a0a0a;
	padding: 8rpx 24rpx 0;
	gap: 40rpx;
	.tab-item {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20rpx 0;
		font-size: 30rpx;
		font-weight: 400;
		color: rgba(255, 255, 255, 0.45);
		background: transparent;
		border: none;
		&.active {
			color: #81c784;
			font-weight: 600;
		}
	}
}
.list-scroll {
	flex: 1;
}
.list-inner {
	padding: 24rpx;
	padding-bottom: 360rpx;
	box-sizing: border-box;
}
.loading-wrap,
.empty,
.list-footer {
	text-align: center;
	padding: 48rpx;
	color: rgba(255, 255, 255, 0.45);
	font-size: 28rpx;
}
.list-footer {
	padding: 24rpx 0 8rpx;
	&.muted {
		color: rgba(255, 255, 255, 0.3);
		font-size: 24rpx;
	}
}
.match-card {
	background: #141414;
	border-radius: 16rpx;
	padding: 28rpx;
	margin-bottom: 24rpx;
	box-sizing: border-box;
	border: 1rpx solid rgba(76, 175, 80, 0.2);
}
.match-card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 20rpx;
	.match-name {
		font-size: 34rpx;
		color: #fff;
		font-weight: 600;
		flex: 1;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.tag {
		font-size: 24rpx;
		padding: 8rpx 16rpx;
		border-radius: 8rpx;
		flex-shrink: 0;
	}
}
.match-rows {
	display: flex;
	flex-direction: column;
	gap: 14rpx;
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 28rpx;
		.row-label {
			display: flex;
			align-items: center;
			gap: 10rpx;
		}
		.row-icon {
			width: 32rpx;
			height: 32rpx;
			flex-shrink: 0;
		}
		.k {
			color: rgba(255, 255, 255, 0.5);
		}
		.v {
			color: rgba(255, 255, 255, 0.9);
			&.accent {
				color: #81c784;
				font-weight: 500;
			}
		}
	}
}
.match-footer {
	display: flex;
	justify-content: flex-end;
	padding-top: 16rpx;
	margin-top: 12rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.06);
	.link-text {
		font-size: 26rpx;
		color: #66bb6a;
	}
}
.announcement-popup {
	width: 640rpx;
	max-height: 72vh;
	padding: 36rpx 28rpx 28rpx;
	box-sizing: border-box;
	.announcement-title {
		font-size: 36rpx;
		font-weight: 600;
		color: #fff;
		text-align: center;
		margin-bottom: 20rpx;
	}
	.announcement-content-wrap {
		max-height: 42vh;
		background: #1e1e1e;
		border-radius: 12rpx;
		padding: 20rpx;
		box-sizing: border-box;
		margin-bottom: 28rpx;
	}
	.announcement-content {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.75);
		line-height: 1.7;
		white-space: pre-wrap;
		word-break: break-all;
	}
	.announcement-btn {
		height: 84rpx;
		line-height: 84rpx;
		text-align: center;
		border-radius: 12rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 30rpx;
		font-weight: 500;
	}
}
</style>
