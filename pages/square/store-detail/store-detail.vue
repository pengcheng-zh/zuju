<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!detail" class="empty">店铺不存在</view>
		<view v-else class="detail">
			<!-- 店铺信息区块：白字、绿色背景及边框 -->
			<view class="store-block">
				<view class="store-name">{{ detail.name || '未命名店铺' }}</view>
				<view v-if="detail.address" class="store-address">{{ detail.address }}</view>
			</view>

			<!-- 参赛人员列表 -->
			<view class="player-section">
				<view class="section-title">参赛人员（{{ detail.currentPlayerCount ?? playerList.length }}人）</view>
				<view v-if="playerListLoading && !playerList.length" class="player-loading">加载中...</view>
				<view v-else-if="!playerList.length" class="player-empty">暂无参赛人员</view>
				<scroll-view v-else class="player-scroll" scroll-y @scrolltolower="loadMorePlayer">
					<view class="player-list">
						<view v-for="(p, index) in playerList" :key="p.userId || index" class="player-item">
							<image 
								class="player-avatar" 
								:src="p.avatar || '/static/logo.png'" 
								mode="aspectFill" 
							/>
							<view class="player-info">
								<text class="player-name">{{ p.username || '未知' }}</text>
								<view class="player-extra">
									<text class="player-no">编号 {{ p.userNo || '-' }}</text>
									<text class="player-count">本店参赛 {{ p.matchCount ?? 0 }} 次</text>
								</view>
							</view>
						</view>
					</view>
					<view v-if="playerListLoading" class="load-more">加载中...</view>
					<view v-else-if="!playerHasMore && playerList.length > 0" class="load-more end">没有更多了</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import { getStoreDetail, getStorePlayerList } from '@/utils/api.js'

export default {
	data() {
		return {
			id: '',
			detail: null,
			loading: true,
			playerList: [],
			playerListLoading: false,
			playerPage: 1,
			playerPageSize: 20,
			playerHasMore: true
		}
	},
	async onLoad(options) {
		this.id = options.id || ''
		if (this.id) {
			await this.fetch()
			this.fetchPlayerList()
		} else {
			this.loading = false
		}
	},
	methods: {
		async fetch() {
			const res = await getStoreDetail(this.id)
			this.loading = false
			if (res?.result && res.object) {
				this.detail = res.object
			}
		},
		async fetchPlayerList() {
			this.playerPage = 1
			this.playerHasMore = true
			this.playerList = []
			await this.loadMorePlayer()
		},
		async loadMorePlayer() {
			if (this.playerListLoading || !this.playerHasMore) return
			this.playerListLoading = true
			try {
				const res = await getStorePlayerList(this.id, {
					page: this.playerPage,
					limit: this.playerPageSize
				})
				if (res?.result && res.object) {
					const list = res.object.list ?? res.object ?? []
					const arr = Array.isArray(list) ? list : []
					if (this.playerPage === 1) {
						this.playerList = arr
					} else {
						if (arr.length > 0) this.playerList = this.playerList.concat(arr)
					}
					// 结果少于 pageSize 说明没有更多了
					this.playerHasMore = arr.length >= this.playerPageSize
					this.playerPage++
				} else {
					this.playerHasMore = false
				}
			} catch (e) {
				this.playerHasMore = false
			} finally {
				this.playerListLoading = false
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
	padding: 32rpx;
}
.loading, .empty {
	text-align: center;
	padding: 48rpx;
	color: rgba(255, 255, 255, 0.5);
}

.store-block {
	background: #2e7d32;
	border: 2rpx solid #81c784;
	border-radius: 16rpx;
	padding: 40rpx 32rpx;
	margin-bottom: 32rpx;
	text-align: center;
	
	.store-name {
		font-size: 40rpx;
		font-weight: 600;
		color: #fff;
		margin-bottom: 16rpx;
	}
	
	.store-address {
		font-size: 28rpx;
		color: #ffffff;
		opacity: 0.95;
		line-height: 1.5;
	}
}

.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #ffffff;
	margin-bottom: 20rpx;
}

.player-section {
	margin-bottom: 32rpx;
	flex: 1;
	display: flex;
	flex-direction: column;
	min-height: 0;
}

.player-scroll {
	flex: 1;
	height: 60vh;
}

.load-more {
	text-align: center;
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.35);
	padding: 24rpx 0;
	&.end { color: #555; }
}

.player-loading, .player-empty {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.35);
	padding: 32rpx 0;
	text-align: center;
}

.player-scroll {
	height: calc(100vh - 380rpx);
}

.player-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
	padding-bottom: 32rpx;
}

.load-more {
	text-align: center;
	padding: 24rpx;
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.35);
	&.end {
		color: rgba(255, 255, 255, 0.5);
	}
}

.player-item {
	display: flex;
	align-items: center;
	gap: 24rpx;
	background: rgba(255, 255, 255, 0.04);
	border-radius: 12rpx;
	padding: 24rpx 28rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.15);
	
	.player-avatar {
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		flex-shrink: 0;
		&.placeholder {
			background: rgba(76, 175, 80, 0.15);
		}
	}
	
	.player-info {
		flex: 1;
		min-width: 0;
	}
	
	.player-name {
		font-size: 32rpx;
		font-weight: 500;
		color: #ffffff;
		display: block;
		margin-bottom: 8rpx;
	}
	
	.player-extra {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		
		.player-no, .player-count {
			display: inline;
		}
	}
}
</style>
