export type Example = { english:string; korean:string; memoryHints:string[] };
export type Lesson = { rank:number; word:string; meaning:string; pronunciation:string; derivations:string; examples:Example[] };
export const lessons:Lesson[] = [
{rank:1,word:'significant',meaning:'중요한, 상당한, 의미 있는',pronunciation:'/sɪɡˈnɪfɪkənt/',derivations:'significantly · significance',examples:[
{english:"Regular exercise can have a significant impact on students' academic performance.",memoryHints:["academic performance", "regular exercise", "significant impact"],korean:'규칙적인 운동은 학생들의 학업 성취도에 상당한 영향을 미칠 수 있다.'},
{english:'Technological advances have significantly changed the way people communicate.',memoryHints:["the way people communicate", "technological advances", "significantly changed"],korean:'기술의 발전은 사람들이 의사소통하는 방식을 크게 변화시켰다.'},
{english:'Many people fail to recognize the significance of protecting the environment.',memoryHints:["protecting the environment", "fail to recognize", "the significance"],korean:'많은 사람들은 환경 보호의 중요성을 인식하지 못한다.'}]},
{rank:2,word:'perceive',meaning:'인식하다, 알아차리다, ~로 여기다',pronunciation:'/pərˈsiːv/',derivations:'perception · perceptive',examples:[
{english:'People perceive the same situation differently.',memoryHints:["differently", "the same situation", "perceive"],korean:'사람들은 같은 상황을 다르게 인식한다.'},
{english:'Our perception of the world is shaped by experience.',memoryHints:["by experience", "our perception", "is shaped"],korean:'세상에 대한 우리의 인식은 경험에 의해 형성된다.'},
{english:"She is perceptive enough to understand others' feelings.",memoryHints:["others' feelings", "perceptive enough", "to understand"],korean:'그녀는 다른 사람의 감정을 이해할 만큼 통찰력이 있다.'}]},
{rank:3,word:'maintain',meaning:'유지하다, 주장하다',pronunciation:'/meɪnˈteɪn/',derivations:'maintenance · maintained',examples:[
{english:'It is important to maintain a healthy balance between study and rest.',memoryHints:["between study and rest", "a healthy balance", "to maintain"],korean:'공부와 휴식 사이에서 건강한 균형을 유지하는 것은 중요하다.'},
{english:'Regular maintenance helps prevent unexpected problems.',memoryHints:["unexpected problems", "regular maintenance", "helps prevent"],korean:'정기적인 관리는 예상치 못한 문제를 예방하는 데 도움이 된다.'},
{english:'She maintained that education should be available to everyone.',memoryHints:["available to everyone", "she maintained", "education"],korean:'그녀는 교육이 모든 사람에게 제공되어야 한다고 주장했다.'}]},
{rank:4,word:'contribute',meaning:'기여하다, 공헌하다',pronunciation:'/kənˈtrɪbjuːt/',derivations:'contribution · contributor',examples:[
{english:'Small actions can contribute to protecting the environment.',memoryHints:["protecting the environment", "small actions", "contribute to"],korean:'작은 행동도 환경 보호에 기여할 수 있다.'},
{english:'Volunteers made a valuable contribution to the community.',memoryHints:["to the community", "volunteers", "a valuable contribution"],korean:'자원봉사자들은 지역사회에 가치 있는 공헌을 했다.'},
{english:'Reading regularly contributes to the development of critical thinking.',memoryHints:["critical thinking", "reading regularly", "the development"],korean:'규칙적인 독서는 비판적 사고력 발달에 기여한다.'}]},
{rank:5,word:'establish',meaning:'설립하다, 확립하다',pronunciation:'/ɪˈstæblɪʃ/',derivations:'establishment · established',examples:[
{english:'Students should establish a daily study routine.',memoryHints:["a daily study routine", "students", "should establish"],korean:'학생들은 매일의 학습 습관을 확립해야 한다.'},
{english:'The organization was established to support young people.',memoryHints:["to support young people", "the organization", "was established"],korean:'그 단체는 청소년들을 지원하기 위해 설립되었다.'},
{english:'Trust can be established through honest communication.',memoryHints:["through honest communication", "trust", "can be established"],korean:'신뢰는 정직한 소통을 통해 쌓일 수 있다.'}]}
];
export function todayKst(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
export function lessonFor(date:string){const baseline=new Date('2026-12-02T00:00:00Z').getTime();const current=new Date(date+'T00:00:00Z').getTime();const day=Math.floor((current-baseline)/86400000);return lessons[((day%lessons.length)+lessons.length)%lessons.length]}

export function normalizeSentence(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}
