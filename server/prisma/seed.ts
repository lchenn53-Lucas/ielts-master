import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始填充初始数据...');

  // 创建示例雅思词汇
  const words = [
    { word: 'analyze', translation: '分析', partOfSpeech: 'verb', level: 'B1', examples: JSON.stringify(['We need to analyze the data carefully.']) },
    { word: 'significant', translation: '重要的；显著的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['There was a significant increase in sales.']) },
    { word: 'consequence', translation: '结果；后果', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['Climate change has serious consequences.']) },
    { word: 'nevertheless', translation: '然而；尽管如此', partOfSpeech: 'adverb', level: 'C1', examples: JSON.stringify(['The task was difficult; nevertheless, she completed it on time.']) },
    { word: 'predominant', translation: '主要的；占主导地位的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['English is the predominant language of international business.']) },
    { word: 'mitigate', translation: '减轻；缓和', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['We must take steps to mitigate climate change.']) },
    { word: 'comprehensive', translation: '全面的；综合的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['The report provides a comprehensive overview.']) },
    { word: 'fluctuate', translation: '波动；起伏', partOfSpeech: 'verb', level: 'B2', examples: JSON.stringify(['Prices tend to fluctuate throughout the year.']) },
    { word: 'implication', translation: '影响；含义', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['The implications of this discovery are profound.']) },
    { word: 'paradigm', translation: '范式；典范', partOfSpeech: 'noun', level: 'C2', examples: JSON.stringify(['This represents a paradigm shift in scientific thinking.']) },
  ];

  for (const word of words) {
    await prisma.word.upsert({
      where: { id: word.word },
      update: {},
      create: word,
    }).catch(() => {
      // 如果 ID 冲突则跳过
    });
  }

  // 使用原生 SQL 插入（因为 upsert with non-uuid id may fail）
  for (const word of words) {
    const existing = await prisma.word.findFirst({ where: { word: word.word } });
    if (!existing) {
      await prisma.word.create({ data: word });
    }
  }

  const wordCount = await prisma.word.count();
  console.log(`✅ 已填充 ${wordCount} 个雅思核心词汇`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ 填充数据时出错:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
