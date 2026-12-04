/* --- АНГЛИЙСКАЯ ГРАММАТИКА: ТЕМЫ, УРОКИ И ТЕСТЫ (grammar.en.data.js) --- */
window.GrammarEnData = [
  {
    id: 'en_g1',
    title: 'Английский алфавит и правила чтения',
    desc: 'Гласные, согласные, открытый и закрытый слог, популярные буквосочетания',
    lessons: [
      {
        id: 'en_g1_l1',
        title: 'Открытый и закрытый слог гласных',
        summary: 'Почему одна и та же гласная читается по-разному (например, name и cat)',
        blocks: [
          {
            heading: 'Главное правило чтения гласных',
            text: 'В английском алфавите 26 букв (6 гласных и 20 согласных). Чтение гласной зависит от типа слога:\n• Открытый слог (оканчивается на гласную или немую -e в конце) — буква читается так же, как называется в алфавите:\n  A [эй] — name, lake\n  E [и:] — see, we\n  I / Y [ай] — time, sky\n  O [оу] — home, go\n  U [ю:] — student, music\n\n• Закрытый слог (закрыт согласной буквой на конце) — гласная даёт краткий звук:\n  A [э] — cat, map\n  E [е] — pen, bed\n  I [и] — big, sit\n  O [о] — dog, hot\n  U [а] — cup, sun',
            examples: [
              { target: 'Make a big cake at home.', tr: 'мэйк э биг кэйк эт хоум', ru: 'Приготовь большой торт дома.' },
              { target: 'Ten red pens are on the desk.', tr: 'тэн рэд пэнз ар он зэ дэск', ru: 'Десять красных ручек лежат на парте.' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Как читается буква A в слове lake (озеро)?',
            options: ['[э], как в слове cat', '[эй], так как слог открытый с немой -e на конце', '[а:]'],
            correct: 1,
            explain: 'Немая буква -e на конце открывает слог, поэтому A читается как в алфавите — [эй].'
          },
          {
            question: 'Какой звук даёт буква U в закрытом слоге (например, в слове sun)?',
            options: ['[ю:]', '[а]', '[у]'],
            correct: 1,
            explain: 'В закрытом слоге буква U читается кратко как [а] → [сан].'
          }
        ]
      },
      {
        id: 'en_g1_l2',
        title: 'Популярные буквосочетания согласных',
        summary: 'Как читаются sh, ch, th, ph и сочетания с немыми буквами',
        blocks: [
          {
            heading: 'Ключевые сочетания букв',
            text: '• sh [ш] — ship, she, fish\n• ch [ч] — chair, teacher, much\n• th [з] (звонкий межзубный: this, mother) или [с] (глухой межзубный: think, thank)\n• ph [ф] — phone, photo\n• kn [н] в начале слова (буква k не читается) — know, knife\n• wr [р] в начале слова (буква w не читается) — write, wrong',
            examples: [
              { target: 'She thinks this photo is great.', tr: 'ши синкс зис фоутоу из грэйт', ru: 'Она считает, что это фото отличное.' },
              { target: 'I know how to write this word.', tr: 'ай ноу хау ту райт зис вёрд', ru: 'Я знаю, как писать это слово.' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Как читается слово knife (нож)?',
            options: ['кнайф', 'найф (буква k в начале перед n не читается)', 'книф'],
            correct: 1,
            explain: 'В сочетании kn- в начале слова буква k всегда немая → [найф].'
          }
        ]
      }
    ]
  },

  {
    id: 'en_g2',
    title: 'Числительные, даты и время',
    desc: 'Количественные и порядковые числа, как называть годы и время на часах',
    lessons: [
      {
        id: 'en_g2_l1',
        title: 'Числа от 1 до 100 и порядковые числительные',
        summary: 'Суффиксы -teen и -ty, а также образование чисел «первый, второй, третий»',
        blocks: [
          {
            heading: 'Числа 13–19 (-teen) и десятки 20–90 (-ty)',
            text: '• 13–19 образуются с ударным суффиксом -teen: thirteen (13), fourteen (14), fifteen (15), eighteen (18).\n• Десятки образуются с безударным суффиксом -ty: twenty (20), thirty (30), forty (40 — пишется без u!), fifty (50).\n\nПорядковые числительные (какой по счёту?):\n• 1st — first (первый)\n• 2nd — second (второй)\n• 3rd — third (третий)\n• Остальные добавляют окончание -th: fourth (4-й), fifth (5-й), tenth (10-й).',
            examples: [
              { target: 'Today is the first of May.', tr: 'тудэй из зэ фёрст ов мэй', ru: 'Сегодня первое мая.' },
              { target: 'She is twenty-five years old.', tr: 'ши из твэнти-файв йиэрз оулд', ru: 'Ей двадцать пять лет.' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Как правильно пишется число 40 на английском языке?',
            options: ['fourty', 'forty', 'forteen'],
            correct: 1,
            explain: 'В числительном 40 (forty) буква u из слова four выпадает.'
          }
        ]
      }
    ]
  },
  {
    id: 'en_g3',
    title: 'Глагол to be и порядок слов (SVO)',
    desc: 'Формы am / is / are, отрицания, вопросы и строгий порядок членов предложения',
    lessons: [
      {
        id: 'en_g3_l1',
        title: 'Формы глагола to be (am, is, are) в настоящем времени',
        summary: 'Почему в английском нельзя опускать глагол-связку «быть / являться»',
        blocks: [
          {
            heading: 'Три формы to be',
            text: 'В русском мы говорим «Я студент» без глагола. В английском предложение без глагола невозможно, поэтому используем формы to be:\n• I am (I’m) — я есть\n• He / She / It is (He’s / She’s / It’s) — он / она / оно есть\n• We / You / They are (We’re / You’re / They’re) — мы / вы / они есть\n\nДля отрицания добавляем not (isn’t / aren’t), а в вопросе выносим am / is / are на первое место.',
            examples: [
              { target: 'I am a student and she is a teacher.', tr: 'ай эм э стьюдэнт энд ши из э тичэр', ru: 'Я студент, а она учитель.' },
              { target: 'Are they at home now?', tr: 'ар зэй эт хоум нау', ru: 'Они сейчас дома?' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Какую форму глагола to be нужно вставить: «My friends ___ very happy today»?',
            options: ['am', 'is', 'are'],
            correct: 2,
            explain: 'My friends (мои друзья = они / they) требует формы множественного числа are.'
          }
        ]
      },
      {
        id: 'en_g3_l2',
        title: 'Прямой порядок слов в предложении (SVO)',
        summary: 'Подлежащее — Сказуемое — Дополнение — Обстоятельство места и времени',
        blocks: [
          {
            heading: 'Формула английского предложения',
            text: 'В английском языке слова стоят в строгом порядке:\n1. Кто? (Подлежащее) → 2. Что делает? (Сказуемое) → 3. Кого/Что? (Дополнение) → 4. Где? → 5. Когда?\nНапример: I (1) read (2) books (3) in the library (4) every evening (5).',
            examples: [
              { target: 'We drink coffee in the kitchen every morning.', tr: 'ви дринк кофи ин зэ китчэн эври морнин', ru: 'Мы пьём кофе на кухне каждое утро.' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Какой вариант построен по правильному английскому порядку слов?',
            options: ['Every day English I study.', 'I study English every day.', 'Study I English every day.'],
            correct: 1,
            explain: 'Сначала подлежащее (I), затем сказуемое (study), дополнение (English) и время в конце (every day).'
          }
        ]
      }
    ]
  },

  {
    id: 'en_g4',
    title: 'Артикли (a / an / the) и множественное число',
    desc: 'Когда ставить неопределённый и определённый артикль и как строить множественное число',
    lessons: [
      {
        id: 'en_g4_l1',
        title: 'Неопределённый (a / an) и определённый (the) артикли',
        summary: 'Простая логика выбора артикля перед существительными',
        blocks: [
          {
            heading: 'Как выбрать артикль',
            text: '• a / an ставится перед исчисляемым существительным в единственном числе, когда мы упоминаем предмет впервые («один из многих, любой»):\n  — a перед согласным звуком: a book, a university [юнивёрсити]\n  — an перед гласным звуком: an apple, an hour [ауэр — буква h немая!]\n• the ставится, когда предмет уже известен собеседнику, упоминается повторно или является единственным в мире: the sun, the moon, the book on the table.',
            examples: [
              { target: 'I see a cat. The cat is black.', tr: 'ай си э кэт. зэ кэт из блэк', ru: 'Я вижу кошку (впервые). Эта кошка чёрная (уже знаем, о какой речь).' },
              { target: 'Give me an orange, please.', tr: 'гив ми эн ориндж, плиз', ru: 'Дай мне, пожалуйста, апельсин.' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Какой артикль нужен перед словом hour (час, читается [ауэр])?',
            options: ['a hour', 'an hour', 'the невозможен'],
            correct: 1,
            explain: 'Выбор a/an зависит от ЗВУКА, а не от буквы. Слово hour начинается с гласного звука [ау], поэтому ставим an.'
          }
        ]
      }
    ]
  },
  {
    id: 'en_g5',
    title: 'Настоящее простое время (Present Simple)',
    desc: 'Регулярные действия, привычки, факты и правило окончания -s / -es',
    lessons: [
      {
        id: 'en_g5_l1',
        title: 'Утверждения, вопросы (do/does) и отрицания (don’t/doesn’t)',
        summary: 'Когда добавлять -s к глаголу и как строить вопросы в Present Simple',
        blocks: [
          {
            heading: 'Формула Present Simple',
            text: 'Используется для регулярных действий, расписаний и фактов (слова-маркеры: always, usually, often, every day).\n• С местоимениями I / we / you / they берём начальную форму глагола: I work, They play.\n• С местоимениями He / She / It к глаголу добавляется окончание -s / -es: He works, She watches.\n\nВопросы и отрицания строятся через помощников do / does:\n• Do you speak English? — Yes, I do. / No, I don’t.\n• Does she live here? — Yes, she does. / No, she doesn’t. (Внимание: когда появляется does, окончание -s у основного глагола исчезает!)',
            examples: [
              { target: 'He speaks Korean and English very well.', tr: 'хи спикс кориан энд инглиш вэри вэл', ru: 'Он очень хорошо говорит по-корейски и по-английски.' },
              { target: 'Does your brother play football?', tr: 'даз ёр бразэр плэй футбол', ru: 'Твой брат играет в футбол?' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Выберите правильный вариант предложения:',
            options: ['She doesn’t likes coffee.', 'She doesn’t like coffee.', 'She don’t like coffee.'],
            correct: 1,
            explain: 'Вспомогательный глагол doesn’t уже забрал на себя окончание -s, поэтому основной глагол стоит в начальной форме like.'
          }
        ]
      }
    ]
  },

  {
    id: 'en_g6',
    title: 'Настоящее длительное время (Present Continuous)',
    desc: 'Действия, происходящие прямо сейчас в момент речи (am / is / are + V-ing)',
    lessons: [
      {
        id: 'en_g6_l1',
        title: 'Как строится Present Continuous и отличие от Present Simple',
        summary: 'Конструкция be + глагол с окончанием -ing и слова-маркеры (now, at the moment)',
        blocks: [
          {
            heading: 'Формула: am / is / are + V-ing',
            text: 'Используется, когда действие происходит прямо сейчас, в секунду речи (маркеры: now, right now, at the moment, Look!).\n• I am reading now. (Я сейчас читаю.)\n• She is working at the moment. (Она сейчас работает.)\n• They are watching a movie. (Они смотрят фильм.)\n\nСравните:\n• I drink tea every morning (Present Simple — привычка).\n• I am drinking tea now (Present Continuous — прямо сейчас).',
            examples: [
              { target: 'Look! It is snowing outside right now.', tr: 'лук! ит из сноуин аутсайд райт нау', ru: 'Смотри! Прямо сейчас на улице идёт снег.' },
              { target: 'What are you doing at the moment?', tr: 'вот ар ю дуин эт зэ моумэнт', ru: 'Что ты делаешь в данный момент?' }
            ]
          }
        ],
        quiz: [
          {
            question: 'Какое время нужно выбрать для предложения: «Listen! Someone ___ the piano»?',
            options: ['plays', 'is playing', 'play'],
            correct: 1,
            explain: 'Слово «Listen!» (Послушай!) указывает на действие, происходящее прямо сейчас → Present Continuous (is playing).'
          }
        ]
      }
    ]
  }
];
