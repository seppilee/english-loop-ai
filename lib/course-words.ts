import { COURSE_LENGTH } from './course-catalog';
import { advancedBusinessWords } from './business-study';
import { monthWords } from './month-words';

// Editorial demo order. Replace with the canonical ranking when it is supplied.
const examWords = `
significant|중요한, 상당한
perceive|인식하다, 알아차리다
maintain|유지하다, 주장하다
contribute|기여하다
establish|설립하다, 확립하다
indicate|나타내다, 가리키다
assume|가정하다
require|필요로 하다
determine|결정하다, 알아내다
influence|영향을 미치다
available|이용할 수 있는
approach|접근법, 접근하다
consider|고려하다
develop|발전시키다, 개발하다
increase|늘리다, 증가하다
reduce|줄이다
prevent|막다, 예방하다
provide|제공하다
suggest|제안하다, 시사하다
support|뒷받침하다
affect|영향을 미치다
benefit|이점, 이익을 얻다
improve|향상시키다
involve|포함하다, 수반하다
remain|여전히 ~이다, 남다
depend|의존하다, 달려 있다
reflect|반영하다
identify|식별하다
compare|비교하다
express|표현하다

evidence|증거
research|연구
observe|관찰하다
explain|설명하다
describe|묘사하다
recognize|알아보다, 인정하다
understand|이해하다
respond|반응하다, 응답하다
experience|경험
knowledge|지식
attention|주의, 관심
behavior|행동
opportunity|기회
environment|환경
resource|자원
condition|조건, 상태
process|과정
result|결과
effect|효과, 영향
purpose|목적
reason|이유, 추론하다
factor|요인
issue|쟁점, 문제
method|방법
relationship|관계
advantage|이점
challenge|도전, 난제
solution|해결책
difference|차이
similar|비슷한

interpret|해석하다
represent|나타내다, 대표하다
emphasize|강조하다
claim|주장하다, 주장
argue|주장하다
justify|정당화하다
verify|검증하다
demonstrate|입증하다, 보여 주다
illustrate|예를 들어 설명하다
confirm|확인하다
measure|측정하다
estimate|추정하다
predict|예측하다
analyze|분석하다
evaluate|평가하다
examine|검토하다, 조사하다
investigate|조사하다
conclude|결론을 내리다
infer|추론하다
imply|암시하다
reveal|드러내다
derive|끌어내다, 유래하다
distinguish|구별하다
contrast|대조하다, 대조
define|정의하다
clarify|명확히 하다
question|의문을 제기하다
assess|평가하다
test|시험하다, 검증하다
validate|타당성을 검증하다

perspective|관점
context|맥락
concept|개념
principle|원리, 원칙
theory|이론
hypothesis|가설
assumption|가정
criterion|기준
pattern|양상, 패턴
structure|구조
function|기능, 기능하다
aspect|측면
feature|특징
category|범주
property|특성, 재산
quality|질, 특성
quantity|양
extent|정도, 범위
variation|변화, 변이
distribution|분포, 분배
proportion|비율
majority|다수
minority|소수
sample|표본, 견본
average|평균
accurate|정확한
consistent|일관된
reliable|신뢰할 수 있는
valid|타당한
specific|구체적인, 특정한

adapt|적응하다
adjust|조정하다, 적응하다
modify|수정하다
transform|변형하다
shift|옮기다, 변화하다
replace|대체하다
combine|결합하다
separate|분리하다
extend|확장하다
restrict|제한하다
limit|한계를 두다, 한계
regulate|규제하다, 조절하다
control|통제하다
manage|관리하다
consume|소비하다
preserve|보존하다
conserve|보존하다, 아끼다
restore|복원하다
species|종
habitat|서식지
diversity|다양성
balance|균형
survive|살아남다
emerge|나타나다
threat|위협
impact|영향
sustainable|지속 가능한
renewable|재생 가능한
efficient|효율적인
essential|필수적인

acquire|습득하다, 얻다
retain|유지하다, 기억하다
recall|떠올리다
learn|배우다
practice|연습하다, 관행
motivate|동기를 부여하다
engage|참여하다
encourage|격려하다, 장려하다
discourage|의욕을 꺾다, 저해하다
enable|가능하게 하다
facilitate|촉진하다, 쉽게 하다
foster|기르다, 촉진하다
promote|촉진하다, 장려하다
enhance|향상시키다
reinforce|강화하다
strengthen|강화하다
stimulate|자극하다
trigger|촉발하다
underlying|근본적인, 기저의
cognitive|인지의
awareness|인식
judgment|판단
decision|결정
preference|선호
choice|선택
habit|습관
routine|일상적 절차
feedback|피드백
performance|수행, 성과
skill|능력, 기술

collaborate|협력하다
cooperate|협동하다
coordinate|조정하다
participate|참여하다
communicate|소통하다
interact|상호 작용하다
negotiate|협상하다
compete|경쟁하다
distribute|나누어 주다, 분배하다
allocate|배정하다
exchange|교환하다, 교환
transfer|이전하다, 전달하다
assign|배정하다
resolve|해결하다, 결심하다
commitment|약속, 헌신
obligation|의무
responsibility|책임
authority|권한, 당국
community|공동체
institution|기관, 제도
organization|조직
individual|개인, 개별적인
collective|집단의
society|사회
cultural|문화의
tradition|전통
identity|정체성
value|가치, 소중히 여기다
norm|규범
ethics|윤리

generate|생성하다
create|창조하다, 만들어 내다
produce|생산하다
design|설계하다
implement|실행하다
apply|적용하다, 지원하다
operate|작동하다, 운영하다
automate|자동화하다
monitor|감시하다, 관찰하다
detect|탐지하다
access|접근하다, 접근
obtain|얻다
secure|확보하다, 안전한
collect|수집하다
record|기록하다, 기록
select|선택하다
representative|대표적인, 대표자
innovation|혁신
technology|기술
mechanism|작동 원리, 기제
system|체계, 시스템
instrument|도구, 기기
device|장치
complex|복잡한
practical|실용적인
potential|잠재적인, 잠재력
capable|~할 수 있는
effective|효과적인
flexible|유연한
alternative|대안, 대안의

consequence|결과
circumstance|상황, 사정
cause|원인, 일으키다
relation|관련, 관계
correlation|상관관계
exception|예외
constraint|제약
obstacle|장애물
priority|우선순위
outcome|결과
demand|수요, 요구하다
supply|공급, 공급하다
scarcity|희소성
expense|비용
investment|투자
income|소득
economic|경제의
productivity|생산성
strategy|전략
policy|정책
distributional|분포에 관한
trade|거래, 무역
consumer|소비자
incentive|동기, 장려책
expenditure|지출
profit|이익
competition|경쟁
exposure|노출
risk|위험
uncertainty|불확실성

substantial|상당한
gradual|점진적인
relative|상대적인
fundamental|근본적인
crucial|결정적으로 중요한
distinct|뚜렷한, 별개의
diverse|다양한
dominant|지배적인
conventional|관습적인
abstract|추상적인
concrete|구체적인
implicit|암시적인
explicit|명시적인
objective|객관적인, 목표
subjective|주관적인
relevant|관련 있는
plausible|그럴듯한
tentative|잠정적인
apparent|겉으로 드러난, 명백한
approximate|대략적인
precise|정밀한
dramatic|극적인
inevitable|피할 수 없는
controversial|논쟁이 되는
ambiguous|모호한
paradox|역설
bias|편향
notion|개념, 관념
framework|체계, 틀
comprehensive|포괄적인
`;

const businessWords = `
agenda|회의 안건
deliverable|납품물, 프로젝트 산출물
stakeholder|이해관계자
follow up|후속 조치를 하다, 다시 연락하다
coordinate|조율하다
prioritize|우선순위를 정하다
reschedule|일정을 다시 잡다
availability|가능한 시간, 이용 가능 여부
facilitate|진행을 돕다, 원활하게 하다
summarize|요약하다
clarify|명확히 하다
discuss|논의하다
address|문제를 다루다
propose|제안하다
confirm attendance|참석 여부를 확인하다
circulate|돌려보내다, 회람하다
minutes|회의록
action item|실행할 후속 업무
decision maker|의사 결정권자
align|의견이나 방향을 맞추다
consensus|합의
recommendation|권고, 추천
conclusion|결론
takeaway|핵심 요점
status update|진행 상황 공유
one-on-one|일대일 면담
time slot|배정된 시간대
recurring meeting|정기 회의
tentative|잠정적인
wrap up|마무리하다

milestone|주요 단계, 이정표
timeline|전체 일정, 일정표
deadline|마감 시한
scope|업무, 프로젝트의 범위
requirement|요구 사항
specification|사양, 명세
implement|실행하다, 구현하다
track progress|진행 상황을 추적하다
assign|배정하다
delegate|위임하다
ownership|업무를 책임지는 것
workload|업무량
capacity|처리 역량, 여력
dependency|선행 작업과의 의존 관계
blocker|진행을 막는 문제
bottleneck|병목
workaround|임시 해결책
overdue|기한이 지난
on track|계획대로 진행 중인
ahead of schedule|일정보다 앞선
behind schedule|일정보다 늦어진
estimate|추정하다, 예상치
allocate|배분하다
resource|자원, 인력
roll out|단계적으로 도입하다
handover|인수인계
pilot|시험 운영, 시험 운영하다
completion|완료
revision|수정, 개정
contingency plan|비상 대응 계획

acknowledge|수신 또는 사실을 확인하다, 인정하다
attach|첨부하다
attachment|첨부 파일
forward|메일을 전달하다
recipient|수신자
subject line|이메일 제목
draft|초안, 초안을 작성하다
outline|개요, 개요를 설명하다
concise|간결한
relevant|관련 있는
context|맥락, 배경
reference|참고, 참조
highlight|강조하다
verify|검증하다, 확인하다
proofread|교정하다
distribute|배포하다
respond|응답하다
request|요청하다, 요청
inquire|문의하다
notify|알리다
remind|상기시키다
appreciate|감사하다, 가치를 알아보다
urgent|긴급한
pending|아직 처리되지 않은
available upon request|요청 시 제공되는
for your reference|참고로
in advance|미리
at your convenience|편하실 때
keep someone informed|누군가에게 계속 상황을 알리다
get back to|~에게 다시 연락하다

customer retention|고객 유지
prospect|잠재 고객
lead|고객 후보, 영업 단서
pitch|판매 제안, 제안 설명
value proposition|고객에게 제공하는 핵심 가치
proposal|제안서, 제안
quotation|견적서, 견적
estimate cost|비용을 추산하다
negotiate|협상하다
negotiate terms|조건을 협상하다
revised offer|수정 제안
counteroffer|역제안
concession|양보
compromise|타협, 타협하다
agreement|합의, 계약
contract|계약, 계약서
terms and conditions|거래 약관, 계약 조건
renewal|갱신
contract term|계약 기간
volume discount|대량 구매 할인
pricing|가격 책정
price range|가격 범위
purchase order|발주서
billing cycle|청구 주기
invoice|송장, 청구서
payment terms|결제 조건
deposit|계약금, 보증금
installment|할부금, 분할 납부금
refund policy|환불 정책
upsell|상위 상품을 제안하다

revenue|매출, 수입
expense|비용
margin|이윤율, 마진
operating cost|운영 비용
profitability|수익성
budget|예산
budget allocation|예산 배분
financial forecast|재무 전망
quarterly results|분기 실적
growth rate|성장률
sales target|매출 목표
sales figures|판매 실적 수치
cash flow|현금 흐름
break even|손익분기점에 도달하다
cost effective|비용 대비 효과가 좋은
cost reduction|비용 절감
funding|자금 조달, 자금 지원
investment|투자
return on investment|투자 수익률
profit and loss|손익
expenditure|지출
overhead|간접비, 운영 경비
account balance|계좌 잔액
transaction|거래
outstanding payment|미지급금
reimburse|비용을 상환하다
reimbursement|비용 상환
expense report|경비 보고서
budget approval|예산 승인
write off|비용이나 손실로 처리하다

onboard|신규 직원이나 고객의 적응을 돕다
orientation|오리엔테이션, 안내 교육
recruit|채용하다
recruitment|채용
candidate|후보자, 지원자
applicant|지원자
vacancy|공석, 채용 중인 자리
qualifications|자격 요건
job description|직무 기술서
job posting|채용 공고
conduct an interview|면접을 진행하다
performance review|성과 평가
constructive feedback|건설적인 피드백
development plan|역량 개발 계획
skill gap|필요 역량과 보유 역량의 차이
mentorship|멘토링
professional development|직무 역량 개발
succession plan|후임자 육성 계획
promotion|승진, 판촉
compensation|보수, 보상
benefits package|복리후생 구성
paid leave|유급 휴가
sick leave|병가
remote work|원격 근무
hybrid schedule|혼합 근무 일정
working hours|근무 시간
overtime|초과 근무
handoff|업무를 넘겨주는 일
teamwork|팀워크, 협동
conflict resolution|갈등 해결

support ticket|고객 지원 요청 건
escalate|상위 담당자에게 이관하다
resolve|해결하다
troubleshoot|원인을 찾아 문제를 해결하다
investigate|조사하다
root cause|근본 원인
recurring issue|반복되는 문제
incident|장애, 사고
service disruption|서비스 중단
outage|서비스 장애
maintenance|유지 보수
replacement|교체품, 교체
defective|결함이 있는
warranty|품질 보증
claim|청구, 클레임
complaint|불만, 항의
inconvenience|불편
apologize for|~에 대해 사과하다
miscommunication|의사소통 오류
compensate|보상하다
service recovery|서비스 실패 후 신뢰 회복
customer satisfaction|고객 만족도
response time|응답 시간
service level|서비스 수준
resolution time|해결 소요 시간
alternative|대안
temporary fix|임시 해결
prevent recurrence|재발을 막다
work order|작업 지시서
confirm resolution|해결 여부를 확인하다

shipment|배송 물량, 출하
dispatch|발송하다
logistics|물류
inventory|재고, 재고 목록
stock level|재고 수준
distribution center|물류 센터
warehouse|창고
supplier|공급업체
vendor|판매업체, 공급사
procurement|조달
place an order|주문하다
backorder|재고 부족으로 대기 중인 주문
lead time|주문부터 납품까지 걸리는 시간
tracking number|운송장 번호
shipping fee|배송비
delivery window|예상 배송 시간대
customs clearance|통관
freight|화물, 운임
fulfillment|주문 처리와 발송
shortage|부족
surplus|잉여분, 초과 재고
replenish|보충하다
product availability|상품 재고 여부
packaging|포장
inspection|검사
quality control|품질 관리
batch|생산 또는 처리 단위, 일괄 물량
process an order|주문을 처리하다
delivery confirmation|배송 확인
supply chain|공급망

market research|시장 조사
target audience|목표 고객층
segment|시장 세분 집단
positioning|제품이나 브랜드의 시장 내 위치 설정
brand awareness|브랜드 인지도
branding|브랜드 구축
campaign|캠페인
launch|출시, 출시하다
product launch|제품 출시
competitive advantage|경쟁 우위
competitor|경쟁사
benchmark|비교 기준, 기준과 비교하다
market share|시장 점유율
customer journey|고객이 제품을 경험하는 과정
survey|설문 조사
user feedback|이용자 의견
insight|통찰, 분석 결과
measure impact|효과를 측정하다
engagement|참여도
reach|도달 범위, 도달하다
conversion rate|전환율
referral|추천, 소개
testimonial|고객 추천 후기
subscription|구독
retention rate|유지율
competitive pricing|경쟁력 있는 가격 책정
distribution channel|유통 경로
partnership|협력 관계
product roadmap|제품 개발 계획
demand forecast|수요 예측

analyze|분석하다
evaluate|평가하다
assess risk|위험을 평가하다
report findings|조사 결과를 보고하다
interpret data|자료를 해석하다
metric|측정 지표
key performance indicator|핵심 성과 지표
productivity|생산성
efficiency|효율성
trend|추세
variance|편차, 차이
baseline|기준선
dataset|데이터 집합
dashboard|현황판, 대시보드
compare performance|성과를 비교하다
product update|제품 업데이트
access permission|접근 권한
confidential|기밀의
confidentiality|비밀 유지
authorize|권한을 부여하다
compliance|규정 준수
audit|감사, 감사하다
internal policy|내부 정책
best practice|권장되는 모범 방식
risk mitigation|위험 완화
data breach|데이터 유출
document a process|절차를 문서화하다
process improvement|업무 절차 개선
standard operating procedure|표준 업무 절차
strategic objective|전략적 목표
`;

function parseWords(source: string) {
  return source.trim().split(/\n+/).slice(0, COURSE_LENGTH).map((line, index) => {
    const [word, meaning] = line.split('|');
    return { day: index + 1, word, meaning };
  });
}

export const courseWords = {
  middle1: parseWords(monthWords.middle1),
  middle2: parseWords(monthWords.middle2),
  middle3: parseWords(monthWords.middle3),
  high1: parseWords(monthWords.high1),
  high2: parseWords(monthWords.high2),
  exam: parseWords(examWords),
  'business-basic': parseWords(monthWords['business-basic']),
  business: parseWords(businessWords),
  'business-advanced': parseWords(advancedBusinessWords),
};
