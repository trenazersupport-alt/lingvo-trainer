/* --- БАЗА КОРНЕЙ ХАНЧА (hanja.data.js) --- */
window.HanjaDatabase = {
  topics: [
    { id: 'all', title: 'Все корни' },
    { id: 'study', title: 'Учёба и знания' },
    { id: 'people', title: 'Человек и общество' },
    { id: 'nature', title: 'Природа и время' },
    { id: 'place', title: 'Места, движение и вещи' }
  ],

  roots: [
    {
      id: 'h_hak',
      topic: 'study',
      hanja: '學',
      hangul: '학',
      tr: 'хак',
      meaning: 'Учёба, наука, знание',
      strokes: 16,
      hint: 'Встречается почти во всех словах, связанных со школой, университетом и науками.',
      words: [
        { word: '학생', tr: 'хаксэн', formula: '學 (учёба) + 生 (человек)', mean: 'Ученик / Студент', cat: 'concrete' },
        { word: '학교', tr: 'хаккё', formula: '學 (учёба) + 校 (здание)', mean: 'Школа', cat: 'concrete' },
        { word: '수학', tr: 'сухак', formula: '數 (число) + 學 (наука)', mean: 'Математика', cat: 'abstract' },
        { word: '유학', tr: 'юхак', formula: '留 (оставаться) + 學 (учёба)', mean: 'Учёба за границей', cat: 'abstract' }
      ]
    },
    {
      id: 'h_saeng',
      topic: 'people',
      hanja: '生',
      hangul: '생',
      tr: 'сэн',
      meaning: 'Жизнь, рождение, человек',
      strokes: 5,
      hint: 'Один из самых частых корней: обозначает живое, рождение или человека определённой роли.',
      words: [
        { word: '생일', tr: 'сэниль', formula: '生 (рождение) + 日 (день)', mean: 'День рождения', cat: 'abstract' },
        { word: '생활', tr: 'сэнхваль', formula: '生 (жизнь) + 活 (активность)', mean: 'Жизнь / Быт', cat: 'abstract' },
        { word: '선생님', tr: 'сонсэнним', formula: '先 (раньше) + 生 (рождённый) + 님', mean: 'Учитель / Преподаватель', cat: 'concrete' },
        { word: '인생', tr: 'инсэн', formula: '人 (человек) + 生 (жизнь)', mean: 'Человеческая жизнь / Судьба', cat: 'abstract' }
      ]
    },
    {
      id: 'h_in',
      topic: 'people',
      hanja: '人',
      hangul: '인',
      tr: 'ин',
      meaning: 'Человек, личность, житель',
      strokes: 2,
      hint: 'Две опоры, поддерживающие друг друга — символ человека. Указывает на людей и национальности.',
      words: [
        { word: '한국인', tr: 'хангугин', formula: '韓國 (Корея) + 人 (человек)', mean: 'Кореец / Кореянка', cat: 'concrete' },
        { word: '인기', tr: 'инги', formula: '人 (люди) + 氣 (энергия)', mean: 'Популярность', cat: 'abstract' },
        { word: '주인', tr: 'чуин', formula: '主 (главный) + 人 (человек)', mean: 'Хозяин / Владелец', cat: 'concrete' },
        { word: '인구', tr: 'ингу', formula: '人 (люди) + 口 (рты)', mean: 'Население', cat: 'abstract' }
      ]
    },
    {
      id: 'h_il',
      topic: 'nature',
      hanja: '日',
      hangul: '일',
      tr: 'иль',
      meaning: 'Солнце, день, дата',
      strokes: 4,
      hint: 'Изображает солнечный диск. Используется в датах, днях недели и словах о погоде.',
      words: [
        { word: '일기', tr: 'ильги', formula: '日 (день) + 記 (запись)', mean: 'Дневник', cat: 'concrete' },
        { word: '일요일', tr: 'ирёиль', formula: '日 (солнце) + 曜日 (день недели)', mean: 'Воскресенье', cat: 'abstract' },
        { word: '매일', tr: 'мэиль', formula: '每 (каждый) + 日 (день)', mean: 'Каждый день', cat: 'pointers' },
        { word: '휴일', tr: 'хюиль', formula: '休 (отдых) + 日 (день)', mean: 'Выходной / Праздничный день', cat: 'abstract' }
      ]
    },
    {
      id: 'h_guk',
      topic: 'place',
      hanja: '國',
      hangul: '국',
      tr: 'кук',
      meaning: 'Страна, государство',
      strokes: 11,
      hint: 'Помогает мгновенно узнавать названия стран, языков и государственных понятий.',
      words: [
        { word: '한국', tr: 'хангук', formula: '韓 (Хан) + 國 (страна)', mean: 'Южная Корея', cat: 'concrete' },
        { word: '외국', tr: 'вегук', formula: '外 (снаружи) + 國 (страна)', mean: 'Заграница / Иностранное государство', cat: 'concrete' },
        { word: '국제', tr: 'кукче', formula: '國 (страна) + 際 (связь)', mean: 'Международный', cat: 'qualities' },
        { word: '국적', tr: 'кукчок', formula: '國 (страна) + 籍 (реестр)', mean: 'Гражданство', cat: 'abstract' }
      ]
    },
    {
      id: 'h_eo',
      topic: 'study',
      hanja: '語',
      hangul: '어',
      tr: 'о',
      meaning: 'Язык, слово, речь',
      strokes: 14,
      hint: 'Добавляется к названию страны, чтобы получить название языка.',
      words: [
        { word: '한국어', tr: 'хангуго', formula: '韓國 (Корея) + 語 (язык)', mean: 'Корейский язык', cat: 'abstract' },
        { word: '영어', tr: 'ёно', formula: '英 (Англия) + 語 (язык)', mean: 'Английский язык', cat: 'abstract' },
        { word: '단어', tr: 'тано', formula: '單 (один) + 語 (слово)', mean: 'Слово (лексическая единица)', cat: 'abstract' },
        { word: '외국어', tr: 'вегуго', formula: '外國 (заграница) + 語 (язык)', mean: 'Иностранный язык', cat: 'abstract' }
      ]
    },
    {
      id: 'h_jeon',
      topic: 'place',
      hanja: '電',
      hangul: '전',
      tr: 'чон',
      meaning: 'Электричество, молния, связь',
      strokes: 13,
      hint: 'Встречается во всей технике, транспорте на электротяге и средствах связи.',
      words: [
        { word: '전화', tr: 'чонхва', formula: '電 (электричество) + 話 (речь)', mean: 'Телефон / Звонок', cat: 'concrete' },
        { word: '지하철', tr: 'чихачхоль', formula: '地 (земля) + 下 (низ) + 鐵 (железо)', mean: 'Метро (подземная дорога)', cat: 'concrete' },
        { word: '전기', tr: 'чонги', formula: '電 (электричество) + 氣 (энергия)', mean: 'Электричество', cat: 'concrete' },
        { word: '전자', tr: 'чонджа', formula: '電 (электричество) + 子 (частица)', mean: 'Электронный / Электроника', cat: 'qualities' }
      ]
    },
    {
      id: 'h_sik',
      topic: 'place',
      hanja: '食',
      hangul: '식',
      tr: 'сик',
      meaning: 'Еда, пища, питание',
      strokes: 9,
      hint: 'Ключевой корень для ресторанов, блюд и приёмов пищи.',
      words: [
        { word: '식당', tr: 'сиктан', formula: '食 (еда) + 堂 (зал)', mean: 'Ресторан / Столовая', cat: 'concrete' },
        { word: '음식', tr: 'ымсик', formula: '飮 (питьё) + 食 (еда)', mean: 'Еда / Пища', cat: 'concrete' },
        { word: '한식', tr: 'хансик', formula: '韓 (корейский) + 食 (еда)', mean: 'Корейская кухня', cat: 'concrete' },
        { word: '식사', tr: 'сикса', formula: '食 (еда) + 事 (дело)', mean: 'Приём пищи / Трапеза', cat: 'actions' }
      ]
    },
    {
      id: 'h_su',
      topic: 'nature',
      hanja: '水',
      hangul: '수',
      tr: 'су',
      meaning: 'Вода, жидкость, плавание',
      strokes: 4,
      hint: 'Изображает поток воды с брызгами. Встречается в природе, спорте и напитках.',
      words: [
        { word: '수영', tr: 'суён', formula: '水 (вода) + 泳 (плавать)', mean: 'Плавание', cat: 'actions' },
        { word: '수요일', tr: 'суёиль', formula: '水 (вода) + 曜日 (день недели)', mean: 'Среда', cat: 'abstract' },
        { word: '생수', tr: 'сэнсу', formula: '生 (живая/сырая) + 水 (вода)', mean: 'Питьевая бутилированная вода', cat: 'concrete' },
        { word: '호수', tr: 'хосу', formula: '湖 (озеро) + 水 (вода)', mean: 'Озеро', cat: 'concrete' }
      ]
    },
    {
      id: 'h_sim',
      topic: 'people',
      hanja: '心',
      hangul: '심',
      tr: 'сим',
      meaning: 'Сердце, душа, центр, чувства',
      strokes: 4,
      hint: 'Описывает эмоции, искренность, интерес и центральную часть чего-либо.',
      words: [
        { word: '관심', tr: 'квансим', formula: '關 (связь) + 心 (сердце)', mean: 'Интерес / Внимание', cat: 'abstract' },
        { word: '중심', tr: 'чунсим', formula: '中 (середина) + 心 (сердце)', mean: 'Центр', cat: 'concrete' },
        { word: '진심', tr: 'чинсим', formula: '眞 (истина) + 心 (сердце)', mean: 'Искренность', cat: 'abstract' },
        { word: '안심', tr: 'ансим', formula: '安 (спокойствие) + 心 (сердце)', mean: 'Облегчение / Спокойствие', cat: 'abstract' }
      ]
    },
    {
      id: 'h_mun',
      topic: 'study',
      hanja: '文',
      hangul: '문',
      tr: 'мун',
      meaning: 'Письмо, текст, культура, литература',
      strokes: 4,
      hint: 'Основа слов о культуре, письме, вопросах и литературе.',
      words: [
        { word: '문화', tr: 'мунхва', formula: '文 (письмо/культура) + 化 (развитие)', mean: 'Культура', cat: 'abstract' },
        { word: '문자', tr: 'мунчча', formula: '文 (письмо) + 字 (знак)', mean: 'Буква / СМС-сообщение', cat: 'concrete' },
        { word: '질문', tr: 'чильмун', formula: '質 (суть) + 問 (спрашивать)', mean: 'Вопрос', cat: 'abstract' },
        { word: '문학', tr: 'мунхак', formula: '文 (текст) + 學 (наука)', mean: 'Литература', cat: 'abstract' }
      ]
    },
    {
      id: 'h_cha',
      topic: 'place',
      hanja: '車',
      hangul: '차',
      tr: 'чха',
      meaning: 'Машина, повозка, транспорт',
      strokes: 7,
      hint: 'Вид повозки сверху. Помогает сразу узнать любой колёсный транспорт.',
      words: [
        { word: '자동차', tr: 'чадончха', formula: '自 (сам) + 動 (двигаться) + 車 (машина)', mean: 'Автомобиль', cat: 'concrete' },
        { word: '기차', tr: 'кичха', formula: '氣 (пар/энергия) + 車 (повозка)', mean: 'Поезд', cat: 'concrete' },
        { word: '자전거', tr: 'чаджонго', formula: '自 (сам) + 轉 (крутить) + 車 (колесо)', mean: 'Велосипед', cat: 'concrete' },
        { word: '주차', tr: 'чучха', formula: '駐 (останавливаться) + 車 (машина)', mean: 'Парковка', cat: 'actions' }
      ]
    }
  ]
};
