const glyphs={
 back:'M15 18l-6-6 6-6', next:'M9 18l6-6-6-6', user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 lock:'M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z M8 11V7a4 4 0 1 1 8 0v4',
 eye:'M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 people:'M15 21v-3a5 5 0 0 0-10 0v3 M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q7 4 0 8 M18 14q4 1 4 6',
 spark:'M12 2l2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5L12 2z M20 2v4 M18 4h4',
 shield:'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z M9 12l2 2 4-4',
 calendar:'M6 4h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z M3 10h18 M8 2v5 M16 2v5',
 heart:'M20.8 8.6c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z',
 check:'M5 12l5 5L20 7', send:'m22 2-7 20-4-9-9-4 20-7z M22 2 11 13',
 pin:'M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 search:'M15 10a5 5 0 1 1-10 0 5 5 0 1 1 10 0z M14 14l6 6',
 chat:'M21 11a9 9 0 0 1-12 8L3 21l1-6a9 9 0 1 1 17-4z',
 bell:'M5 17h14l-2-4v-3a5 5 0 0 0-10 0v3z M10 20q2 2 4 0',
};
function icon(name){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
}
function logo(compact=false){
 return `<div class="logo ${compact?'compact':''}"><span class="logo-mark" aria-hidden="true"><i></i><i></i></span><b>연</b></div>`;
}
const intro=(title,detail='',eyebrow='')=>`<div class="page-intro">${eyebrow?'<span class="eyebrow">'+eyebrow+'</span>':''}<h2>${title}</h2>${detail?'<p>'+detail+'</p>':''}</div>`;
const hint=(message,symbol='spark')=>`<div class="notice">${icon(symbol)}<span>${message}</span></div>`;
const cta=(route,title,secondary=false)=>`<a class="button ${secondary?'secondary':'primary'}" href="#${route}">${title}</a>`;
const info=(route,title,detail,symbol='heart',accent=false)=>`<a class="info-card ${accent?'accent':''}" href="#${route}"><span class="card-icon">${icon(symbol)}</span><span class="card-copy"><b>${title}</b><small>${detail}</small></span>${icon('next')}</a>`;
const avatar=(label,size='md')=>`<div class="avatar ${size} tone-1" aria-hidden="true">${escapeText(label?.[0]||'연')}</div>`;
const section=(title,aside='')=>`<div class="section-title"><h3>${title}</h3>${aside?'<span>'+aside+'</span>':''}</div>`;

function login(){
 return `<div class="login-brand">${logo()}<h1>우리의 인연이<br>시작되는 순간</h1><p>AI가 취향을 이해하고, 꼭 맞는 인연을 연결해요.</p></div>
 <form class="form-stack" data-form="login">
 ${authField('학교 이메일','email','email','name@univ.ac.kr','user','username')}
 ${authField('비밀번호','password','password','비밀번호 입력','lock','current-password',true)}
 <div class="form-row"><label class="check"><input type="checkbox" name="remember"> 로그인 유지</label><button type="button" class="text-link" data-action="forgot">비밀번호 찾기</button></div>
 <button class="button primary">로그인</button>${cta('signup','회원가입',true)}
 </form><p class="legal">로그인하면 연의 <a href="#terms"><u>이용약관</u></a>과 <a href="#privacy"><u>개인정보 처리방침</u></a>에 동의하게 됩니다.</p>
 <button class="button ghost" type="button" data-action="demo">시연 계정으로 시작</button>`;
}
function signup(){
 return `<div class="page-intro"><span class="step">1 / 2</span><h2>학교 인증으로<br>안전하게 시작해요</h2><p>가입할 학교 이메일을 입력해 주세요.</p></div>
 <form data-form="signup" class="form-stack compact">
 ${authField('학교 이메일','email','email','example@univ.ac.kr','user','username')}
 ${authField('비밀번호','password','password','8자 이상 입력','lock','new-password',true)}
 ${authField('비밀번호 확인','confirmation','password','비밀번호 다시 입력','lock','new-password',true)}
 ${hint('대학교 인증은 연동 준비 중이에요.','shield')}
 <label class="term"><input type="checkbox" required> <span>이용약관 동의</span><a href="#terms" aria-label="이용약관 보기">${icon('next')}</a></label>
 <label class="term"><input type="checkbox" required> <span>개인정보 처리 동의</span><a href="#privacy" aria-label="개인정보 처리방침 보기">${icon('next')}</a></label>
 <button class="button primary">가입하고 계속</button></form>`;
}
function authField(title,name,type,placeholder,symbol,autocomplete,show=false){
 return `<label>${title}<span class="field">${icon(symbol)}
 <input name="${name}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}" ${type==='password'?'minlength="8"':''} required>
 ${show?`<button type="button" data-action="password" aria-label="비밀번호 표시">${icon('eye')}</button>`:''}</span></label>`;
}
function policy(page){
 return page==='terms'?intro('이용약관','이 로컬 시연은 캠퍼스 매칭 흐름을 체험할 수 있는 개발 버전입니다.') :
  intro('개인정보 처리 안내','로컬 계정의 이메일, 프로필 설정과 시연 상태를 이 앱의 데이터베이스에 저장합니다. 업로드한 사진은 현재 브라우저에서 미리보기로 표시합니다.');
}
function home(){
 return document.querySelector('#home-ui').innerHTML.replace('<span data-greeting=""></span>',escapeText(me().name));
}
function group(page){
 const g=state.group;
 if(!g){
  if(page==='group')return intro('친구들과 함께라면<br>더 자연스러운 만남','2:2, 3:3, 4:4 그룹 매칭을 지원해요.')+
    '<div class="choice-cards">'+info('campus','과팅','같은 대학교 학생들끼리의 만남','people')+info('meeting','미팅','서로 다른 대학교 학생들과의 만남','spark',true)+'</div>'+
    '<a class="join-link" href="#join"><span>초대 코드를 받았나요?</span><b>코드로 참여하기 ›</b></a>';
  if(page==='solo')return centered('heart','정기 자동 매칭에<br>신청해요','하루 한 번, 취향에 꼭 맞는 인연을 찾아드려요.')+
   '<div class="feature-list">'+['하루에 한 번 정해진 회차에 배정','얼굴상 분석과 선호도를 반영','양쪽 모두 수락하면 1:1 채팅 시작'].map(t=>'<p>'+icon('check')+'<span>'+t+'</span></p>').join('')+'</div>'+
   form('create','<input type="hidden" name="kind" value="소개팅"><input type="hidden" name="size" value="1">','정기 매칭 신청');
  return groupCreate(page);
 }
 if(state.match)return matchPage();
 if(g.queued){
  const title=g.skipNextRound?'다음 정기 배정은<br>건너뛰어요':'다음 정기 배정 회차를<br>기다리고 있어요';
  const detail=g.skipNextRound?'24시간 동안 제안에 응답하지 않아 다음 회차 1회에서 제외돼요. 신청은 유지돼요.':'신청이 접수됐어요. 새 상대가 배정되면 알려드려요.';
  return centered('heart',title,detail)+button('view','신청 상태 확인')+button('leave','참여 취소',true);
 }
 if(g.size===1)return centered('heart','소개팅을 시작해 볼까요?','정기 회차에 맞춰 상대를 배정해요.')+queueButton(g)+button('leave','참여 취소',true);
 const members=Array.from({length:g.size},(_,i)=>{
  const name=g.members?.[i]??(i<g.count?(i===0&&g.leader?me().name:'그룹원'):'');
  return `<div class="member ${name?'':'empty'}"><span class="avatar md tone-${i%3+1}">${name?escapeText(name[0]):'+'}</span><b>${escapeText(name||'빈 자리')}</b>${i===0&&g.leader?'<small>그룹장</small>':''}</div>`;
 }).join('');
 return intro('친구를 초대해 주세요','코드로 바로 그룹에 참여할 수 있어요.','INVITE FRIENDS')+
 `<div class="invite-code"><small>그룹 전용 초대 코드</small><strong>${escapeText(g.code)}</strong><button type="button" class="text-link" data-action="copy-code">코드 복사</button></div>`+
 section('현재 그룹원',`${g.count} / ${g.size}명`)+`<div class="members">${members}</div>`+queueButton(g)+button('leave','참여 취소',true);
}
function queueButton(g){
 if(!readyToMatch())return cta('prepare/group','매칭 준비 완료하기');
 if(!g.leader)return hint('그룹장이 먼저 매칭을 신청해야 해요.');
 if(!me().demo&&g.count<g.size)return '<button class="button" disabled>정원이 차면 매칭 신청 가능</button>';
 return button('queue',me().demo?'시연 매칭 시작':'정기 매칭 신청');
}
function groupCreate(page){
 const selected=page==='campus'?'과팅':'미팅';
 return `<form data-form="create" class="group-create">${section('모임 유형')}<div class="segmented">
 ${['과팅','미팅'].map(value=>`<label><input type="radio" name="kind" value="${value}" ${selected===value?'checked':''}><span>${value}</span></label>`).join('')}</div>
 ${section('한쪽 그룹 인원')}<div class="size-select">${[2,3,4].map(n=>`<label><input type="radio" name="size" value="${n}" ${n===3?'checked':''}><span>${icon('people')}<b>${n}명</b><small>${n}:${n} 매칭</small></span></label>`).join('')}</div>
 ${hint('그룹장은 친구 초대, 구성원 관리, 매칭 신청을 할 수 있어요.','shield')}
 <button class="button primary">그룹 생성</button></form>`;
}
function join(){
 return intro('친구에게 받은<br>초대 코드를 입력해요')+form('join',field('초대 코드','code'),'그룹 자동 참여')+
 hint('그룹 정원에 빈자리가 있으면 코드로 바로 참여할 수 있어요.','people');
}
function centered(symbol,title,detail='',eyebrow=''){
 return `<div class="center-state"><div class="success-ring">${icon(symbol)}</div>${eyebrow?'<span class="eyebrow">'+eyebrow+'</span>':''}<h2>${title}</h2>${detail?'<p>'+detail+'</p>':''}</div>`;
}
function matchPage(){
 const m=state.match;
 if(!m)return intro('새로운 인연을<br>찾아볼까요?')+cta('home','매칭 신청하기');
 if(m.phase==='cancelled')return centered('calendar','만남이 취소됐어요','두 그룹장이 모두 동의했어요.');
 if(m.phase==='ended')return choice();
 if(m.phase==='meeting')return centered('check','매칭이 성사됐어요','채팅방에서 가능한 날짜를 함께 정해요.')+cta('room','채팅방 열기')+cta('calendar','공유 캘린더',true);
 const peers=m.peers.map(p=>p[1]);
 const until=new Date(m.until*1000).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
 return intro('상대가 배정되었어요',m.total===2?'두 사람이 모두 수락하면 대화를 시작할 수 있어요.':'양쪽 그룹장이 모두 수락하면 채팅방이 열려요.')+
 `<div class="match-profile">${avatar(peers[0],'xl')}<h2>${peers.map(escapeText).join(', ')}</h2></div>`+
 hint(until+'까지 응답해 주세요. 무응답으로 종료되면 응답하지 않은 쪽만 다음 회차 1회에서 제외돼요.','calendar')+
 (m.captain&&!m.accepted?'<div class="dual">'+button('reject','거절',true)+button('accept',m.total===2?'수락':'그룹장 수락')+'</div>':hint('상대방의 수락을 기다리고 있어요.'));
}
function chatList(filter){
 const m=state.match;
 const available=m&&(m.phase==='meeting'||m.open);
 const groupRoom=available && m.total>2 && !m.open;
 const visible=available&&(!filter||(filter==='group'?groupRoom:!groupRoom));
 const peers=m?.peers?.[0]?.[1];
 return `<div class="tab-row">${[['','전체'],['solo','소개팅'],['group','그룹']].map(([value,label])=>`<a href="#chat${value?'/'+value:''}" class="${filter===value?'active':''}">${label}</a>`).join('')}</div>
 ${visible?`<div class="chat-list"><a href="#room">${avatar(peers)}<span><b>${groupRoom?'그룹 채팅 · '+(m.total/2)+':'+(m.total/2):escapeText(peers)+' <small>1:1</small>'}</b><p>${escapeText(m.chat.at(-1)?.[1]||'첫 메시지를 보내 보세요.')}</p></span>${icon('next')}</a></div>`:centered('chat','채팅방이 없어요','매칭이 확정되면 이곳에 채팅방이 나타나요.')}`;
}
function chat(){
 const m=state.match;
 if(!m||!(m.phase==='meeting'||m.open))return chatList('');
 return `<div class="chat-page"><div class="chat-meta">${avatar(m.peers[0]?.[1],'sm')}<span>${m.total>2&&m.phase==='meeting'?'참여자 '+m.total+'명':'새로운 인연이 시작됐어요'}</span></div>
 <div class="messages" id="message-list"><div class="date-pill">채팅</div>${m.chat.map(([name,text])=>`<div class="message-row ${name===me().name?'mine':''}"><div>${name!==me().name?'<small>'+escapeText(name)+'</small>':''}<p>${escapeText(text)}</p></div></div>`).join('')}
 ${m.phase==='meeting'?`<a class="schedule-card" href="#calendar"><span>${icon('calendar')}</span><span><b>공유 캘린더</b><small>일정과 장소를 함께 정해요</small></span>${icon('next')}</a>`:''}</div>
 <form class="composer" data-form="send"><input name="text" placeholder="메시지를 입력해 주세요" aria-label="메시지" maxlength="500" required><button class="send" aria-label="전송">${icon('send')}</button></form></div>`;
}
const formatDay = day => new Date(day+'T00:00:00+09:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Seoul'});
function calendar(editing=false){
 const m=state.match;
 if(m?.phase!=='meeting')return matchPage();
 if(m.date){
  return centered('check','만날 일정이<br>확정됐어요','','SCHEDULE CONFIRMED')+
   `<div class="appointment-card"><p>${icon('calendar')}<span><small>날짜</small><b>${formatDay(m.date)}</b></span></p>
   ${m.place?'<p>'+icon('pin')+'<span><small>장소</small><b>'+escapeText(m.place)+'</b></span></p>':''}
   <em>참석자 전원 가능</em></div>`+
   cta('location',m.place?'약속 장소 변경':'약속 장소 선택하기',!!m.place)+(m.place?button('end','만남 종료하기'):'');
 }
 const ready=m.submitted===m.total;
 if(ready&&m.poll&&!editing){
  return intro('전원이 가능한 일정 중<br>하나를 골라 주세요')+
    `<form data-form="vote" class="form-stack"><div class="vote-list">${m.common.map((d,i)=>`<label class="vote-choice"><input type="radio" name="day" value="${d}" ${i===0?'checked':''}><span><b>${formatDay(d)}</b><small>${m.total}명 가능</small></span>${icon('check')}</label>`).join('')}</div><button class="button primary">투표 완료</button></form>`+cta('availability','가능 날짜 다시 작성',true);
 }
 return intro('가능한 날짜를<br>알려주세요',`${m.submitted} / ${m.total}명 일정 제출`)+
 form('days','<div id="calendar-grid"></div><div class="chips" id="chosen"></div>','내 일정 제출')+
 (ready&&m.common.length>1?button('poll','공통 날짜로 투표 만들기',true):'')+
 (ready&&!m.common.length&&m.total>2&&m.captain?button('cancel',m.cancel?'상대 그룹장 동의 대기':'공통 날짜 없음 · 취소 동의',true):'');
}
function fillCalendar(){
 const grid=document.querySelector('#calendar-grid');
 if(!grid)return;
 const m=state.match;
 const year=calendarMonth.getFullYear(),mon=calendarMonth.getMonth();
 const offset=new Date(year,mon,1).getDay();
 const length=new Date(year,mon+1,0).getDate();
 const key=n=>year+'-'+String(mon+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');
 grid.innerHTML=`<section class="calendar-box"><div class="month-controls">
 <button class="icon-btn" type="button" data-month="-1" aria-label="이전 달">${icon('back')}</button><strong>${year}년 ${mon+1}월</strong><button class="icon-btn" type="button" data-month="1" aria-label="다음 달">${icon('next')}</button>
 </div><div class="calendar-days">${[...'일월화수목금토'].map(d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(offset)}
 ${Array.from({length},(_,i)=>{const n=i+1,d=key(n),checked=selectedDays.has(d),count=m.counts[d]||0;return `<button type="button" data-day="${d}" aria-label="${d} · ${count}명 가능" aria-pressed="${checked}">${n}${count?'<small>'+count+'명</small>':''}</button>`;}).join('')}
 </div></section>`;
 document.querySelector('#chosen').innerHTML=[...selectedDays].sort().map(d=>'<span class="chip selected">'+formatDay(d)+'</span>').join('');
}
function locationView(page){
 if(!state.match?.date||state.match?.phase!=='meeting')return calendar();
 if(page==='direct-place')return intro('직접 장소 정하기')+form('place',field('약속 장소','place',state.match.place),'장소 저장');
 return intro('어디에서<br>만나볼까요?','선택한 장소는 채팅방에 공유돼요.')+'<div class="choice-cards">'+
  info('direct-place','직접 장소 정하기','이름이나 주소로 입력하기','pin')+info('places','제휴 술집에서 선택','대학가 매장과 혜택 확인','people',true)+'</div>';
}
const venues=[['yeonhui','연희 라운지','3분'],['moment','모먼트 신촌','4분'],['night','소소한 밤','5분']];
function places(){
 return `<label class="field search">${icon('search')}<input id="venue-search" placeholder="학교 주변 제휴 매장 검색" aria-label="학교 주변 제휴 매장 검색"></label>
 <div class="venue-list">${venues.map(([id,name,dist])=>`<a href="#venue/${id}" data-venue-name="${name}"><img src="/campus.jpg" alt=""><span><small>연 PARTNER</small><b>${name}</b><p>신촌역 도보 ${dist}</p><em>제휴 혜택 협의 중</em></span>${icon('next')}</a>`).join('')}</div><p class="legal">시연용 매장 정보예요.</p>`;
}
function venueDetail(id){
 const found=venues.find(([key])=>key===id);
 if(!found)return places();
 const [,name,dist]=found;
 return `<div class="venue-detail"><img src="/campus.jpg" alt="매장 대표 예시 사진"><span class="eyebrow">연 PARTNER</span><h2>${name}</h2><p class="muted">${icon('pin')} 신촌역 도보 ${dist}</p></div>`+
 section('제휴 혜택')+(me().paid?hint('매장별 혜택은 제휴 협의 중이에요.'):info('pass','제휴 혜택 확인','구독 회원 전용','heart'))+
 (state.match?.date&&state.match.phase==='meeting'?`<button type="button" class="button primary" data-action="partner" data-venue="${id}">약속 장소로 선택</button>`:'');
}
function alerts(){
 const m=state.match;
 if(!m)return centered('bell','새로운 알림이 없어요','매칭과 일정 소식을 이곳에서 확인할 수 있어요.');
 let target='status',title='매칭 상태가 업데이트됐어요',symbol='heart';
 if(m.phase==='meeting'&&m.poll&&!m.date){target='calendar';title='일정 투표가 도착했어요';symbol='calendar';}
 if(m.phase==='meeting'&&m.date){target='calendar';title='약속 일정이 확정됐어요';symbol='calendar';}
 if(m.phase==='ended'&&m.ready)title='선택 결과가 도착했어요';
 return `<div class="notifications">${section('새로운 알림')}<a href="#${target}"><span class="noti-icon heart">${icon(symbol)}</span><span><b>${title}</b><small>자세히 보기</small></span><i></i>${icon('next')}</a></div>`;
}
function membership(){
 const features=['정기 매칭 성사 횟수 무제한','AI 얼굴상 재분석','제휴 매장 혜택','만남 후 최종 선택 결과 확인','채팅권 3개'];
 return `<div class="membership-hero">${logo(true)}<span>MEMBERSHIP</span><h2>더 깊게 알아가고<br>더 넓게 인연을</h2><p>연 멤버십 · 월 5,880원</p></div>`+
 section('멤버십 혜택')+'<div class="feature-list">'+features.map(t=>'<p>'+icon('check')+'<span>'+t+'</span></p>').join('')+'</div>'+
 (me().paid?hint('현재 구독 중 · 남은 채팅권 '+me().tickets+'개'):button('subscribe','시연 구독 시작 · 결제 없음'));
}
function choice(){
 const m=state.match;
 if(!m.picked)return intro('즐거운 만남이었나요?','가장 마음에 드는 상대 한 명을 선택해 주세요.')+
 `<form data-form="pick" class="form-stack"><div class="vote-list">${m.peers.map(([id,name])=>`<label class="vote-choice"><input type="radio" name="peer" value="${id}" required>${avatar(name)}<span><b>${escapeText(name)}</b><small>함께 만난 상대</small></span></label>`).join('')}</div>${hint('내 선택은 상대방에게 바로 공개되지 않아요.')}<button class="button primary">선택 제출</button></form>`;
 if(!m.ready)return centered('check','선택을 제출했어요','다른 참여자의 선택을 기다리고 있어요.');
 return centered(m.result?'heart':'check',m.result===null?'선택 결과가 도착했어요':m.result?'매칭되었습니다!':'매칭 되지 않았습니다.')+
 (m.result===null?cta('pass','구독하고 결과 보기'):'')+(m.open?cta('room','채팅방 열기'):m.result?button('unlock','채팅권 1개로 대화 열기'):'');
}

function groupManagement(){
 const g=state.group;
 if(!g||g.size===1)return centered('people','아직 참여 중인 그룹이 없어요','과팅이나 미팅을 시작하면 이곳에서 확인할 수 있어요.')+cta('group','그룹 메뉴 열기');
 const members=g.members.map((name,i)=>`<div>${avatar(name)}<span><b>${escapeText(name)}</b><small>${i===0?'그룹장':'그룹원'}</small></span></div>`).join('');
 return `<div class="center-state"><span class="eyebrow">${g.kind} · ${g.size}:${g.size}</span><h2>${g.count} / ${g.size}명</h2><p>${g.queued?'정기 배정 대기':'그룹장 · '+escapeText(g.members[0])}</p></div>`+
 section('구성원 확인')+`<div class="member-list">${members}</div>`+
 (g.leader&&g.queued?button('pause','매칭 일시 중지',true):'')+
 (state.match?cta('status','진행 중인 매칭 보기'):cta('group','초대 코드와 신청 상태 보기')+button('leave','그룹 탈퇴 / 해체',true));
}

function settings(){
 return intro('내 계정을 관리해요')+
 info('profile','내 정보 수정','이름과 학교 변경','user')+
 info('alerts','알림','매칭 및 일정 소식 확인','bell')+
 info('terms','이용약관','서비스 운영 정책','shield')+
 info('privacy','개인정보 처리방침','저장하는 정보 안내','lock')+
 button('logout','로그아웃',true);
}

function safety(page){
 if(page==='safety')return intro('안전하고 편안한<br>만남을 위해')+
  info('report','사용자 신고','사유 선택 후 신고 접수','shield')+
  info('block','사용자 차단','향후 매칭 대상에서 제외','lock')+
  info('blocked','차단 목록','차단한 사용자 확인 및 관리','people')+
  hint('차단된 사용자는 앞으로 매칭 대상에서 제외돼요.');
 if(page==='blocked'){
  const peers=state.blockedUsers||[];
  return peers.length?peers.map(([id,name])=>form('unblock','<input type="hidden" name="peer" value="'+id+'"><p>'+escapeText(name)+'</p>','차단 해제')).join(''):
   centered('shield','차단한 사용자가 없어요');
 }
 const peers=state.match?.peers;
 if(!peers?.length)return centered('shield','선택할 상대가 없어요','매칭 상대가 배정되면 이곳에서 선택할 수 있어요.');
 const choices='<label>상대 선택<span class="field"><select name="peer">'+peers.map(([id,name])=>'<option value="'+id+'">'+escapeText(name)+'</option>').join('')+'</select></span></label>';
 return page==='block'?intro('매칭에서 이 상대를 제외해요')+form('block',choices,'선택한 상대 차단'):
  intro('어떤 일이 있었나요?')+form('report',choices+field('신고 사유','reason'),'신고 접수');
}
