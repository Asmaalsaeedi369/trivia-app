/** The words of a question in one language. */
export type QuestionText = {
  text: string;
  /** Same order as the English answers. */
  answers: string[];
  topic?: string;
  fact?: string;
};

export type Question = {
  text: string;
  answers: string[];
  /** Index of the right answer in `answers`. */
  correct: number;
  /** Emoji shown on the question's picture tile. */
  icon: string;
  /** Short topic label shown under the picture tile. */
  topic: string;
  /** A fun fact revealed after answering (our own questions have one). */
  fact?: string;
  /** Arabic version. */
  ar?: QuestionText;
};

/** The question in the chosen language (falls back to English). */
export function localize(q: Question, lang: "en" | "ar"): Question {
  if (lang !== "ar" || !q.ar) return q;
  return {
    ...q,
    text: q.ar.text,
    answers: q.ar.answers,
    topic: q.ar.topic ?? q.topic,
    fact: q.ar.fact ?? q.fact,
  };
}

// Our own Science & Nature questions, in English and Arabic.
export const scienceAndNature: Question[] = [
  {
    text: "What gas do plants absorb from the air to make food?",
    answers: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"],
    correct: 1,
    icon: "🌱",
    topic: "Plants",
    fact: "Plants release oxygen as a by-product of photosynthesis.",
    ar: {
      text: "ما الغاز الذي تمتصه النباتات من الهواء لتصنع غذاءها؟",
      answers: ["الأكسجين", "ثاني أكسيد الكربون", "النيتروجين", "الهيليوم"],
      topic: "النباتات",
      fact: "تُطلق النباتات الأكسجين كناتج ثانوي لعملية البناء الضوئي.",
    },
  },
  {
    text: "What is the largest planet in our solar system?",
    answers: ["Saturn", "Earth", "Jupiter", "Neptune"],
    correct: 2,
    icon: "🪐",
    topic: "Space",
    fact: "Jupiter is more than twice as massive as all the other planets combined.",
    ar: {
      text: "ما أكبر كوكب في مجموعتنا الشمسية؟",
      answers: ["زحل", "الأرض", "المشتري", "نبتون"],
      topic: "الفضاء",
      fact: "كتلة المشتري أكبر من ضعف كتلة جميع الكواكب الأخرى مجتمعة.",
    },
  },
  {
    text: "How many bones are in the adult human body?",
    answers: ["106", "206", "306", "406"],
    correct: 1,
    icon: "🦴",
    topic: "Human body",
    fact: "Babies are born with around 300 bones; some fuse together as they grow.",
    ar: {
      text: "كم عدد العظام في جسم الإنسان البالغ؟",
      answers: ["106", "206", "306", "406"],
      topic: "جسم الإنسان",
      fact: "يولد الأطفال بنحو 300 عظمة، يلتحم بعضها ببعض مع النمو.",
    },
  },
  {
    text: "Which animal is the largest mammal on Earth?",
    answers: ["Blue whale", "African elephant", "Giraffe", "Orca"],
    correct: 0,
    icon: "🐋",
    topic: "Animals",
    fact: "Blue whales can grow to around 30 metres long.",
    ar: {
      text: "ما أكبر حيوان ثديي على الأرض؟",
      answers: ["الحوت الأزرق", "الفيل الأفريقي", "الزرافة", "الأوركا (الحوت القاتل)"],
      topic: "الحيوانات",
      fact: "يمكن أن يصل طول الحوت الأزرق إلى نحو 30 متراً.",
    },
  },
  {
    text: "What is H₂O more commonly known as?",
    answers: ["Salt", "Hydrogen peroxide", "Ammonia", "Water"],
    correct: 3,
    icon: "💧",
    topic: "Chemistry",
    fact: "About 71% of Earth's surface is covered by water.",
    ar: {
      text: "ما الاسم الشائع للمركّب H₂O؟",
      answers: ["الملح", "بيروكسيد الهيدروجين", "الأمونيا", "الماء"],
      topic: "الكيمياء",
      fact: "يغطي الماء نحو 71% من سطح الأرض.",
    },
  },
  {
    text: "Which planet is known as the Red Planet?",
    answers: ["Venus", "Mars", "Mercury", "Jupiter"],
    correct: 1,
    icon: "🚀",
    topic: "Space",
    fact: "Mars looks red because its surface is rich in iron oxide — rust.",
    ar: {
      text: "أي كوكب يُعرف بالكوكب الأحمر؟",
      answers: ["الزهرة", "المريخ", "عطارد", "المشتري"],
      topic: "الفضاء",
      fact: "يبدو المريخ أحمر لأن سطحه غني بأكسيد الحديد، أي الصدأ.",
    },
  },
  {
    text: "What is the hardest natural substance on Earth?",
    answers: ["Gold", "Iron", "Quartz", "Diamond"],
    correct: 3,
    icon: "💎",
    topic: "Geology",
    fact: "Diamonds are pure carbon atoms locked in a very strong crystal lattice.",
    ar: {
      text: "ما أصلب مادة طبيعية على الأرض؟",
      answers: ["الذهب", "الحديد", "الكوارتز", "الألماس"],
      topic: "الجيولوجيا",
      fact: "الألماس كربون نقي تترابط ذراته في شبكة بلورية شديدة المتانة.",
    },
  },
  {
    text: "How many legs does a spider have?",
    answers: ["6", "8", "10", "12"],
    correct: 1,
    icon: "🕷️",
    topic: "Animals",
    fact: "Spiders aren't insects — they're arachnids, like scorpions and ticks.",
    ar: {
      text: "كم عدد أرجل العنكبوت؟",
      answers: ["6", "8", "10", "12"],
      topic: "الحيوانات",
      fact: "العناكب ليست حشرات، بل من العنكبيات مثل العقارب والقراد.",
    },
  },
  {
    text: "Which force keeps us on the ground?",
    answers: ["Magnetism", "Friction", "Gravity", "Inertia"],
    correct: 2,
    icon: "🍎",
    topic: "Physics",
    fact: "On the Moon, gravity is only about one-sixth as strong as on Earth.",
    ar: {
      text: "ما القوة التي تُبقينا على سطح الأرض؟",
      answers: ["المغناطيسية", "الاحتكاك", "الجاذبية", "القصور الذاتي"],
      topic: "الفيزياء",
      fact: "الجاذبية على سطح القمر تعادل نحو سدس جاذبية الأرض.",
    },
  },
  {
    text: "What is the closest star to Earth?",
    answers: ["Polaris", "Sirius", "Alpha Centauri", "The Sun"],
    correct: 3,
    icon: "☀️",
    topic: "Space",
    fact: "Sunlight takes about 8 minutes to travel from the Sun to Earth.",
    ar: {
      text: "ما أقرب نجم إلى الأرض؟",
      answers: ["النجم القطبي", "الشِّعرى اليمانية", "ألفا قنطورس", "الشمس"],
      topic: "الفضاء",
      fact: "يستغرق ضوء الشمس نحو 8 دقائق ليصل إلى الأرض.",
    },
  },
];

/** Returns `count` items picked at random (no repeats). */
export function pickRandom<T>(pool: T[], count: number): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
