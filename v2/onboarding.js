const matchingRoutes = ['solo', 'campus', 'meeting'];
const setupTitles = {
 prepare:'매칭 준비', photo:'얼굴 사진 등록', faces:'AI 얼굴상 분석', preferences:'이상형 · 선호도',
};
let previewUrl = '';

function hasPhoto(){
 return Boolean(me().photo || me().faces.length);
}

function hasPreferences(){
 return Boolean(me().preferences || me().ideal);
}

function readyToMatch(){
 return hasPhoto() && me().faces.length > 0 && hasPreferences();
}

function setupLink(page, mode){
 return mode ? page+'/'+mode : page;
}

function setupBack(page, mode){
 if(page==='prepare') return 'home';
 if(page==='photo' && !mode) return 'faces';
 return mode ? setupLink('prepare', mode) : 'me';
}

function preparation(mode){
 const steps=[
  ['photo','얼굴 사진 등록','좋은 첫인상을 위한 대표 사진',hasPhoto()],
  ['faces','AI 얼굴상 분석','나만의 분위기를 분석해요',me().faces.length>0],
  ['preferences','이상형 · 선호도','원하는 인연을 알려주세요',hasPreferences()],
 ];
 return `<div class="page-intro"><small class="eyebrow">MATCHING READY</small><h2>좋은 인연을 만나기 위한<br>마지막 준비예요</h2><p>필수 항목 3개를 완료하면 신청할 수 있어요.</p></div>
 <div class="checklist">${steps.map(([page,title,description,done],i)=>`<a href="#${setupLink(page,mode)}" class="check-item">
 <span class="check-state ${done?'done':''}">${done?'✓':i+1}</span><span><b>${title}</b><small>${description}</small></span><span class="step-end">${done?'완료':'›'}</span></a>`).join('')}
 <div class="check-item optional"><span class="check-state done">✓</span><span><b>성격 유형 검사</b><small>선택 항목 · 추후 제공</small></span></div></div>
 ${readyToMatch() ? '<a class="button primary" href="#'+(mode||'home')+'">매칭 신청 계속하기</a>' : '<button class="button incomplete" disabled>필수 항목을 완료해 주세요</button>'}`;
}

function facePhoto(mode){
 if(me().faces.length && !me().paid){
  return '<h2>등록한 얼굴 사진</h2>'+photoSummary()+link('pass','구독하고 사진 변경 및 재분석');
 }
 return `<div class="page-intro"><h2>나를 보여주는 얼굴 사진</h2><p>얼굴이 선명한 정면 사진을 등록해 주세요.</p></div>
 <label class="upload-box photo-upload">
  <span class="upload-symbol" aria-hidden="true">＋</span><b>얼굴 사진 선택</b><small>JPG, PNG · 최대 10MB</small>
  <input type="file" id="face-file" accept="image/jpeg,image/png">
 </label>${photoSummary()}
 ${me().demo ? button('sample-photo','시연용 사진 사용',true) : ''}
 ${hasPhoto() ? '<a class="button primary" href="#'+setupLink('faces',mode)+'">AI 얼굴상 분석으로 이동</a>' : ''}`;
}

function photoSummary(){
 const photo=me().photo;
 if(!photo) return '';
 const source = photoSource();
 return `<article class="registered-photo">${source?'<img src="'+source+'" alt="등록한 얼굴 사진 미리보기">':''}<span><b>${escapeText(photo.name)}</b><br><small>사진 등록 완료</small></span></article>`;
}

function photoSource(){
 return me().photo?.sample ? '/sample-face.jpg' : previewUrl;
}

function faceScores(faces){
 return `<div class="result-bars">${faces.map((face,i)=>{
  const score=i===0?78:22;
  return `<b>${escapeText(face)} <strong>${score}%</strong></b><div class="progress" role="meter" aria-label="${escapeText(face)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}"><i style="width:${score}%"></i></div>`;
 }).join('')}</div>`;
}

function analysis(mode){
 const {pendingAnalysis,faces,name,demo,paid}=me();
 if(pendingAnalysis || (faces.length && !me().analysisStale)){
  const values = pendingAnalysis || faces;
  const source = photoSource();
  return `<div class="page-intro"><small class="eyebrow">AI ANALYSIS</small><h2>${escapeText(name)}님의 분위기는<br><em>${escapeText(values[0])}</em>이에요</h2></div>
  <article class="analysis-card">${source?'<div class="photo-crop"><img src="'+source+'" alt="등록한 얼굴 사진 미리보기"></div>':''}${faceScores(values)}</article>
  <p class="notice">${demo?'시연용 분석 결과예요. ':''}사진 변경 후 재분석은 구독 후 가능해요.</p>
  ${pendingAnalysis?button('save-analysis','결과 저장'):''}
  ${faces.length && paid ? '<a class="button secondary" href="#'+setupLink('photo',mode)+'">사진 변경 및 재분석</a>' : ''}
  ${faces.length && !paid ? link('pass','재분석 구독 안내') : ''}`;
 }
 return `<div class="page-intro"><h2>사진 한 장으로<br>나의 분위기를 알아봐요</h2><p>정면 얼굴이 선명한 사진이 좋아요.</p></div>
 ${photoSummary()||link(setupLink('photo',mode),'얼굴 사진 등록','JPG, PNG · 최대 10MB')}
 ${hasPhoto()?analyzeForm():''}`;
}

function analyzeForm(){
 return form('analyze','<label class="check analysis-consent"><input type="checkbox" name="consent" value="yes" required>AI 분석 목적의 사진 이용에 동의해요</label>','AI 분석 시작');
}

function preferences(){
 const prefs=me().preferences;
 const categories={faces:'얼굴상 선호',traits:'성격 선호',mbti:'MBTI 선호'};
 const fields=Object.entries(categories).map(([key,title])=>{
  const active=prefs?.[key] ?? (key==='faces' && me().ideal?[me().ideal]:[]);
  return `<fieldset class="pref-section preference-section"><legend>${title}</legend><span class="multi-label">복수 선택</span><div class="chips">
  ${state.preferenceOptions[key].map(value=>`<label class="choice"><input type="checkbox" name="${key}" value="${value}" ${active.includes(value)?'checked':''}><span class="chip">${value}</span></label>`).join('')}
  </div>${importance(key,prefs)}</fieldset>`;
 }).join('');
 return form('preferences',fields+`<fieldset class="pref-section preference-section age-section"><legend>나이 범위</legend>
 <div class="range-values"><b><output for="ageMin">${prefs?.ageMin??20}세</output></b><span>부터</span><b><output for="ageMax">${prefs?.ageMax??27}세</output></b><span>까지</span></div>
 <div class="range dual-range">${ageSlider('ageMin','최소 나이',prefs?.ageMin??20)}${ageSlider('ageMax','최대 나이',prefs?.ageMax??27)}</div><div class="range-ends"><span>18세</span><span>35세</span></div>
 ${importance('age',prefs)}</fieldset>`,'선호도 저장');
}

function ageSlider(key,title,value){
 return `<input type="range" aria-label="${title}" name="${key}" id="${key}" min="18" max="35" value="${value}">`;
}

function importance(key,prefs){
 return `<label class="importance">중요도 <select name="weight-${key}">${[1,2,3,4,5].map(n=>`<option ${n===(prefs?.weights[key]??3)?'selected':''}>${n}</option>`).join('')}</select></label>`;
}

function setupView(page,mode){
 if(page==='prepare') return preparation(mode);
 if(page==='photo') return facePhoto(mode);
 if(page==='preferences') return preferences();
 return analysis(mode);
}

function myPage(){
 const {name,school,faces,preferences,ideal,paid,tickets}=me();
 const tags=preferences?[...preferences.faces,...preferences.traits,...preferences.mbti]:ideal?[ideal]:[];
 const source=photoSource();
 return `<div class="mypage-head"><h1>마이페이지</h1><a class="icon-btn" href="#alerts" aria-label="알림">${icon('bell')}</a><div class="profile-head">${avatar(name,'xl')}<span><h2>${escapeText(name)}</h2><p>${escapeText(school)}</p></span></div><a class="button secondary" href="#profile">프로필 수정</a></div><div class="content my-sections">
 <section class="my-section">${section('AI 얼굴상 분석')}
 ${faces.length?`<div class="profile-analysis">${source?'<img src="'+source+'" alt="등록한 얼굴 사진 미리보기">':''}${faceScores(faces)}</div>`:'<p>아직 저장된 분석 결과가 없어요.</p>'}
 <a class="button secondary" href="#faces">${faces.length?'얼굴상 분석 결과 보기':'AI 얼굴상 분석 시작'}</a></section>
 <section class="my-section">${section('내 이상형 및 선호도')}
 ${tags.length?'<div class="chips">'+tags.map(v=>'<span class="chip selected">'+escapeText(v)+'</span>').join('')+'</div>':'<p>아직 저장된 선호도가 없어요.</p>'}
 ${preferences?'<p>선호 나이 · '+preferences.ageMin+'세 ~ '+preferences.ageMax+'세</p>':''}
 <a class="button secondary" href="#preferences">선호도 바로 수정</a></section>
 ${section('현재 매칭 상태')}${info('status','매칭 상태','신청 및 제안 확인','heart')}
 ${section('내 그룹')}${info('manage','그룹 관리','초대 코드와 구성원 확인','people')}
 ${section('구독 및 이용 상태')}${info('pass','연 멤버십',paid?'채팅권 '+tickets+'개':'월 5,880원','spark')}
 ${section('기타 관리')}${info('alerts','알림','새로운 매칭과 일정 소식','bell')}${info('safety','신고 및 차단','안전한 만남을 위한 이용 관리','shield')}${info('settings','계정 설정','프로필과 계정 관리','user')}${button('logout','로그아웃',true)}</div>`;
}
