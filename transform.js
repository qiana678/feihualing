const fs = require('fs');
let c = fs.readFileSync('D:/照片/AI 作品/code/飞花令·诗锋APP.html', 'utf8');

// === 1. Delete old data from POEM_FULL_LIB through ALL_KEYWORDS ===
const oldDataStart = c.indexOf('\n                "花开不并百花丛"');
const statsStart = c.indexOf('\n            // ---- 胜负统计 ----');

if (oldDataStart > 0 && statsStart > oldDataStart) {
  c = c.substring(0, oldDataStart) + '\n' + c.substring(statsStart + 1);
  console.log('Step 1: Removed old POEM_FULL_LIB + POEM_LIB + FULL_LIB + buildIndex + keywordIndex + ALL_KEYWORDS');
}

// === 2. Insert loadFallbackData + loadPoetryData call ===
const afterLog = c.indexOf('console.log(`诗词数据就绪');
const endOfLine = c.indexOf('\n', afterLog);
const insertPoint = endOfLine + 1;

const fallbackCode = `
            function loadFallbackData() {
                POEM_LIB = [
                    {verse:"床前明月光，疑是地上霜。",keyword:"月",title:"静夜思",poet:"李白",dynasty:"唐",full:"床前明月光，\\n疑是地上霜。\\n举头望明月，\\n低头思故乡。"},
                    {verse:"春眠不觉晓，处处闻啼鸟。",keyword:"春",title:"春晓",poet:"孟浩然",dynasty:"唐",full:"春眠不觉晓，\\n处处闻啼鸟。\\n夜来风雨声，\\n花落知多少。"},
                    {verse:"白日依山尽，黄河入海流。",keyword:"山",title:"登鹳雀楼",poet:"王之涣",dynasty:"唐",full:"白日依山尽，\\n黄河入海流。\\n欲穷千里目，\\n更上一层楼。"},
                    {verse:"清明时节雨纷纷，路上行人欲断魂。",keyword:"雨",title:"清明",poet:"杜牧",dynasty:"唐",full:"清明时节雨纷纷，\\n路上行人欲断魂。\\n借问酒家何处有，\\n牧童遥指杏花村。"},
                    {verse:"月落乌啼霜满天，江枫渔火对愁眠。",keyword:"月",title:"枫桥夜泊",poet:"张继",dynasty:"唐",full:"月落乌啼霜满天，\\n江枫渔火对愁眠。\\n姑苏城外寒山寺，\\n夜半钟声到客船。"},
                    {verse:"好雨知时节，当春乃发生。",keyword:"雨",title:"春夜喜雨",poet:"杜甫",dynasty:"唐",full:"好雨知时节，\\n当春乃发生。\\n随风潜入夜，\\n润物细无声。"},
                    {verse:"花间一壶酒，独酌无相亲。",keyword:"花",title:"月下独酌",poet:"李白",dynasty:"唐",full:"花间一壶酒，\\n独酌无相亲。\\n举杯邀明月，\\n对影成三人。"},
                    {verse:"桃花潭水深千尺，不及汪伦送我情。",keyword:"花",title:"赠汪伦",poet:"李白",dynasty:"唐",full:"李白乘舟将欲行，\\n忽闻岸上踏歌声。\\n桃花潭水深千尺，\\n不及汪伦送我情。"},
                    {verse:"千山鸟飞绝，万径人踪灭。",keyword:"山",title:"江雪",poet:"柳宗元",dynasty:"唐",full:"千山鸟飞绝，\\n万径人踪灭。\\n孤舟蓑笠翁，\\n独钓寒江雪。"},
                    {verse:"感时花溅泪，恨别鸟惊心。",keyword:"花",title:"春望",poet:"杜甫",dynasty:"唐",full:"国破山河在，\\n城春草木深。\\n感时花溅泪，\\n恨别鸟惊心。"},
                    {verse:"人生自古谁无死，留取丹心照汗青。",keyword:"人",title:"过零丁洋",poet:"文天祥",dynasty:"宋",full:"辛苦遭逢起一经，\\n干戈寥落四周星。\\n山河破碎风飘絮，\\n身世浮沉雨打萍。"},
                    {verse:"春风又绿江南岸，明月何时照我还。",keyword:"风",title:"泊船瓜洲",poet:"王安石",dynasty:"宋",full:"京口瓜洲一水间，\\n钟山只隔数重山。\\n春风又绿江南岸，\\n明月何时照我还。"},
                ];
                buildIndexFromLib();
            }

            // 启动数据加载
            loadPoetryData();
`;

c = c.substring(0, insertPoint) + fallbackCode + c.substring(insertPoint);
console.log('Step 2: Inserted loadFallbackData + loadPoetryData() call');

// === 3. Update showFullPoem ===
c = c.replace(
  'const poemData = POEM_FULL_LIB[verse];',
  'const poemData = POEM_LIB.find(p => p.verse === verse);'
);
console.log('Step 3: Updated showFullPoem');

// === 4. Update validateVerse ===
c = c.replace(
  'const exists = FULL_LIB.some(item => item.verse === clean && item.keyword === keyword);',
  'const exists = (keywordIndex.get(keyword) || []).some(item => item.verse === clean);'
);
console.log('Step 4: Updated validateVerse');

// === 5. Update the second validate check (the error message one) ===
c = c.replace(
  "else if (currentDifficulty !== \"xiucai\" && !FULL_LIB.some(v => v.verse === rawVerse && v",
  "else if (currentDifficulty !== \"xiucai\" && !(keywordIndex.get(currentKeyword) || []).some(v => v.verse === rawVerse))"
);
console.log('Step 5: Updated second validate check');

// === 6. Verify - no more references to old constants ===
const remainingRefs = [];
if (c.includes('POEM_FULL_LIB')) remainingRefs.push('POEM_FULL_LIB');
if (c.includes('FULL_LIB.some')) remainingRefs.push('FULL_LIB.some');
if (c.includes('const FULL_LIB')) remainingRefs.push('const FULL_LIB');
if (c.includes('const POEM_LIB = [')) remainingRefs.push('const POEM_LIB = [');

if (remainingRefs.length > 0) {
  console.log('WARNING: Remaining old references:', remainingRefs.join(', '));
} else {
  console.log('All old data references cleaned!');
}

fs.writeFileSync('D:/照片/AI 作品/code/飞花令·诗锋APP.html', c);
console.log('File saved successfully. Done!');
