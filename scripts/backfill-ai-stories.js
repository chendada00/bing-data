#!/usr/bin/env node
'use strict'

/**
 * 历史壁纸 AI 解读回填
 *
 * API_CONFIG 未配置：
 *   使用原有 AI_API_KEY / AI_BASE_URL / AI_MODEL 环境变量
 *
 * API_CONFIG 已配置：
 *   从 AI_BACKFILL_CONFIG.providers 中选择 API 配置
 *   API 配置只包含名称、API 地址和 API Key
 *   实际调用模型统一使用 AI_MODEL 环境变量
 *
 * - 日期倒序
 * - 默认成功补充 5 条，硬上限 30
 * - 每成功一条立即写回月度 JSON
 * - 本地 Preview 优先，不下载 UHD
 */

const fs = require('fs')
const path = require('path')

const ROOT = process.cwd()
const DATA_ROOT = path.join(ROOT, 'data')

const DEFAULT_MAX_ITEMS = 5
const MAX_ITEMS_LIMIT = 30
const MAX_CONSECUTIVE_FAILURES = 5
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`)
}

function parseBoolean(value, fallback = false) {
  if (value == null || value === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(
    String(value).trim().toLowerCase()
  )
}

function validateDate(value, name) {
  if (!value) return ''

  const text = String(value).trim()

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new Error(`${name} 必须使用 YYYY-MM-DD 格式`)
  }

  const parsed = new Date(`${text}T00:00:00.000Z`)

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== text
  ) {
    throw new Error(`${name} 不是有效日期：${text}`)
  }

  return text
}

/**
 * 解析模型配置。
 *
 * 规则：
 * 1. MODEL_CONFIG 为空：使用 bingupdate 原有环境变量。
 * 2. MODEL_CONFIG 不为空：从 AI_BACKFILL_CONFIG 中读取指定配置。
 * 3. 不再支持 JSON default。
 *
 * 返回：
 * {
 *   configured: boolean,
 *   name: string,
 *   model: object | null
 * }
 */

function resolveAIConfig() {
  const requestedName = String(
    process.env.API_CONFIG || ''
  ).trim()

  // 未选择 API 配置，使用原有环境变量。
  if (!requestedName) {
    return {
      configured: false,
      name: 'bingupdate',
      config: null
    }
  }

  const rawConfig = String(
    process.env.AI_BACKFILL_CONFIG || ''
  ).trim()

  if (!rawConfig) {
    throw new Error(
      '已指定 API_CONFIG，但 AI_BACKFILL_CONFIG 未配置'
    )
  }

  let config

  try {
    config = JSON.parse(rawConfig)
  } catch (error) {
    throw new Error(
      `AI_BACKFILL_CONFIG JSON 解析失败：${error.message}`
    )
  }

  if (
    !config ||
    typeof config !== 'object' ||
    Array.isArray(config)
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG 必须是 JSON 对象'
    )
  }

  if (
    !Array.isArray(config.providers) ||
    config.providers.length === 0
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG.providers 必须是非空数组'
    )
  }

  const names = new Set()

  for (const item of config.providers) {
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item)
    ) {
      throw new Error(
        'providers 中的每个配置必须是对象'
      )
    }

    const name = String(
      item.name || ''
    ).trim()

    if (!name) {
      throw new Error(
        'API 配置缺少 name'
      )
    }

    if (names.has(name)) {
      throw new Error(
        `API 配置名称重复：${name}`
      )
    }

    names.add(name)
  }

  const selected = config.providers.find(
    item => String(item.name).trim() === requestedName
  )

  if (!selected) {
    throw new Error(
      `找不到指定的 API 配置：${requestedName}`
    )
  }

  // 复用已有环境变量配置。
  if (selected.useExisting === true) {
    return {
      configured: true,
      name: requestedName,
      config: selected
    }
  }

  // 校验 API 地址。
  if (
    typeof selected.baseUrl !== 'string' ||
    !selected.baseUrl.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 baseUrl`
    )
  }

  // 校验 API Key。
  if (
    typeof selected.apiKey !== 'string' ||
    !selected.apiKey.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 apiKey`
    )
  }

  let parsedUrl

  try {
    parsedUrl = new URL(selected.baseUrl)
  } catch {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 无效`
    )
  }

  if (
    !['http:', 'https:'].includes(parsedUrl.protocol)
  ) {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 只允许 HTTP/HTTPS`
    )
  }

  return {
    configured: true,
    name: requestedName,
    config: selected
  }
}

function resolveAIConfig() {
  const requestedName = String(
    process.env.API_CONFIG || ''
  ).trim()

  // 未选择 API 配置，使用原有环境变量。
  if (!requestedName) {
    return {
      configured: false,
      name: 'bingupdate',
      config: null
    }
  }

  const rawConfig = String(
    process.env.AI_BACKFILL_CONFIG || ''
  ).trim()

  if (!rawConfig) {
    throw new Error(
      '已指定 API_CONFIG，但 AI_BACKFILL_CONFIG 未配置'
    )
  }

  let config

  try {
    config = JSON.parse(rawConfig)
  } catch (error) {
    throw new Error(
      `AI_BACKFILL_CONFIG JSON 解析失败：${error.message}`
    )
  }

  if (
    !config ||
    typeof config !== 'object' ||
    Array.isArray(config)
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG 必须是 JSON 对象'
    )
  }

  if (
    !Array.isArray(config.providers) ||
    config.providers.length === 0
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG.providers 必须是非空数组'
    )
  }

  const names = new Set()

  for (const item of config.providers) {
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item)
    ) {
      throw new Error(
        'providers 中的每个配置必须是对象'
      )
    }

    const name = String(
      item.name || ''
    ).trim()

    if (!name) {
      throw new Error(
        'API 配置缺少 name'
      )
    }

    if (names.has(name)) {
      throw new Error(
        `API 配置名称重复：${name}`
      )
    }

    names.add(name)
  }

  const selected = config.providers.find(
    item => String(item.name).trim() === requestedName
  )

  if (!selected) {
    throw new Error(
      `找不到指定的 API 配置：${requestedName}`
    )
  }

  // 复用已有环境变量配置。
  if (selected.useExisting === true) {
    return {
      configured: true,
      name: requestedName,
      config: selected
    }
  }

  // 校验 API 地址。
  if (
    typeof selected.baseUrl !== 'string' ||
    !selected.baseUrl.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 baseUrl`
    )
  }

  // 校验 API Key。
  if (
    typeof selected.apiKey !== 'string' ||
    !selected.apiKey.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 apiKey`
    )
  }

  let parsedUrl

  try {
    parsedUrl = new URL(selected.baseUrl)
  } catch {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 无效`
    )
  }

  if (
    !['http:', 'https:'].includes(parsedUrl.protocol)
  ) {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 只允许 HTTP/HTTPS`
    )
  }

  return {
    configured: true,
    name: requestedName,
    config: selected
  }
}

function resolveAIConfig() {
  const requestedName = String(
    process.env.API_CONFIG || ''
  ).trim()

  // 未选择 API 配置，使用原有环境变量。
  if (!requestedName) {
    return {
      configured: false,
      name: 'bingupdate',
      config: null
    }
  }

  const rawConfig = String(
    process.env.AI_BACKFILL_CONFIG || ''
  ).trim()

  if (!rawConfig) {
    throw new Error(
      '已指定 API_CONFIG，但 AI_BACKFILL_CONFIG 未配置'
    )
  }

  let config

  try {
    config = JSON.parse(rawConfig)
  } catch (error) {
    throw new Error(
      `AI_BACKFILL_CONFIG JSON 解析失败：${error.message}`
    )
  }

  if (
    !config ||
    typeof config !== 'object' ||
    Array.isArray(config)
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG 必须是 JSON 对象'
    )
  }

  if (
    !Array.isArray(config.providers) ||
    config.providers.length === 0
  ) {
    throw new Error(
      'AI_BACKFILL_CONFIG.providers 必须是非空数组'
    )
  }

  const names = new Set()

  for (const item of config.providers) {
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item)
    ) {
      throw new Error(
        'providers 中的每个配置必须是对象'
      )
    }

    const name = String(
      item.name || ''
    ).trim()

    if (!name) {
      throw new Error(
        'API 配置缺少 name'
      )
    }

    if (names.has(name)) {
      throw new Error(
        `API 配置名称重复：${name}`
      )
    }

    names.add(name)
  }

  const selected = config.providers.find(
    item => String(item.name).trim() === requestedName
  )

  if (!selected) {
    throw new Error(
      `找不到指定的 API 配置：${requestedName}`
    )
  }

  // 复用已有环境变量配置。
  if (selected.useExisting === true) {
    return {
      configured: true,
      name: requestedName,
      config: selected
    }
  }

  // 校验 API 地址。
  if (
    typeof selected.baseUrl !== 'string' ||
    !selected.baseUrl.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 baseUrl`
    )
  }

  // 校验 API Key。
  if (
    typeof selected.apiKey !== 'string' ||
    !selected.apiKey.trim()
  ) {
    throw new Error(
      `API 配置 ${requestedName} 缺少 apiKey`
    )
  }

  let parsedUrl

  try {
    parsedUrl = new URL(selected.baseUrl)
  } catch {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 无效`
    )
  }

  if (
    !['http:', 'https:'].includes(parsedUrl.protocol)
  ) {
    throw new Error(
      `API 配置 ${requestedName} 的 baseUrl 只允许 HTTP/HTTPS`
    )
  }

  return {
    configured: true,
    name: requestedName,
    config: selected
  }
}



function applyAIConfig(resolved) {
  if (!resolved.configured) {
    // 使用 bingupdate 原有配置。
    if (!process.env.AI_API_KEY) {
      throw new Error(
        '缺少 AI_API_KEY；请配置原有 Secret'
      )
    }

    log('使用 bingupdate 原有 AI 配置')
    log(
      `AI_BASE_URL：${process.env.AI_BASE_URL || 'https://api.chatanywhere.org/v1'}`
    )
    log(
      `AI_MODEL：${process.env.AI_MODEL || 'gpt-4o'}`
    )

    return
  }

  const apiConfig = resolved.config

  // 复用原有环境变量配置。
  if (apiConfig.useExisting === true) {
    if (!process.env.AI_API_KEY) {
      throw new Error(
        `API 配置 ${resolved.name} 使用原有配置，但 AI_API_KEY 缺失`
      )
    }

    log(`使用原有 AI 配置：${resolved.name}`)
    log(
      `AI_BASE_URL：${process.env.AI_BASE_URL || 'https://api.chatanywhere.org/v1'}`
    )
    log(
      `AI_MODEL：${process.env.AI_MODEL || 'gpt-4o'}`
    )

    return
  }

  // 只应用 API 地址和 API Key。
  // 不修改 AI_MODEL，模型统一从 GitHub Variables 获取。
  process.env.AI_API_KEY = apiConfig.apiKey
  process.env.AI_BASE_URL = apiConfig.baseUrl

  log(`已应用 API 配置：${resolved.name}`)
  log(`AI_BASE_URL：${apiConfig.baseUrl}`)
  log(
    `AI_MODEL：${process.env.AI_MODEL || 'gpt-4o（默认）'}`
  )
}


function getConfig() {
  const startDate = validateDate(
    process.env.START_DATE || '',
    'START_DATE'
  )

  const endDate = validateDate(
    process.env.END_DATE || '',
    'END_DATE'
  )

  if (startDate && endDate && startDate > endDate) {
    throw new Error('START_DATE 不能晚于 END_DATE')
  }

  const rawMaxItems =
    process.env.MAX_ITEMS == null || process.env.MAX_ITEMS === ''
      ? String(DEFAULT_MAX_ITEMS)
      : String(process.env.MAX_ITEMS).trim()

  if (!/^\d+$/.test(rawMaxItems)) {
    throw new Error(
      `MAX_ITEMS 必须是 1 到 ${MAX_ITEMS_LIMIT} 之间的整数`
    )
  }

  const requestedMaxItems = Number(rawMaxItems)

  if (
    requestedMaxItems < 1 ||
    requestedMaxItems > MAX_ITEMS_LIMIT
  ) {
    throw new Error(
      `MAX_ITEMS 必须是 1 到 ${MAX_ITEMS_LIMIT} 之间的整数`
    )
  }

  return {
    startDate,
    endDate,
    force: parseBoolean(process.env.FORCE, false),
    maxItems: requestedMaxItems,
    previewRoot: path.resolve(process.env.PREVIEW_ROOT || 'preview')
  }
}

function listMonthFiles() {
  if (!fs.existsSync(DATA_ROOT)) {
    throw new Error(`数据目录不存在：${DATA_ROOT}`)
  }

  const result = []

  const years = fs.readdirSync(DATA_ROOT, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^\d{4}$/.test(entry.name))
    .map(entry => entry.name)
    .sort()

  for (const year of years) {
    const yearDir = path.join(DATA_ROOT, year)

    const months = fs.readdirSync(yearDir, { withFileTypes: true })
      .filter(entry => entry.isFile() && /^\d{2}\.json$/.test(entry.name))
      .map(entry => entry.name)
      .sort()

    for (const monthFile of months) {
      result.push(path.join(yearDir, monthFile))
    }
  }

  return result
}

function readRecords(config) {
  const records = []
  const files = listMonthFiles()

  for (const file of files) {
    let monthData

    try {
      monthData = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (error) {
      throw new Error(
        `月度 JSON 解析失败，已停止：${path.relative(ROOT, file)}；${error.message}`
      )
    }

    if (!monthData || !Array.isArray(monthData.items)) {
      log(`跳过不含 items 数组的文件：${path.relative(ROOT, file)}`)
      continue
    }

    for (const item of monthData.items) {
      const date = typeof item?.date === 'string' ? item.date : ''

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
      if (config.startDate && date < config.startDate) continue
      if (config.endDate && date > config.endDate) continue

      records.push({
        file,
        monthData,
        item,
        date
      })
    }
  }

  records.sort((a, b) => b.date.localeCompare(a.date))

  return {
    records,
    fileCount: files.length
  }
}

function hasExistingStory(item) {
  return Boolean(
    item &&
    item.aiStory &&
    typeof item.aiStory === 'object' &&
    typeof item.aiStory.story === 'string' &&
    item.aiStory.story.trim().length > 0
  )
}

function getLocalPreviewPath(config, date) {
  const year = date.slice(0, 4)
  const month = date.slice(5, 7)

  return path.join(
    config.previewRoot,
    year,
    month,
    `${date}.jpg`
  )
}

async function validateImageBuffer(buffer, source) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 10 * 1024) {
    throw new Error(`图片内容为空或过小：${source}`)
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error(
      `图片超过 ${MAX_IMAGE_BYTES / 1024 / 1024}MB 限制：${source}`
    )
  }

  const Jimp = require('jimp')
  const image = await Jimp.read(buffer)

  if (!image.bitmap.width || !image.bitmap.height) {
    throw new Error(`无法识别图片尺寸：${source}`)
  }

  return buffer
}

async function downloadImage(url) {
  if (!url) throw new Error('图片 URL 为空')

  let parsed

  try {
    parsed = new URL(url)
  } catch {
    throw new Error(`图片 URL 无效：${url}`)
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`只允许通过 HTTPS 下载图片：${url}`)
  }

  const response = await fetch(parsed.toString(), {
    method: 'GET',
    redirect: 'follow',
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BingWallpaperAIBackfill/1.0)',
      'Accept': 'image/avif,image/webp,image/jpeg,image/*,*/*;q=0.8'
    },
    signal: AbortSignal.timeout(60000)
  })

  if (!response.ok) {
    throw new Error(`下载图片失败，HTTP ${response.status}：${url}`)
  }

  const contentLength = Number(
    response.headers.get('content-length') || 0
  )

  if (contentLength > MAX_IMAGE_BYTES) {
    throw new Error(
      `图片超过 ${MAX_IMAGE_BYTES / 1024 / 1024}MB 限制：${url}`
    )
  }

  const buffer = Buffer.from(await response.arrayBuffer())

  return validateImageBuffer(buffer, url)
}

async function loadWallpaperImage(config, item, date) {
  const localPath = getLocalPreviewPath(config, date)

  if (fs.existsSync(localPath)) {
    try {
      const buffer = fs.readFileSync(localPath)
      await validateImageBuffer(buffer, localPath)

      log(`使用本地预览图：${path.relative(ROOT, localPath)}`)
      return buffer
    } catch (error) {
      log(`本地预览图不可用，尝试 JSON preview：${error.message}`)
    }
  }

  // 只使用 item.preview，绝不回退到 UHD。
  if (!item.preview) {
    throw new Error(
      `记录 ${date} 没有 preview 地址，且本地预览图不存在：${path.relative(ROOT, localPath)}`
    )
  }

  log(`下载预览图：${date} <- ${item.preview}`)

  return downloadImage(item.preview)
}

function writeMonthData(file, monthData) {
  monthData.items.sort(
    (a, b) => String(a?.date || '').localeCompare(String(b?.date || ''))
  )

  monthData.updatedAt = new Date().toISOString()

  const tempFile = `${file}.tmp`

  fs.writeFileSync(
    tempFile,
    `${JSON.stringify(monthData, null, 2)}\n`,
    'utf8'
  )

  fs.renameSync(tempFile, file)
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function main() {
  const resolvedAI = resolveAIConfig()
  applyAIConfig(resolvedAI)

  const config = getConfig()

  const { generateWallpaperStory } = require('./ai-story')
  const { records, fileCount } = readRecords(config)

  log('========== 历史 AI 解读补充开始 ==========')
  log(`AI 配置：${resolvedAI.name}`)
  log(`扫描月度 JSON：${fileCount} 个`)
  log(`日期范围：${config.startDate || '最早'} 至 ${config.endDate || '最新'}`)
  log(`强制重新生成：${config.force ? '是' : '否'}`)
  log(`最多成功补充：${config.maxItems} 条（硬上限 ${MAX_ITEMS_LIMIT}）`)
  log(`AI_BASE_URL：${process.env.AI_BASE_URL || 'ai-story.js 默认值'}`)
  log(`AI_MODEL：${process.env.AI_MODEL || 'ai-story.js 默认值'}`)
  log(`候选记录：${records.length} 条`)

  let successCount = 0
  let skippedCount = 0
  let failedCount = 0
  let attemptedCount = 0
  let processedCount = 0
  let consecutiveFailures = 0

  const maxAttempts = config.maxItems * 3

  for (const record of records) {
    if (successCount >= config.maxItems) break

    if (!config.force && hasExistingStory(record.item)) {
      skippedCount += 1
      processedCount += 1
      continue
    }

    if (attemptedCount >= maxAttempts) {
      log(`已达到安全请求上限（${maxAttempts} 次），停止继续扫描。`)
      break
    }

    attemptedCount += 1
    processedCount += 1

    const { item, date, file, monthData } = record

    try {
      log(`开始补充：${date}`)

      const imageBuffer = await loadWallpaperImage(config, item, date)

      const aiStory = await generateWallpaperStory({
        imageBuffer,
        date,
        bing: {
          title: item.title || '',
          description: item.description || '',
          copyright: item.copyright || ''
        }
      })

      if (
        !aiStory ||
        typeof aiStory.story !== 'string' ||
        !aiStory.story.trim()
      ) {
        throw new Error('AI 返回的故事内容为空，拒绝写入')
      }

      item.aiStory = aiStory

      writeMonthData(file, monthData)

      successCount += 1
      consecutiveFailures = 0

      log(
        `补充成功：${date}；标题：${aiStory.title}；模型：${aiStory.model}`
      )
    } catch (error) {
      failedCount += 1
      consecutiveFailures += 1

      log(`补充失败：${date}；原因：${error.message}`)

      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        log(
          `连续失败达到 ${MAX_CONSECUTIVE_FAILURES} 次，疑似接口级问题，停止任务。`
        )
        break
      }
    }

    await sleep(800)
  }

  log('========== 历史 AI 解读补充完成 ==========')
  log(`成功补充：${successCount}`)
  log(`跳过已有：${skippedCount}`)
  log(`失败记录：${failedCount}`)
  log(`实际调用尝试次数：${attemptedCount}`)
  log(`剩余候选（未继续处理）：${Math.max(0, records.length - processedCount)}`)

  if (successCount === 0 && failedCount > 0) {
    process.exitCode = 1
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error('历史 AI 解读补充任务失败：', error)
    process.exitCode = 1
  })
}

module.exports = {
  hasExistingStory,
  validateDate,
  getLocalPreviewPath,
  readRecords,
  writeMonthData,
  resolveAIConfig
}
