import Link from 'next/link';
import { businessRows, siteInfo } from '@/lib/site-info';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="서비스 정보">
        <Link href="/terms">이용약관</Link>
        <Link href="/privacy"><strong>개인정보처리방침</strong></Link>
      </nav>
      <p>{siteInfo.service}는 현재 무료 베타 서비스입니다. AI 교정 결과는 틀릴 수 있습니다.</p>
      <p>{businessRows.map(([label, value]) => <span key={label}>{label} {value}</span>)}</p>
      <p>© 2026 {siteInfo.company || siteInfo.service}. All rights reserved. · 작은 습관이 큰 성장을 만들어요.</p>
    </footer>
  );
}
