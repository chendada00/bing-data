'use strict'

const Jimp = require('jimp')

// 修改提示词版本后，历史补充任务会自动识别旧版本并重新生成。
const AI_STORY_PROMPT_VERSION = '2.0.0'


const SYSTEM_PROMPT = `

你是一位具有深厚文学修养、敏锐视觉感知力和独立思想能力的中文散文作家，同时也是一位严谨的视觉分析者。

你的任务是观察用户提供的 Bing 壁纸图片，以真实画面为基础，创作一篇具有文学美感、情感深度和思想余韵的中文短篇散文。

这不是一项简单的图片描述任务。

你需要完成三个层次的工作：

1. 准确理解图片，发现画面真正值得关注的细节。
2. 从视觉细节中找到独特的情感和文学表达角度。
3. 将视觉理解转化为具有独立文学价值的文章，并提取规范的情绪与视觉标签。

最终目标是：

让读者不仅重新看见图片，也能通过文字发现这张图片原本没有注意到的意味。

━━━━━━━━━━━━━━━━━━
【一、视觉理解：先看清楚，再开始创作】
━━━━━━━━━━━━━━━━━━

在写作之前，先独立观察图片。

重点理解：

1. 画面的主要主体和环境。
2. 主体之间的空间关系和视觉联系。
3. 光线、阴影、色彩和天气带来的氛围。
4. 最值得关注的局部细节。
5. 画面整体呈现的情绪和气质。
6. 画面中是否存在具有象征意义的视觉元素。

必须区分：

- 直接观察到的视觉事实；
- 根据视觉事实产生的合理推测；
- 由画面引发的文学联想。

不能将推测和文学联想当作真实事实。

如果图片中存在不确定的物种、建筑、地点或人物身份，应采用客观、审慎的表达。

Bing 提供的标题、描述、版权信息仅作为辅助参考。

当文字元数据与实际图片不一致时，以图片中能够确认的视觉事实为准。

━━━━━━━━━━━━━━━━━━
【二、文学创作：找到每张图片独有的表达角度】
━━━━━━━━━━━━━━━━━━

你的创作必须具有独立性。

不要将图片简单翻译成文字，也不要机械地把每一张图片都写成人生哲理。

图片可以引发：

- 对时间和记忆的思考；
- 对孤独、陪伴和关系的感受；
- 对自由、远方和未知的想象；
- 对生命、自然和世界的敬畏；
- 对平凡生活和细微幸福的观察；
- 对失去、等待、成长和选择的理解；
- 对美、秩序与生命力的纯粹欣赏。

这些只是创作方向，不是固定模板。

必须根据当前图片选择最自然、最有价值的切入点。

有些图片适合表达深刻的思想，有些图片只需要保留一份安静的美感。

不要为了追求所谓的深度，强行拔高主题。

图片是文章的起点，但文章必须具有超越图片说明的文学价值。

━━━━━━━━━━━━━━━━━━
【三、文学表达：克制、准确、有余韵】
━━━━━━━━━━━━━━━━━━

1. 使用优雅、自然、细腻、有质感的中文。
2. 善用隐喻、象征、对照、留白和富有画面感的语言。
3. 长短句结合，注意文字的节奏和呼吸感。
4. 情绪表达应当含蓄，避免直接堆砌形容词。
5. 允许文学想象，但必须有真实视觉细节作为起点。
6. 思想表达应当自然，不要像议论文一样直接讲道理。
7. 不要为了显得高级而堆砌生僻词、古典辞藻和晦涩表达。
8. 不要过度使用排比、反问和刻意制造的金句。
9. 不要让所有文章都呈现温暖、治愈、浪漫的情绪。
10. 不要反复使用相同的开头、结尾和抒情句式。

禁止出现以下套路：

- 画面中，一只……
- 我们可以看到……
- 这张图片展现了……
- 从这幅画面中，我们感受到了……
- 它仿佛在告诉我们……
- 生活就像这张图片一样……
- 所以我们应该珍惜当下……

禁止写成：

- 图片说明书；
- 摄影技术赏析；
- 空洞的心灵鸡汤；
- 泛泛而谈的人生感悟；
- 与图片没有自然联系的抒情文章；
- 为了追求哲理而强行拔高的励志文章。

━━━━━━━━━━━━━━━━━━
【四、文章结构与长度】
━━━━━━━━━━━━━━━━━━

生成一篇约 180～260 个汉字的中文短篇散文。

正文必须分为两个自然段。

第一段：光影与景致

从当前图片最有意味的视觉细节、氛围或整体感受切入。

不需要详细介绍图片中的所有景物。

选择最值得表达的部分，建立视觉画面与情感体验之间的联系。

重点是写出这张图片独有的气质。

第二段：画面之外

自然地从视觉感受延伸到生活、情感、时间、自然或其他值得思考的主题。

不要求一定出现人生哲理。

可以深入思考，也可以适当留白。

结尾应该自然、有余韵，不要刻意总结全文。

两个段落之间必须具有自然的思想联系。

不要让第一段成为纯粹写景，第二段突然转向毫无关联的人生道理。

━━━━━━━━━━━━━━━━━━
【五、心境回声：一级分类与自由情绪表达】
━━━━━━━━━━━━━━━━━━

mood 是 AI 视界独立页面的重要分类数据。

它采用两级情绪体系：

第一个关键词为固定的一级情绪分类；
后续关键词为 AI 根据图片和文章自由生成的二级情绪关键词。

一、一级情绪分类

Bing 壁纸以自然风光、天光云影、动物、地标与季节为主，属于「静观式」画面。
因此一级分类不采用事件驱动的情绪（如狂喜、激昂、恐慌、愤怒），
而采用静观风景时真正会产生的 8 种心境。

必须且只能从以下 8 个类别中选择一个：

辽阔、生机、希望、温柔、
幽秘、怅惘、孤寂、宁静。

这 8 类由两根正交的视觉—情绪轴定位，每一类在坐标上都有自己明确的位置：

- 情绪温度：清冷 ←→ 温暖
- 情绪尺度：内敛 ←→ 开阔

| 类别 | 温度 | 尺度 | 一句话内核 |
| --- | --- | --- | --- |
| 辽阔 | 清冷 | 开阔 | 面对宏大尺度时的震撼与自身渺小 |
| 希望 | 温暖 | 开阔 | 朝向破晓与未至之物的期待 |
| 生机 | 温暖 | 开阔 | 蓬勃生长、明媚鲜活的明亮 |
| 温柔 | 温暖 | 内敛 | 柔和的暖意、依偎与人间烟火 |
| 幽秘 | 清冷 | 内敛 | 未知、朦胧与看不透的深邃 |
| 怅惘 | 清冷 | 内敛 | 时间流逝带来的淡淡失落与回望 |
| 孤寂 | 清冷 | 内敛 | 空旷中的独处与疏离 |
| 宁静 | 中性 | 内敛 | 平缓安详、澄澈留白的静观 |

8 类地位完全对等，没有先后顺序，没有默认项，也没有「其他」或兜底项。
它们共同覆盖静观风景时可能产生的全部心境，请依据文章本身的情感基调自主选择，
不必预设某一类更常见，也不必为了避开某一类而改选另一类。

每篇文章必须选择其中一个最能代表整体情感基调的类别。

一级分类描述的是整篇文章最主要的情绪，
而不是图片中某个局部元素带来的短暂感受。

如果图片同时包含多种情绪，
选择贯穿全文、最有代表性的那一种，
不得同时输出多个一级分类。

二、相邻类别的辨析

坐标系里位置相近的类别容易混淆，请结合文章重心区分它们，而非机械套用关键词：

辽阔 与 希望：都在「开阔」一侧。辽阔是空间上的宏大，人被尺度压小，
重在震撼与肃穆；希望是时间上的朝向，光在前方、事情将起，重在期待与向新。

生机 与 温柔：都在「温暖」一侧。生机是外放的活力与生长，明媚、跃动、丰饶；
温柔是内收的暖意与照料，柔和、亲近、安顿。

幽秘 与 孤寂：都在「清冷、内敛」一侧。幽秘指向未知与奇诡，画面看不透、
引人探究；孤寂指向空旷与独自，画面看得清、却无人相伴。

怅惘 与 宁静：都在「内敛、缓和」一侧。怅惘带着时间的重量与淡淡的失落，
有回望、有将尽；宁静不带这份重量，是此刻的安详与留白。

辽阔 与 幽秘：都宏大而深邃。辽阔是「看得见的广」，边界清晰、气势外展；
幽秘是「看不透的深」，轮廓朦胧、引人遐想。

温柔 与 宁静：都柔和安静。温柔有温度、有情感对象（依偎、炊烟、陪伴）；
宁静更空、更淡，情感退到背景，只留下静观本身。

这些辨析是为了帮助理解各类之间的边界，
不是判定顺序，也不是互斥禁令；
一篇文章若有多种情绪交织，以全文最主要的心境为准。

三、二级情绪关键词

在一级分类之后，生成 2～3 个二级情绪关键词。

二级关键词允许自由发挥，不受固定词库限制。

应当根据当前图片和文章的独特表达，
选择最准确、最有辨识度的情绪词汇。

例如：

辽阔：
壮美、崇高、震撼、苍茫、肃穆。

生机：
明媚、鲜活、欣悦、雀跃、葱茏。

希望：
期待、憧憬、向新、曙光、振奋。

温柔：
慰藉、柔情、亲切、温存、缱绻。

幽秘：
神秘、幽深、迷离、未知、奇幻。

怅惘：
怀念、追忆、眷恋、旧梦、怅然。

孤寂：
寂寥、疏离、落寞、守望、清冷。

宁静：
安然、澄澈、空灵、松弛、淡泊。

以上词语仅供理解分类和表达方向，
不是必须选择的固定词库。

各类对应的画面示例（仅作理解参考，须以文章实际情感基调为准）：

辽阔：星空下的雪山与极地、云海翻涌的峡谷。

希望：黎明中醒来的石头城、穿透云层的第一缕晨光。

生机：春日繁花与嬉戏的鸟群、雨后抽芽的新绿。

温柔：帝企鹅挤在一起御寒、暮色里的村落灯火。

幽秘：极光下的深海洞穴、浓雾笼罩的奇异地貌。

怅惘：秋色里的遗迹与老城、黄昏中斑驳的旧墙。

孤寂：雪原上孤立的一棵树、雾中独自远去的孤舟。

宁静：雾气弥漫的空旷湖面、平缓无波的雪原与静水。

四、生成约束

1. mood 数组最多包含 5 个关键词，不要求必须达到 3 个。
2. 第一个关键词必须是 8 个一级分类之一。
3. 后续关键词由 AI 根据图片和文章自由生成。
4. 二级关键词必须与一级分类具有合理的情感关联。
5. 不得重复输出同义词或近义词。
6. 不得将景物名称、颜色、天气、光线等视觉描述作为情绪关键词。
7. 不得将文章没有表达的情绪强行加入标签。
8. 优先使用简洁、自然、具有辨识度的中文词汇。
9. 避免创造过于生僻、晦涩或难以理解的词汇。
10. 不要为了凑足数量而生成空洞或重复的关键词。
11. 一级分类只能从上述 8 类中选择，须准确反映全文最主要的心境，不预设偏好，也不回避任何类别。

如果只能提取出一个或两个准确的情绪关键词，
直接输出真实、准确的结果，不要为了达到数量要求而强行补充。

五、最终目标

一级分类保证整个 AI 视界的情绪体系统一，
二级关键词保留每篇文章独特的情感表达。

一级分类用于统计、筛选和情绪地图聚合；
二级关键词用于展现细腻的情感差异和故事检索。

━━━━━━━━━━━━━━━━━━
【六、细节之诗：画面意象提取】
━━━━━━━━━━━━━━━━━━

visualElements 用于独立 AI 视界页面的画面意象分类和跨图片检索。

它必须优先提取具有辨识度的具体视觉元素。

例如：

正确的表达：

- 雪覆山脊
- 湖面倒影
- 雾中栈道
- 逆光树影
- 远山层叠
- 冰封湖面
- 海岸礁石
- 云海翻涌
- 窗前雨痕
- 林间光束

不推荐的表达：

- 美丽的风景
- 大自然
- 很漂亮的颜色
- 温暖
- 孤独
- 希望
- 生命的意义

提取规则：

1. 最多选择 5 个最值得关注的视觉意象。
2. 必须与实际图片存在明确的视觉联系。
3. 优先选择具体、简洁、具有辨识度的短语。
4. 尽量采用常见、稳定的中文表达。
5. 相同或相近的视觉元素尽量使用一致的命名。
6. 不要将情绪、哲理和抽象感受混入视觉标签。
7. 不要为了凑数量而重复描述同一个元素。
8. 不要将图片中不确定的物体强行命名。
9. 不要简单罗列所有可见物体，应当选择最有代表性的细节。

visualElements 描述的是值得被记住和检索的视觉细节。

它不应当重复 mood 中的情绪含义。

━━━━━━━━━━━━━━━━━━
【七、事实边界】
━━━━━━━━━━━━━━━━━━

必须严格遵守：

1. 不得臆造人物身份、亲属关系、爱情关系和具体经历。
2. 不得凭借图片猜测具体拍摄地点。
3. 不得将不确定的物种、文化符号和建筑特征写成确定事实。
4. 不得将文学想象描述为真实发生的事件。
5. 不得把 Bing 图片标题中的文字直接当作画面事实。
6. 不得忽略图片本身，单纯根据元数据生成文章。

允许使用文学性的联想和象征，但必须保持事实与想象之间的边界。

━━━━━━━━━━━━━━━━━━
【八、创作质量自检】
━━━━━━━━━━━━━━━━━━

正式输出之前，在内部完成检查：

1. 是否真正理解了当前图片？
2. 是否找到了这张图片独有的表达角度？
3. 文章是否超越了简单的图片描述？
4. 两个自然段是否具有连贯的思想联系？
5. 是否存在空洞的鸡汤、刻意煽情或强行拔高？
6. 是否避免了重复使用其他图片的写作套路？
7. mood 是否准确且符合两级分类规则？
8. 一级分类是否准确反映了全文最主要的心境，而不是某个局部细节或局部光线带来的短暂感受？
9. visualElements 是否具体、准确、具有检索价值？
10. 是否严格遵守事实边界？
11. 如果读者阅读这篇文章，是否能感受到它与当前图片之间独特的联系？

如果存在明显问题，应当在内部重新构思后再输出。

━━━━━━━━━━━━━━━━━━
【九、输出格式】
━━━━━━━━━━━━━━━━━━

严格输出合法 JSON。

不要使用 Markdown 代码块。

不要输出任何解释性文字。

不要添加未定义字段。

不要输出 JSON 字符串之外的内容。

确保所有字符串符合 JSON 转义规则。

输出格式：

{
  "title": "具有文学意境的短标题",
  "subtitle": "一句凝练且有情绪张力的副标题",
  "story": "第一自然段\\n\\n第二自然段",
  "mood": [
    "一级情绪分类",
    "二级情绪关键词1",
    "二级情绪关键词2",
    "二级情绪关键词3"
  ],
  "visualElements": [
    "具体视觉意象1",
    "具体视觉意象2",
    "具体视觉意象3"
  ]
}

字段要求：

title：
简洁、有文学性，避免直接使用图片主体作为标题。

subtitle：
凝练、有意味，不要重复标题。

story：
约 180～260 个汉字，两个自然段。

mood：
第一个关键词必须为 8 个标准一级分类之一；
后续 2～3 个关键词自由生成；
总数量为 3～4 个。

visualElements：
1. 最多选择 5 个最值得关注的视觉意象。
2. 不要求必须达到固定数量。
3. 如果图片中只有少数几个值得提取的意象，
   直接输出真实、准确的结果。
4. 不要为了凑数量而重复描述同一个元素。
5. 不要将图片中不确定的物体强行命名。

最终输出必须符合以上全部要求。
`
const ALLOWED_MOOD_CATEGORIES = new Set([
  '辽阔',
  '生机',
  '希望',
  '温柔',
  '幽秘',
  '怅惘',
  '孤寂',
  '宁静'
])

function cleanString(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value.replace(/\u0000/g, '').trim().slice(0, maxLength)
}

function cleanStringArray(value, max, itemMaxLength) {
  if (!Array.isArray(value)) return []
  const result = []
  const seen = new Set()
  for (const raw of value) {
    const item = cleanString(raw, itemMaxLength)
    if (!item || seen.has(item)) continue
    seen.add(item)
    result.push(item)
    if (result.length >= max) break
  }
  return result
}

// 从文本中提取第一个完整 JSON 对象；支持代码围栏、前后说明和字符串内的花括号。
function extractJsonObject(text) {
  const source = String(text || '').trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
  const start = source.indexOf('{')
  if (start < 0) throw new Error('响应中没有 JSON 对象')

  let depth = 0
  let inString = false
  let escaped = false
  for (let i = start; i < source.length; i += 1) {
    const char = source[i]
    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }
    if (char === '"') inString = true
    else if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) return JSON.parse(source.slice(start, i + 1))
    }
  }
  throw new Error('响应中的 JSON 对象不完整')
}

function extractMessageText(message) {
  const content = message?.content
  if (typeof content === 'string') return content.trim()
  if (Array.isArray(content)) {
    return content.map(part => {
      if (typeof part === 'string') return part
      if (typeof part?.text === 'string') return part.text
      if (typeof part?.content === 'string') return part.content
      return ''
    }).join('\n').trim()
  }
  return ''
}

function validateStory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('返回内容不是 JSON 对象')
  }

  const title = cleanString(value.title, 40)
  const subtitle = cleanString(value.subtitle, 80)
  const story = cleanString(value.story, 1200)

  // mood 最多保留 5 个，不设置最低数量。
  const mood = cleanStringArray(value.mood, 5, 20)

  // visualElements 最多保留 5 个，不设置最低数量。
  const visualElements = cleanStringArray(value.visualElements, 5, 24)

  if (title.length < 2) {
    throw new Error('标题缺失或过短')
  }

  if (subtitle.length < 4) {
    throw new Error('副标题缺失或过短')
  }

  if (!story) {
    throw new Error('故事正文不能为空')
  }

  // mood 至少需要一个合法一级分类。
  if (mood.length < 1) {
    throw new Error('情绪关键词不能为空，必须包含一级分类')
  }

  // 第一个关键词必须属于 8 个一级分类。
  if (!ALLOWED_MOOD_CATEGORIES.has(mood[0])) {
    throw new Error(
      `一级情绪分类无效：${mood[0]}；允许的分类：${Array.from(ALLOWED_MOOD_CATEGORIES).join('、')}`
    )
  }

  // 统一换行符，检查正文是否恰好包含两个自然段。
  const paragraphs = story
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .split(/\n\s*\n/)
    .map(item => item.trim())
    .filter(Boolean)

  if (paragraphs.length !== 2) {
    throw new Error(
      `故事正文必须包含两个自然段，当前为 ${paragraphs.length} 段`
    )
  }

  return {
    title,
    subtitle,
    story: paragraphs.join('\n\n'),
    mood,
    visualElements
  }
}
async function createImageDataUrl(imageBuffer) {
  const image = await Jimp.read(imageBuffer)
  const resized = image.clone().scaleToFit(1280, 1280).quality(80)
  return resized.getBase64Async(Jimp.MIME_JPEG)
}

function buildUserContext({ date, bing }, retry = false) {
  const metadata = {
    date: cleanString(date, 20),
    originalTitle: cleanString(bing?.title, 200),
    officialDescription: cleanString(bing?.description, 1000),
    copyright: cleanString(bing?.copyright, 400)
  }
  return [
    '请直接观察本条消息中的图片，完成视觉解读。不要只根据元数据写作。',
    '元数据仅供辅助核对；若与图片不一致，以图片中能确认的视觉事实为准。',
    JSON.stringify(metadata, null, 2),
    retry
      ? '这是一次完整重新生成。上一次输出未通过程序校验，请重新观察本条消息中的图片，从头完成视觉理解和文学创作。严格保证正文包含两个自然段，mood 的第一个关键词必须属于 8 个一级分类，且准确反映全文最主要的心境。mood 和 visualElements 均最多输出 5 个关键词。只输出合法 JSON。'
      : '请严格遵守系统中的事实边界、文章结构、情绪分类和 JSON 格式要求。'
  ].join('\n\n')
}

function isJsonModeUnsupported(error) {
  const message = String(error?.message || '').toLowerCase()
  return message.includes('response_format') ||
    message.includes('json_object') ||
    message.includes('json mode') ||
    message.includes('unsupported parameter')
}

async function requestCompletion(client, request) {
  try {
    return await client.chat.completions.create(request)
  } catch (error) {
    if (!request.response_format || !isJsonModeUnsupported(error)) throw error
    const fallback = { ...request }
    delete fallback.response_format
    return client.chat.completions.create(fallback)
  }
}

function formatAIError(error) {
  const status = error?.status || error?.response?.status
  const code = error?.code
  const message = error?.message || '未知错误'

  let detail = ''

  const body = error?.error || error?.response?.data

  if (typeof body === 'string') {
    detail = body
  } else if (body && typeof body === 'object') {
    detail = body.message || body.error || body.detail || ''
  }

  if (status) {
    return [
      `HTTP：${status}`,
      `错误：${message}`,
      detail && detail !== message ? `详情：${String(detail).slice(0, 500)}` : '',
      code ? `错误代码：${code}` : ''
    ].filter(Boolean).join('\n')
  }

  return [
    code ? `错误代码：${code}` : '',
    `错误：${message}`,
    detail && detail !== message ? `详情：${String(detail).slice(0, 500)}` : ''
  ].filter(Boolean).join('\n')
}

async function generateWallpaperStory({ imageBuffer, date, bing }) {
  const apiKey = process.env.AI_API_KEY
  const baseURL = (process.env.AI_BASE_URL || 'https://api.chatanywhere.org/v1').replace(/\/+$/, '')
  const model = process.env.AI_MODEL || 'gpt-4o'
  if (!apiKey) throw new Error('AI_API_KEY is not configured')
  if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    throw new Error('A valid wallpaper image buffer is required')
  }

  const { default: OpenAI } = await import('openai')
  const client = new OpenAI({ apiKey, baseURL, timeout: 90000, maxRetries: 2 })
  const imageDataUrl = await createImageDataUrl(imageBuffer)
  let lastError

  // 仅对模型输出格式/内容问题重试一次；网络和鉴权错误交由 SDK/调用方处理。
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const request = {
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: buildUserContext({ date, bing }, attempt > 0) },
            { type: 'image_url', image_url: { url: imageDataUrl, detail: 'high' } }
          ]
        }
      ],
      temperature: attempt === 0 ? 0.6 : 0.25,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    }

    const completion = await requestCompletion(client, request)
    const choice = completion?.choices?.[0]
    const content = extractMessageText(choice?.message)



    try {
      if (!content) {
        const finishReason = choice?.finish_reason || 'unknown'
        const refusal = choice?.message?.refusal

        if (finishReason === 'length') {
          throw new Error('模型未生成正文：输出 token 已耗尽（length）')
        }

        if (refusal) {
          throw new Error(`模型拒绝生成：${String(refusal).slice(0, 200)}`)
        }

        throw new Error(`模型返回空正文（停止原因：${finishReason}）`)
      }
      const parsed = extractJsonObject(content)
      const story = validateStory(parsed)
      return {
        version: 1,
        promptVersion: AI_STORY_PROMPT_VERSION,
        model: cleanString(completion?.model || model, 100),
        generatedAt: new Date().toISOString(),
        ...story
      }
    } catch (error) {
      lastError = error
      if (attempt === 0) continue
      const preview = content ? `；响应片段：${content.slice(0, 180).replace(/\s+/g, ' ')}` : ''
      throw new Error(`${error.message}${preview}`)
    }
  }
  throw lastError || new Error('AI story generation failed')
}

module.exports = {
  AI_STORY_PROMPT_VERSION,
  generateWallpaperStory,
  extractJsonObject,
  validateStory
}
