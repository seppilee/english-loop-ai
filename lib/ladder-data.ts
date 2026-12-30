import {newMovieSections} from './movie-learning';
import {expandedWordGroups} from './word-expansion';
/** Each row supplies an authentic object, time/place and reason for a six-step ladder.
 *  English and Korean are paired editorially; all audio is generated from these sentences. */
const units = [
  {id:'everyday',title:'생활 영어 · 일상과 습관',desc:'매일 하는 일부터 습관과 이유까지',rows:`
practice|연습하다|English|영어를|every morning|매일 아침|I want to speak confidently|자신 있게 말하고 싶어서
prepare|준비하다|breakfast|아침 식사를|before work|출근 전에|I need energy|에너지가 필요해서
enjoy|즐기다|music|음악을|on the way home|집에 가는 길에|it helps me relax|긴장을 풀 수 있어서
visit|방문하다|the library|도서관을|on weekends|주말마다|I enjoy reading|독서를 좋아해서
choose|선택하다|healthy food|건강한 음식을|at lunch|점심에|I want to stay healthy|건강을 유지하고 싶어서
remember|기억하다|new words|새로운 단어를|after class|수업 후에|I want to build my vocabulary|어휘력을 키우고 싶어서
share|공유하다|ideas|아이디어를|during lunch|점심시간에|I enjoy hearing other views|다른 의견을 듣는 것을 좋아해서
collect|모으다|useful notes|유용한 메모를|throughout the day|하루 동안|I want to review them later|나중에 복습하고 싶어서
exercise|운동하다|| |in the park|공원에서|I feel better afterward|운동 후 기분이 좋아져서
plan|계획하다|my day|하루를|each morning|매일 아침|I want to use my time well|시간을 잘 활용하고 싶어서`},
  {id:'communication',title:'소통의 영어 · 생각과 의견',desc:'의견을 표현하고 상대방과 대화하기',rows:`
explain|설명하다|my ideas|내 생각을|in class|수업 시간에|I want others to understand|다른 사람들이 이해하길 바라서
suggest|제안하다|new ideas|새로운 아이디어를|at meetings|회의에서|I want to help the team|팀을 돕고 싶어서
compare|비교하다|different options|여러 선택지를|before deciding|결정하기 전에|I want to make a good choice|좋은 선택을 하고 싶어서
consider|고려하다|other opinions|다른 의견을|during discussions|토론 중에|I want to be fair|공정하게 판단하고 싶어서
describe|묘사하다|my experience|내 경험을|in my journal|일기에|I want to remember the details|세부 내용을 기억하고 싶어서
express|표현하다|my feelings|내 감정을|in writing|글로|I find it easier to be honest|솔직해지기가 더 쉬워서
respect|존중하다|different viewpoints|다양한 관점을|in group discussions|모둠 토론에서|everyone deserves to be heard|누구나 의견을 말할 기회가 있어야 해서
support|지지하다|my teammates|팀원들을|during practice|연습 중에|we have a common goal|공동의 목표가 있어서
respond|응답하다|to questions|질문에|in class|수업 시간에|I want to participate actively|적극적으로 참여하고 싶어서
communicate|소통하다|with my colleagues|동료들과|throughout the day|하루 동안|clear communication prevents mistakes|명확한 소통이 실수를 줄여 주어서`},
  {id:'learning',title:'수능·독해 · 사고와 학습',desc:'근거, 관찰, 이해를 표현하는 핵심 동사',rows:`
identify|식별하다|key ideas|핵심 생각을|while reading|읽는 동안|I want to understand the text|글을 이해하고 싶어서
observe|관찰하다|small changes|작은 변화를|during experiments|실험 중에|details can be important|세부 사항이 중요할 수 있어서
interpret|해석하다|the results|결과를|after an experiment|실험 후에|I want to understand what happened|무슨 일이 일어났는지 이해하고 싶어서
analyze|분석하다|the evidence|증거를|before making a claim|주장하기 전에|I need reliable information|믿을 만한 정보가 필요해서
evaluate|평가하다|the sources|출처를|before writing|글을 쓰기 전에|accuracy matters|정확성이 중요해서
verify|검증하다|the information|정보를|before sharing it|공유하기 전에|I want to avoid mistakes|실수를 피하고 싶어서
recognize|인식하다|common patterns|흔한 패턴을|while studying|공부하는 동안|they help me understand new ideas|새로운 개념을 이해하는 데 도움이 되어서
examine|검토하다|the details|세부 사항을|before I decide|결정하기 전에|small differences matter|작은 차이가 중요해서
infer|추론하다|meaning|의미를|from the context|맥락을 통해|I do not know every word|모든 단어를 알지는 못해서
predict|예측하다|the outcome|결과를|before testing|시험하기 전에|I want to compare it with the actual result|실제 결과와 비교하고 싶어서`},
  {id:'growth',title:'성장 영어 · 도전과 변화',desc:'목표를 세우고 어려움을 해결하는 표현',rows:`
improve|향상시키다|my skills|내 기술을|every week|매주|I want to keep growing|계속 성장하고 싶어서
maintain|유지하다|a healthy routine|건강한 생활 습관을|even on busy days|바쁜 날에도|consistency matters|꾸준함이 중요해서
develop|개발하다|new skills|새로운 기술을|in my free time|여가 시간에|I enjoy learning|배우는 것을 좋아해서
achieve|달성하다|small goals|작은 목표를|each week|매주|small successes motivate me|작은 성공이 동기를 주어서
solve|해결하다|problems|문제를|one step at a time|한 단계씩|I want to find lasting solutions|오래가는 해결책을 찾고 싶어서
prevent|예방하다|mistakes|실수를|by checking my work|내 작업을 확인함으로써|accuracy matters|정확성이 중요해서
reduce|줄이다|waste|낭비를|at home|집에서|I care about the environment|환경을 소중히 여겨서
protect|보호하다|my time|내 시간을|during the day|낮 동안|I need time to focus|집중할 시간이 필요해서
overcome|극복하다|challenges|어려움을|through practice|연습을 통해|I believe effort makes a difference|노력이 변화를 만든다고 믿어서
contribute|기여하다|to the team|팀에|through my work|내 업무를 통해|I value cooperation|협력을 중요하게 생각해서`},
  {id:'business',title:'실무 영어 · 회의와 프로젝트',desc:'직장 생활에서 바로 쓰는 문장',rows:`
arrange|계획하다·마련하다|meetings|회의를|in advance|미리|everyone needs time to prepare|모두 준비할 시간이 필요해서
review|검토하다|reports|보고서를|before meetings|회의 전에|I want to ask useful questions|유용한 질문을 하고 싶어서
confirm|확인하다|the schedule|일정을|by email|이메일로|I want to avoid confusion|혼선을 피하고 싶어서
deliver|전달하다|updates|진행 상황을|at weekly meetings|주간 회의에서|everyone needs current information|모두 최신 정보가 필요해서
negotiate|협상하다|terms|조건을|with suppliers|공급업체와|we need a fair agreement|공정한 합의가 필요해서
manage|관리하다|tasks|업무를|with a checklist|체크리스트로|I want to meet deadlines|마감일을 지키고 싶어서
prioritize|우선순위를 정하다|urgent requests|긴급한 요청을|at the start of the day|하루를 시작할 때|some tasks cannot wait|일부 업무는 기다릴 수 없어서
coordinate|조율하다|team activities|팀 활동을|during the project|프로젝트 진행 중에|everyone needs clear responsibilities|모두 명확한 역할이 필요해서
submit|제출하다|documents|서류를|before the deadline|마감 전에|I want to stay on schedule|일정을 지키고 싶어서
provide|제공하다|useful feedback|유용한 피드백을|after a presentation|발표 후에|I want to help others improve|다른 사람의 성장을 돕고 싶어서`},
] as const;

export type LadderStep={english:string;korean:string};
export type LadderLesson={id:string;word:string;meaning:string;steps:LadderStep[];tip:string};
export type LadderSection={id:string;title:string;desc:string;lessons:LadderLesson[];source?:string;theme?:string;age?:string};
const step=(english:string,korean:string):LadderStep=>({english,korean});
const verbKo:Record<string,string>={practice:'연습해요',prepare:'준비해요',enjoy:'즐겨요',visit:'방문해요',choose:'선택해요',remember:'기억해요',share:'공유해요',collect:'모아요',exercise:'운동해요',plan:'계획해요',explain:'설명해요',suggest:'제안해요',compare:'비교해요',consider:'고려해요',describe:'묘사해요',express:'표현해요',respect:'존중해요',support:'지지해요',respond:'응답해요',communicate:'소통해요',identify:'식별해요',observe:'관찰해요',interpret:'해석해요',analyze:'분석해요',evaluate:'평가해요',verify:'검증해요',recognize:'인식해요',examine:'검토해요',infer:'추론해요',predict:'예측해요',improve:'향상시켜요',maintain:'유지해요',develop:'개발해요',achieve:'달성해요',solve:'해결해요',prevent:'예방해요',reduce:'줄여요',protect:'지켜요',overcome:'극복해요',contribute:'기여해요',arrange:'마련해요',review:'검토해요',confirm:'확인해요',deliver:'전달해요',negotiate:'협상해요',manage:'관리해요',prioritize:'우선시해요',coordinate:'조율해요',submit:'제출해요',provide:'제공해요'};
const originalLadderSections:LadderSection[]=units.map(unit=>({
  id:unit.id,title:unit.title,desc:unit.desc,
  lessons:unit.rows.trim().split('\n').map(row=>{
    const [word,meaning,object,ko,time,koTime,reason,koReason]=row.split('|');
    const phrase=[word,object].filter(Boolean).join(' ');
    const korean=[ko.trim(),verbKo[word]].filter(Boolean).join(' ');
    const intention:Record<string,string>={enjoy:'즐기려고',collect:'모으려고',remember:'기억하려고',reduce:'줄이려고',protect:'지키려고',improve:'향상시키려고'};
    const aim=[ko.trim(),intention[word]??verbKo[word].replace(/해요$/,'하려고').replace(/시켜요$/,'시키려고').replace(/지어요$/,'지으려고')].filter(Boolean).join(' ');
    const verbGoal:Record<string,string>={enjoy:'즐기는 것',collect:'모으는 것',improve:'향상시키는 것',reduce:'줄이는 것',protect:'지키는 것'};
    const goal=[ko.trim(),verbGoal[word]??verbKo[word].replace(/해요$/,'하는 것')].filter(Boolean).join(' ');
    // English first, then frequency, circumstance, reason and a final intention.
    return {id:word,word,meaning,tip:`‘${phrase}’를 한 덩어리로 익히세요. 마지막에는 한국어만 보고 영어로 말해 보세요.`,steps:[
      step(`I ${phrase}.`,`저는 ${korean}.`),
      step(`I often ${phrase}.`,`저는 자주 ${korean}.`),
      step(`I ${phrase} ${time}.`,`저는 ${koTime} ${korean}.`),
      step(`I ${phrase} ${time} because ${reason}.`,`저는 ${koReason} ${koTime} ${korean}.`),
      step(`I try to ${phrase} ${time} because ${reason}.`,`저는 ${koReason} ${koTime} ${aim} 노력해요.`),
      step(`One of my goals is to ${phrase} ${time} because ${reason}.`,`제 목표 중 하나는 ${koReason} ${koTime} ${goal}이에요.`)
    ]};
  })
}));

export const ladderSections:LadderSection[]=[...originalLadderSections,...expandedWordGroups.map(({id,title,desc,lessons})=>({id,title,desc,lessons:lessons.map(({detail,...lesson})=>lesson)}))];

const cinemaRows=[
 ['hands-tied','My hands are tied.','제가 어쩔 수 없어요.','결정 권한이 없는 상황','My hands are tied.','I really want to help, but my hands are tied.','도와주고 싶지만 제가 어쩔 수 없어요.','The final decision is not mine.','최종 결정권은 제게 없어요.'],
 ['out-of-hands','It’s out of my hands.','제 손을 떠난 일이에요.','이미 다른 사람이 결정하는 상황','It is out of my hands.','I sent the request, so it is out of my hands now.','요청을 보냈으니 이제 제가 할 수 있는 일이 아니에요.','We will have to wait for a reply.','답변을 기다려야겠어요.'],
 ['give-it-a-shot','Give it a shot.','한번 해 봐요.','도전을 권하는 상황','Give it a shot.','If you are curious, give it a shot.','궁금하면 한번 해 보세요.','You might surprise yourself.','스스로 놀랄지도 몰라요.'],
 ['work-for-me','That works for me.','저는 괜찮아요.','일정을 조율하는 상황','That works for me.','Friday afternoon works for me.','금요일 오후면 괜찮아요.','Let us meet at three.','세 시에 만나요.'],
 ['make-sense','That makes sense.','말이 되네요.','설명을 이해하는 상황','That makes sense.','Now that you explained it, that makes sense.','설명해 주니 이제 이해가 돼요.','I see why you made that choice.','왜 그렇게 선택했는지 알겠어요.'],
 ['hang-in-there','Hang in there.','조금만 더 버텨요.','힘든 친구를 격려하는 상황','Hang in there.','Hang in there; you are making progress.','조금만 더 버텨요. 발전하고 있어요.','You do not have to do everything today.','오늘 모든 것을 다 할 필요는 없어요.'],
 ['take-your-time','Take your time.','천천히 하세요.','상대가 서두를 때','Take your time.','Take your time and read the instructions carefully.','천천히 안내를 꼼꼼히 읽으세요.','There is no rush.','서두를 필요 없어요.'],
 ['count-on-me','You can count on me.','저를 믿어도 돼요.','도움을 약속하는 상황','You can count on me.','If you need help, you can count on me.','도움이 필요하면 저를 믿어도 돼요.','I will be there when you need me.','필요할 때 곁에 있을게요.'],
 ['missed-chance','We missed our chance.','우리는 기회를 놓쳤어요.','기회를 놓친 상황','We missed our chance.','We waited too long and missed our chance.','너무 오래 기다려서 기회를 놓쳤어요.','Next time, let us act sooner.','다음에는 더 빨리 행동해요.'],
 ['figure-it-out','We’ll figure it out.','우리가 해결해 볼게요.','문제의 해결책을 찾는 상황','We will figure it out.','We will figure it out if we work together.','함께하면 해결책을 찾을 수 있을 거예요.','Let us start with what we know.','우리가 아는 것부터 시작해요.'],
] as const;
export const cinemaSection:LadderSection={id:'cinema',title:'영화 영어 · 일상 대화',desc:'영화 같은 상황으로 만든 오리지널 영어 표현',lessons:cinemaRows.map(([id,word,meaning,tip,short,long,longKo,reply,replyKo])=>({id,word,meaning,tip,steps:[step(short,meaning),step(long,longKo),step(reply,replyKo)]}))};
// Film titles identify learning themes, not a claim that these are film quotations.
const movieRows=(rows:readonly (readonly [string,string,string,string,string,string,string,string,string])[]):LadderLesson[] =>
  rows.map(([id,word,meaning,tip,short,long,longKo,reply,replyKo])=>({id,word,meaning,tip,steps:[step(short,meaning),step(long,longKo),step(reply,replyKo)]}));
const badDayNew=movieRows([
 ['had-better',"I've had better.",'썩 좋진 않네요.','하루가 잘 풀리지 않았을 때',"I've had better.","I've had better days, but I'm doing okay.",'더 좋은 날도 있었지만 괜찮아요.','Tomorrow is a fresh start.','내일은 새로운 시작이에요.'],
 ['let-it-slide','Let it slide.','그냥 넘어가요.','작은 실수는 한 번 눈감아 주는 상황','Let it slide.','Can we let it slide this time?','이번만 그냥 넘어가면 안 될까요?','I will be more careful next time.','다음에는 더 조심할게요.'],
 ['my-jam',"That's my jam.",'딱 제 취향이에요.','좋아하는 음악이나 활동을 말할 때',"That's my jam.","Old soul music? That's my jam.",'옛날 소울 음악이요? 딱 제 취향이에요.','I listen to it whenever I need a break.','쉴 때마다 그 음악을 들어요.'],
 ['noodle-on-it',"I'll noodle on it.",'곰곰이 생각해 볼게요.','당장 결정하지 않고 생각할 시간이 필요할 때',"I'll noodle on it.","I'll noodle on it and get back to you tomorrow.",'곰곰이 생각하고 내일 답변드릴게요.','There is no need to decide right now.','지금 당장 결정할 필요는 없어요.'],
 ['got-your-back',"I've got your back.",'제가 든든한 지원군이 될게요.','곤란한 상황에서 편이 되어줄 때',"I've got your back.","If things get tricky, I've got your back.",'상황이 어려워지면 제가 도와줄게요.','We can handle this together.','우리가 함께 해결할 수 있어요.'],
 ['in-denial',"We're in denial.",'우리가 현실을 부정하고 있어요.','문제를 애써 인정하지 않을 때',"We're in denial.","I think we're in denial about the problem.",'우리 문제를 인정하지 않고 있는 것 같아요.','Let us face the facts and make a plan.','현실을 직시하고 계획을 세워요.'],
 ['pinky-promise','Pinky promise me.','새끼손가락 걸고 약속해.','친구나 가족과 장난스럽게 약속할 때','Pinky promise me.','Pinky promise me that you will call.','전화하겠다고 새끼손가락 걸고 약속해.','Okay, I promise.','좋아, 약속할게.'],
] as const);
const sugahNew=movieRows([
 ['not-up-to-me',"It's not up to me.",'제가 결정할 일이 아니에요.','결정 권한이 없을 때',"It's not up to me.","I'd like to approve it, but it's not up to me.",'승인하고 싶지만 제가 결정할 일이 아니에요.','The team will decide together.','팀이 함께 결정할 거예요.'],
 ['no-choice','I had no choice.','다른 선택의 여지가 없었어요.','선택지가 없었던 결정을 설명할 때','I had no choice.','I had no choice but to change my plan.','계획을 바꿀 수밖에 없었어요.','I did what I could.','제가 할 수 있는 건 다 했어요.'],
 ['something-came-up','Something came up.','갑자기 일이 생겼어요.','약속을 변경해야 할 때','Something came up.','Something came up, so I need to leave early.','갑자기 일이 생겨서 일찍 가야 해요.','Can we meet another day?','다른 날 만날 수 있을까요?'],
 ['mind-made-up','My mind is made up.','마음을 이미 정했어요.','결심을 단호하게 말할 때','My mind is made up.','My mind is made up, so I am moving forward.','마음을 정했으니 앞으로 나아갈 거예요.','I am ready to try something new.','새로운 것에 도전할 준비가 됐어요.'],
 ['use-a-hand','I could use a hand.','도움이 좀 필요해요.','부담 없이 도움을 요청할 때','I could use a hand.','I could use a hand with these boxes.','이 상자들을 옮기는 데 도움이 필요해요.','Could you help me for a minute?','잠깐 도와주실래요?'],
 ['quick-study',"I'm a quick study.",'저는 빨리 배우는 편이에요.','새로운 일에 적응할 자신을 표현할 때',"I'm a quick study.","I'm a quick study, so I'll learn the process soon.",'저는 빨리 배우는 편이라 곧 업무 절차를 익힐 거예요.','Show me how you do it.','어떻게 하는지 보여 주세요.'],
 ['a-natural',"You're a natural.",'정말 타고났네요.','새로운 일을 잘하는 사람을 칭찬할 때',"You're a natural.","You're a natural at decorating cakes.",'케이크 장식에 재능이 있으시네요.','Keep practicing and trust yourself.','계속 연습하고 자신을 믿으세요.'],
 ['leap-of-faith','Take a leap of faith.','믿고 한번 도전해 봐요.','불확실하지만 새로운 시작을 권할 때','Take a leap of faith.','Sometimes you need to take a leap of faith.','때로는 믿고 과감히 도전해야 해요.','Start with one small step.','작은 한 걸음부터 시작하세요.'],
] as const);
const shared=(id:string)=>cinemaSection.lessons.find(lesson=>lesson.id===id)!;
export const badDaySection:LadderSection={id:'bad-day',title:'배드 데이 (Bad Day)',desc:'영화 영어 · 일이 꼬였을 때와 일상 대화',lessons:[shared('hands-tied'),shared('out-of-hands'),...badDayNew,shared('figure-it-out')]};
export const sugahSection:LadderSection={id:'give-me-some-sugah',title:'기브 미 섬 슈가 (Give Me Some Sugah)',desc:'영화 영어 · 직장, 도전과 새로운 시작',lessons:[shared('hands-tied'),shared('out-of-hands'),...sugahNew]};
const officeRomanceNew=movieRows([
 ['for-the-record','For the record.','분명히 해 두자면.','회의에서 공식적으로 입장을 명확히 할 때','For the record.','For the record, I support the new schedule.','분명히 해 두자면 저는 새 일정에 찬성해요.','Let us add that to the meeting notes.','회의록에 그 내용을 추가합시다.'],
 ['off-chance','On the off chance.','혹시 모르니.','가능성은 낮지만 미리 대비할 때','On the off chance.','I brought a spare charger on the off chance that someone needs one.','혹시 누군가 필요할까 봐 여분 충전기를 가져왔어요.','It is always good to be prepared.','미리 준비해 두면 좋죠.'],
 ['take-over','Take over.','인계받다·책임을 맡다.','다른 사람의 역할이나 업무를 이어받을 때','Take over.','I can take over the project while Mia is away.','미아가 자리를 비울 동안 제가 프로젝트를 맡을 수 있어요.','She will send me the handover notes.','그녀가 인수인계 자료를 보내 줄 거예요.'],
 ['up-for-it',"I'm up for it.",'할 준비가 됐어요.','새로운 제안이나 도전을 흔쾌히 받아들일 때',"I'm up for it.","If we need another volunteer, I'm up for it.",'지원자가 한 명 더 필요하면 제가 할게요.','Let me know what I need to do.','제가 무엇을 해야 할지 알려 주세요.'],
 ['moving-forward','Moving forward.','앞으로는·향후.','회의 후 다음 방향이나 새로운 방침을 말할 때','Moving forward.','Moving forward, we will share updates every Friday.','앞으로는 매주 금요일에 진행 상황을 공유할 거예요.','That should keep everyone informed.','그러면 모두가 상황을 알 수 있겠죠.'],
 ['catch-me-up','Catch me up.','상황을 알려 주세요.','놓친 업무 진행 상황을 간단히 공유받을 때','Catch me up.','Could you catch me up on the morning meeting?','오전 회의 내용을 간단히 알려 주실래요?','I will send you a quick summary.','간단한 요약을 보내 드릴게요.'],
 ['factor-in','Factor in.','고려하다·계산에 넣다.','예산과 일정에 필요한 변수를 반영할 때','Factor in.','We need to factor in delivery costs before setting the price.','가격을 정하기 전에 배송비도 고려해야 해요.','Let us check the full budget first.','먼저 전체 예산을 확인해요.'],
 ['other-way-around','The other way around.','그 반대예요.','순서나 관계가 반대일 때 바로잡는 표현','The other way around.','I thought Sam would cover my shift, but it was the other way around.','샘이 제 근무를 대신할 줄 알았는데 그 반대였어요.','I will cover his shift instead.','대신 제가 그의 근무를 맡을게요.'],
 ['carve-out-time','Carve out time.','시간을 따로 마련하다.','바쁜 일정 중 시간을 의식적으로 확보할 때','Carve out time.','I try to carve out time for English practice before work.','출근 전에 영어 연습 시간을 따로 마련하려고 해요.','Even ten minutes can help.','10분만으로도 도움이 될 수 있어요.'],
 ['overqualified','Overqualified.','자격이나 경력이 필요 이상으로 높은.','채용에서 직무 요구 수준보다 경력이 높다는 뜻','Overqualified.','She might be overqualified for an entry-level position.','그녀는 신입 직무에 비해 경력이 너무 많을 수 있어요.','We should ask what kind of role she wants.','그녀가 어떤 역할을 원하는지 물어봐야 해요.'],
] as const);
export const officeRomanceSection:LadderSection={id:'office-romance',title:'오피스 로맨스 (Office Romance)',desc:'영화 영어 · 직장, 회의와 업무 인수인계',lessons:officeRomanceNew};
export const publicMovieSections=[badDaySection,sugahSection,officeRomanceSection,...newMovieSections];
// Preserve earlier practice URLs and audio, without listing them as a third movie.
export const movieSections=[cinemaSection,...publicMovieSections];
export const allLadderLessons=[...ladderSections.flatMap(section=>section.lessons),...new Map(movieSections.flatMap(section=>section.lessons).map(lesson=>[lesson.id,lesson])).values()];
