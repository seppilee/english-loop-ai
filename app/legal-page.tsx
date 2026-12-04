import Link from 'next/link';
import type { ReactNode } from 'react';
import { siteInfo } from '@/lib/site-info';
import { SiteFooter } from './site-footer';

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="legal">
      <Link href="/">← {siteInfo.service} 홈</Link>
      <h1>{title}</h1>
      <p>시행일: {siteInfo.effectiveDate}</p>
      {children}
      <SiteFooter />
    </main>
  );
}
