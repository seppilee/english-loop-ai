// 사업자등록 후 빈칸을 채운다. 비어 있는 항목은 화면에 나오지 않는다.
export const siteInfo = {
  service: 'English Loop AI',
  domain: 'englishloop.kr',
  effectiveDate: '2026년 12월 5일',
  company: '',          // 상호
  representative: '',   // 대표자 성명
  address: '',          // 영업소 주소
  phone: '',            // 전화번호
  email: 'hello@englishloop.kr',            // 문의 이메일
  businessNumber: '',   // 사업자등록번호
  mailOrderNumber: '',  // 통신판매업 신고번호와 신고기관
  hosting: 'Vercel Inc.',
};

export const businessRows = ([
  ['상호', siteInfo.company],
  ['대표', siteInfo.representative],
  ['주소', siteInfo.address],
  ['전화', siteInfo.phone],
  ['이메일', siteInfo.email],
  ['사업자등록번호', siteInfo.businessNumber],
  ['통신판매업 신고', siteInfo.mailOrderNumber],
  ['호스팅', siteInfo.hosting],
] as const).filter(([, value]) => value);

export const contact = siteInfo.email || '문의 창구 준비 중';
