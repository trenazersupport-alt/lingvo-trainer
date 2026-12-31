/* --- БАЗА СЛОВ ДЛЯ ОБУЧЕНИЯ KR И GB (words.data.js) --- */
window.WordsDatabase = {
  categories: [
    { id: 'basics', stage: 1, zone: 'Ворота Кладбища', title: 'Азбука, звуки и счёт', desc: 'Базовые звуки, чтение слогов и цифры для уверенного старта', posBadge: 'База' },
    { id: 'common_lex', stage: 2, zone: 'Тропа Фонарей', title: 'Первые слова и приветствия', desc: 'Самые частые слова выживания и базовые фразы общения', posBadge: 'Старт' },
    { id: 'concrete', stage: 3, zone: 'Аллея Предметов', title: 'Мир вокруг нас', desc: 'Люди, животные, природа, еда, предметы и городские места', posBadge: 'Сущ.' },
    { id: 'actions', stage: 4, zone: 'Перекрёсток Движений', title: 'Действия и процессы', desc: 'Глаголы движения, общения, мышления и повседневных дел', posBadge: 'Глагол' },
    { id: 'qualities', stage: 5, zone: 'Сад Теней и Красок', title: 'Признаки и описания', desc: 'Цвета, размеры, эмоции, свойства и оценка происходящего', posBadge: 'Прил.' },
    { id: 'abstract', stage: 6, zone: 'Склеп Смыслов', title: 'Чувства, время и идеи', desc: 'Любовь, счастье, время, мечты и абстрактные понятия', posBadge: 'Абстр.' },
    { id: 'pointers', stage: 7, zone: 'Мост Связей', title: 'Связки и указатели', desc: 'Слова-мосты для построения сложных и красивых предложений', posBadge: 'Связка' },
    { id: 'restricted_lex', stage: 8, zone: 'Забытый Квартал', title: 'Сленг и живая речь', desc: 'Разговорные выражения из дорам, сериалов и молодёжный сленг', posBadge: 'Сленг' },
    { id: 'origin_lex', stage: 8, zone: 'Забытый Квартал', title: 'Заимствования и термины', desc: 'Современные слова, техника и международная лексика', posBadge: 'Термин' },
    { id: 'activity_lex', stage: 8, zone: 'Забытый Квартал', title: 'Неологизмы и тренды', desc: 'Актуальные слова современной культуры и повседневных трендов', posBadge: 'Тренд' }
  ],

  words: {
    ko: [
          /* 0. Азбука и счёт (KR) */
    { id: 'ko_b1', cat: 'basics', sub: 'Приветствие и основа', word: '네 / 아니요', tr: 'нэ / аниё', mean: 'Да / Нет', syllables: 4, morphemes: 'базовые частицы', ex: '네, 알겠습니다. 아니요, 괜찮아요.', exTr: 'Да, я понял. Нет, всё в порядке.' },
    { id: 'ko_b2', cat: 'basics', sub: 'Счёт (корейский)', word: '하나, 둘, 셋', tr: 'хана, туль, сэт', mean: 'Один, два, три (счёт предметов)', syllables: 4, morphemes: 'исконно корейские числительные', ex: '커피 하나, 물 둘 주세요.', exTr: 'Дайте, пожалуйста, один кофе и две воды.' },
    { id: 'ko_b3', cat: 'basics', sub: 'Счёт (китайский)', word: '일, 이, 삼', tr: 'иль, и, сам', mean: 'Один, два, три (даты, деньги, минуты)', syllables: 3, morphemes: 'ханча-числительные', ex: '오늘은 삼 월 일 일이에요.', exTr: 'Сегодня первое марта.' },
    { id: 'ko_b4', cat: 'basics', sub: 'Вежливость', word: '감사합니다', tr: 'камсахамнида', mean: 'Спасибо (официально-вежливо)', syllables: 5, morphemes: 'корень: 감사 + окончание: 합니다', ex: '도와주셔서 정말 감사합니다.', exTr: 'Большое спасибо, что помогли.' },
      /* 1. Конкретные сущности (Сущ.) */
      { id: 'ko_c1', cat: 'concrete', sub: 'Люди и семья', word: '친구', tr: 'чхингу', mean: 'Друг', syllables: 2, morphemes: 'корень: 친구', ex: '내 친구가 서울에 살아요.', exTr: 'Мой друг живёт в Сеуле.' },
      { id: 'ko_c2', cat: 'concrete', sub: 'Люди и семья', word: '선생님', tr: 'сонсэнним', mean: 'Учитель / Преподаватель', syllables: 3, morphemes: 'корень: 선생 + суффикс: 님', ex: '선생님이 한국어를 가르쳐요.', exTr: 'Учитель преподаёт корейский язык.' },
      { id: 'ko_c3', cat: 'concrete', sub: 'Животные', word: '고양이', tr: 'кояни', mean: 'Кошка', syllables: 3, morphemes: 'корень: 고양이', ex: '작은 고양이가 의자에서 자요.', exTr: 'Маленькая кошка спит на стуле.' },
      { id: 'ko_c4', cat: 'concrete', sub: 'Животные', word: '강아지', tr: 'канаджи', mean: 'Щенок / Собака', syllables: 3, morphemes: 'корень: 강아지', ex: '강아지가 공원에서 뛰어놀아요.', exTr: 'Щенок бегает и играет в парке.' },
      { id: 'ko_c5', cat: 'concrete', sub: 'Природа', word: '바다', tr: 'пада', mean: 'Море', syllables: 2, morphemes: 'корень: 바다', ex: '여름에 우리는 바다에 가요.', exTr: 'Летом мы едем на море.' },
      { id: 'ko_c6', cat: 'concrete', sub: 'Растения', word: '꽃', tr: 'ккот', mean: 'Цветок', syllables: 1, morphemes: 'корень: 꽃', ex: '봄에는 예쁜 꽃이 많이 펴요.', exTr: 'Весной расцветает много красивых цветов.' },
      { id: 'ko_c7', cat: 'concrete', sub: 'Предметы', word: '책', tr: 'чхэк', mean: 'Книга', syllables: 1, morphemes: 'корень: 책', ex: '도서관에서 재미있는 책을 읽어요.', exTr: 'В библиотеке я читаю интересную книгу.' },
      { id: 'ko_c8', cat: 'concrete', sub: 'Места', word: '학교', tr: 'хаккё', mean: 'Школа', syllables: 2, morphemes: 'корень: 학 + корень: 교', ex: '아침 여덟 시에 학교에 가요.', exTr: 'В восемь утра я иду в школу.' },

      /* 2. Абстрактные понятия (Абстр. сущ.) */
      { id: 'ko_a1', cat: 'abstract', sub: 'Чувства', word: '사랑', tr: 'саран', mean: 'Любовь', syllables: 2, morphemes: 'корень: 사랑', ex: '가족에 대한 사랑이 아주 커요.', exTr: 'Любовь к семье очень велика.' },
      { id: 'ko_a2', cat: 'abstract', sub: 'Чувства', word: '행복', tr: 'хэнбок', mean: 'Счастье', syllables: 2, morphemes: 'корень: 행 + корень: 복', ex: '작은 일에서도 행복을 느껴요.', exTr: 'Я чувствую счастье даже в мелочах.' },
      { id: 'ko_a3', cat: 'abstract', sub: 'Время', word: '시간', tr: 'сиган', mean: 'Время', syllables: 2, morphemes: 'корень: 시 + корень: 간', ex: '주말에 시간이 있어요?', exTr: 'У тебя есть время на выходных?' },
      { id: 'ko_a4', cat: 'abstract', sub: 'Идеи', word: '꿈', tr: 'ккум', mean: 'Мечта / Сон', syllables: 1, morphemes: 'корень: 꿈', ex: '제 꿈은 한국에서 일하는 거예요.', exTr: 'Моя мечта — работать в Корее.' },
      { id: 'ko_a5', cat: 'abstract', sub: 'Отношения', word: '약속', tr: 'яксок', mean: 'Обещание / Встреча', syllables: 2, morphemes: 'корень: 약 + корень: 속', ex: '오늘 저녁에 친구와 약속이 있어요.', exTr: 'Сегодня вечером у меня встреча с другом.' },

      /* 3. Действия и процессы (Глагол) */
      { id: 'ko_v1', cat: 'actions', sub: 'Мышление и учёба', word: '공부하다', tr: 'конбухада', mean: 'Учиться / Изучать', syllables: 4, morphemes: 'корень: 공부 + суффикс: 하 + окончание: 다', ex: '매일 한국어를 열심히 공부해요.', exTr: 'Каждый день я усердно учу корейский.' },
      { id: 'ko_v2', cat: 'actions', sub: 'Перемещение', word: '가다', tr: 'када', mean: 'Идти / Ехать', syllables: 2, morphemes: 'корень: 가 + окончание: 다', ex: '지금 집에 가고 있어요.', exTr: 'Сейчас я иду домой.' },
      { id: 'ko_v3', cat: 'actions', sub: 'Активность', word: '먹다', tr: 'мокта', mean: 'Есть / Кушать', syllables: 2, morphemes: 'корень: 먹 + окончание: 다', ex: '점심에 맛있는 비빔밥을 먹었어요.', exTr: 'На обед я ел вкусный пибимпап.' },
      { id: 'ko_v4', cat: 'actions', sub: 'Мышление', word: '생각하다', tr: 'сэнгакхада', mean: 'Думать / Считать', syllables: 4, morphemes: 'корень: 생각 + суффикс: 하 + окончание: 다', ex: '좋은 방법이라고 생각해요.', exTr: 'Я думаю, что это хороший способ.' },
      { id: 'ko_v5', cat: 'actions', sub: 'Восприятие', word: '듣다', tr: 'тытта', mean: 'Слушать / Слышать', syllables: 2, morphemes: 'корень: 듣 + окончание: 다', ex: '출근길에 한국 노래를 들어요.', exTr: 'По дороге на работу я слушаю корейские песни.' },

      /* 4. Признаки и характеристики (Прил.) */
      { id: 'ko_q1', cat: 'qualities', sub: 'Размер', word: '크다', tr: 'кхыда', mean: 'Большой', syllables: 2, morphemes: 'корень: 크 + окончание: 다', ex: '이 방은 창문이 아주 커요.', exTr: 'В этой комнате очень большое окно.' },
      { id: 'ko_q2', cat: 'qualities', sub: 'Качество', word: '예쁘다', tr: 'еппыда', mean: 'Красивый', syllables: 3, morphemes: 'корень: 예쁘 + окончание: 다', ex: '하늘이 정말 예뻐요.', exTr: 'Небо действительно красивое.' },
      { id: 'ko_q3', cat: 'qualities', sub: 'Цвет', word: '빨갛다', tr: 'ппальгатха', mean: 'Красный', syllables: 3, morphemes: 'корень: 빨갛 + окончание: 다', ex: '빨간 사과가 테이블 위에 있어요.', exTr: 'Красное яблоко лежит на столе.' },
      { id: 'ko_q4', cat: 'qualities', sub: 'Степень', word: '빠르다', tr: 'ппарыда', mean: 'Быстрый', syllables: 3, morphemes: 'корень: 빠르 + окончание: 다', ex: '한국의 인터넷은 매우 빨라요.', exTr: 'Интернет в Корее очень быстрый.' },

      /* 5. Указатели и связи + Стилистика */
      { id: 'ko_p1', cat: 'pointers', sub: 'Связка', word: '그리고', tr: 'кыриго', mean: 'И / А также', syllables: 3, morphemes: 'корень: 그리고', ex: '커피를 마셨어요. 그리고 책을 읽었어요.', exTr: 'Я выпил кофе. И почитал книгу.' },
      { id: 'ko_p2', cat: 'pointers', sub: 'Противопоставление', word: '하지만', tr: 'хаджиман', mean: 'Но / Однако', syllables: 3, morphemes: 'корень: 하지만', ex: '한국어는 어려워요. 하지만 재미있어요.', exTr: 'Корейский сложный. Но интересный.' },
      { id: 'ko_p3', cat: 'pointers', sub: 'Указатель места', word: '여기', tr: 'ёги', mean: 'Здесь / Сюда', syllables: 2, morphemes: 'корень: 여기', ex: '여기 앉으세요.', exTr: 'Садитесь, пожалуйста, сюда.' },
      { id: 'ko_s1', cat: 'common_lex', sub: 'Повседневная речь', word: '안녕하세요', tr: 'аннёнхасэё', mean: 'Здравствуйте', syllables: 5, morphemes: 'корень: 안녕 + 하세요', ex: '안녕하세요, 만나서 반갑습니다.', exTr: 'Здравствуйте, приятно познакомиться.' },
      { id: 'ko_s2', cat: 'restricted_lex', sub: 'Молодёжный сленг', word: '대박', tr: 'тэбак', mean: 'Круто / Вау / Обалдеть', syllables: 2, morphemes: 'корень: 대 + корень: 박', ex: '와, 이 영화 진짜 대박이다!', exTr: 'Вау, этот фильм просто шедевр!' },
      { id: 'ko_s3', cat: 'origin_lex', sub: 'Заимствование', word: '컴퓨터', tr: 'кхомпхютхо', mean: 'Компьютер', syllables: 3, morphemes: 'заимств. от computer', ex: '새 컴퓨터로 숙제를 해요.', exTr: 'Я делаю домашнее задание на новом компьютере.' },
      { id: 'ko_s4', cat: 'activity_lex', sub: 'Неологизм', word: '혼밥', tr: 'хонбап', mean: 'Обед в одиночку', syllables: 2, morphemes: 'приставка: 혼 + корень: 밥', ex: '오늘은 바빠서 혼밥을 했어요.', exTr: 'Сегодня я был занят, поэтому пообедал один.' }
    ],
    en: [
          /* 0. Азбука и счёт (GB) */
    { id: 'en_b1', cat: 'basics', sub: 'Счёт и порядок', word: 'one, two, three', tr: 'уан, ту, сри', mean: 'Один, два, три (базовый счёт)', syllables: 3, stress: 1, morphemes: 'базовые числительные', ex: 'I have two books and three pens.', exTr: 'У меня есть две книги и три ручки.' },
    { id: 'en_b2', cat: 'basics', sub: 'Приветствие', word: 'hello / thank you', tr: 'хэллоу / сэнк ю', mean: 'Привет / Спасибо', syllables: 4, stress: 2, morphemes: 'базовый этикет', ex: 'Hello! Thank you for your help.', exTr: 'Привет! Спасибо за вашу помощь.' },
    { id: 'en_b3', cat: 'basics', sub: 'Базовый вопрос', word: 'where / when', tr: 'уэа / уэн', mean: 'Где, куда / Когда', syllables: 2, stress: 1, morphemes: 'вопросительные слова', ex: 'Where is the station and when does the train leave?', exTr: 'Где вокзал и когда отправляется поезд?' },

      /* 1. Конкретные сущности (Сущ.) */
      { id: 'en_c1', cat: 'concrete', sub: 'Люди и окружение', word: 'neighbor', tr: 'нэ́йбор', mean: 'Сосед / Соседка', syllables: 2, stress: 1, morphemes: 'корень: neighbor', ex: 'Our new neighbor is very friendly.', exTr: 'Наш новый сосед очень дружелюбный.' },
      { id: 'en_c2', cat: 'concrete', sub: 'Природа и явления', word: 'thunderstorm', tr: 'са́ндэрсторм', mean: 'Гроза', syllables: 3, stress: 1, morphemes: 'корень: thunder + корень: storm', ex: 'A heavy thunderstorm started in the evening.', exTr: 'Вечером началась сильная гроза.' },
      { id: 'en_c3', cat: 'concrete', sub: 'Предметы', word: 'notebook', tr: 'но́утбук', mean: 'Тетрадь / Блокнот', syllables: 2, stress: 1, morphemes: 'корень: note + корень: book', ex: 'I write new English words in my notebook.', exTr: 'Я записываю новые английские слова в тетрадь.' },
      { id: 'en_c4', cat: 'concrete', sub: 'Места', word: 'library', tr: 'ла́йбрэри', mean: 'Библиотека', syllables: 3, stress: 1, morphemes: 'корень: libr + суффикс: ary', ex: 'She spends every Saturday at the city library.', exTr: 'Она проводит каждую субботу в городской библиотеке.' },
      { id: 'en_c5', cat: 'concrete', sub: 'Животные', word: 'squirrel', tr: 'скви́рэл', mean: 'Белка', syllables: 2, stress: 1, morphemes: 'корень: squirrel', ex: 'A little squirrel jumped onto the oak tree.', exTr: 'Маленькая белка запрыгнула на дуб.' },

      /* 2. Абстрактные понятия (Абстр. сущ.) */
      { id: 'en_a1', cat: 'abstract', sub: 'Чувства и эмоции', word: 'confidence', tr: 'ко́нфидэнс', mean: 'Уверенность', syllables: 3, stress: 1, morphemes: 'приставка: con + корень: fid + суффикс: ence', ex: 'Practice gives you real confidence when speaking.', exTr: 'Практика даёт настоящую уверенность при разговоре.' },
      { id: 'en_a2', cat: 'abstract', sub: 'Идеи и развитие', word: 'opportunity', tr: 'опэртью́нити', mean: 'Возможность / Шанс', syllables: 5, stress: 3, morphemes: 'корень: opportun + суффикс: ity', ex: 'This trip is a great opportunity to learn.', exTr: 'Эта поездка — отличная возможность поучиться.' },
      { id: 'en_a3', cat: 'abstract', sub: 'Время', word: 'schedule', tr: 'ске́дьюл', mean: 'Расписание / График', syllables: 2, stress: 1, morphemes: 'корень: schedule', ex: 'Let me check my schedule for tomorrow.', exTr: 'Дай мне проверить моё расписание на завтра.' },
      { id: 'en_a4', cat: 'abstract', sub: 'Свойства', word: 'patience', tr: 'пэ́йшэнс', mean: 'Терпение', syllables: 2, stress: 1, morphemes: 'корень: pati + суффикс: ence', ex: 'Learning a language requires time and patience.', exTr: 'Изучение языка требует времени и терпения.' },

      /* 3. Действия и процессы (Глагол) */
      { id: 'en_v1', cat: 'actions', sub: 'Мышление', word: 'discover', tr: 'диска́вэр', mean: 'Открывать / Обнаруживать', syllables: 3, stress: 2, morphemes: 'приставка: dis + корень: cover', ex: 'Travelers love to discover hidden places.', exTr: 'Путешественники любят открывать скрытые места.' },
      { id: 'en_v2', cat: 'actions', sub: 'Изменения', word: 'improve', tr: 'импру́в', mean: 'Улучшать / Совершенствовать', syllables: 2, stress: 2, morphemes: 'приставка: im + корень: prove', ex: 'Reading daily will improve your vocabulary.', exTr: 'Ежедневное чтение улучшит твой словарный запас.' },
      { id: 'en_v3', cat: 'actions', sub: 'Перемещение', word: 'explore', tr: 'икспло́р', mean: 'Исследовать / Изучать', syllables: 2, stress: 2, morphemes: 'приставка: ex + корень: plore', ex: 'We walked around to explore the old town.', exTr: 'Мы прогулялись, чтобы исследовать старый город.' },
      { id: 'en_v4', cat: 'actions', sub: 'Коммуникация', word: 'explain', tr: 'иксплэ́йн', mean: 'Объяснять', syllables: 2, stress: 2, morphemes: 'приставка: ex + корень: plain', ex: 'Could you explain this grammar rule again?', exTr: 'Не могли бы вы объяснить это правило ещё раз?' },
      /* 4. Признаки и характеристики (Прил.) */
      { id: 'en_q1', cat: 'qualities', sub: 'Качество', word: 'reliable', tr: 'рила́йэбл', mean: 'Надёжный', syllables: 4, stress: 2, morphemes: 'корень: rely + суффикс: able', ex: 'He is a very reliable partner and friend.', exTr: 'Он очень надёжный партнёр и друг.' },
      { id: 'en_q2', cat: 'qualities', sub: 'Степень', word: 'enormous', tr: 'ино́рмэс', mean: 'Огромный / Громадный', syllables: 3, stress: 2, morphemes: 'приставка: e + корень: norm + суффикс: ous', ex: 'They made an enormous effort to finish on time.', exTr: 'Они приложили огромные усилия, чтобы закончить вовремя.' },
      { id: 'en_q3', cat: 'qualities', sub: 'Впечатление', word: 'curious', tr: 'кью́риэс', mean: 'Любопытный / Любознательный', syllables: 3, stress: 1, morphemes: 'корень: curi + суффикс: ous', ex: 'Children are naturally curious about everything.', exTr: 'Дети от природы любознательны ко всему.' },

      /* 5. Указатели и связи (Связка) */
      { id: 'en_p1', cat: 'pointers', sub: 'Логическая связка', word: 'however', tr: 'хауэ́вэр', mean: 'Однако / Тем не менее', syllables: 3, stress: 2, morphemes: 'корень: how + корень: ever', ex: 'It was raining; however, we went for a walk.', exTr: 'Шёл дождь; однако мы пошли гулять.' },
      { id: 'en_p2', cat: 'pointers', sub: 'Причина и следствие', word: 'therefore', tr: 'зэ́рфор', mean: 'Поэтому / Следовательно', syllables: 2, stress: 1, morphemes: 'корень: there + корень: fore', ex: 'She studied hard and therefore passed the exam.', exTr: 'Она усердно училась и поэтому сдала экзамен.' },
      { id: 'en_p3', cat: 'pointers', sub: 'Уточнение', word: 'meanwhile', tr: 'ми́нвайл', mean: 'Тем временем / Между тем', syllables: 2, stress: 1, morphemes: 'корень: mean + корень: while', ex: 'Dinner is cooking; meanwhile, set the table.', exTr: 'Ужин готовится; тем временем накрой на стол.' },

      /* Стилистика и происхождение */
      { id: 'en_s1', cat: 'common_lex', sub: 'Повседневная речь', word: 'essential', tr: 'исэ́ншэл', mean: 'Необходимый / Существенный', syllables: 3, stress: 2, morphemes: 'корень: essent + суффикс: ial', ex: 'Water is essential for every living creature.', exTr: 'Вода необходима каждому живому существу.' },
      { id: 'en_s2', cat: 'restricted_lex', sub: 'Разговорный сленг', word: 'awesome', tr: 'о́сэм', mean: 'Потрясающий / Классный', syllables: 2, stress: 1, morphemes: 'корень: awe + суффикс: some', ex: 'You did an awesome job on this project!', exTr: 'Ты проделал потрясающую работу над этим проектом!' },
      { id: 'en_s3', cat: 'origin_lex', sub: 'Французское заимствование', word: 'entrepreneur', tr: 'онтрэпрэнё́р', mean: 'Предприниматель', syllables: 4, stress: 4, morphemes: 'заимств. из французского', ex: 'A young entrepreneur launched a new app.', exTr: 'Молодой предприниматель запустил новое приложение.' },
      { id: 'en_s4', cat: 'activity_lex', sub: 'Современный неологизм', word: 'brainstorm', tr: 'брэ́йнсторм', mean: 'Мозговой штурм', syllables: 2, stress: 1, morphemes: 'корень: brain + корень: storm', ex: 'Let us brainstorm fresh ideas for the design.', exTr: 'Давайте устроим мозговой штурм для свежего дизайна.' }
    ]
  }
};
