// Two local demo profiles share one browser's state. No payment or account data is sent.
const people = ['민지','서윤'];
const initial = () => ({viewer:0, paid:[false,false], tickets:[0,0], usage:[{},{}], offer:null, picks:[false,false], unlocked:false, messages:[], dates:[[],[]], votes:[null,null], met:false});
const presentation = typeof createPresentation === 'function' ? createPresentation(initial) : null;
const storage = presentation ? sessionStorage : localStorage;
const key = presentation ? 'yeon.presentation.v1' : 'yeon.local.v1';
let state = JSON.parse(storage.getItem(key) || 'null') || initial();
const app = document.querySelector('#app');
const month = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit'}).format(new Date());
const card = (to,title,sub,cls='') => '<a class="card '+cls+'" href="#'+to+'"><strong>'+title+'</strong>'+sub+'</a>';
const btn = (action,label) => '<button class="action" data-action="'+action+'">'+label+'</button>';
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const known = ['home','groups','places','chats','me','alerts','match','calendar','signal','pass','talk','follow'];
function save(){storage.setItem(key,JSON.stringify(state));}
let visibleMonth;
function monthPicker(selected, shared) {
 const base = visibleMonth || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
 const year = base.getFullYear(), monthIndex = base.getMonth();
 const offset = new Date(year,monthIndex,1).getDay();
 const length = new Date(year,monthIndex+1,0).getDate();
 const days = Array.from({length},(_,i)=>{
  const day = [year,String(monthIndex+1).padStart(2,'0'),String(i+1).padStart(2,'0')].join('-');
  const chosen = selected.includes(day);
  return `<button type="button" data-day="${day}" aria-label="${day}${shared.includes(day)?' · 모두 가능':''}" aria-pressed="${chosen}" class="${shared.includes(day)?'both':''}">${i+1}</button>`;
 }).join('');
 return `<section class="month"><div class="month-head"><button data-month="-1" aria-label="이전 달">‹</button><strong>${year}년 ${monthIndex+1}월</strong><button data-month="1" aria-label="다음 달">›</button></div><div class="days">${[...'일월화수목금토'].map(d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(offset)}${days}</div></section>`;
}
function render(){
 const id=state.viewer, other=1-id, offer=state.offer;
 if(offer?.status==='pending' && Date.now()>=offer.until){offer.status='expired';save();}
 const route=location.hash.slice(1);
 const page=presentation&&(!state.presentationStarted||!route||route==='demo')?'demo':known.includes(route)?route:'home';
 if(presentation)document.body.classList.toggle('presentation-sign-in',!state.presentationStarted);
 document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+page));
 const common=state.dates[0].filter(d=>state.dates[1].includes(d)).sort();
 const finalDate=common.length===1?common[0]:state.votes[0]===state.votes[1]&&common.includes(state.votes[0])?state.votes[0]:null;
 let body='';
 switch(page){
 case 'demo':body=presentation.menu(state.presentationStarted);break;
 case 'home':
  body = `<small>${people[id]}님, 오늘도 반가워요</small><h1>어떤 인연을<br>만나볼까요?</h1>
    <a class="hero card" href="#match"><em>1:1 AI MATCH</em><strong>소개팅</strong><p>하루 한 번, 취향에 꼭 맞는 인연을<br>AI가 정성스럽게 찾아드려요.</p><b>매칭 시작하기  ›</b><i aria-hidden="true">♥</i></a>
    <div class="grid">${card('groups','과팅','같은 학교 친구들과','campus')}${card('groups','미팅','다른 학교 새 인연과','meeting')}</div>
    <a class="place card" href="#places"><img src="campus.jpg" alt=""><span><em>연 PLACE</em><b>우리 학교 근처<br>제휴 술집 둘러보기</b></span></a>`;break;
 case 'match':body='<h1>1:1 정기 매칭</h1><p>양쪽이 모두 수락하면 매칭이 성사돼요. 수락 기한은 24시간이에요.</p>';
 if(!offer||['declined','expired'].includes(offer.status)){body+=offer?.status==='expired'?'<p>24시간 동안 응답이 없어 제안이 자동으로 종료됐어요.</p>':offer?'<p>제안을 거절했어요.</p>':'';if(!presentation)body+=btn('offer','로컬 배정 체험');}
 else if(offer.status==='pending'){body+='<article><strong>'+people[other]+'</strong><p>응답 기한 '+new Date(offer.until).toLocaleString('ko-KR')+'</p></article>'+(offer.accept[id]?'<p>상대의 응답을 기다리고 있어요.</p>':btn('accept','수락')+btn('decline','거절'));}
 else body+=card('talk','매칭이 성사됐어요','채팅으로 이동');break;
 case 'groups':body=groupPage();break;
 case 'places':body='<h1>제휴 술집</h1><article><h2>연희 라운지</h2><p>신촌역 도보 3분 · 예시 매장</p>'+(state.paid[id]?'구독 회원 혜택 · 매장 협의 중':'구독 회원에게 제휴 혜택을 제공해요.')+'</article>';break;
 case 'me':body='<h1>마이페이지</h1><article><h2>'+people[id]+'</h2>'+(presentation?'<p>발표용 계정</p>':'<p>로컬 체험 프로필</p>'+btn('switch','다른 참여자로 전환'))+'</article>'+card('pass','연 멤버십',state.paid[id]?'구독 중 · 채팅권 '+state.tickets[id]+'개':'월 5,880원')+card('match','이번 달 매칭','무료 성사 사용 '+(state.usage[id][month()]||0)+'회');break;
 case 'pass':body='<h1>연 멤버십</h1><article><h2>월 5,880원</h2><p>무제한 매칭 · 얼굴상 재분석 · 제휴 혜택 · 만남 후 선택 결과 확인</p><p>구독 결제 시 채팅권 3개</p></article>'+(state.paid[id]?'<p>이용 중 · 채팅권 '+state.tickets[id]+'개</p>':btn('subscribe',presentation?'시연 구독 시작 · 결제 없음':'로컬 구독 체험 (무료)'));break;
 case 'alerts':body='<h1>알림</h1>'+(state.picks.every(Boolean)?card('signal','선택 결과가 도착했어요','결과 확인하기'):offer?.status==='pending'?card('match','새 소개팅 제안이 왔어요','24시간 안에 응답해 주세요.'):offer?card('match','매칭 상태가 업데이트됐어요','확인하기'):'<p>새로운 알림이 없어요.</p>');break;
 case 'chats':body='<h1>채팅</h1>'+(offer?.status==='confirmed'?card('talk',people[other],'소개팅 채팅'):'<p>매칭이 성사되면 채팅방이 열려요.</p>');break;
 case 'talk':case 'follow':
 if(offer?.status!=='confirmed'||(page==='follow'||state.met)&&!state.unlocked){body=card('signal','후속 채팅','결과와 채팅권 확인');break;}
 body='<h1>'+people[other]+' · 1:1 채팅</h1>'+(!state.met?card('calendar','공유 캘린더','가능한 날짜를 표시하세요.'):'')+state.messages.map(m=>'<p><b>'+people[m.from]+'</b> '+esc(m.text)+'</p>').join('')+'<form id="message"><input name="text" required maxlength="500" placeholder="메시지 입력" aria-label="메시지"><button class="action">전송</button></form>';break;
 case 'calendar':body='<h1>공유 캘린더</h1>';if(offer?.status!=='confirmed'){body+='<p>양쪽이 매칭을 수락하면 가능한 날짜를 선택할 수 있어요.</p>'+card('match','매칭 상태 확인','소개팅 제안 보기');break;}
 body+='<p>가능한 날짜를 눌러 선택하세요. 다시 누르면 해제돼요.</p>'+monthPicker(state.dates[id],common)+'<p>선택한 날짜 · '+(state.dates[id].join(', ')||'없음')+'</p>';
 if(finalDate)body+='<article>확정 일정 · '+finalDate+'</article>'+btn('met','로컬 체험 · 만남 종료');
 else if(common.length>1)body+='<p>모두 가능한 날짜에 투표하세요.</p>'+common.map(d=>btn('vote-'+d,d)).join('');
 else body+='<p>모두 가능한 날짜를 기다리고 있어요.</p>';break;
 case 'signal':body='<h1>만남 후 최종 선택</h1>';if(!state.met){body+='<p>만남이 끝나면 열려요.</p>';break;}
 if(!state.picks[id])body+=btn('pick',people[other]+' 선택')+btn('skip','선택하지 않기');
 else if(!state.picks.every(Boolean))body+='<p>선택을 제출했어요.</p>';
 else if(!state.paid[id])body+=card('pass','선택 결과가 도착했어요','멤버십으로 결과 확인');
 else body+=state.picks.every(p=>p==='yes')?'<p>매칭되었습니다!</p>':'<p>매칭 되지 않았습니다.</p>';
 if(state.unlocked)body+=card('follow','1:1 채팅','대화하기');else if(state.paid[id]&&state.picks.every(p=>p==='yes'))body+=(presentation?'<p>보유 채팅권 '+state.tickets[id]+'개</p>':'')+btn('unlock','채팅권 1개로 대화 열기');break;
 }
 app.dataset.page=page;
 app.innerHTML=body;
}
app.addEventListener('click',e=>{
 const monthButton=e.target.closest('[data-month]');
 if(monthButton){const base=visibleMonth||new Date();visibleMonth=new Date(base.getFullYear(),base.getMonth()+Number(monthButton.dataset.month),1);render();return;}
 const day=e.target.closest('[data-day]')?.dataset.day;
 if(day&&state.offer?.status==='confirmed'&&!state.met){const dates=state.dates[state.viewer];state.dates[state.viewer]=dates.includes(day)?dates.filter(value=>value!==day):[...dates,day].sort();state.votes=[null,null];save();render();return;}
 const a=e.target.closest('[data-action]')?.dataset.action;if(!a)return;
 if(presentation&&a.startsWith('demo-')){
  const step=presentation.transition(a);
  if(step){state=step.next;save();location.hash=step.route;render();}
  return;
 }
 const id=state.viewer,o=state.offer;render();
 if(a.startsWith('group-')){groupAction(a);save();render();return;}
 if(a==='switch'&&!presentation)state.viewer=1-id;
 if(a==='subscribe'&&!state.paid[id]){state.paid[id]=true;state.tickets[id]+=3;if(presentation&&state.met&&state.picks.every(Boolean))location.hash='signal';}
 if(a==='offer'&&(!o||['expired','declined'].includes(o.status))){if(state.usage.slice(0,2).some((u,i)=>!state.paid[i]&&u[month()]))return alert('이번 달 무료 성사 이용권을 사용했어요.');state.offer={status:'pending',until:Date.now()+86400000,accept:[false,false]};}
 if(a==='accept'&&o?.status==='pending'){o.accept[id]=true;if(o.accept.every(Boolean)){o.status='confirmed';state.usage.slice(0,2).forEach((u,i)=>{if(!state.paid[i])u[month()]=(u[month()]||0)+1;});}}
 if(a==='decline'&&o?.status==='pending')o.status='declined';
 if(a.startsWith('vote-'))state.votes[id]=a.slice(5);
 if(a==='met'){state.met=true;location.hash='signal';}
 if(state.met&&!state.picks[id]&&(a==='pick'||a==='skip'))state.picks[id]=a==='pick'?'yes':'no';
 if(a==='unlock'&&!state.unlocked&&state.paid[id]&&state.tickets[id]>0&&state.picks.every(p=>p==='yes')){state.tickets[id]--;state.unlocked=true;location.hash='follow';}
 save();render();
});
app.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.target);if(['groupSetup','joinGroup','groupDay','groupMessage','pairMessage','groupPlace'].includes(e.target.id)){groupAction(e.target.id,data);save();render();return;}if(e.target.id==='message'){const text=data.get('text').trim();if(text)state.messages.push({from:state.viewer,text});}if(e.target.id==='date'){const dates=state.dates[state.viewer],day=data.get('day');if(!dates.includes(day))dates.push(day);}save();render();});
window.addEventListener('hashchange',()=>{render();if(presentation)window.scrollTo(0,0);});
window.addEventListener('storage',e=>{if(e.storageArea===storage&&e.key===key&&e.newValue){state=JSON.parse(e.newValue);render();}});
render();

app.addEventListener('change',event=>{if(!presentation&&event.target.id==='groupViewer'){state.groupViewer=Number(event.target.value);save();render();}});
