// Original, independent Korean-to-English workplace practice. Text only;
// these are additional transfer tasks, not part of the existing audio ladder.
export const businessTransfer:Record<string,{prompt:string;answer:string;hint:string}>={
  arrange:{prompt:'금요일 오후에 신규 직원 교육을 마련할게요.',answer:'I will arrange training for the new employees on Friday afternoon.',hint:'arrange + training; on Friday afternoon'},
  review:{prompt:'회의 전에 계약서 초안을 검토해 주실 수 있나요?',answer:'Could you review the draft contract before the meeting?',hint:'Could you review + 목적어?'},
  confirm:{prompt:'배송 날짜를 오늘 안에 확인해 주세요.',answer:'Please confirm the delivery date by the end of today.',hint:'confirm + the delivery date'},
  deliver:{prompt:'오늘 고객에게 프로젝트 진행 상황을 전달해야 해요.',answer:'I need to deliver a project update to the customer today.',hint:'deliver an update to + 사람'},
  negotiate:{prompt:'공급업체와 더 유연한 결제 조건을 협상하고 싶어요.',answer:'I would like to negotiate more flexible payment terms with the supplier.',hint:'negotiate + 조건 + with + 상대'},
  manage:{prompt:'이번 주에는 두 프로젝트를 동시에 관리해야 해요.',answer:'I need to manage two projects at the same time this week.',hint:'manage two projects; at the same time'},
  prioritize:{prompt:'오늘은 결제 오류를 해결하는 일을 우선해야 해요.',answer:'We need to prioritize fixing the payment error today.',hint:'prioritize + 명사 또는 동명사'},
  coordinate:{prompt:'디자인팀과 개발팀의 작업 일정을 조율할게요.',answer:'I will coordinate the schedules of the design and development teams.',hint:'coordinate + schedules'},
  submit:{prompt:'월요일까지 최종 보고서를 제출해 주세요.',answer:'Please submit the final report by Monday.',hint:'submit + 보고서; by + 기한'},
  provide:{prompt:'새 기능을 테스트한 뒤 구체적인 피드백을 제공해 주세요.',answer:'Please provide specific feedback after testing the new feature.',hint:'provide feedback; after + 동명사'},
};
