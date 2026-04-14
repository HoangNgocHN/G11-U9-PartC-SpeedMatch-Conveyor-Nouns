/**
 * DATA.JS - Speed Match Conveyor
 * ================================
 * Nội dung từ Slide 20-24 (Sentence Selection).
 * Unit 9 - Social Issues, Paragraph C.
 *
 * WORDS: 10 từ vựng, mỗi từ có correct sentence + 3 wrong sentences.
 * generatePairs(): Tạo 20 cặp match (mỗi từ 1 đúng + 1 sai), xáo trộn.
 */

const WORDS = [
  {
    word: "social media",
    def: "websites/apps where people share their photos",
    correct: "He posts photos online.",
    wrongs: ["He studies in class.", "He eats dinner.", "He walks to school."]
  },
  {
    word: "images",
    def: "pictures you see online or in real life",
    correct: "She looks at pictures on her phone.",
    wrongs: ["She listens to music.", "She runs fast.", "She drinks water."]
  },
  {
    word: "normal people",
    def: "people like you and me, not famous",
    correct: "People in your class.",
    wrongs: ["Famous actors on TV.", "Rich businessmen.", "Movie stars."]
  },
  {
    word: "behaviour",
    def: "how someone acts",
    correct: "He helps his friend.",
    wrongs: ["He is tall.", "He runs fast.", "He has a bag."]
  },
  {
    word: "physical violence",
    def: "hurting someone's body (e.g. hitting, kicking)",
    correct: "He hits another student.",
    wrongs: ["He talks loudly.", "He watches TV.", "He studies maths."]
  },
  {
    word: "in silence",
    def: "without speaking or making noise",
    correct: "She sits quietly and says nothing.",
    wrongs: ["She talks a lot.", "She sings loudly.", "She shouts at her friend."]
  },
  {
    word: "academic pressure",
    def: "stress from school work and studying",
    correct: "He feels stressed about exams.",
    wrongs: ["He plays games all day.", "He eats lunch.", "He watches TV."]
  },
  {
    word: "educational centre",
    def: "a place where people go to study or learn",
    correct: "A place where people go to study.",
    wrongs: ["A place where people go shopping.", "A place to eat food.", "A place to sleep."]
  },
  {
    word: "survey",
    def: "a set of questions used to collect information",
    correct: "The teacher asks many questions to students.",
    wrongs: ["The teacher writes on the board.", "The teacher reads a book in the class.", "The teacher goes home and prepares exam questions."]
  },
  {
    word: "common issue",
    def: "a problem that many people have",
    correct: "Many students have this problem.",
    wrongs: ["Only one person has this problem.", "No one has this problem before.", "It is not a problem for many students."]
  }
];

/**
 * Tạo 20 cặp match từ 10 từ vựng.
 * Mỗi từ → 1 cặp MATCH (câu đúng) + 1 cặp NO MATCH (câu sai random).
 * Xáo trộn toàn bộ 20 cặp.
 *
 * @returns {Array} Mảng 20 objects: { wordIdx, word, def, sentence, isMatch }
 */
function generatePairs() {
  const pairs = [];

  WORDS.forEach((w, idx) => {
    // Cặp MATCH: từ + câu đúng
    pairs.push({
      wordIdx: idx,
      word: w.word,
      def: w.def,
      sentence: w.correct,
      isMatch: true
    });

    // Cặp NO MATCH: từ + 1 câu sai (random từ 3 wrongs)
    const wrongSentence = w.wrongs[Math.floor(Math.random() * w.wrongs.length)];
    pairs.push({
      wordIdx: idx,
      word: w.word,
      def: w.def,
      sentence: wrongSentence,
      isMatch: false
    });
  });

  // Fisher-Yates shuffle
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }

  return pairs;
}

/** Tốc độ theo phase (milliseconds) */
const SPEED_CONFIG = [
  { from: 0,  to: 6,  time: 5000 },  // Card 1-7:   5 giây
  { from: 7,  to: 13, time: 4000 },  // Card 8-14:  4 giây
  { from: 14, to: 19, time: 3000 }   // Card 15-20: 3 giây
];

function getTimeForCard(index) {
  for (const phase of SPEED_CONFIG) {
    if (index >= phase.from && index <= phase.to) return phase.time;
  }
  return 3000;
}
