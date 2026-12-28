// Story lesson "한밤의 학교 탈출". English text here is also the source for the MP3s in
// public/audio/story/v1/escape (see scripts/story/clips.ts). `*word*` marks a target expression.
export type Line = { en: string; ko: string };
export type Word = { word: string; ko: string; example: Line };
export type Option = { en: string; ko: string; why: string };
export type Room = {
  name: string; en: string; time: string; lines: Line[]; words: Word[];
  riddle: Line; options: Option[]; answer: number;
  /** Sentence tiles in the right order. */
  tiles: string[]; tilesKo: string; tip: string;
  clue: Line; digit: string;
};

export const rooms: Room[] = [
  {
    name: '도서관', en: 'The Library', time: '밤 11시 40분',
    lines: [
      { en: 'I *fell asleep* in the library, and nobody *noticed*.', ko: '도서관에서 잠이 들었는데, 아무도 알아채지 못했다.' },
      { en: 'When I woke up, the lights were off and the door was *locked*.', ko: '깨어 보니 불은 꺼져 있고 문은 잠겨 있었다.' },
      { en: 'Then I saw a note on the desk.', ko: '그때 책상 위에 놓인 쪽지가 보였다.' },
    ],
    words: [
      { word: 'fall asleep', ko: '잠들다', example: { en: 'I always fall asleep on the bus.', ko: '나는 버스만 타면 잠이 든다.' } },
      { word: 'notice', ko: '알아채다', example: { en: 'Did you notice my new haircut?', ko: '나 머리 새로 자른 거 알아챘어?' } },
      { word: 'lock', ko: '잠그다', example: { en: "Don't forget to lock the door.", ko: '문 잠그는 거 잊지 마.' } },
    ],
    riddle: { en: 'I have a face and two hands, but I cannot smile or wave. What am I?', ko: '나는 얼굴과 두 손이 있지만 웃거나 손을 흔들지 못해. 나는 누구일까?' },
    options: [
      { en: 'a mirror', ko: '거울', why: '거울에는 얼굴이 비치지만 손(hands)은 달려 있지 않아요.' },
      { en: 'a book', ko: '책', why: '책에는 얼굴이 없어요. face와 hands가 다 있는 물건을 찾아보세요.' },
      { en: 'a clock', ko: '시계', why: '시계의 앞면은 face, 바늘은 hands라고 해요.' },
      { en: 'a globe', ko: '지구본', why: '지구본에는 두 손(two hands)이 없어요.' },
    ],
    answer: 2,
    tiles: ['I found', 'a key', 'behind', 'the clock.'], tilesKo: '나는 시계 뒤에서 열쇠를 찾았다.',
    tip: '위치를 말할 때는 behind(뒤에), under(아래에), next to(옆에) 뒤에 물건을 바로 붙입니다. 우리말과 달리 위치 말이 물건보다 먼저 나와요.',
    clue: { en: 'The number three was written on the key.', ko: '열쇠에는 숫자 3이 적혀 있었다.' }, digit: '3',
  },
  {
    name: '음악실', en: 'The Music Room', time: '밤 11시 48분',
    lines: [
      { en: 'The key opened the music room, and I *tiptoed* inside.', ko: '그 열쇠로 음악실 문이 열렸고, 나는 살금살금 안으로 들어갔다.' },
      { en: '*Suddenly*, I heard a strange sound, and my heart started to *pound*.', ko: '갑자기 이상한 소리가 들렸고, 심장이 쿵쿵 뛰기 시작했다.' },
      { en: 'It was only the wind, but there was another note on the floor.', ko: '바람 소리일 뿐이었지만, 바닥에 쪽지가 하나 더 있었다.' },
    ],
    words: [
      { word: 'tiptoe', ko: '발끝으로 살금살금 걷다', example: { en: 'I tiptoed past my sleeping brother.', ko: '나는 자고 있는 남동생 옆을 살금살금 지나갔다.' } },
      { word: 'suddenly', ko: '갑자기', example: { en: 'Suddenly, it started to rain.', ko: '갑자기 비가 내리기 시작했다.' } },
      { word: 'pound', ko: '(심장이) 쿵쿵 뛰다', example: { en: 'My heart pounds before every test.', ko: '시험 전에는 늘 심장이 쿵쿵 뛴다.' } },
    ],
    riddle: { en: 'I have many keys, but I cannot open a single door. What am I?', ko: '나는 key가 아주 많지만 문은 하나도 열지 못해. 나는 누구일까?' },
    options: [
      { en: 'a piano', ko: '피아노', why: 'key에는 열쇠 말고 ‘건반’이라는 뜻도 있어요.' },
      { en: 'a janitor', ko: '학교 관리인', why: '관리인은 열쇠로 문을 열 수 있어요. key의 다른 뜻을 떠올려 보세요.' },
      { en: 'a drum', ko: '북', why: '북에는 key가 없어요.' },
      { en: 'a treasure chest', ko: '보물 상자', why: '보물 상자는 열쇠가 하나만 있으면 돼요. key가 많은 물건을 찾아보세요.' },
    ],
    answer: 0,
    tiles: ['When I pressed', 'the lowest key,', 'a drawer', 'slid open.'], tilesKo: '가장 낮은 건반을 누르자 서랍이 스르르 열렸다.',
    tip: 'When I ~, ~ 는 ‘내가 ~하자 ~했다’입니다. 앞부분이 끝나는 곳에 쉼표를 찍고 한 번 쉬어 읽으세요.',
    clue: { en: 'Inside the drawer, there was a card with the number seven.', ko: '서랍 안에는 숫자 7이 적힌 카드가 있었다.' }, digit: '7',
  },
  {
    name: '과학실', en: 'The Science Lab', time: '밤 11시 53분',
    lines: [
      { en: 'The next room was the science lab, and it *smelled like* burnt sugar.', ko: '다음 방은 과학실이었는데, 설탕 탄 냄새가 났다.' },
      { en: 'I was *scared*, but I was also *curious*.', ko: '무서웠지만 궁금하기도 했다.' },
      { en: 'A plastic skeleton was holding the third note.', ko: '플라스틱 해골이 세 번째 쪽지를 들고 있었다.' },
    ],
    words: [
      { word: 'smell like', ko: '~ 같은 냄새가 나다', example: { en: 'Your room smells like pizza.', ko: '네 방에서 피자 냄새가 나.' } },
      { word: 'scared', ko: '무서워하는', example: { en: 'My dog is scared of the vacuum cleaner.', ko: '우리 개는 청소기를 무서워한다.' } },
      { word: 'curious', ko: '궁금해하는, 호기심 많은', example: { en: 'Cats are curious about everything.', ko: '고양이는 모든 것을 궁금해한다.' } },
    ],
    riddle: { en: 'The more you take away from me, the bigger I get. What am I?', ko: '나에게서 많이 덜어 낼수록 나는 더 커져. 나는 누구일까?' },
    options: [
      { en: 'a balloon', ko: '풍선', why: '풍선은 공기를 빼면(take away) 작아져요.' },
      { en: 'an ice cube', ko: '얼음', why: '얼음은 떼어 낼수록 작아져요.' },
      { en: 'a snowman', ko: '눈사람', why: '눈사람은 눈을 덜어 내면 작아져요. 거꾸로 커지는 것을 찾아보세요.' },
      { en: 'a hole', ko: '구멍', why: '흙을 파낼수록(take away) 구멍은 커져요.' },
    ],
    answer: 3,
    tiles: ['There was', 'a small hole', 'in the wall', 'behind the poster.'], tilesKo: '포스터 뒤 벽에 작은 구멍이 있었다.',
    tip: 'The more ~, the bigger ~ 는 ‘~할수록 더 커진다’입니다. The more you read, the easier it gets.처럼 바꿔 쓸 수 있어요.',
    clue: { en: 'Through the hole, I could see the number one.', ko: '구멍 너머로 숫자 1이 보였다.' }, digit: '1',
  },
  {
    name: '미술실', en: 'The Art Room', time: '밤 11시 57분',
    lines: [
      { en: 'My phone *ran out of* battery, so the art room was *completely* dark.', ko: '휴대폰 배터리가 다 떨어져서 미술실은 완전히 깜깜했다.' },
      { en: "I *reached for* the light switch, but it didn't work.", ko: '전등 스위치로 손을 뻗었지만 켜지지 않았다.' },
      { en: 'Then moonlight fell on the table, and there was the last note.', ko: '그때 달빛이 탁자를 비췄고, 거기에 마지막 쪽지가 있었다.' },
    ],
    words: [
      { word: 'run out of', ko: '~이 다 떨어지다', example: { en: 'We ran out of milk this morning.', ko: '오늘 아침에 우유가 다 떨어졌다.' } },
      { word: 'completely', ko: '완전히', example: { en: 'I completely forgot about the homework.', ko: '숙제를 완전히 잊고 있었다.' } },
      { word: 'reach for', ko: '~을 잡으려고 손을 뻗다', example: { en: 'She reached for the last cookie.', ko: '그 애는 마지막 쿠키로 손을 뻗었다.' } },
    ],
    riddle: { en: 'I am tall when I am young and short when I am old. The wind is my enemy. What am I?', ko: '나는 젊을 때는 키가 크고 늙으면 작아져. 바람은 내 적이야. 나는 누구일까?' },
    options: [
      { en: 'a pencil', ko: '연필', why: '연필도 점점 짧아지지만 바람은 무섭지 않아요.' },
      { en: 'a candle', ko: '양초', why: '초는 탈수록 짧아지고 바람이 불면 꺼져요.' },
      { en: 'a tree', ko: '나무', why: '나무는 나이가 들수록 키가 커져요.' },
      { en: 'a paintbrush', ko: '붓', why: '붓은 오래 써도 키가 거의 그대로예요.' },
    ],
    answer: 1,
    tiles: ['When I lit', 'the candle,', 'a number appeared', 'on the wall.'], tilesKo: '내가 촛불을 켜자 벽에 숫자가 나타났다.',
    tip: 'appear는 ‘나타나다’라서 혼자 씁니다. a number was appeared가 아니라 a number appeared예요.',
    clue: { en: 'It was the number nine.', ko: '숫자 9였다.' }, digit: '9',
  },
];

export const door = {
  name: '정문', en: 'The Front Door', time: '밤 11시 59분',
  lines: [
    { en: '*At last*, I was standing in front of the main door.', ko: '마침내 나는 정문 앞에 섰다.' },
    { en: 'The screen said, "*Enter* the four-digit code."', ko: '화면에는 “네 자리 암호를 입력하세요”라고 떠 있었다.' },
    { en: 'I *took a deep breath* and read the final clue.', ko: '나는 심호흡을 하고 마지막 단서를 읽었다.' },
  ] as Line[],
  words: [
    { word: 'at last', ko: '마침내, 드디어', example: { en: 'At last, the exam is over.', ko: '드디어 시험이 끝났다.' } },
    { word: 'enter', ko: '입력하다, 들어가다', example: { en: 'Please enter your password.', ko: '비밀번호를 입력해 주세요.' } },
    { word: 'take a deep breath', ko: '심호흡하다', example: { en: 'Take a deep breath before you speak.', ko: '말하기 전에 심호흡을 해.' } },
  ] as Word[],
  clue: { en: 'Start with the piano. The clock comes right after the piano. The candle comes last.', ko: '피아노로 시작해. 시계는 피아노 바로 다음이야. 양초는 맨 마지막이야.' },
  code: '7319',
  ending: [
    { en: 'The door opened, and all the lights came on.', ko: '문이 열리고 모든 불이 켜졌다.' },
    { en: '"Happy birthday!" my friends shouted.', ko: '“생일 축하해!” 친구들이 외쳤다.' },
    { en: 'They had written every note, and I had completely forgotten my own birthday.', ko: '쪽지는 모두 친구들이 쓴 것이었고, 나는 내 생일을 완전히 잊고 있었다.' },
  ] as Line[],
};

/** Retelling prompts: sentences the learner has already read, now from Korean. */
export const retell: Line[] = [
  rooms[0].lines[0],
  { en: rooms[1].tiles.join(' '), ko: rooms[1].tilesKo },
  rooms[2].lines[1],
  rooms[3].lines[0],
  door.ending[2],
];

export const plain = (text: string) => text.replace(/\*/g, '');
export const allWords = [...rooms.flatMap(r => r.words), ...door.words];

/** Every clip on the page: id → English text. Room 5 is the front door. */
export function clips(): Record<string, string> {
  const out: Record<string, string> = {};
  const add = (n: number, lines: Line[], words: Word[]) => {
    lines.forEach((l, i) => { out[`r${n}-line-${i + 1}`] = plain(l.en); });
    words.forEach((w, i) => { out[`r${n}-${i + 1}-word`] = `${w.word}.`; out[`r${n}-${i + 1}-example`] = w.example.en; });
  };
  rooms.forEach((r, i) => {
    add(i + 1, r.lines, r.words);
    out[`r${i + 1}-riddle`] = r.riddle.en;
    out[`r${i + 1}-built`] = r.tiles.join(' ');
    out[`r${i + 1}-clue`] = r.clue.en;
  });
  add(5, door.lines, door.words);
  out['r5-clue'] = door.clue.en;
  door.ending.forEach((l, i) => { out[`end-${i + 1}`] = l.en; });
  return out;
}
