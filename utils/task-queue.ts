import plimit from 'p-limit'

// 任务队列配置
const RPM = Number.parseInt(process.env.RPM) // 每分钟请求次数限制
const MAX_PRALLEL = Number.parseInt(process.env.MAX_PRALLEL) // 最大并行数量

// 创建并发限制器
const limit = plimit(MAX_PRALLEL)

// 请求时间记录数组，用于跟踪RPM限制
const requestTimes: number[] = []

// 清理过期请求记录的辅助函数
function cleanExpiredRequests() {
  const now = Date.now()
  const oneMinuteAgo = now - 60 * 1000
  
  // 移除一分钟前的请求记录
  while (requestTimes.length > 0 && requestTimes[0] < oneMinuteAgo) {
    requestTimes.shift()
  }
}

// 检查是否达到RPM限制
function canMakeRequest(): boolean {
  cleanExpiredRequests()
  return requestTimes.length < RPM
}

// 记录请求时间
function recordRequest() {
  requestTimes.push(Date.now())
}

// 等待直到可以发送下一个请求
async function waitForNextSlot(): Promise<void> {
  while (!canMakeRequest()) {
    // 计算需要等待的时间
    const oldestRequest = requestTimes[0]
    const now = Date.now()
    const waitTime = 60 * 1000 - (now - oldestRequest) + 100 // 额外100ms缓冲
    
    if (waitTime > 0) {
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
    
    cleanExpiredRequests()
  }
}

// 任务队列主函数
export async function queueUpPromise<T>(callback: () => Promise<T> | T): Promise<T> {
  // 等待直到可以发送请求
  await waitForNextSlot()
  
  // 记录请求
  recordRequest()
  
  // 使用p-limit控制并发，并执行回调
  return limit(async () => {
    try {
      return await callback()
    } catch (error) {
      console.error('Task execution failed:', error)
      throw error
    }
  })
}

// 获取当前队列状态
export function getQueueStatus() {
  cleanExpiredRequests()
  return {
    currentRequests: requestTimes.length,
    maxRPM: RPM,
    maxParallel: MAX_PRALLEL,
    canMakeRequest: canMakeRequest()
  }
}

// 清空队列（用于测试或重置）
export function clearQueue() {
  requestTimes.length = 0
}