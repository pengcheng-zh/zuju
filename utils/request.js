// const apiHost = "https://api.silentstack.cn"
const apiHost = "http://localhost:8080"       // 仅模拟器可用

const getHeaderAuth = () => {
	const authToken = uni.getStorageSync('authToken')
	// 确保返回的是有效的字符串 token
	if (authToken && typeof authToken === 'string' && authToken.trim().length > 0) {
		return authToken.trim()
	}
	return null
}

export function apiRequest(url, method = 'GET', data = {}) {
	const header = {
		'content-type': 'application/json'
	}
	const authToken = getHeaderAuth()
	if(authToken) {
		header.Authorization = authToken
	}
	
	const handleUnauthorized = () => {
		uni.removeStorageSync('authToken')
		uni.removeStorageSync('userInfo')
		uni.removeStorageSync('expireTime')
		uni.reLaunch({ url: '/pages/middleware/middleware' })
	}

	return new Promise((resolve, reject) => {
		uni.request({
			url: apiHost + url,
			method: method,
			data: data,
			dataType: 'json',
			header: header,
			success(res) {
				if (res.statusCode === 200) {
					const data = res.data
					// message_id === 10005 表示未登录，跳转登录
					if (data && data.message_id === 10005) {
						handleUnauthorized()
						reject({ result: false, message: data.message || '请先登录' })
						return
					}
					resolve(data)
				} else {
					resolve({
						result: false,
						message: res.errMsg
					})
				}
			},
			fail(err) {
				resolve({
					result: false,
					message: err.errMsg
				})
			}
		})
	})
}

export function apiUpload(filePath, url = '/upload/image') {
  const header = {}
  const authToken = getHeaderAuth()
  if (authToken) {
    header.Authorization = authToken
  }
  header['content-type'] = 'multipart/form-data';
  console.log('filePath', filePath);
  return new Promise((resolve) => {
    uni.uploadFile({
      url: apiHost + url,
      filePath: filePath,
      name: 'file',
      header: header,
      success(res) {
        if (res.statusCode === 200) {
          try {
            resolve(JSON.parse(res.data))
          } catch {
            resolve({ result: false, message: '响应解析失败' })
          }
        } else {
          resolve({ result: false, message: `上传失败 HTTP ${res.statusCode}` })
        }
      },
      fail(err) {
        resolve({ result: false, message: err.errMsg })
      }
    })
  })
}