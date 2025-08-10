import { NextRequest } from 'next/server'

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

export interface LogContext {
  requestId?: string
  userId?: string
  action?: string
  duration?: number
  [key: string]: unknown
}

class Logger {
  private level: LogLevel
  private isDevelopment: boolean

  constructor() {
    this.level = this.getLogLevel()
    this.isDevelopment = process.env.NODE_ENV === 'development'
  }

  private getLogLevel(): LogLevel {
    const envLevel = process.env.LOG_LEVEL?.toUpperCase()
    switch (envLevel) {
      case 'DEBUG': return LogLevel.DEBUG
      case 'INFO': return LogLevel.INFO
      case 'WARN': return LogLevel.WARN
      case 'ERROR': return LogLevel.ERROR
      case 'FATAL': return LogLevel.FATAL
      default: return this.isDevelopment ? LogLevel.DEBUG : LogLevel.INFO
    }
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString()
    const levelName = LogLevel[level]
    const contextStr = context ? ` | ${JSON.stringify(context,)}` : ''
    
    return `[${timestamp}] ${levelName}: ${message}${contextStr}`
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.level
  }

  private log(level: LogLevel, message: string, context?: LogContext): void {
    if (!this.shouldLog(level)) return

    const formattedMessage = this.formatMessage(level, message, context)
    
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage)
        break
      case LogLevel.INFO:
        console.info(formattedMessage)
        break
      case LogLevel.WARN:
        console.warn(formattedMessage)
        break
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        console.error(formattedMessage)
        break
    }
  }

  debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context)
  }

  info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context)
  }

  warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context)
  }

  error(message: string, error?: Error, context?: LogContext): void {
    const errorContext = {
      ...context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : undefined
    }
    this.log(LogLevel.ERROR, message, errorContext)
  }

  fatal(message: string, error?: Error, context?: LogContext): void {
    const errorContext = {
      ...context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : undefined
    }
    this.log(LogLevel.FATAL, message, errorContext)
  }

  // 专门用于记录 API 请求的日志
  logApiRequest(req: NextRequest, context?: LogContext): void {
    const requestContext = {
      method: req.method,
      url: req.url,
      userAgent: req.headers.get('user-agent'),
      ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
      ...context
    }
    this.info('API 请求开始', requestContext)
  }

  // 专门用于记录 API 响应的日志
  logApiResponse(status: number, duration: number, context?: LogContext): void {
    const responseContext = {
      status,
      durationMs: duration,
      durationFormatted: `${duration}ms`,
      ...context
    }
    this.info('API 请求完成', responseContext)
  }

  // 专门用于记录 AI 模型调用的日志
  logAiCall(model: string, prompt: string, response: string, usage?: unknown, context?: LogContext): void {
    const aiContext = {
      model,
      promptLength: prompt.length,
      responseLength: response.length,
      usage,
      ...context
    }
    this.info('AI 模型调用完成', aiContext)
  }

  // 专门用于记录文件处理的日志
  logFileProcess(filename: string, fileSize: number, processType: string, context?: LogContext): void {
    const fileContext = {
      filename,
      fileSize: `${(fileSize / 1024).toFixed(2)}KB`,
      processType,
      ...context
    }
    this.info('文件处理开始', fileContext)
  }
}

// 创建单例实例
export const logger = new Logger()

// 导出便捷函数
export const logDebug = (message: string, context?: LogContext) => logger.debug(message, context)
export const logInfo = (message: string, context?: LogContext) => logger.info(message, context)
export const logWarn = (message: string, context?: LogContext) => logger.warn(message, context)
export const logError = (message: string, error?: Error, context?: LogContext) => logger.error(message, error, context)
export const logFatal = (message: string, error?: Error, context?: LogContext) => logger.fatal(message, error, context) 