// Each topic pairs two related claims with a phrase learners can use as a hint.
const topics = [
  ['학습과 집중', 'short breaks can help students regain focus', '짧은 휴식이 학생들의 집중력 회복에 도움이 될 수 있다', 'regain focus', 'study routines work best when they are consistent', '학습 습관은 꾸준할 때 가장 효과적이다', 'study routines'],
  ['기억과 복습', 'spaced practice can improve long-term memory', '간격을 둔 연습은 장기 기억을 향상시킬 수 있다', 'long-term memory', 'new information becomes easier to recall with practice', '새로운 정보는 연습할수록 더 쉽게 떠올릴 수 있다', 'easier to recall'],
  ['독서와 관점', 'reading fiction allows people to explore unfamiliar viewpoints', '소설 읽기는 사람들이 낯선 관점을 탐색하도록 돕는다', 'unfamiliar viewpoints', 'readers often interpret the same story differently', '독자들은 흔히 같은 이야기를 다르게 해석한다', 'interpret the same story'],
  ['언어와 소통', 'speakers adapt their language to different audiences', '화자는 청중에 따라 언어를 조절한다', 'different audiences', 'meaning depends partly on the context of a conversation', '의미는 부분적으로 대화의 맥락에 달려 있다', 'the context'],
  ['창의성과 제약', 'limited resources can encourage creative thinking', '제한된 자원은 창의적 사고를 촉진할 수 있다', 'creative thinking', 'creative solutions often emerge from ordinary materials', '창의적인 해결책은 흔히 평범한 재료에서 나온다', 'ordinary materials'],
  ['새로운 기술', 'digital tools can make information more accessible', '디지털 도구는 정보에 더 쉽게 접근하도록 할 수 있다', 'more accessible', 'users need to evaluate the accuracy of online sources', '이용자는 온라인 출처의 정확성을 평가해야 한다', 'online sources'],
  ['인공지능과 판단', 'automated systems can identify patterns in large datasets', '자동화된 시스템은 대규모 데이터에서 패턴을 식별할 수 있다', 'identify patterns', 'human judgment remains important in complex decisions', '복잡한 결정에서 인간의 판단은 여전히 중요하다', 'human judgment'],
  ['과학과 검증', 'scientists revise explanations when new evidence appears', '과학자는 새로운 증거가 나타나면 설명을 수정한다', 'new evidence', 'repeated experiments can reveal weaknesses in a theory', '반복 실험은 이론의 약점을 드러낼 수 있다', 'repeated experiments'],
  ['통계와 해석', 'averages can hide important differences within a group', '평균은 집단 내부의 중요한 차이를 숨길 수 있다', 'important differences', 'small samples can produce unreliable estimates', '작은 표본은 신뢰하기 어려운 추정치를 낼 수 있다', 'small samples'],
  ['뇌와 주의', 'attention tends to shift when an unexpected sound occurs', '예상치 못한 소리가 나면 주의가 옮겨 가는 경향이 있다', 'an unexpected sound', 'frequent interruptions can make tasks harder to complete', '잦은 방해는 과제를 완료하기 더 어렵게 만들 수 있다', 'frequent interruptions'],
  ['환경과 소비', 'reusing products can reduce the demand for new materials', '제품을 재사용하면 새 재료에 대한 수요를 줄일 수 있다', 'reusing products', 'repairing items is easier when spare parts are available', '예비 부품이 있으면 물건을 수리하기가 더 쉽다', 'spare parts'],
  ['도시와 녹지', 'urban trees can provide shade on hot days', '도시의 나무는 더운 날에 그늘을 제공할 수 있다', 'provide shade', 'public parks offer space for exercise and social contact', '공원은 운동과 교류를 위한 공간을 제공한다', 'social contact'],
  ['생물의 적응', 'some species adjust their behavior to seasonal changes', '일부 종은 계절 변화에 맞춰 행동을 조절한다', 'seasonal changes', 'rapid environmental change can disrupt established routines', '빠른 환경 변화는 기존 생활 방식을 방해할 수 있다', 'environmental change'],
  ['바다와 생태계', 'coastal wetlands can support a variety of species', '연안 습지는 다양한 종의 서식에 도움이 될 수 있다', 'coastal wetlands', 'changes in water quality can affect marine habitats', '수질 변화는 해양 서식지에 영향을 미칠 수 있다', 'water quality'],
  ['식량과 자원', 'better storage can reduce food waste after harvest', '저장 방식을 개선하면 수확 후 식량 낭비를 줄일 수 있다', 'reduce food waste', 'local conditions influence which crops farmers can grow', '지역 조건은 농부가 재배할 수 있는 작물에 영향을 미친다', 'local conditions'],
  ['건강과 움직임', 'regular movement can help people maintain physical fitness', '규칙적인 움직임은 체력 유지에 도움이 될 수 있다', 'physical fitness', 'small changes in daily habits can accumulate over time', '일상 습관의 작은 변화는 시간이 지나면서 쌓일 수 있다', 'daily habits'],
  ['수면과 생활', 'a consistent sleep schedule can support daytime alertness', '규칙적인 수면 일정은 낮 동안의 각성 유지에 도움이 될 수 있다', 'sleep schedule', 'evening routines can affect how easily people fall asleep', '저녁 습관은 사람들이 얼마나 쉽게 잠드는지에 영향을 미칠 수 있다', 'fall asleep'],
  ['선택과 판단', 'people sometimes rely on familiar options to make quick decisions', '사람들은 빠르게 결정하기 위해 때때로 익숙한 선택지에 의존한다', 'familiar options', 'the way choices are presented can influence preferences', '선택지를 제시하는 방식은 선호에 영향을 미칠 수 있다', 'influence preferences'],
  ['협력과 신뢰', 'clear communication helps teams coordinate their work', '명확한 소통은 팀이 업무를 조율하도록 돕는다', 'coordinate their work', 'trust can grow when people keep their promises', '사람들이 약속을 지키면 신뢰가 커질 수 있다', 'keep their promises'],
  ['공정성과 규칙', 'shared rules help participants know what to expect', '공통 규칙은 참가자가 무엇을 예상할지 알도록 돕는다', 'shared rules', 'people are more likely to accept decisions they understand', '사람들은 자신이 이해하는 결정을 받아들일 가능성이 더 크다', 'accept decisions'],
  ['경제와 희소성', 'limited supplies can increase competition for resources', '제한된 공급은 자원을 둘러싼 경쟁을 높일 수 있다', 'limited supplies', 'consumers sometimes change their habits when prices rise', '소비자들은 가격이 오르면 때때로 습관을 바꾼다', 'prices rise'],
  ['광고와 소비자', 'advertisements often connect products with desirable experiences', '광고는 흔히 상품을 매력적인 경험과 연결한다', 'desirable experiences', 'familiar brands may attract attention more easily', '익숙한 브랜드는 더 쉽게 관심을 끌 수 있다', 'familiar brands'],
  ['예술과 해석', 'works of art can invite several reasonable interpretations', '예술 작품은 여러 가지 타당한 해석을 이끌어낼 수 있다', 'reasonable interpretations', 'viewers notice different details depending on their experience', '감상자는 자신의 경험에 따라 서로 다른 세부 요소를 알아챈다', 'different details'],
  ['역사와 기록', 'historical records often reflect the perspectives of their authors', '역사 기록은 흔히 작성자의 관점을 반영한다', 'historical records', 'comparing sources can reveal gaps in an account', '출처를 비교하면 기록의 빈틈을 발견할 수 있다', 'comparing sources'],
  ['문화와 전통', 'traditions can change as communities encounter new ideas', '공동체가 새로운 생각을 접하면서 전통이 바뀔 수 있다', 'new ideas', 'people sometimes preserve customs by adapting them', '사람들은 때때로 관습을 변형하여 보존한다', 'preserve customs'],
] as const;

// Markers insert a related claim. They also anchor its vocabulary hint.
const frames = [
  ['사실과 의견', 'It is worth noting that {a}.', '{a}는 점에 주목할 만하다.', 'worth noting'],
  ['사실과 의견', 'One possible explanation is that {a}.', '가능한 설명 중 하나는 {a}는 것이다.', 'possible explanation'],
  ['사실과 의견', 'There is reason to believe that {b}.', '{b}고 믿을 근거가 있다.', 'reason to believe'],
  ['사실과 의견', 'The author suggests that {a}.', '글쓴이는 {a}고 시사한다.', 'author suggests'],
  ['사실과 의견', 'What matters here is that {b}.', '여기서 중요한 것은 {b}는 점이다.', 'What matters here'],
  ['사실과 의견', 'The discussion begins with the observation that {b}.', '논의는 {b}는 관찰에서 시작한다.', 'begins with the observation'],
  ['사실과 의견', 'The report draws attention to the fact that {a}.', '보고서는 {a}는 사실에 주목하게 한다.', 'draws attention'],
  ['사실과 의견', 'It would be a mistake to assume that everyone knows that {b}.', '모두가 {b}는 것을 안다고 가정하면 잘못이다.', 'would be a mistake'],
  ['근거와 추론', 'The evidence appears to support the view that {a}.', '증거는 {a}는 견해를 뒷받침하는 듯하다.', 'appears to support'],
  ['근거와 추론', 'Few would deny that {b}.', '{b}는 점을 부인할 사람은 거의 없을 것이다.', 'Few would deny'],
  ['근거와 추론', 'We cannot rule out the possibility that {a}.', '우리는 {a}는 가능성을 배제할 수 없다.', 'rule out the possibility'],
  ['근거와 추론', 'The results are consistent with the idea that {b}.', '그 결과는 {b}는 생각과 일치한다.', 'are consistent with'],
  ['근거와 추론', 'It remains to be seen whether {a}.', '과연 {a}는지는 더 지켜봐야 한다.', 'remains to be seen'],
  ['근거와 추론', 'To claim that {b} is to take a position that requires evidence.', '{b}고 주장하는 것은 증거가 필요한 입장을 취하는 것이다.', 'requires evidence'],
  ['근거와 추론', 'Available evidence is insufficient to establish that {a}.', '현재 확보된 증거로는 {a}는 점을 확립하기에 충분하지 않다.', 'is insufficient to establish'],
  ['근거와 추론', 'The hypothesis that {b} deserves further investigation.', '{b}는 가설은 추가로 조사할 가치가 있다.', 'deserves further investigation'],
  ['조건과 양보', 'Even if we accept that {a}, important questions remain.', '{a}는 점을 받아들인다 해도 중요한 질문은 남는다.', 'important questions remain'],
  ['조건과 양보', 'If it turns out that {b}, the existing explanation may need to be revised.', '{b}는 것으로 밝혀진다면 기존 설명을 수정해야 할 수도 있다.', 'need to be revised'],
  ['조건과 양보', 'Unless there is evidence that {a}, the conclusion should remain tentative.', '{a}는 증거가 없다면 결론은 잠정적인 상태로 두어야 한다.', 'remain tentative'],
  ['조건과 양보', 'Although the article acknowledges that {b}, it leaves the causes unexplained.', '글은 {b}는 점을 인정하지만 원인은 설명하지 않는다.', 'leaves the causes unexplained'],
  ['조건과 양보', 'Whether or not we agree that {a}, we can still examine the data.', '{a}는 데 동의하든 그렇지 않든 우리는 자료를 검토할 수 있다.', 'examine the data'],
  ['조건과 양보', 'Provided that the evidence shows that {b}, the initial claim will gain support.', '증거가 {b}는 점을 보여 준다면 최초의 주장은 지지를 얻을 것이다.', 'Provided that'],
  ['조건과 양보', 'Even though many people believe that {a}, the claim needs to be tested.', '많은 사람이 {a}고 생각하지만 그 주장은 검증할 필요가 있다.', 'needs to be tested'],
  ['조건과 양보', 'If we were to discover that {b}, we would have to reconsider our assumptions.', '만약 {b}는 것을 발견한다면 우리는 전제를 다시 검토해야 할 것이다.', 'reconsider our assumptions'],
  ['강조와 구조', 'Not only does the passage explain why we think that {a}, but it also identifies exceptions.', '지문은 왜 우리가 {a}고 생각하는지 설명할 뿐 아니라 예외도 찾아낸다.', 'Not only does'],
  ['강조와 구조', 'Only after reviewing the data did the researchers conclude that {b}.', '연구자들은 자료를 검토한 뒤에야 {b}고 결론 내렸다.', 'Only after reviewing'],
  ['강조와 구조', 'It was the final paragraph that made it clear that {a}.', '{a}는 점을 명확히 한 것은 마지막 문단이었다.', 'the final paragraph'],
  ['강조와 구조', 'What the authors fail to explain is why they believe that {b}.', '저자들이 설명하지 못하는 것은 왜 {b}고 믿는가이다.', 'fail to explain'],
  ['강조와 구조', 'The fact that {a} is what makes the issue worth discussing.', '{a}는 사실이 바로 그 문제를 논의할 만하게 만든다.', 'worth discussing'],
  ['강조와 구조', 'Rarely do the authors state so directly that {b}.', '저자들이 {b}고 이렇게 직접적으로 밝히는 경우는 드물다.', 'Rarely do'],
  ['강조와 구조', 'It is the evidence that matters when deciding whether {a}.', '{a}는지 판단할 때 중요한 것은 바로 증거다.', 'evidence that matters'],
  ['강조와 구조', 'What surprised the readers was the suggestion that {b}.', '독자들을 놀라게 한 것은 {b}는 제안이었다.', 'What surprised the readers'],
  ['비교와 비판적 읽기', 'Rather than simply asserting that {a}, the author describes how the idea could be tested.', '글쓴이는 단순히 {a}고 단언하기보다 그 생각을 어떻게 검증할 수 있을지 설명한다.', 'Rather than simply asserting'],
  ['비교와 비판적 읽기', 'The more closely we examine the claim that {b}, the more questions we are likely to ask.', '{b}는 주장을 더 면밀히 검토할수록 더 많은 질문을 던질 가능성이 크다.', 'The more closely'],
  ['비교와 비판적 읽기', 'To understand why someone might argue that {a}, consider the context in which the claim was made.', '누군가가 왜 {a}고 주장할 수 있는지 이해하려면 그 주장이 나온 맥락을 고려하라.', 'consider the context'],
  ['비교와 비판적 읽기', 'Readers should distinguish between the claim that {b} and the evidence offered in its support.', '독자는 {b}는 주장과 그 주장을 뒷받침하기 위해 제시된 증거를 구분해야 한다.', 'distinguish between'],
  ['비교와 비판적 읽기', 'Far from proving that {a}, the example simply illustrates the possibility.', '그 사례는 {a}는 점을 입증하기는커녕 가능성을 보여 줄 뿐이다.', 'Far from proving'],
  ['비교와 비판적 읽기', 'The claim that {b} is easier to understand when it is placed in context.', '{b}는 주장은 맥락 속에 놓으면 이해하기 더 쉽다.', 'placed in context'],
  ['비교와 비판적 읽기', 'Instead of taking it for granted that {a}, ask what would count as evidence.', '{a}는 점을 당연하게 여기기보다 무엇을 증거로 볼 수 있을지 질문하라.', 'taking it for granted'],
  ['비교와 비판적 읽기', 'The extent to which we can conclude that {b} depends on the quality of the evidence.', '우리가 {b}고 결론 내릴 수 있는 정도는 증거의 질에 달려 있다.', 'The extent to which'],
] as const;

// Inflect the handful of predicate endings used by the topic bank.
function quoteKorean(clause: string, ending: string) {
  if (ending !== '는지') return clause.endsWith('이다') ? clause.slice(0, -1) + '라' + ending : clause + ending;
  const endings = [
    ['효과적이다', '효과적인지'], ['달려 있다', '달려 있는지'],
    ['나온다', '나오는지'], ['만들 수 있다', '만들 수 있는지'],
    ['쉽다', '쉬운지'], ['있다', '있는지'], ['중요하다', '중요한지'],
    ['진다', '지는지'], ['낸다', '내는지'], ['된다', '되는지'],
    ['한다', '하는지'], ['돕는다', '돕는지'], ['쌓인다', '쌓이는지'],
    ['만든다', '만드는지'], ['바꾼다', '바꾸는지'], ['크다', '큰지'],
  ] as const;
  const match = endings.find(([plain]) => clause.endsWith(plain));
  return match ? clause.slice(0, -match[0].length) + match[1] : `‘${clause}’가 맞는지`;
}

export const examUnits = topics.map(([title, a, ka, hintA, b, kb, hintB], topicIndex) => ({
  title,
  sentences: frames.map(([focus, englishFrame, koreanFrame, pattern], frameIndex) => {
    const first = englishFrame.includes('{a}');
    const english = englishFrame.replace(first ? '{a}' : '{b}', first ? a : b);
    const korean = koreanFrame.replace(/\{[ab]\}(고|는지|는)/, (_, ending:string) => quoteKorean(first ? ka : kb, ending));
    const hints = [pattern, first ? hintA : hintB].sort((left, right) => english.indexOf(right) - english.indexOf(left));
    return { id: `exam-${topicIndex+1}-${frameIndex+1}`, english, korean, hints, focus };
  }),
}));
