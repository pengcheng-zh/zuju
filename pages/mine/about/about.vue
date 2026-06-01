<template>
	<view class="page">
		<view class="logo-section">
			<image class="logo" src="/static/logo.png" mode="aspectFit" />
			<text class="app-name">沉默的筹码</text>
			<text class="version">版本 1.0.0</text>
		</view>

		<view class="content-section">
			<view class="section-title">关于我们</view>
			<view class="section-text">
				「沉默的筹码」是一款专业的德州扑克比赛管理平台，致力于为德州扑克爱好者提供便捷、公正、专业的比赛服务。
			</view>
			<view class="section-text">
				我们的愿景是打造一个公平竞技、社交互动的德州扑克社区，让每一位玩家都能享受到纯粹的扑克乐趣。
			</view>
		</view>

		<view class="content-section">
			<view class="section-title">核心功能</view>
			<view class="feature-list">
				<view class="feature-item">
					<text class="feature-icon">🎯</text>
					<text class="feature-text">专业赛事管理，支持多种比赛模式</text>
				</view>
				<view class="feature-item">
					<text class="feature-icon">📊</text>
					<text class="feature-text">实时数据统计，记录每场对局</text>
				</view>
				<view class="feature-item">
					<text class="feature-icon">🏆</text>
					<text class="feature-text">段位积分系统，公平竞技排名</text>
				</view>
				<view class="feature-item">
					<text class="feature-icon">🏪</text>
					<text class="feature-text">多店铺支持，就近参与比赛</text>
				</view>
			</view>
		</view>

		<view class="content-section">
			<view class="section-title">联系我们</view>
			<view class="contact-list">
				<view class="contact-item">
					<text class="contact-label">客服邮箱</text>
					<text class="contact-value">support@silentstack.com</text>
				</view>
				<view class="contact-item">
					<text class="contact-label">官方网站</text>
					<text class="contact-value">www.silentstack.com</text>
				</view>
			</view>
		</view>

		<view class="copyright">
			<text>© 2024 沉默的筹码 版权所有</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {}
	}
}
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: #0a0a0a;
	color: #ffffff;
	padding: 40rpx 24rpx;
}

.logo-section {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 40rpx 0 60rpx;

	.logo {
		width: 160rpx;
		height: 160rpx;
		border-radius: 32rpx;
		margin-bottom: 24rpx;
	}

	.app-name {
		font-size: 40rpx;
		font-weight: 600;
		color: #ffffff;
		margin-bottom: 12rpx;
	}

	.version {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
	}
}

.content-section {
	background: #141414;
	border-radius: 16rpx;
	padding: 28rpx;
	margin-bottom: 24rpx;

	.section-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #ffffff;
		margin-bottom: 20rpx;
	}

	.section-text {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		line-height: 1.8;
		margin-bottom: 16rpx;
		&:last-child { margin-bottom: 0; }
	}

	.feature-list {
		.feature-item {
			display: flex;
			align-items: center;
			padding: 16rpx 0;
			.feature-icon {
				font-size: 32rpx;
				margin-right: 16rpx;
			}
			.feature-text {
				font-size: 26rpx;
				color: rgba(255, 255, 255, 0.5);
			}
		}
	}

	.contact-list {
		.contact-item {
			display: flex;
			justify-content: space-between;
			padding: 16rpx 0;
			border-bottom: 1rpx solid #333333;
			&:last-child { border-bottom: none; }
			.contact-label {
				font-size: 26rpx;
				color: rgba(255, 255, 255, 0.5);
			}
			.contact-value {
				font-size: 26rpx;
				color: #81c784;
			}
		}
	}
}

.copyright {
	text-align: center;
	padding: 40rpx 0;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.35);
}
</style>
