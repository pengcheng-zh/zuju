<template>
	<view class="container">
		<view class="header">
			<view class="title">林记实业小程序商城隐私政策</view>
		</view>
		<scroll-view class="content" scroll-y>
			<view class="section">
				<view class="section-title">一、引言</view>
				<view class="section-content">
					我们高度重视您的个人信息保护，遵循合法、正当、必要、诚信的原则，按照本隐私政策处理您的个人信息。本政策将明确告知您我们如何收集、使用、存储、保护您的个人信息，以及您享有的权利，请您仔细阅读。
					<view class="item">您使用本小程序服务，即表示您同意我们按照本政策处理您的个人信息。若您不同意，请勿使用本服务。本政策与《用户服务协议》具有同等法律效力。</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">二、我们收集的个人信息及用途</view>
				<view class="section-content">
					<view class="sub-title">（一）必要个人信息</view>
					<view class="item">1. 手机号：您注册、登录账号时，我们将收集您的手机号（通过短信验证码验证），用于身份核实、账号登录、订单通知、售后联络、账号安全验证等。我们仅在实现上述用途范围内使用手机号，不会用于营销推广（除非您明确同意）。</view>
					<view class="item">2. 微信昵称及头像：若您选择微信授权登录，我们将在获取您明示同意后，收集您的微信昵称和头像，用于账号标识、订单展示、个人中心显示等，不用于其他用途。</view>
					
					<view class="sub-title">（二）可选个人信息</view>
					<view class="item">1. 收货信息：您下单时填写的姓名、收货地址、联系电话（可与注册手机号不一致），用于商品配送、订单核对，我们将严格保密该信息，仅提供给物流服务商用于配送。</view>
					<view class="item">2. 位置信息：若您同意开启定位权限，我们将收集您的位置信息（精度控制在100米范围内），用于推荐附近商品、优化配送路线、判断收货地址是否支持配送，您可随时在手机系统设置中关闭定位权限，不影响基础服务使用。</view>
					<view class="item">3. 相册权限：若您同意开启相册权限，我们将仅获取写入权限，用于您上传商品评价图片、修改个人头像等，您可随时关闭该权限。</view>
					
					<view class="sub-title">（三）自动收集的信息</view>
					<view class="item">我们将自动收集您使用本服务时产生的日志信息，包括访问时间、访问页面、设备型号、操作系统、IP地址等，用于优化服务性能、排查系统故障、保障服务安全，该类信息不涉及个人身份识别。</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">三、个人信息的存储与保护</view>
				<view class="section-content">
					<view class="item">3.1 存储方式：您的个人信息将存储在我们的安全服务器及合作的云服务提供商（符合国家信息安全等级保护要求），采用加密、访问控制等技术措施保障信息安全。</view>
					<view class="item">3.2 存储期限：我们将在实现本政策约定用途所需的最短期限内存储您的个人信息，超出期限后，将依法删除或匿名化处理。手机号、订单信息等将保留至账号注销后1年，法律法规另有规定的除外。</view>
					<view class="item">3.3 保护措施：我们建立了完善的信息安全管理制度，限制员工对个人信息的访问权限，仅授权必要人员处理您的信息；定期开展安全审计、漏洞检测，防范信息泄露、丢失、篡改。</view>
					<view class="item">3.4 风险提示：互联网传输存在一定安全风险，我们无法完全保证信息传输的绝对安全，若因您个人原因导致信息泄露，责任由您自行承担。</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">四、个人信息的共享、转让与公开披露</view>
				<view class="section-content">
					<view class="item">4.1 共享：我们不会向无关第三方共享您的个人信息，仅在以下情况下共享，且会采取加密等安全措施：</view>
					<view class="item">• 经您明示同意；</view>
					<view class="item">• 向物流服务商共享收货信息，用于商品配送；</view>
					<view class="item">• 向支付机构共享订单信息、支付信息，用于完成支付结算；</view>
					<view class="item">• 法律法规要求或司法机关、行政机关指令下共享。</view>
					<view class="item">4.2 转让：我们不会转让您的个人信息，除非获得您的书面同意，且受让方需遵守本隐私政策及相关法律法规，否则我们将终止转让。</view>
					<view class="item">4.3 公开披露：我们不会公开披露您的个人信息，除非经您同意或法律法规另有规定，公开披露时将采取去标识化处理，避免识别个人身份。</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">五、您的个人信息权利</view>
				<view class="section-content">
					<view class="item">5.1 访问与更正：您可在小程序"个人中心"查看、修改您的账号信息、收货地址等，若需修改手机号，可通过验证码验证后操作。</view>
					<view class="item">5.2 删除：您可申请删除账号内的收货地址、评价内容等信息，若需删除手机号，可申请注销账号，账号注销后，我们将按规定删除或匿名化处理您的信息。</view>
					<view class="item">5.3 撤回授权：您可通过手机系统设置关闭定位、相册等权限，撤回对该类信息收集的授权；若撤回手机号授权，将无法继续使用账号登录及相关服务，需注销账号。</view>
					<view class="item">5.4 账号注销：您可联系客服申请注销账号，我们将在3个工作日内审核处理，账号注销后，您将无法恢复账号信息及相关数据。</view>
					<view class="item">5.5 投诉与建议：若您对个人信息处理有疑问、投诉或建议，可联系客服，我们将在3个工作日内响应并处理。</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">六、未成年人个人信息保护</view>
				<view class="section-content">
					未满18周岁的未成年人使用本服务，需在监护人陪同下进行，监护人应承担相应监护责任。我们不主动收集未成年人的个人信息，若监护人发现未成年人信息被收集，可联系我们删除，我们将及时处理。未成年人单笔订单金额限制在500元以内。
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">七、隐私政策的更新</view>
				<view class="section-content">
					我们有权根据法律法规更新及业务调整修订本隐私政策，修订后将通过小程序弹窗、公告等方式通知您，您继续使用本服务即视为同意修订后的政策。
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">八、联系方式</view>
				<view class="section-content">
					若您对本隐私政策有任何疑问、投诉或建议，可通过以下方式联系我们：
					<view class="item">客服电话：18588282232</view>
					<view class="item">客服邮箱：linjisy@163.com</view>
					<view class="item">工作时间：8:00-18:00</view>
				</view>
			</view>
			
			<view class="section">
				<view class="section-title">九、生效日期</view>
				<view class="section-content">
					本隐私政策自发布之日起生效。
					<view class="item">林记实业</view>
					<view class="item">2026年2月4日</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				
			};
		}
	}
</script>

<style lang="less">
	.container {
		width: 100vw;
		min-height: 100vh;
		background-color: #F7F7F7;
		padding-bottom: 40rpx;
	}
	
	.header {
		position: sticky;
		top: 0;
		background-color: #FFFFFF;
		padding: 20rpx 48rpx;
		border-bottom: 1rpx solid #EEEEEE;
		z-index: 100;
		
		.title {
			font-family: Alibaba PuHuiTi, Alibaba PuHuiTi;
			font-weight: bold;
			font-size: 36rpx;
			color: #333333;
			text-align: center;
		}
	}
	
	.content {
		padding: 48rpx;
		height: calc(100vh - 120rpx);
	}
	
	.section {
		margin-bottom: 48rpx;
		
		.section-title {
			font-family: Alibaba PuHuiTi, Alibaba PuHuiTi;
			font-weight: bold;
			font-size: 32rpx;
			color: #333333;
			margin-bottom: 24rpx;
		}
		
		.section-content {
			font-family: PingFangSC, PingFang SC;
			font-weight: 400;
			font-size: 28rpx;
			color: rgba(255, 255, 255, 0.35);
			line-height: 48rpx;
			
			.sub-title {
				font-weight: 500;
				color: #333333;
				margin-top: 24rpx;
				margin-bottom: 12rpx;
			}
			
			.item {
				margin-top: 16rpx;
				padding-left: 24rpx;
			}
		}
	}
	
	.footer-note {
		margin-top: 60rpx;
		text-align: center;
		
		.note-text {
			font-family: PingFangSC, PingFang SC;
			font-weight: 400;
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.45);
		}
	}
</style>
