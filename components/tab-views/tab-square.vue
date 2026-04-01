<template>
	<view class="square-page tab-view-root" v-show="active">
		<view class="map-wrap">
			<map
				class="map"
				:latitude="mapCenter.latitude"
				:longitude="mapCenter.longitude"
				:markers="markers"
				:scale="10"
				@markertap="onMarkerTap"
			/>
			<view class="map-tip">正在进行的比赛店铺</view>
		</view>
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
		<scroll-view
			v-show="subTabIndex === 0"
			class="list-scroll"
			scroll-y
			@scrolltolower="loadMoreOngoing"
		>
			<view class="list-inner">
				<view v-if="ongoingLoading" class="loading-wrap"><text>加载中...</text></view>
				<view v-else-if="!ongoingList.length" class="empty">暂无进行中的对局</view>
				<view v-else v-for="(item, index) in ongoingList" :key="item.id" class="match-card" @tap="goMatchDetail(item.id)">
					<view class="match-card-head">
						<text class="match-name">{{ item.name || '未命名比赛' }}</text>
						<view v-if="item.status" class="match-status">{{ item.status === 'P' ? '进行中' : '已结束' }}</view>
					</view>
					<view class="match-info">
						<view class="info-row">
							<view class="info-icon info-icon--people" />
							<text class="info-item">参赛 {{ item.playerCount }}人</text>
						</view>
						<view class="info-row">
							<view class="info-icon info-icon--chip" />
							<text class="info-item">均筹 {{ item.avgChips || '0' }}</text>
						</view>
						<view class="info-row">
							<view class="info-icon info-icon--level" />
							<text class="info-item">级别 {{ item.currentLevel || '1' }}： {{ item.minChips || '0' }}/{{ item.maxChips || '0' }}</text>
						</view>
					</view>
					<view v-if="item.storeName" class="match-store">
						<image class="store-icon" src="/static/icons/icon-location.png" mode="aspectFit" />
						<text class="match-store-name" :class="'match-store-name--' + (item.storeId % 5)">{{ item.storeName }}</text>
					</view>
					<view class="match-footer">
						<text class="link-text">查看详情</text>
					</view>
				</view>
			</view>
		</scroll-view>
		<scroll-view v-show="subTabIndex === 1" class="list-scroll" scroll-y @scrolltolower="loadMoreStores">
			<view class="list-inner">
				<view v-if="storesLoading" class="loading-wrap"><text>加载中...</text></view>
				<view v-else-if="!storeList.length" class="empty">暂无店铺</view>
				<view v-else v-for="item in storeList" :key="item.id" class="store-card" @tap="goStoreDetail(item.id)">
				<view class="store-name">{{ item.name }}</view>
				<view class="store-info">
					<view class="store-info-row">
						<view class="store-info-item">
							<text class="store-info-value">{{ item.currentMatchCount || 0 }}场</text>
							<text class="store-info-label">进行中对局</text>
						</view>
						<view class="store-info-item">
							<text class="store-info-value">{{ item.currentPlayerCount || 0 }}人</text>
							<text class="store-info-label">当前参赛人数</text>
						</view>
					</view>
					<view class="store-info-row">
						<view class="store-info-item">
							<text class="store-info-value">{{ item.totalMatchCount || 0 }}场</text>
							<text class="store-info-label">历史对局</text>
						</view>
						<view class="store-info-item">
							<text class="store-info-value">{{ item.totalPlayerCount || 0 }}人</text>
							<text class="store-info-label">历史参赛人数</text>
						</view>
					</view>
				</view>
				<view class="store-footer">
					<text class="store-link-text">查看详情</text>
				</view>
			</view>
			</view>
		</scroll-view>

		<uni-popup ref="announcementPopup" type="center" background-color="#f0c4d8" border-radius="20rpx">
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
import { getStoresWithMatches, getOngoingMatches, getStoreAllianceList, getLatestAnnouncement } from '@/utils/api.js'

export default {
	name: 'TabSquare',
	props: { active: { type: Boolean, default: false } },
	data() {
		return {
			subTabs: ['进行中的对局', '店铺联盟'],
			subTabIndex: 0,
			mapCenter: { latitude: 31.335688, longitude: 120.617585 },
			markers: [],
			storesForMap: [],
			ongoingList: [

			],
			storeDataPage: 1,
			storeDataPageSize: 10,
			matchDataPage: 1,
			matchDataPageSize: 10,
			ongoingLoading: false,
			storeList: [],
			storesLoading: false,
			announcement: {
				id: '',
				title: '',
				content: ''
			}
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
			this.checkAnnouncement()
		}
	},
	methods: {
		/** 地图、进行中列表、店铺联盟列表（不含公告弹窗） */
		refresh() {
			this.loadMapStores()
			this.loadOngoing()
			this.storeDataPage = 1
			this.storeList = []
			this.loadStores()
		},
		async loadMapStores() {
			const res = await getStoresWithMatches()
			if (!res?.result || !res.object?.list) return
			const list = res.object.list || []
			this.storesForMap = list
			this.markers = list.map((s, i) => {
				const n = Number(s.currentPlayerCount) || 0
				const m = {
					id: i,
					latitude: s.latitude,
					longitude: s.longitude,
					title: s.name,
					width: 36,
					height: 36
				}
				// 有人时显示人数气泡；0 人仅保留打点，不展示 callout 内容
				if (n > 0) {
					m.callout = {
						content: `${n}人`,
						display: 'ALWAYS',
						padding: 8,
						borderRadius: 8,
						fontSize: 13,
						color: '#ffffff',
						bgColor: '#ad1457',
						borderColor: '#ffffff'
					}
				}
				return m
			})
		},
		async loadOngoing() {
			this.ongoingLoading = true
			const res = await getOngoingMatches()
			this.ongoingLoading = false
			if (res?.result && res.object?.list) this.ongoingList = res.object.list
		},
		async loadStores() {
			this.storesLoading = true
			const res = await getStoreAllianceList({ page: this.storeDataPage, limit: this.storeDataPageSize })
			this.storesLoading = false
			if (res?.result && res.object?.list) {
				this.storeList = [...this.storeList, ...res.object.list]
				this.storeDataPage += 1
			}else{
				this.storeDataPage = 1
				this.storeList = []
			}
		},
		loadMoreOngoing() {},
		loadMoreStores() {
			this.loadStores()
		},
		onMarkerTap(e) {
			const store = this.storesForMap[e.detail.markerId]
			if (store?.id) this.goStoreDetail(store.id)
		},
		goMatchDetail(id) {
			uni.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` })
		},
		goStoreDetail(id) {
			uni.navigateTo({ url: `/pages/square/store-detail/store-detail?id=${id}` })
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
.square-page {
	height: 100%;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	background: #ffd6e8;
	color: #2a1218;
}
.map-wrap {
	flex-shrink: 0;
	height: 400rpx;
	min-height: 400rpx;
	position: relative;
	width: 100%;
	.map {
		width: 100%;
		height: 100%;
		min-height: 200px;
	}
	.map-tip { position: absolute; left: 24rpx; bottom: 16rpx; font-size: 28rpx; color: rgba(255,255,255,0.9); }
}
.tabs-header {
	flex-shrink: 0;
	display: flex;
	background: #f0c4d8;
	.tab-item {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 26rpx;
		font-size: 32rpx;
		font-weight: 500;
		color: #854058;
		&.active { color: #c9a227; font-weight: 600; border-bottom: 4rpx solid #c9a227; }
	}
}
.list-scroll {
	flex: 1;
}
.list-inner {
	padding: 24rpx;
	// 底部 tab bar 区域高度
	padding-bottom: 360rpx;
	box-sizing: border-box;
}
.loading-wrap, .empty { text-align: center; padding: 48rpx; color: #854058; font-size: 32rpx; }
.match-card {
	background: #f0c4d8;
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	box-sizing: border-box;
	.match-card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		margin-bottom: 16rpx;
		.match-name { font-size: 40rpx; color: #2a1218; font-weight: 600; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
		.match-status { font-size: 26rpx; color: #c9a227; padding: 8rpx 16rpx; background: rgba(201,162,39,0.2); border-radius: 8rpx; flex-shrink: 0; }
	}
	.match-store {
		display: flex;
		align-items: center;
		gap: 8rpx;
		font-size: 24rpx;
		margin-top: 16rpx;
		margin-bottom: 12rpx;
		.store-icon {
			width: 28rpx;
			height: 28rpx;
			flex-shrink: 0;
		}
		/* 与 #f0c4d8 卡片对比清晰，且与玫粉/金主题协调的 5 色循环 */
		.match-store-name { font-weight: 600; }
		.match-store-name--0 { color: #c2185b; } /* 玫红，呼应 #e91e63 */
		.match-store-name--1 { color: #ea580c; } /* 亮橙，与玫红/紫区分开，浅底上更醒目 */
		.match-store-name--2 { color: #1e40af; } /* 深蓝，与暖粉、橙、玫红形成强对比 */
		.match-store-name--3 { color: #0f766e; } /* 青绿，与暖粉形成冷暖对比 */
		.match-store-name--4 { color: #5b21b6; } /* 紫，与粉金搭配常见 */
	}
	.match-info {
		display: flex;
		flex-direction: column;
		gap: 14rpx;
		font-size: 32rpx;
		color: #8a4060;
		margin-bottom: 20rpx;
		.info-row {
			display: flex;
			align-items: center;
			gap: 14rpx;
			.info-icon {
				width: 32rpx;
				height: 32rpx;
				flex-shrink: 0;
				background: rgba(201,162,39,0.35);
				border-radius: 6rpx;
			}
			.info-icon--people { border-radius: 50%; background: url('@/static/icons/icon-player.png') no-repeat center center; background-size: 100% 100%; }
			.info-icon--chip { border-radius: 50%; background: url('@/static/icons/icon-chips.png') no-repeat center center; background-size: 100% 100%; }
			.info-icon--level { border-radius: 50%; background: url('@/static/icons/icon-level.png') no-repeat center center; background-size: 100% 100%; }
			.info-item { line-height: 1.45; flex: 1; min-width: 0; }
		}
	}
	.match-footer {
		display: flex;
		justify-content: flex-end;
		padding-top: 16rpx;
		border-top: 1rpx solid rgba(233, 30, 99, 0.08);
		.link-text { font-size: 26rpx; color: #8f4a62; font-weight: 400; }
	}
}
.store-card {
	background: #f0c4d8;
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	.store-name { font-size: 38rpx; color: #2a1218; font-weight: 500; margin-bottom: 20rpx; }
	.store-info {
		display: flex;
		flex-direction: column;
		gap: 20rpx;
		.store-info-row {
			display: flex;
			gap: 24rpx;
		}
		.store-info-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: 6rpx;
			.store-info-value {
				font-size: 40rpx;
				font-weight: 600;
				color: #c9a227;
			}
			.store-info-label {
				font-size: 26rpx;
				color: #854058;
			}
		}
	}
	.store-footer {
		display: flex;
		justify-content: flex-end;
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid rgba(233, 30, 99, 0.08);
		.store-link-text { font-size: 26rpx; color: #8f4a62; font-weight: 400; }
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
		color: #2a1218;
		text-align: center;
		margin-bottom: 20rpx;
	}
	.announcement-content-wrap {
		max-height: 42vh;
		background: #e8a4bc;
		border-radius: 12rpx;
		padding: 20rpx;
		box-sizing: border-box;
		margin-bottom: 28rpx;
	}
	.announcement-content {
		font-size: 28rpx;
		color: #5a2040;
		line-height: 1.7;
		white-space: pre-wrap;
		word-break: break-all;
	}
	.announcement-btn {
		height: 84rpx;
		line-height: 84rpx;
		text-align: center;
		border-radius: 12rpx;
		background: #e91e63;
		color: #fff;
		font-size: 30rpx;
		font-weight: 500;
	}
}
</style>
