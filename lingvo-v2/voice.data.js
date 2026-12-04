/* --- БАЗА ДЛЯ ТРЕНИРОВКИ ГОЛОСА: АЛФАВИТ И ЧИСЛА (voice.data.js) --- */
window.VoiceDatabase = {
  alphabet: {
    ko: [
      { id: 'v_ko_a1', word: '가', mean: 'Слог КА / ГА (ㄱ + ㅏ)' },
      { id: 'v_ko_a2', word: '나', mean: 'Слог НА (ㄴ + ㅏ)' },
      { id: 'v_ko_a3', word: '다', mean: 'Слог ТА / ДА (ㄷ + ㅏ)' },
      { id: 'v_ko_a4', word: '라', mean: 'Слог РА / ЛА (ㄹ + ㅏ)' },
      { id: 'v_ko_a5', word: '마', mean: 'Слог МА (ㅁ + ㅏ)' },
      { id: 'v_ko_a6', word: '바', mean: 'Слог ПА / БА (ㅂ + ㅏ)' },
      { id: 'v_ko_a7', word: '사', mean: 'Слог СА (ㅅ + ㅏ)' },
      { id: 'v_ko_a8', word: '아', mean: 'Слог А (ㅇ + ㅏ)' },
      { id: 'v_ko_a9', word: '자', mean: 'Слог ЧА / ДЖА (ㅈ + ㅏ)' },
      { id: 'v_ko_a10', word: '차', mean: 'Слог ЧХА (ㅊ + ㅏ)' },
      { id: 'v_ko_a11', word: '카', mean: 'Слог КХА (ㅋ + ㅏ)' },
      { id: 'v_ko_a12', word: '타', mean: 'Слог ТХА (ㅌ + ㅏ)' },
      { id: 'v_ko_a13', word: '하', mean: 'Слог ХА (ㅎ + ㅏ)' },
      { id: 'v_ko_a14', word: '고', mean: 'Слог КО / ГО (ㄱ + ㅗ)' },
      { id: 'v_ko_a15', word: '노', mean: 'Слог НО (ㄴ + ㅗ)' },
      { id: 'v_ko_a16', word: '도', mean: 'Слог ТО / ДО (ㄷ + ㅗ)' },
      { id: 'v_ko_a17', word: '로', mean: 'Слог РО / ЛО (ㄹ + ㅗ)' },
      { id: 'v_ko_a18', word: '모', mean: 'Слог МО (ㅁ + ㅗ)' },
      { id: 'v_ko_a19', word: '보', mean: 'Слог ПО / БО (ㅂ + ㅗ)' },
      { id: 'v_ko_a20', word: '소', mean: 'Слог СО (ㅅ + ㅗ)' },
      { id: 'v_ko_a21', word: '오', mean: 'Слог О (ㅇ + ㅗ)' },
      { id: 'v_ko_a22', word: '조', mean: 'Слог ЧО / ДЖО (ㅈ + ㅗ)' },
      { id: 'v_ko_a23', word: '초', mean: 'Слог ЧХО (ㅊ + ㅗ)' },
      { id: 'v_ko_a24', word: '코', mean: 'Слог КХО (ㅋ + ㅗ)' },
      { id: 'v_ko_a25', word: '토', mean: 'Слог ТХО (ㅌ + ㅗ)' },
      { id: 'v_ko_a26', word: '호', mean: 'Слог ХО (ㅎ + ㅗ)' }
    ],
       en: [
      { id: 'v_en_a1', word: 'A', mean: 'Буква A [эй]' },
      { id: 'v_en_a2', word: 'B', mean: 'Буква B [би]' },
      { id: 'v_en_a3', word: 'C', mean: 'Буква C [си]' },
      { id: 'v_en_a4', word: 'D', mean: 'Буква D [ди]' },
      { id: 'v_en_a5', word: 'E', mean: 'Буква E [и]' },
      { id: 'v_en_a6', word: 'F', mean: 'Буква F [эф]' },
      { id: 'v_en_a7', word: 'G', mean: 'Буква G [джи]' },
      { id: 'v_en_a8', word: 'H', mean: 'Буква H [эйч]' },
      { id: 'v_en_a9', word: 'I', mean: 'Буква I [ай]' },
      { id: 'v_en_a10', word: 'J', mean: 'Буква J [джей]' },
      { id: 'v_en_a11', word: 'K', mean: 'Буква K [кей]' },
      { id: 'v_en_a12', word: 'L', mean: 'Буква L [эл]' },
      { id: 'v_en_a13', word: 'M', mean: 'Буква M [эм]' },
      { id: 'v_en_a14', word: 'N', mean: 'Буква N [эн]' },
      { id: 'v_en_a15', word: 'O', mean: 'Буква O [оу]' },
      { id: 'v_en_a16', word: 'P', mean: 'Буква P [пи]' },
      { id: 'v_en_a17', word: 'Q', mean: 'Буква Q [кью]' },
      { id: 'v_en_a18', word: 'R', mean: 'Буква R [ар]' },
      { id: 'v_en_a19', word: 'S', mean: 'Буква S [эс]' },
      { id: 'v_en_a20', word: 'T', mean: 'Буква T [ти]' },
      { id: 'v_en_a21', word: 'U', mean: 'Буква U [ю]' },
      { id: 'v_en_a22', word: 'V', mean: 'Буква V [ви]' },
      { id: 'v_en_a23', word: 'W', mean: 'Буква W [дабл-ю]' },
      { id: 'v_en_a24', word: 'X', mean: 'Буква X [экс]' },
      { id: 'v_en_a25', word: 'Y', mean: 'Буква Y [вай]' },
      { id: 'v_en_a26', word: 'Z', mean: 'Буква Z [зед / зи]' }
    ]
  },

   numbers: (() => {
    const koNativeUnits = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
    const koNativeTens = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
    const koNative = [];
    for (let n = 1; n <= 100; n++) {
      let w = '';
      if (n === 100) w = '온';
      else w = koNativeTens[Math.floor(n / 10)] + koNativeUnits[n % 10];
      koNative.push({ id: 'v_kon_' + n, word: w, mean: 'Число ' + n + ' (корейское)' });
    }

    const koSinoUnits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
    const koSino = [];
    for (let n = 1; n <= 100; n++) {
      let w = '';
      if (n === 100) w = '백';
      else {
        const t = Math.floor(n / 10);
        const u = n % 10;
        w = (t > 0 ? (t === 1 ? '십' : koSinoUnits[t] + '십') : '') + koSinoUnits[u];
      }
      koSino.push({ id: 'v_kos_' + n, word: w, mean: 'Число ' + n + ' (китайское)' });
    }

    const en1to19 = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const enTens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const enNums = [];
    for (let n = 1; n <= 100; n++) {
      let w = '';
      if (n === 100) w = 'One hundred';
      else if (n < 20) w = en1to19[n];
      else {
        const t = Math.floor(n / 10);
        const u = n % 10;
        w = enTens[t] + (u > 0 ? '-' + en1to19[u].toLowerCase() : '');
      }
      enNums.push({ id: 'v_enn_' + n, word: w, mean: 'Число ' + n });
    }

    return { koNative, koSino, en: enNums };
  })()
};
    en: [
      { id: 'v_en_n1', word: 'One', mean: 'Один (1)' },
      { id: 'v_en_n2', word: 'Two', mean: 'Два (2)' },
      { id: 'v_en_n3', word: 'Three', mean: 'Три (3)' },
      { id: 'v_en_n4', word: 'Four', mean: 'Четыре (4)' },
      { id: 'v_en_n5', word: 'Five', mean: 'Пять (5)' },
      { id: 'v_en_n6', word: 'Six', mean: 'Шесть (6)' },
      { id: 'v_en_n7', word: 'Seven', mean: 'Семь (7)' },
      { id: 'v_en_n8', word: 'Eight', mean: 'Восемь (8)' },
      { id: 'v_en_n9', word: 'Nine', mean: 'Девять (9)' },
      { id: 'v_en_n10', word: 'Ten', mean: 'Десять (10)' },
      { id: 'v_en_n11', word: 'Eleven', mean: 'Одиннадцать (11)' },
      { id: 'v_en_n12', word: 'Twelve', mean: 'Двенадцать (12)' },
      { id: 'v_en_n13', word: 'Thirteen', mean: 'Тринадцать (13)' },
      { id: 'v_en_n14', word: 'Fourteen', mean: 'Четырнадцать (14)' },
      { id: 'v_en_n15', word: 'Fifteen', mean: 'Пятнадцать (15)' },
      { id: 'v_en_n16', word: 'Twenty', mean: 'Двадцать (20)' },
      { id: 'v_en_n17', word: 'Thirty', mean: 'Тридцать (30)' },
      { id: 'v_en_n18', word: 'Forty', mean: 'Сорок (40)' },
      { id: 'v_en_n19', word: 'Fifty', mean: 'Пятьдесят (50)' },
      { id: 'v_en_n20', word: 'Sixty', mean: 'Шестьдесят (60)' },
      { id: 'v_en_n21', word: 'Seventy', mean: 'Семьдесят (70)' },
      { id: 'v_en_n22', word: 'Eighteen', mean: 'Восемнадцать (18)' },
      { id: 'v_en_n23', word: 'Ninety', mean: 'Девяносто (90)' },
      { id: 'v_en_n24', word: 'Hundred', mean: 'Сто (100)' },
      { id: 'v_en_n25', word: 'Thousand', mean: 'Тысяча (1 000)' },
      { id: 'v_en_n26', word: 'Zero', mean: 'Ноль (0)' }
    ]
  }
};
