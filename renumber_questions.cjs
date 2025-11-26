const fs = require('fs');

// Read the file
let content = fs.readFileSync('./shared/assessmentQuestions.ts', 'utf8');

// Find all question objects and renumber them
let questionNumber = 1;
content = content.replace(/number: \d+/g, () => {
  return `number: ${questionNumber++}`;
});

// Write back
fs.writeFileSync('./shared/assessmentQuestions.ts', content, 'utf8');

console.log(`✅ Renumbered ${questionNumber - 1} questions sequentially`);
