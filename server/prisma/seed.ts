import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding IELTS Master data...');

  // ==================== 词汇数据 ====================
  const words = [
    // B1
    { word: 'analyze', phonetic: '/ˈæn.əl.aɪz/', definition: 'to examine something in detail in order to understand or explain it', translation: '分析', partOfSpeech: 'verb', level: 'B1', examples: JSON.stringify(['We need to analyze the data carefully before drawing conclusions.', 'Scientists analyzed the water samples for contaminants.']) },
    { word: 'approach', phonetic: '/əˈproʊtʃ/', definition: 'a way of dealing with something; to come near', translation: '方法；接近', partOfSpeech: 'noun/verb', level: 'B1', examples: JSON.stringify(['We need a new approach to solve this problem.', 'As we approach the city, traffic increases.']) },
    { word: 'benefit', phonetic: '/ˈben.ɪ.fɪt/', definition: 'an advantage or profit gained from something', translation: '好处；益处', partOfSpeech: 'noun/verb', level: 'B1', examples: JSON.stringify(['Regular exercise has many health benefits.', 'Everyone will benefit from the new policy.']) },
    { word: 'challenge', phonetic: '/ˈtʃæl.ɪndʒ/', definition: 'a difficult task that tests ability; to question or dispute', translation: '挑战', partOfSpeech: 'noun/verb', level: 'B1', examples: JSON.stringify(['Climbing the mountain was a real challenge.', 'I challenge the accuracy of that statement.']) },
    { word: 'contribute', phonetic: '/kənˈtrɪb.juːt/', definition: 'to give or add something, such as money, help, or ideas', translation: '贡献；捐献', partOfSpeech: 'verb', level: 'B1', examples: JSON.stringify(['Everyone should contribute to the discussion.', 'The company contributes 5% of profits to charity.']) },
    { word: 'demonstrate', phonetic: '/ˈdem.ən.streɪt/', definition: 'to show clearly; to prove by evidence', translation: '展示；证明', partOfSpeech: 'verb', level: 'B1', examples: JSON.stringify(['The experiment demonstrates the principle of gravity.', 'She demonstrated her commitment through hard work.']) },
    { word: 'environment', phonetic: '/ɪnˈvaɪ.rən.mənt/', definition: 'the surroundings or conditions in which a person, animal, or plant lives', translation: '环境', partOfSpeech: 'noun', level: 'B1', examples: JSON.stringify(['We must protect the environment for future generations.', 'The work environment is very supportive.']) },
    { word: 'establish', phonetic: '/ɪˈstæb.lɪʃ/', definition: 'to set up or create; to prove or show to be true', translation: '建立；确立', partOfSpeech: 'verb', level: 'B1', examples: JSON.stringify(['The company was established in 1995.', 'Researchers established a link between diet and health.']) },
    // B2
    { word: 'significant', phonetic: '/sɪɡˈnɪf.ɪ.kənt/', definition: 'important; having a particular meaning', translation: '重要的；显著的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['There was a significant increase in sales this quarter.', 'The discovery has significant implications for medicine.']) },
    { word: 'consequence', phonetic: '/ˈkɑːn.sɪ.kwens/', definition: 'a result or effect of an action or condition', translation: '结果；后果', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['Climate change has serious consequences for the planet.', 'He must face the consequences of his actions.']) },
    { word: 'comprehensive', phonetic: '/ˌkɑːm.prɪˈhen.sɪv/', definition: 'including all or nearly all elements or aspects', translation: '全面的；综合的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['The report provides a comprehensive overview of the industry.', 'We offer a comprehensive range of services.']) },
    { word: 'fluctuate', phonetic: '/ˈflʌk.tʃu.eɪt/', definition: 'to rise and fall irregularly in number or amount', translation: '波动；起伏', partOfSpeech: 'verb', level: 'B2', examples: JSON.stringify(['Prices tend to fluctuate throughout the year.', 'The temperature fluctuates dramatically in the desert.']) },
    { word: 'implication', phonetic: '/ˌɪm.plɪˈkeɪ.ʃən/', definition: 'a likely consequence; something implied or suggested', translation: '影响；含义', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['The implications of this discovery are profound.', 'What are the implications for public policy?']) },
    { word: 'infrastructure', phonetic: '/ˈɪn.frəˌstrʌk.tʃər/', definition: 'the basic physical systems of a country or organization', translation: '基础设施', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['The government is investing heavily in infrastructure.', 'Poor infrastructure hinders economic development.']) },
    { word: 'phenomenon', phonetic: '/fɪˈnɑː.mə.nɑːn/', definition: 'a fact or event that can be observed or studied', translation: '现象', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['Global warming is a complex phenomenon.', 'The northern lights are a natural phenomenon.']) },
    { word: 'proportion', phonetic: '/prəˈpɔːr.ʃən/', definition: 'a part or share of a whole', translation: '比例；部分', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['A significant proportion of students come from overseas.', 'The proportion of elderly people is increasing.']) },
    { word: 'sufficient', phonetic: '/səˈfɪʃ.ənt/', definition: 'enough; adequate for the purpose', translation: '足够的；充分的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['We have sufficient evidence to support our claim.', 'Is the funding sufficient for this project?']) },
    // C1
    { word: 'nevertheless', phonetic: '/ˌnev.ər.ðəˈles/', definition: 'in spite of that; however', translation: '然而；尽管如此', partOfSpeech: 'adverb', level: 'C1', examples: JSON.stringify(['The task was difficult; nevertheless, she completed it on time.', 'It was risky. Nevertheless, they decided to proceed.']) },
    { word: 'predominant', phonetic: '/prɪˈdɑː.mɪ.nənt/', definition: 'present as the main or most common element', translation: '主要的；占主导地位的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['English is the predominant language of international business.', 'The predominant view among experts is optimistic.']) },
    { word: 'mitigate', phonetic: '/ˈmɪt̬.ə.ɡeɪt/', definition: 'to make less severe, serious, or painful', translation: '减轻；缓和', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['We must take steps to mitigate climate change.', 'The medication helped mitigate the symptoms.']) },
    { word: 'empirical', phonetic: '/ɪmˈpɪr.ɪ.kəl/', definition: 'based on observation or experience rather than theory', translation: '实证的；经验的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['The theory is supported by empirical evidence.', 'Empirical research shows a clear correlation.']) },
    { word: 'hierarchy', phonetic: '/ˈhaɪ.rɑːr.ki/', definition: 'a system in which people or things are ranked one above another', translation: '等级制度；层次', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['The company has a strict hierarchy.', 'Maslow\'s hierarchy of needs is a well-known theory.']) },
    { word: 'ideology', phonetic: '/ˌaɪ.diˈɑː.lə.dʒi/', definition: 'a system of ideas and beliefs', translation: '意识形态；思想体系', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['Political ideologies can shape public policy.', 'The ideology of consumerism dominates modern society.']) },
    { word: 'legislation', phonetic: '/ˌledʒ.ɪˈsleɪ.ʃən/', definition: 'laws or the process of making laws', translation: '立法；法律', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['New legislation aims to reduce carbon emissions.', 'The legislation was passed by parliament.']) },
    { word: 'paradox', phonetic: '/ˈper.ə.dɑːks/', definition: 'a seemingly contradictory statement that may be true', translation: '悖论', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['It is a paradox that technology both connects and isolates us.', 'The paradox of thrift suggests saving can harm the economy.']) },
    { word: 'rational', phonetic: '/ˈræʃ.ən.əl/', definition: 'based on reason or logic', translation: '理性的；合理的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['We need to make rational decisions based on facts.', 'Is human behavior always rational?']) },
    { word: 'sustainable', phonetic: '/səˈsteɪ.nə.bəl/', definition: 'able to be maintained at a certain rate or level without depleting resources', translation: '可持续的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['Sustainable development is crucial for our future.', 'We need to find sustainable energy solutions.']) },
    { word: 'underlying', phonetic: '/ˌʌn.dərˈlaɪ.ɪŋ/', definition: 'existing beneath the surface; fundamental', translation: '潜在的；根本的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['The underlying cause of the problem is poverty.', 'We must address the underlying issues.']) },
    // C2
    { word: 'paradigm', phonetic: '/ˈper.ə.daɪm/', definition: 'a typical example or pattern of something; a model', translation: '范式；典范', partOfSpeech: 'noun', level: 'C2', examples: JSON.stringify(['This represents a paradigm shift in scientific thinking.', 'The old paradigm is no longer relevant.']) },
    { word: 'juxtapose', phonetic: '/ˈdʒʌk.stə.poʊz/', definition: 'to place close together for comparison or contrast', translation: '并列；对比', partOfSpeech: 'verb', level: 'C2', examples: JSON.stringify(['The author juxtaposes scenes of wealth and poverty.', 'The two paintings are juxtaposed to highlight their differences.']) },
    { word: 'dichotomy', phonetic: '/daɪˈkɑː.t̬ə.mi/', definition: 'a division into two mutually exclusive or contradictory groups', translation: '二分法；对立', partOfSpeech: 'noun', level: 'C2', examples: JSON.stringify(['There is a false dichotomy between economic growth and environmental protection.', 'The dichotomy between urban and rural life is stark.']) },
    { word: 'ephemeral', phonetic: '/ɪˈfem.ər.əl/', definition: 'lasting for a very short time', translation: '短暂的；转瞬即逝的', partOfSpeech: 'adjective', level: 'C2', examples: JSON.stringify(['Fame is often ephemeral in the entertainment industry.', 'The beauty of cherry blossoms is ephemeral.']) },
    { word: 'ubiquitous', phonetic: '/juːˈbɪk.wɪ.t̬əs/', definition: 'found everywhere; very common', translation: '无处不在的', partOfSpeech: 'adjective', level: 'C2', examples: JSON.stringify(['Smartphones have become ubiquitous in modern life.', 'The ubiquitous presence of social media affects our behavior.']) },
    { word: 'ambivalent', phonetic: '/æmˈbɪv.ə.lənt/', definition: 'having mixed feelings about something', translation: '矛盾的；犹豫不决的', partOfSpeech: 'adjective', level: 'C2', examples: JSON.stringify(['She felt ambivalent about the job offer.', 'Public opinion on the issue remains ambivalent.']) },
    { word: 'conundrum', phonetic: '/kəˈnʌn.drəm/', definition: 'a confusing and difficult problem or question', translation: '难题；谜题', partOfSpeech: 'noun', level: 'C2', examples: JSON.stringify(['The government faces a conundrum over healthcare funding.', 'Solving this mathematical conundrum took years.']) },
    // Additional B2-C1 words
    { word: 'acquisition', phonetic: '/ˌæk.wɪˈzɪʃ.ən/', definition: 'the act of obtaining something; something bought', translation: '获得；收购', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['Language acquisition takes time and practice.', 'The company announced the acquisition of a competitor.']) },
    { word: 'advocate', phonetic: '/ˈæd.və.keɪt/', definition: 'to publicly support or recommend a cause or policy', translation: '提倡；拥护', partOfSpeech: 'verb/noun', level: 'C1', examples: JSON.stringify(['She advocates for better education policies.', 'He is a strong advocate of renewable energy.']) },
    { word: 'ambiguous', phonetic: '/æmˈbɪɡ.ju.əs/', definition: 'open to more than one interpretation', translation: '模糊的；不明确的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['The wording of the contract is ambiguous.', 'His response was deliberately ambiguous.']) },
    { word: 'bias', phonetic: '/ˈbaɪ.əs/', definition: 'prejudice in favor of or against one thing', translation: '偏见；倾向', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['The study was criticized for its selection bias.', 'We need to recognize our own biases.']) },
    { word: 'constitute', phonetic: '/ˈkɑːn.stɪ.tuːt/', definition: 'to be or be equivalent to; to form or compose', translation: '构成；组成', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['Women constitute 52% of the workforce.', 'What constitutes a valid argument?']) },
    { word: 'diminish', phonetic: '/dɪˈmɪn.ɪʃ/', definition: 'to make or become less', translation: '减少；降低', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['The value of the investment has diminished.', 'Nothing can diminish her achievements.']) },
    { word: 'disparity', phonetic: '/dɪˈsper.ə.t̬i/', definition: 'a great difference between things', translation: '差距；差异', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['There is a growing disparity between rich and poor.', 'The report highlights gender disparities in pay.']) },
    { word: 'elicit', phonetic: '/iˈlɪs.ɪt/', definition: 'to draw out or bring forth a response or reaction', translation: '引出；诱出', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['The question elicited a surprising response.', 'Good teachers elicit answers rather than provide them.']) },
    { word: 'facilitate', phonetic: '/fəˈsɪl.ɪ.teɪt/', definition: 'to make an action or process easier', translation: '促进；便利', partOfSpeech: 'verb', level: 'C1', examples: JSON.stringify(['Technology can facilitate learning.', 'The new system facilitates communication between departments.']) },
    { word: 'incentive', phonetic: '/ɪnˈsen.t̬ɪv/', definition: 'something that motivates or encourages action', translation: '激励；奖励', partOfSpeech: 'noun', level: 'B2', examples: JSON.stringify(['Tax incentives encourage investment.', 'We need stronger incentives for recycling.']) },
    { word: 'pervasive', phonetic: '/pərˈveɪ.sɪv/', definition: 'spreading widely throughout an area or group', translation: '普遍的；渗透的', partOfSpeech: 'adjective', level: 'C1', examples: JSON.stringify(['The pervasive influence of the internet is undeniable.', 'Corruption is pervasive in some institutions.']) },
    { word: 'preliminary', phonetic: '/prɪˈlɪm.ə.ner.i/', definition: 'coming before a more important action or event', translation: '初步的；预备的', partOfSpeech: 'adjective', level: 'B2', examples: JSON.stringify(['Preliminary results are promising.', 'We conducted a preliminary investigation.']) },
    { word: 'resilience', phonetic: '/rɪˈzɪl.jəns/', definition: 'the ability to recover quickly from difficulties', translation: '韧性；恢复力', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['Children often show remarkable resilience.', 'Building resilience is important for mental health.']) },
    { word: 'scrutiny', phonetic: '/ˈskruː.t̬ən.i/', definition: 'critical observation or examination', translation: '审查；仔细检查', partOfSpeech: 'noun', level: 'C1', examples: JSON.stringify(['The proposal came under intense scrutiny.', 'Public figures are subject to media scrutiny.']) },
  ];

  for (const word of words) {
    const existing = await prisma.word.findFirst({ where: { word: word.word } });
    if (!existing) {
      await prisma.word.create({ data: word });
    }
  }

  const wordCount = await prisma.word.count();
  console.log(`✅ Seeded ${wordCount} vocabulary words`);

  console.log('✅ Seed complete!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seed error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
