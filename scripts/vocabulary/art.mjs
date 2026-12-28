// The hill illustration shared by every lesson; only the word on the sign changes.
export function art(word) {
const size = word.length > 7 ? 80 : 92;
const person=(x,y,s,shirt,hair,skin,long)=>`<g transform="translate(${x} ${y}) scale(${s})">${long?`<path d="M-42-8C-46-70 46-70 42-8L48 62H-48Z" fill="${hair}"/>`:''}
<path d="M-74 260C-78 90-56 56 0 56S78 90 74 260Z" fill="${shirt}"/><path d="M-15 28H15V60Q0 76-15 60Z" fill="${skin}"/><path d="M-15 40Q0 54 15 40V48Q0 62-15 50Z" fill="#0002"/>
<ellipse rx="35" ry="40" fill="${skin}"/><path d="M-38 0C-44-58 44-60 38 0C32-20 14-26-6-24C-20-22-32-16-38 0Z" fill="${hair}"/>
<circle cx="-12" cy="4" r="3.6" fill="#1d1a2b"/><circle cx="13" cy="4" r="3.6" fill="#1d1a2b"/><path d="M-9 18Q1 30 12 18Z" fill="#8d1230"/></g>`;
const post=(x,y,t,w)=>`<g><rect x="${x-5}" y="${y-70}" width="10" height="74" fill="#1d1a2b"/><rect x="${x-w/2}" y="${y-128}" width="${w}" height="66" rx="14" fill="#fffaf0"/><text x="${x}" y="${y-81}" text-anchor="middle" font-size="40" fill="#1d1a2b" font-family="Jua,'Noto Sans KR',sans-serif">${t}</text></g>`;
const hill=(d,c)=>`<path d="${d}" fill="${c}"/>`;
return hill('M520 400C700 190 960 60 1200 100V640H520Z','#2f48bd')+hill('M0 330C180 250 420 250 800 440V640H0Z','#f78db6')+
hill('M620 420C780 240 1000 210 1200 280V640H620Z','#ff8a2b')+hill('M1010 236C1080 232 1150 252 1200 280V420C1130 370 1080 300 1010 236Z','#c2004d')+
hill('M0 410C200 300 480 300 800 440V640H0Z','#12695a')+hill('M430 520C620 340 940 330 1200 430V640H430Z','#ffc70f')+
hill('M860 368C980 364 1100 390 1200 430V560C1080 520 960 450 860 368Z','#b98200')+hill('M0 500C240 400 540 410 800 590V640H0Z','#8fbb3c')+
hill('M0 455C120 400 230 392 330 404C220 420 90 450 0 500Z','#1b4a3f')+
'<path d="M330 560C420 500 400 470 485 452S640 440 715 388S830 330 905 262S1010 190 1082 100" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 20"/>'+
post(485,456,'중학교',150)+post(715,392,'고등학교',184)+post(905,264,'대학교',150)+post(1082,98,'전문가',150)+
'<rect x="195" y="330" width="12" height="240" fill="#8a5a2b"/>'+person(120,440,1.15,'#ffc70f','#1d1a2b','#f0c39c',1)+person(282,446,1.12,'#2f48bd','#4a2a17','#e2ad83')+
'<path d="M172 580C196 540 200 520 201 496" stroke="#ffc70f" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M232 590C206 570 204 560 201 546" stroke="#2f48bd" stroke-width="30" stroke-linecap="round" fill="none"/><circle cx="201" cy="484" r="17" fill="#f0c39c"/><circle cx="201" cy="532" r="17" fill="#e2ad83"/>'+
`<g transform="rotate(-4 201 300)"><rect x="28" y="222" width="346" height="132" rx="10" fill="#fffaf0"/><text x="201" y="314" text-anchor="middle" font-size="${size}" fill="#c2004d" font-family="Jua,sans-serif">${word}</text></g>`+
hill('M0 590C300 540 820 545 1200 602V640H0Z','#c2004d');
}
