<template>
	<view class="create-page tab-view-root" v-show="active">
		<scroll-view class="form-scroll" scroll-y @scrolltolower="loadMoreUsers">
			<!-- 房间名 -->
			<view class="section">
				<view class="section-head">
					<text class="section-title">房间名</text>
				</view>
				<input
					class="room-name-input"
					type="text"
					v-model="roomName"
					placeholder="请输入房间名"
					placeholder-class="ph"
					maxlength="30"
				/>
			</view>

			<!-- 玩法（多选） -->
			<view class="section">
				<view class="section-head">
					<text class="section-title">玩法</text>
					<text class="section-hint">可多选</text>
				</view>
				<view v-if="rulesLoading" class="section-loading">加载中...</view>
				<view v-else-if="!ruleList.length" class="section-empty">暂无玩法</view>
				<view v-else class="chip-grid">
					<view
						v-for="item in ruleList"
						:key="item.id"
						class="chip"
						:class="{ active: isRuleSelected(item.id) }"
						@tap="toggleRule(item.id)"
					>
						{{ item.name }}
					</view>
				</view>
			</view>

			<!-- 级别 + 开始时间 -->
			<view class="section">
				<view class="section-head">
					<text class="section-title">级别</text>
				</view>
				<view class="level-row">
					<view
						v-for="opt in levelOptions"
						:key="opt.value"
						class="level-tab"
						:class="{ active: currentLevel === opt.value }"
						@tap="currentLevel = opt.value"
					>
						{{ opt.label }}
					</view>
				</view>
				<view class="field-row" @tap="openStartTimePicker">
					<text class="field-label">开始时间</text>
					<view class="field-value-row">
						<text class="field-value">{{ startTimeDisplay }}</text>
						<text class="field-arrow">›</text>
					</view>
				</view>
			</view>

			<!-- 屏蔽用户 -->
			<view class="section">
				<view class="section-head">
					<text class="section-title">屏蔽用户</text>
					<text class="section-hint">已选 {{ blockedUserIds.length }} 人</text>
				</view>
				<view class="search-bar">
					<input
						class="search-input"
						v-model="userKeyword"
						placeholder="搜索用户名称或ID"
						placeholder-class="ph"
						confirm-type="search"
						@confirm="searchUsers"
					/>
					<view class="search-btn" @tap="searchUsers">搜索</view>
				</view>
				<view v-if="userLoading && !userList.length" class="section-loading">加载中...</view>
				<view v-else-if="!userList.length" class="section-empty">暂无用户</view>
				<view v-else class="user-list">
					<view
						v-for="item in userList"
						:key="getUserKey(item)"
						class="user-item"
						:class="{ blocked: isUserBlocked(item) }"
						@tap="toggleBlockUser(item)"
					>
						<image class="user-avatar" :src="item.avatar || '/static/logo.png'" mode="aspectFill" />
						<view class="user-info">
							<text class="user-name">{{ item.username || item.nickName || '--' }}</text>
							<text class="user-meta">ID: {{ item.userNo || item.id || '--' }}</text>
						</view>
						<view class="block-check" :class="{ on: isUserBlocked(item) }">
							<text v-if="isUserBlocked(item)">已屏蔽</text>
							<text v-else>屏蔽</text>
						</view>
					</view>
				</view>
				<view v-if="userLoading && userList.length" class="list-footer">加载中...</view>
				<view v-else-if="userList.length && !userHasMore" class="list-footer muted">— 已加载全部 —</view>
			</view>

			<button class="submit-btn" :disabled="submitting" @tap="onSubmit">
				{{ submitting ? '提交中...' : '创建对局' }}
			</button>
		</scroll-view>

		<uni-popup ref="timePopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="time-popup">
				<view class="picker-title">开始时间</view>
				<picker mode="date" :value="datePart" @change="onDateChange">
					<view class="time-row">
						<text class="time-label">日期</text>
						<text class="time-val">{{ datePart }}</text>
					</view>
				</picker>
				<picker mode="time" :value="timePart" @change="onTimeChange">
					<view class="time-row">
						<text class="time-label">时间</text>
						<text class="time-val">{{ timePart }}</text>
					</view>
				</picker>
				<view class="picker-actions single">
					<view class="picker-btn confirm full" @tap="confirmStartTime">完成</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getMatchRules, getAdminUserList, createLobbyMatch } from '@/utils/api.js'

export default {
	name: 'TabCreate',
	props: { active: { type: Boolean, default: false } },
	data() {
		const now = new Date()
		const pad = n => String(n).padStart(2, '0')
		const d = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
		const t = `${pad(now.getHours())}:${pad(now.getMinutes())}`
		return {
			roomName: '',
			ruleList: [],
			rulesLoading: false,
			selectedRuleIds: [],
			levelOptions: [
				{ label: 'A级别', value: 1 },
				{ label: 'B级别', value: 2 },
				{ label: 'C级别', value: 3 }
			],
			currentLevel: 1,
			startTimestamp: now.getTime(),
			datePart: d,
			timePart: t,
			userKeyword: '',
			userList: [],
			userLoading: false,
			userPage: 1,
			userPageSize: 20,
			userHasMore: true,
			blockedUserIds: [],
			submitting: false
		}
	},
	computed: {
		startTimeDisplay() {
			return `${this.datePart} ${this.timePart}`
		}
	},
	watch: {
		active(v) {
			if (v) this.onPageShow()
		}
	},
	mounted() {
		if (this.active) this.onPageShow()
	},
	methods: {
		onPageShow() {
			this.syncDateTimeFromTimestamp()
			if (!this.ruleList.length) this.fetchRules()
			if (!this.userList.length) this.fetchUsers(true)
		},
		syncDateTimeFromTimestamp() {
			const x = new Date(this.startTimestamp)
			const pad = n => String(n).padStart(2, '0')
			this.datePart = `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
			this.timePart = `${pad(x.getHours())}:${pad(x.getMinutes())}`
		},
		async fetchRules() {
			this.rulesLoading = true
			const res = await getMatchRules()
			this.rulesLoading = false
			let list = []
			if (res?.result && res.object?.list) list = res.object.list
			else if (res?.result && Array.isArray(res.object)) list = res.object
			this.ruleList = list.filter(item => item && item.id != null)
		},
		isRuleSelected(id) {
			return this.selectedRuleIds.includes(id)
		},
		toggleRule(id) {
			const idx = this.selectedRuleIds.indexOf(id)
			if (idx >= 0) {
				this.selectedRuleIds.splice(idx, 1)
			} else {
				this.selectedRuleIds.push(id)
			}
		},
		openStartTimePicker() {
			this.syncDateTimeFromTimestamp()
			this.$refs.timePopup?.open()
		},
		onDateChange(e) {
			this.datePart = e.detail.value
		},
		onTimeChange(e) {
			this.timePart = e.detail.value
		},
		confirmStartTime() {
			const [y, mo, d] = this.datePart.split('-').map(Number)
			const [hh, mm] = this.timePart.split(':').map(Number)
			this.startTimestamp = new Date(y, mo - 1, d, hh, mm, 0, 0).getTime()
			this.$refs.timePopup?.close()
		},
		formatStartTimeParam() {
			const [y, mo, d] = this.datePart.split('-')
			return `${y}-${mo}-${d} ${this.timePart}:00`
		},
		getUserKey(item) {
			return item.id ?? item.userId ?? item.userNo
		},
		getUserId(item) {
			return item.id ?? item.userId
		},
		searchUsers() {
			this.fetchUsers(true)
		},
		loadMoreUsers() {
			if (!this.userHasMore || this.userLoading) return
			this.fetchUsers(false)
		},
		async fetchUsers(reset = false) {
			if (this.userLoading) return
			if (!reset && !this.userHasMore) return
			if (reset) {
				this.userPage = 1
				this.userList = []
				this.userHasMore = true
			}
			this.userLoading = true
			const res = await getAdminUserList({
				keyword: (this.userKeyword || '').trim(),
				page: this.userPage,
				limit: this.userPageSize
			})
			this.userLoading = false
			if (!res?.result) {
				if (reset) {
					this.userList = []
					this.userHasMore = false
				}
				return
			}
			const obj = res.object
			let rows = []
			if (obj && Array.isArray(obj.list)) rows = obj.list
			else if (Array.isArray(obj)) rows = obj
			this.userList = reset ? rows : [...this.userList, ...rows]
			this.userHasMore = rows.length >= this.userPageSize
			if (this.userHasMore) this.userPage++
		},
		isUserBlocked(item) {
			const id = this.getUserId(item)
			return id != null && this.blockedUserIds.includes(id)
		},
		toggleBlockUser(item) {
			const id = this.getUserId(item)
			if (id == null) return
			const idx = this.blockedUserIds.indexOf(id)
			if (idx >= 0) {
				this.blockedUserIds.splice(idx, 1)
			} else {
				this.blockedUserIds.push(id)
			}
		},
		async onSubmit() {
			if (this.submitting) return
			const name = (this.roomName || '').trim()
			if (!name) {
				uni.showToast({ title: '请输入房间名', icon: 'none' })
				return
			}
			if (!this.selectedRuleIds.length) {
				uni.showToast({ title: '请至少选择一种玩法', icon: 'none' })
				return
			}
			if (!this.currentLevel) {
				uni.showToast({ title: '请选择级别', icon: 'none' })
				return
			}
			this.submitting = true
			const data = {
				matchName: name,
				ruleIds: [...this.selectedRuleIds],
				currentLevel: this.currentLevel,
				startTime: this.formatStartTimeParam(),
				blockUserIds: [...this.blockedUserIds]
			}
			const res = await createLobbyMatch(data)
			this.submitting = false
			if (res?.result) {
				uni.showToast({ title: '组局创建成功', icon: 'success' })
				this.roomName = ''
				this.selectedRuleIds = []
				this.blockedUserIds = []
				this.currentLevel = 1
				const now = new Date()
				this.startTimestamp = now.getTime()
				this.syncDateTimeFromTimestamp()
			} else {
				uni.showToast({ title: res?.message || '创建失败', icon: 'none' })
			}
		}
	}
}
</script>

<style lang="scss" scoped>
.create-page {
	min-height: 100vh;
	background: #0a0a0a;
	color: rgba(255, 255, 255, 0.92);
	padding: 24rpx;
	padding-bottom: 360rpx;
	box-sizing: border-box;
}
.form-scroll {
	max-height: 100%;
}
.section {
	background: #141414;
	border-radius: 16rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.2);
	padding: 24rpx 28rpx;
	margin-bottom: 24rpx;
}
.section-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: 20rpx;
}
.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #fff;
}
.section-hint {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.section-loading,
.section-empty {
	text-align: center;
	padding: 32rpx 0;
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.45);
}
.room-name-input {
	width: 100%;
	height: 80rpx;
	padding: 0 24rpx;
	box-sizing: border-box;
	font-size: 30rpx;
	color: #fff;
	background: #1e1e1e;
	border-radius: 8rpx;
}
.ph {
	color: rgba(255, 255, 255, 0.35);
}
.chip-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}
.chip {
	padding: 14rpx 28rpx;
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.75);
	background: #1e1e1e;
	border-radius: 8rpx;
	border: 1rpx solid transparent;
	&.active {
		color: #81c784;
		font-weight: 600;
		background: rgba(76, 175, 80, 0.12);
		border-color: rgba(129, 199, 132, 0.35);
	}
}
.level-row {
	display: flex;
	gap: 32rpx;
	margin-bottom: 24rpx;
	padding-bottom: 24rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
}
.level-tab {
	font-size: 30rpx;
	color: rgba(255, 255, 255, 0.45);
	padding: 8rpx 0;
	&.active {
		color: #81c784;
		font-weight: 600;
	}
}
.field-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
}
.field-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.55);
}
.field-value-row {
	display: flex;
	align-items: center;
	gap: 8rpx;
}
.field-value {
	font-size: 28rpx;
	color: #81c784;
	font-weight: 500;
}
.field-arrow {
	font-size: 32rpx;
	color: rgba(255, 255, 255, 0.35);
}
.search-bar {
	display: flex;
	align-items: center;
	gap: 16rpx;
	margin-bottom: 20rpx;
}
.search-input {
	flex: 1;
	height: 72rpx;
	padding: 0 24rpx;
	font-size: 28rpx;
	color: #fff;
	background: #1e1e1e;
	border-radius: 8rpx;
}
.search-btn {
	flex-shrink: 0;
	padding: 0 28rpx;
	height: 72rpx;
	line-height: 72rpx;
	font-size: 28rpx;
	color: #81c784;
	background: rgba(76, 175, 80, 0.12);
	border-radius: 8rpx;
}
.user-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.user-item {
	display: flex;
	align-items: center;
	padding: 20rpx;
	background: #1e1e1e;
	border-radius: 12rpx;
	border: 1rpx solid transparent;
	&.blocked {
		border-color: rgba(255, 193, 7, 0.35);
		background: rgba(255, 193, 7, 0.08);
	}
}
.user-avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	flex-shrink: 0;
	margin-right: 20rpx;
	background: #2e2e2e;
}
.user-info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}
.user-name {
	font-size: 28rpx;
	color: #fff;
	font-weight: 500;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.user-meta {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.block-check {
	flex-shrink: 0;
	font-size: 24rpx;
	padding: 10rpx 20rpx;
	border-radius: 8rpx;
	color: rgba(255, 255, 255, 0.55);
	background: #333;
	&.on {
		color: #ffc107;
		background: rgba(255, 193, 7, 0.15);
	}
}
.list-footer {
	text-align: center;
	padding: 24rpx 0 8rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
	&.muted {
		color: rgba(255, 255, 255, 0.3);
	}
}
.submit-btn {
	background: linear-gradient(180deg, #2e7d32 0%, #1b5e20 100%);
	color: #fff;
	font-size: 32rpx;
	border-radius: 12rpx;
	border: none;
	height: 88rpx;
	line-height: 88rpx;
	margin-top: 8rpx;
	&[disabled] {
		opacity: 0.6;
	}
}
.picker-title {
	padding: 32rpx;
	font-size: 32rpx;
	color: #fff;
	text-align: center;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
}
.time-popup {
	padding-bottom: env(safe-area-inset-bottom);
}
.time-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 24rpx 32rpx;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
}
.time-label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.55);
}
.time-val {
	font-size: 30rpx;
	color: #81c784;
}
.picker-actions {
	display: flex;
	border-top: 1rpx solid rgba(255, 255, 255, 0.08);
	padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
	&.single {
		padding-bottom: env(safe-area-inset-bottom);
	}
	.picker-btn {
		flex: none;
		width: 100%;
		padding: 28rpx;
		font-size: 30rpx;
		text-align: center;
		&.confirm {
			color: #81c784;
			font-weight: 500;
		}
	}
}
</style>

<style lang="scss">
.create-page .uni-popup {
	z-index: 10050 !important;
}
</style>
