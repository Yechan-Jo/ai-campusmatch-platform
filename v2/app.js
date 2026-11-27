const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const escapeText = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (route,title,detail='') => `<a class="card" href="#${route}"><strong>${title}</strong>${detail}</a>`;
const button = (action,title,secondary=false) => `<button type="button" class="button action ${secondary?'secondary':'primary'}" data-action="${action}">${title}</button>`;
const field = (title,name,value='',type='text') => `<label>${title}<span class="field"><input type="${type}" name="${name}" value="${escapeText(value)}" required></span></label>`;
const form = (action,fields,cta) => `<form class="form-stack" data-form="${action}">${fields}<button class="button primary">${cta}</button></form>`;
let state={me:null},busy=false;
let selectedDays=new Set();
const me=()=>state.me;
const navItems=[['home','홈','M3 10l9-7 9 7v11h-6v-7H9v7H3z'],['group','그룹','M15 21v-3a5 5 0 0 0-10 0v3 M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q7 4 0 8 M18 14q4 1 4 6'],['chat','채팅','M21 11a9 9 0 0 1-12 8L3 21l1-6a9 9 0 1 1 17-4z'],['me','마이','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 19a6 6 0 0 1 12 0']];
function showError(message){notice.className=message?'alert':'';notice.textContent=message;}
async function request(action,data={},next=''){
 if(busy)return;
 busy=true;
 try{
  const result=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action})});
  const value=await result.json();
  if(!result.ok)throw Error(value.error);
  if(['demo','login','signup','logout'].includes(action) && previewUrl){
   URL.revokeObjectURL(previewUrl);
   previewUrl='';
  }
  state=value;selectedDays=new Set(state.match?.days||[]);showError('');
  if(next)location.hash=next;
  render();
  return true;
 }catch(e){showError(e.message);notice.scrollIntoView();}finally{busy=false;}
}
function profile(){
 return intro('기본 프로필을<br>작성해 주세요','프로필을 저장하면 홈으로 이동해요.',me().name?'':'2 / 2')+
 form('profile',field('이름 / 닉네임','name',me().name)+field('대학교','school',me().school),'저장하고 홈으로');
}

function screen(page, mode){
 switch(page){
 case 'home':return home();
 case 'profile':return profile();
 case 'group':case 'solo':case 'campus':case 'meeting':return group(page);
 case 'join':return join();
 case 'calendar':case 'availability':return calendar(page==='availability');
 case 'location':case 'direct-place':return locationView(page);
 case 'chat':return chatList(mode);
 case 'room':return chat();
 case 'status':return matchPage();
 case 'alerts':return alerts();
 case 'places':return places();
 case 'venue':return venueDetail(mode);
 case 'pass':return membership();
 case 'manage':return groupManagement();
 case 'settings':return settings();
 case 'safety':case 'report':case 'block':case 'blocked':return safety(page);
 case 'me':return myPage();
 default:return home();
 }
}
const titles={
 signup:'회원가입 · 학교 인증',profile:'기본 프로필',group:'과팅 · 미팅',solo:'1:1 자동 매칭 신청',
 campus:'그룹 만들기',meeting:'그룹 만들기',join:'초대 코드로 참여',status:'매칭 결과',
 chat:'채팅',room:'채팅방',calendar:'공유 캘린더',availability:'공유 캘린더',
 location:'약속 장소 선택','direct-place':'직접 장소 정하기',places:'제휴 술집',venue:'제휴 매장 상세',
 alerts:'알림',pass:'구독 관리', terms:'이용약관',privacy:'개인정보 처리방침',
 manage:'내 그룹 관리',settings:'설정 · 계정',safety:'신고 · 차단',report:'사용자 신고',block:'사용자 차단',blocked:'차단 목록',
};
const backRoutes={signup:'login',profile:'me',join:'group',campus:'group',meeting:'group',
 chat:'home',room:'chat',calendar:'room',availability:'calendar',location:'calendar',
 'direct-place':'location',venue:'places',terms:'login',privacy:'login',pass:'me',manage:'me',settings:'me',
 safety:'me',report:'safety',block:'safety',blocked:'safety'};
let calendarMonth=new Date();
function routeTitle(page){
 const m=state.match;
 if(page==='group'&&state.group){
  if(!m)return state.group.size>1?'그룹 초대':'소개팅 매칭';
  return '매칭 상태';
 }
 if(page==='room'&&m)return m.total===2||m.open?'1:1 채팅':'그룹 채팅';
 if(page==='calendar'&&m?.date)return '일정 확정';
 if(page==='calendar'&&m?.poll)return '일정 투표';
 if(page==='status'&&m?.phase==='ended')return '만남 후 최종 선택';
 return titles[page];
}
function render(){
 const [requested, value]=(location.hash.slice(1)||'login').split('/');
 const current=me()||['login','signup','terms','privacy'].includes(requested)?requested:'login';
 const needsProfile=me()&&!me().name&&!['login','signup','terms','privacy'].includes(current);
 const page=needsProfile?'profile':current;
 const mode=[...matchingRoutes,'group'].includes(value)?value:'';
 const needsPrep=me()?.name&&matchingRoutes.includes(page)&&!state.match&&!readyToMatch();
 const view=needsPrep?'prepare':page;
 const setup=Object.hasOwn(setupTitles,view)&&Boolean(me()?.name);
 const hasNav=['home','me','chat','room'].includes(view);
 const header=document.querySelector('header');
 const title=setup?setupTitles[view]:routeTitle(view);
 const back=setup?setupBack(view,needsPrep?page:mode):backRoutes[view]||'home';
 document.querySelector('.screen').classList.toggle('login-screen',view==='login');
 header.hidden=!title;
 header.innerHTML=title?'<a class="icon-btn" href="#'+back+'" aria-label="뒤로">'+icon('back')+'</a><h1>'+title+'</h1><span class="appbar-right"></span>':'';
 const nav=document.querySelector('nav');
 nav.hidden=!hasNav;
 const active=view==='room'?'chat':view;
 nav.innerHTML=navItems.map(([r,n,d])=>`<a href="#${r}" ${active===r?'class="active" aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span>${n}</span></a>`).join('');
 app.className=hasNav?'with-nav':'';
 const content=view==='login'?login():view==='signup'?signup():['terms','privacy'].includes(view)?policy(view):
   setup?setupView(view,needsPrep?page:mode):screen(view,view==='venue'||view==='chat'?value||'':mode);
 app.innerHTML=['home','login','room','me'].includes(view)?content:'<div class="content">'+content+'</div>';
 fillCalendar();
 const list=document.querySelector('#message-list');
 if(list)list.scrollTop=list.scrollHeight;
}
app.addEventListener('submit',e=>{
 e.preventDefault();
 const action=e.target.dataset.form,fields=new FormData(e.target),data=Object.fromEntries(fields);
 if(action==='preferences'){
  for(const category of Object.keys(state.preferenceOptions))data[category]=fields.getAll(category);
  return request(action,data,setupBack('preferences',location.hash.split('/')[1]));
 }
 if(action==='analyze')data.consent=fields.has('consent');
 if(action==='days')data.days=[...selectedDays];
 if(action==='signup'&&data.password!==data.confirmation){showError('두 비밀번호가 일치해야 해요.');return;}
 if(action==='login')data.remember=fields.has('remember');
 request(action,data,({login:'home',signup:'profile',profile:'home',create:'group',join:'group',days:'calendar',place:'calendar',pick:'status',block:'blocked',unblock:'blocked',report:'safety'})[action])
  .then(ok=>{if(ok&&action==='report') showError('신고 사유를 로컬에 기록했어요.');});
});
app.addEventListener('click',e=>{
 const route=e.target.closest('[data-route]')?.dataset.route;
 if(route){location.hash=route;return;}
 const day=e.target.closest('[data-day]')?.dataset.day;
 if(day){
  if(selectedDays.has(day))selectedDays.delete(day);else selectedDays.add(day);
  fillCalendar();app.querySelector('[data-day="'+day+'"]')?.focus();return;
 }
 const month=e.target.closest('[data-month]')?.dataset.month;
 if(month){
  calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+Number(month),1);
  fillCalendar();app.querySelector('[data-month="'+month+'"]')?.focus();return;
 }
 const control=e.target.closest('[data-action]');
 const action=control?.dataset.action;
 if(!action)return;
 if(action==='password'){
  const input=control.parentElement.querySelector('input');
  input.type=input.type==='password'?'text':'password';
  control.setAttribute('aria-label',input.type==='password'?'비밀번호 표시':'비밀번호 숨기기');
  return;
 }
 if(action==='forgot'){showError('비밀번호 재설정은 이메일 연동 후 이용할 수 있어요.');return;}
 if(action==='copy-code'){
  navigator.clipboard.writeText(state.group.code).then(()=>{control.textContent='복사 완료';}).catch(()=>showError('초대 코드를 직접 복사해 주세요.'));
  return;
 }
 if(action==='partner')return request('place',{place:venues.find(([id])=>id===control.dataset.venue)[1]},'calendar');
 if(action==='sample-photo')return request('photo',{sample:true});
 if(action==='save-analysis')return request(action,{},setupBack('faces',location.hash.split('/')[1]));
 request(action,{},({demo:'home',logout:'login',accept:'status',end:'status',unlock:'room',leave:'home',poll:'calendar',subscribe:state.match?.ready?'status':'pass'})[action]);
});
app.addEventListener('change',async e=>{
 if(e.target.id!=='face-file')return;
 const file=e.target.files[0];
 if(!file)return;
 if(!['image/jpeg','image/png'].includes(file.type)||!file.size||file.size>10*1024*1024){
  showError('10MB 이하의 JPG 또는 PNG 사진을 선택해 주세요.');
  return;
 }
 const source=URL.createObjectURL(file);
 const image=new Image();
 image.src=source;
 try{await image.decode();}
 catch{URL.revokeObjectURL(source);showError('이 파일은 사진으로 열 수 없어요.');return;}
 if(await request('photo',{name:file.name})){
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  previewUrl=source;
  render();
 }else URL.revokeObjectURL(source);
});
app.addEventListener('input',e=>{
 if(e.target.id==='venue-search'){
  const query=e.target.value.trim().toLowerCase();
  app.querySelectorAll('[data-venue-name]').forEach(item=>{item.hidden=!item.dataset.venueName.toLowerCase().includes(query);});
  return;
 }
 if(!['ageMin','ageMax'].includes(e.target.name))return;
 const low=app.querySelector('#ageMin'), high=app.querySelector('#ageMax');
 if(Number(low.value)>Number(high.value)){
  if(e.target===low)high.value=low.value;
  else low.value=high.value;
 }
 for(const slider of [low,high]){
  app.querySelector('output[for="'+slider.id+'"]').textContent=slider.value+'세';
 }
});
window.addEventListener('hashchange',()=>{showError('');render();window.scrollTo(0,0);});
window.addEventListener('focus',()=>{
 const page=location.hash.slice(1).split('/')[0];
 if(['chat','room','status','alerts'].includes(page)&&!app.querySelector('input:focus'))request('view');
});
request('view');
