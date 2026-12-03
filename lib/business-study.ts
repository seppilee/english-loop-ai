import { COURSE_LENGTH } from './course-catalog';
import type { CourseHistory } from './course-learning';

export const advancedBusinessWords = `
counteroffer|역제안
concession|협상에서의 양보
value proposition|고객에게 제공하는 핵심 가치
payment terms|결제 조건
contract term|계약 기간
renewal|갱신, 재계약
volume discount|대량 구매 할인
revised offer|수정 제안
margin|이익률, 마진
profitability|수익성
budget allocation|예산 배분
financial forecast|재무 전망
quarterly results|분기 실적
customer retention|고객 유지
scope|업무 범위
specification|사양, 상세 요구 사항
contingency plan|비상 대응 계획
dependency|다른 작업에 대한 의존 관계
bottleneck|진행을 지연시키는 병목
workaround|임시 해결책
ownership|업무 책임, 담당권
capacity|처리 가능 규모, 수용 능력
roll out|단계적으로 도입하다
handover|업무 인수인계
`;

const entries = `
meeting|ˈmiːtɪŋ|join a meeting · hold a meeting
email|ˈiːmeɪl|send an email · reply to an email
schedule|ˈskedʒuːl|check your schedule · a tight schedule
team|tiːm|team member · work as a team
office|ˈɑːfɪs|at the office · office hours
task|tæsk|complete a task · assign a task
customer|ˈkʌstəmər|help a customer · customer service
call|kɔːl|make a call · call you back
message|ˈmesɪdʒ|leave a message · send a message
reply|rɪˈplaɪ|reply to an email · wait for a reply
file|faɪl|open a file · share a file
attach|əˈtætʃ|attach a file · attach the receipt
send|send|send a link · send a reminder
check|tʃek|check the details · double-check
order|ˈɔːrdər|place an order · cancel an order
price|praɪs|check the price · unit price
payment|ˈpeɪmənt|make a payment · payment method
receipt|rɪˈsiːt|print a receipt · ask for a receipt
delivery|dɪˈlɪvəri|delivery date · confirm delivery
report|rɪˈpɔːrt|write a report · weekly report
manager|ˈmænɪdʒər|team manager · ask your manager
appointment|əˈpɔɪntmənt|make an appointment · cancel an appointment
available|əˈveɪləbəl|available tomorrow · available for a call
deadline|ˈdedlaɪn|meet a deadline · extend the deadline
agenda|əˈdʒendə|set the agenda · agenda item
deliverable|dɪˈlɪvərəbəl|project deliverable · key deliverables
stakeholder|ˈsteɪkˌhoʊldər|key stakeholder · stakeholder meeting
follow up|ˈfɑːloʊ ʌp|follow up on · follow up with
coordinate|koʊˈɔːrdəneɪt|coordinate with · coordinate efforts
prioritize|praɪˈɔːrətaɪz|prioritize tasks · prioritize urgent requests
reschedule|riːˈskedʒuːl|reschedule a meeting · reschedule for Friday
availability|əˌveɪləˈbɪləti|check availability · confirm your availability
facilitate|fəˈsɪləteɪt|facilitate a discussion · facilitate collaboration
summarize|ˈsʌməraɪz|summarize the findings · summarize the discussion
clarify|ˈklærəfaɪ|clarify expectations · clarify the scope
discuss|dɪˈskʌs|discuss options · discuss the proposal
address|əˈdres|address a concern · address the issue
propose|prəˈpoʊz|propose a solution · propose a new date
confirm attendance|kənˈfɜːrm əˈtendəns|confirm attendance by Friday · confirm attendance in advance
circulate|ˈsɜːrkjəleɪt|circulate the agenda · circulate a draft
minutes|ˈmɪnɪts|meeting minutes · take minutes
action item|ˈækʃən ˈaɪtəm|assign an action item · review action items
decision maker|dɪˈsɪʒən ˈmeɪkər|key decision maker · reach the decision maker
align|əˈlaɪn|align on priorities · align with the strategy
consensus|kənˈsensəs|reach a consensus · build consensus
recommendation|ˌrekəmenˈdeɪʃən|make a recommendation · follow a recommendation
conclusion|kənˈkluːʒən|reach a conclusion · draw a conclusion
takeaway|ˈteɪkəweɪ|key takeaway · main takeaway from the meeting
counteroffer|ˈkaʊntərˌɔːfər|make a counteroffer · accept a counteroffer
concession|kənˈseʃən|make a concession · seek a concession
value proposition|ˈvæljuː ˌprɑːpəˈzɪʃən|define the value proposition · strengthen the value proposition
payment terms|ˈpeɪmənt tɜːrmz|negotiate payment terms · agree on payment terms
contract term|ˈkɑːntrækt tɜːrm|extend the contract term · a two-year contract term
renewal|rɪˈnuːəl|contract renewal · automatic renewal
volume discount|ˈvɑːljəm ˈdɪskaʊnt|offer a volume discount · qualify for a volume discount
revised offer|rɪˈvaɪzd ˈɔːfər|submit a revised offer · review the revised offer
margin|ˈmɑːrdʒɪn|profit margin · protect margins
profitability|ˌprɑːfɪtəˈbɪləti|improve profitability · long-term profitability
budget allocation|ˈbʌdʒɪt ˌæləˈkeɪʃən|review the budget allocation · adjust the budget allocation
financial forecast|faɪˈnænʃəl ˈfɔːrkæst|update the financial forecast · annual financial forecast
quarterly results|ˈkwɔːrtərli rɪˈzʌlts|release quarterly results · report quarterly results
customer retention|ˈkʌstəmər rɪˈtenʃən|improve customer retention · customer retention rate
scope|skoʊp|define the scope · out of scope
specification|ˌspesəfɪˈkeɪʃən|technical specification · meet the specification
contingency plan|kənˈtɪndʒənsi plæn|activate the contingency plan · develop a contingency plan
dependency|dɪˈpendənsi|identify dependencies · external dependency
bottleneck|ˈbɑːtəlnek|remove a bottleneck · production bottleneck
workaround|ˈwɜːrkəraʊnd|find a workaround · temporary workaround
ownership|ˈoʊnərʃɪp|take ownership of · clarify ownership
capacity|kəˈpæsəti|increase capacity · operating at full capacity
roll out|roʊl aʊt|roll out a feature · roll out in phases
handover|ˈhændoʊvər|handover notes · complete the handover
`;

export const businessWordDetails = Object.fromEntries(entries.trim().split('\n').map(line => {
  const [word, pronunciation, related] = line.split('|');
  return [word, { pronunciation: `/${pronunciation}/`, related }];
}));

export function businessProgress(history: CourseHistory, today: string) {
  const records = Object.values(history);
  const completedDates = new Set(records.filter(item => item.selfCheckedOn).map(item => item.date));
  const done = completedDates.size;
  const first = records.map(item => item.date).sort()[0];
  let planned = 0;
  if (first && first <= today) {
    const start = Date.parse(first + 'T00:00:00Z');
    const days = Math.round((Date.parse(today + 'T00:00:00Z') - start) / 86_400_000) + 1;
    const remainder = days % 7;
    const weekday = new Date(start).getUTCDay();
    const sundays = Math.floor(days / 7) + Number((7 - weekday) % 7 < remainder);
    planned = Math.min(COURSE_LENGTH, days - sundays);
  }
  return {
    done, planned,
    attendance: planned ? Math.min(100, Math.round(done / planned * 100)) : 0,
    progress: Math.round(done / COURSE_LENGTH * 100),
  };
}
