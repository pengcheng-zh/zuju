<script>
	import { checkLogin } from './utils/login.js'
	
	export default {
		onLaunch: function(options) {
			console.log('App Launch', options)
			// onLaunch 只在首次启动时调用一次
			// 如果用户通过分享链接首次打开应用，需要在这里拦截
			this.checkAndRedirect(options)
		},
		onShow: function(options) {
			console.log('App Show', options)
			
			this.updateApp()
			// onShow 在每次应用显示时都会调用，包括：
			// 1. 首次启动时（紧跟在 onLaunch 之后，但此时如果 onLaunch 已跳转，当前页面是 middleware，会被过滤）
			// 2. 应用已运行时通过分享链接打开（只有 onShow 会触发，onLaunch 不会触发）
			// 所以两个都需要检查，但不会重复跳转
			this.checkAndRedirect(options)
		},
		
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			checkAndRedirect: function(options) {
				// 获取当前页面路径
				let currentRoute = ''
				let queryParams = {}
				
				// 优先从 options 中获取路径（分享链接场景，options.path 存在说明是通过分享链接打开的）
				if (options && options.path) {
					// options.path 可能是完整路径，需要去掉开头的斜杠
					currentRoute = options.path.startsWith('/') ? options.path.substring(1) : options.path
					queryParams = options.query || {}
				} else {
					// 从 getCurrentPages 获取（正常启动场景）
					const pages = getCurrentPages()
					if (pages && pages.length > 0) {
						const currentPage = pages[pages.length - 1]
						if (currentPage) {
							currentRoute = currentPage.route || ''
							queryParams = currentPage.options || {}
						}
					}
				}
				
				console.log('currentRoute', currentRoute)
				// 如果无法获取路径，跳过检查（可能是首次启动到 middleware）
				if (!currentRoute) {
					return
				}
				
				// 不需要登录检查的页面列表
				const publicPages = [
			'pages/middleware/middleware'
				]
				
				// 如果当前页面是公开页面，不需要检查
				if (publicPages.some(page => currentRoute.includes(page))) {
					return
				}
				
				// 检查登录状态
				const isLogin = checkLogin()
				if (!isLogin) {
					// 保存目标路径和参数，用于登录后跳转
					let targetPath = '/' + currentRoute
					if (queryParams && Object.keys(queryParams).length > 0) {
						const query = Object.keys(queryParams)
							.map(key => `${key}=${encodeURIComponent(queryParams[key])}`)
							.join('&')
						if (query) {
							targetPath += '?' + query
						}
					}
					
					console.log('未登录，保存目标路径:', targetPath)
					// 保存目标路径
					uni.setStorageSync('targetPath', targetPath)
					
					// 跳转到 middleware 进行登录检查
					uni.reLaunch({
						url: '/pages/middleware/middleware'
					})
				}
			},
			updateApp: function() {
				/*#ifdef MP-WEIXIN*/
				console.log('wechat update')
				const updateManager = uni.getUpdateManager()
				updateManager.onCheckForUpdate(function(res){
					console.log("是否有最新版本", res.hasUpdate)
				});
				
				updateManager.onUpdateReady(function(res){
					uni.showModal({
						title: '更新提示',
						content: '新版本已准备好，是否重启应用？',
						success(res) {
							if(res.confirm) {
								updateManager.applyUpdate()
							}
						}
					})
				});
				updateManager.onUpdateFailed(function(res) {
					uni.showToast({
						title: '更新失败',
						icon:'error'
					})
				});
				/*#endif*/
			}
		}
	}
</script>

<style lang="less">
	/* 全局粉色背景，避免 tab 切换时闪白屏 */
	page {
		background-color: #ffd6e8;
	}
	/*每个页面公共css */
	::-webkit-scrollbar {
	  width: 0 !important;
	  height: 0 !important;
	  display: none;
	  overflow: hidden;
	}
</style>
