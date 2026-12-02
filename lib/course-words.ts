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
meeting|회의
email|이메일
schedule|일정
team|팀
office|사무실
work|일, 일하다
job|직업, 업무
task|과제, 맡은 일
time|시간
today|오늘
tomorrow|내일
morning|아침
afternoon|오후
week|주
day|날, 하루
minute|분, 잠깐
hour|시간, 한 시간
lunch|점심
break|휴식
name|이름
welcome|환영하다
hello|안녕하세요
thanks|감사
please|부디, ~해 주세요
help|도움, 돕다
need|필요하다
want|원하다
ready|준비된
busy|바쁜
free|시간이 있는

call|전화, 전화하다
message|메시지
number|번호
phone|전화기
speak|말하다
say|말하다
tell|말해 주다
ask|묻다, 부탁하다
answer|답, 답하다
question|질문
repeat|반복하다
listen|듣다
hear|들리다
wait|기다리다
join|참여하다
leave|떠나다, 남기다
connect|연결하다
screen|화면
camera|카메라
sound|소리
microphone|마이크
mute|음소거하다
volume|음량
video|영상, 화상
online|온라인으로
link|링크
text|문자, 문자로 보내다
contact|연락하다, 연락처
reply|답장하다, 답장
later|나중에

send|보내다
receive|받다
check|확인하다
open|열다, 영업 중인
close|닫다
file|파일
folder|폴더
document|문서
form|양식
note|메모
report|보고서
list|목록
copy|사본, 복사하다
print|인쇄하다
save|저장하다
attach|첨부하다
share|공유하다
download|다운로드하다
upload|업로드하다
update|업데이트, 갱신하다
write|쓰다
read|읽다
forward|전달하다
sign|서명하다
fill|채우다
complete|완료하다
finish|끝내다
start|시작하다
end|끝, 끝나다
review|검토하다

plan|계획, 계획하다
date|날짜
month|달, 월
year|해, 년
Monday|월요일
Friday|금요일
weekend|주말
late|늦은, 늦게
early|이른, 일찍
next|다음
last|지난, 마지막
first|첫 번째
second|두 번째
change|변경하다, 변화
move|옮기다
cancel|취소하다
confirm|확인하다, 확정하다
book|예약하다
appointment|약속, 예약
calendar|달력, 일정표
invite|초대하다
available|시간이 되는, 이용 가능한
unavailable|시간이 안 되는
delay|지연, 미루다
deadline|마감
due|기한이 된
soon|곧
advance|미리, 진전
arrange|준비하다, 일정을 잡다
remind|상기시키다

customer|고객
client|고객, 의뢰인
order|주문
product|제품
service|서비스
item|품목
price|가격
cost|비용
total|합계
pay|지불하다
cash|현금
card|카드
bill|청구서
receipt|영수증
invoice|송장, 청구서
quote|견적, 견적을 내다
offer|제안, 제안하다
discount|할인
sale|판매, 할인 행사
refund|환불
return|반품하다, 돌아오다
replace|교체하다
stock|재고
delivery|배송
address|주소
ship|배송하다
package|소포, 꾸러미
size|크기
color|색
option|선택지

problem|문제
issue|문제, 쟁점
mistake|실수
error|오류
sorry|미안한, 유감인
apologize|사과하다
fix|고치다, 해결하다
solve|해결하다
try|시도하다
happen|일어나다
wrong|잘못된
right|맞는, 오른쪽
correct|맞는, 바로잡다
improve|개선하다
support|지원, 지원하다
explain|설명하다
show|보여 주다
understand|이해하다
clear|명확한
simple|간단한
easy|쉬운
difficult|어려운
possible|가능한
information|정보
details|세부 사항
example|예시
idea|생각, 아이디어
feedback|의견, 피드백
suggest|제안하다
agree|동의하다

desk|책상
room|방, 회의실의 실
floor|층, 바닥
building|건물
door|문
entrance|입구
exit|출구
lobby|로비
elevator|엘리베이터
stairs|계단
left|왼쪽
near|가까이
far|멀리
here|여기
there|거기
inside|안에
outside|밖에
visitor|방문객
guest|손님
badge|출입증, 배지
reception|안내 데스크
seat|자리, 좌석
follow|따라가다
bring|가져오다
take|가져가다, 타다
leave behind|두고 가다
arrive|도착하다
visit|방문하다
map|지도
parking|주차

manager|관리자, 매니저
colleague|동료
employee|직원
staff|직원들
department|부서
sales|영업
training|교육, 훈련
project|프로젝트
partner|협력자
supplier|공급업체
leader|리더
member|구성원
assistant|보조원
director|책임자, 이사
interview|면접, 인터뷰
position|직위, 자리
experience|경험
skill|기술, 능력
role|역할
responsibility|책임
duty|직무, 의무
request|요청
approval|승인
approve|승인하다
budget|예산
meeting room|회의실
progress|진행 상황
goal|목표
result|결과
success|성공

buy|사다
sell|팔다
pick|고르다
choose|선택하다
use|사용하다
make|만들다
do|하다
prepare|준비하다
get|얻다, 받다
give|주다
put|놓다
keep|보관하다, 유지하다
find|찾다
look|보다
watch|지켜보다
show up|나타나다, 참석하다
pick up|찾아가다, 데리러 가다
drop off|갖다 주다, 내려 주다
hand in|제출하다
hand out|나눠 주다
look over|훑어보다, 검토하다
come back|돌아오다
get back|다시 연락하다, 돌아오다
go ahead|진행하다, 먼저 하다
take notes|메모하다
find out|알아내다
set up|준비하다, 설치하다
turn on|켜다
turn off|끄다
try again|다시 시도하다

important|중요한
urgent|긴급한
helpful|도움이 되는
useful|유용한
quick|빠른
slow|느린
careful|조심하는, 주의 깊은
friendly|친절한
polite|공손한
quiet|조용한
safe|안전한
local|지역의, 현지의
public|공개의, 대중의
private|비공개의, 사적인
basic|기초의
new|새로운
old|오래된, 이전의
better|더 나은
different|다른
same|같은
enough|충분한
extra|추가의
full|가득 찬
empty|빈
small|작은
large|큰
short|짧은
long|긴
weekly|매주의
monthly|매월의
`;

function parseWords(source: string) {
  return source.trim().split(/\n+/).map((line, index) => {
    const [word, meaning] = line.split('|');
    return { day: index + 1, word, meaning };
  });
}

export const courseWords = {
  exam: parseWords(examWords),
  business: parseWords(businessWords),
};
