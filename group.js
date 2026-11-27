// Local preview: participants operate the same meeting by switching demo profiles.
const groupNames=['민지','서윤','유나','지수','하린','준호','도윤','지민'];
function newGroupFlow(kind,size){
 const team=(side)=>({members:[],captain:null,code:crypto.randomUUID().slice(0,8).toUpperCase(),applied:false,accepted:false});
 return {kind,size,teams:[team(0),team(1)],phase:'forming',until:0,availability:{},votes:{},cancel:[],choices:{},pairs:{},chat:[],place:'',date:''};
}
function groupPage(){
 const g=state.group,id=state.groupViewer||0;
 let html='<h1>과팅 · 미팅</h1>';
 if(!presentation)html+='<p>로컬 체험 프로필 · '+groupNames[id]+'</p><label>참여자 전환 <select id="groupViewer">'+groupNames.map((n,i)=>'<option value="'+i+'" '+(i===id?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 if(presentation&&!g)return html+card('demo','3:3 공유 캘린더 시연','시연 메뉴에서 그룹 장면을 선택해 주세요.');
 if(!g)return html+'<form id="groupSetup"><label>모임 유형<select name="kind"><option>과팅</option><option>미팅</option></select></label><label>한쪽 인원<select name="size"><option>2</option><option selected>3</option><option>4</option></select></label><button class="action">그룹 만들기</button></form>';
 if(g.phase==='offer'&&Date.now()>=g.until){g.phase='waiting';g.teams.forEach(t=>t.accepted=false);g.excluded=true;save();}
 const team=g.teams.find(t=>t.members.includes(id)),opponent=g.teams.find(t=>t!==team);
 const all=g.teams.flatMap(t=>t.members), calendar=groupCalendar(g);
 html+='<p class="tag">'+g.kind+' · '+g.size+':'+g.size+'</p>';
 for(const [i,t] of g.teams.entries())html+='<article><strong>'+['첫 번째','두 번째'][i]+' 그룹</strong><p>'+t.members.map(n=>groupNames[n]+(n===t.captain?' (그룹장)':'')).join(', ')+'</p>'+(!presentation?'초대 코드 '+t.code:'')+'</article>';
 if(['forming','waiting','offer'].includes(g.phase)){
 if(!team)return html+'<form id="joinGroup"><label>초대 코드<input name="code" required></label><button class="action">그룹 참여</button></form>';
 html+=btn('group-leave','그룹 나가기');
 if(g.phase==='offer')return html+'<p>수락 기한 '+new Date(g.until).toLocaleString('ko-KR')+'</p>'+(team.captain===id&&!team.accepted?btn('group-accept','제안 수락')+btn('group-no','거절'):'그룹장 응답 대기');
 if(g.excluded)return html+'<p>다른 상대 그룹 배정 대기</p>';
 if(team.captain===id&&team.members.length===g.size&&!team.applied)html+=btn('group-apply','정기 매칭 신청');
 if(team.applied)html+='<p>정기 배정 대기 중</p>';
 if(g.teams.every(t=>t.applied))html+=btn('group-round','로컬 정기 회차 실행');
 return html;
 }
 if(!team)return html+'<p>이 모임의 참여자만 확인할 수 있어요.</p>';
 if(g.phase==='cancelled')return html+'<p>양쪽 그룹장이 만남을 취소했어요.</p>';
 if(g.phase==='meeting'){
 html+='<h2>그룹 채팅</h2>'+groupChat(g.chat,'groupMessage')+'<h2>공유 캘린더</h2>';
 if(!g.date&&!presentation)html+='<form id="groupDay"><label>가능한 날짜<input type="date" name="day" required></label><button class="action">추가</button></form>'+btn('group-submit','내 일정 제출');
 for(const [d,n] of Object.entries(calendar.counts))html+='<p>'+d+' · '+n+' / '+all.length+'명 가능</p>';
 if(calendar.ready&&!g.date&&calendar.common.length>1){html+='<p>공통 날짜 중 하나에 투표하세요.</p>'+calendar.common.map(d=>btn('group-vote-'+d,d)).join('');}
 if(calendar.ready&&!g.date&&!calendar.common.length&&id===team.captain)html+=(presentation&&g.cancel.includes(opponent.captain)?'<p>상대 그룹장이 취소에 동의했어요.</p>':'')+btn('group-cancel',g.cancel.includes(id)?'상대 그룹장 동의 대기':'공통 날짜 없음 · 취소 동의');
 if(g.date)html+='<article>확정 일정 '+g.date+'</article><form id="groupPlace"><label>약속 장소<input name="place" placeholder="직접 입력 또는 제휴 연희 라운지" required></label><button class="action">장소 공유</button></form><p>'+esc(g.place)+'</p>'+(!presentation?btn('group-end','로컬 체험 · 만남 종료'):'');
 return html;
 }
 html+='<h2>만남 후 최종 선택</h2>';
 if(!(id in g.choices))return html+opponent.members.map(other=>btn('group-pick-'+other,groupNames[other]+' 선택')).join('')+btn('group-pick-skip','선택하지 않기');
 if(!all.every(n=>n in g.choices))return html+'<p>결과를 기다리고 있어요.</p>';
 const other=g.choices[id],mutual=other!==null&&g.choices[other]===id,pair=g.pairs[[id,other].sort().join('-')];
 if(!state.paid?.[id])html+='<p>선택 결과가 도착했어요.</p>'+btn('group-pay','월 5,880원 · 무료 로컬 구독 체험');
 else html+='<p>'+(mutual?'매칭되었습니다!':'매칭 되지 않았습니다.')+'</p>';
 if(mutual&&pair)html+=groupChat(pair,'pairMessage');
 else if(mutual&&state.paid?.[id])html+=btn('group-unlock','채팅권 1개 사용 · 잔여 '+(state.tickets?.[id]||0)+'개');
 return html;
}
function groupChat(messages,form){
 return messages.map(m=>'<p><b>'+groupNames[m.id]+'</b> '+esc(m.text)+'</p>').join('')+'<form id="'+form+'"><input name="text" maxlength="500" required aria-label="메시지"><button class="action">전송</button></form>';
}
function groupCalendar(g){
 const all=g.teams.flatMap(t=>t.members),counts={};
 all.forEach(n=>(g.availability[n]||[]).forEach(d=>counts[d]=(counts[d]||0)+1));
 return {counts,ready:all.every(n=>g.submitted?.includes(n)),common:Object.keys(counts).filter(d=>counts[d]===all.length).sort()};
}
function groupAction(action,form){
 const id=state.groupViewer||0;
 if(action==='groupSetup'){if(state.group)return;state.group=newGroupFlow(form.get('kind'),Number(form.get('size')));state.group.teams[0].members=[id];state.group.teams[0].captain=id;return;}
 const g=state.group;if(!g)return;
 const team=g.teams.find(t=>t.members.includes(id)),all=g.teams.flatMap(t=>t.members);
 if(action==='joinGroup'&&!team&&['forming','waiting'].includes(g.phase)){const target=g.teams.find(t=>t.code===form.get('code').trim().toUpperCase());if(!target||target.members.length>=g.size)return alert('코드 또는 정원을 확인해 주세요.');target.members.push(id);target.captain??=id;target.applied=false;return;}
 if(!team)return;
 if(action==='group-leave'&&['forming','waiting','offer'].includes(g.phase)){team.members=team.members.filter(n=>n!==id);if(team.captain===id)team.captain=team.members[0]??null;team.applied=false;g.teams.forEach(t=>t.accepted=false);g.phase='forming';}
 if(action==='group-apply'&&id===team.captain&&team.members.length===g.size){team.applied=true;g.phase='waiting';}
 if(action==='group-round'&&g.phase==='waiting'&&!g.excluded&&g.teams.every(t=>t.applied)){g.phase='offer';g.until=Date.now()+86400000;}
 if(g.phase==='offer'&&team.captain===id){if(action==='group-no'||Date.now()>=g.until){g.phase='waiting';g.excluded=true;}else if(action==='group-accept'){team.accepted=true;if(g.teams.every(t=>t.accepted)){
 const captains=g.teams.map(t=>t.captain);
 if(captains.some(n=>!state.paid[n]&&state.usage[n]?.[month()])){team.accepted=false;return alert('그룹장의 이번 달 무료 성사 이용권을 사용했어요.');}
 for(const n of captains){state.usage[n]??={};if(!state.paid[n])state.usage[n][month()]=(state.usage[n][month()]||0)+1;}
 g.phase='meeting';
 }}}
 if(g.phase==='meeting'){
 if(action==='groupMessage'&&form.get('text').trim())g.chat.push({id,text:form.get('text').trim()});
 if(action==='groupDay'&&!g.date){const day=form.get('day');g.availability[id]??=[];if(!g.availability[id].includes(day))g.availability[id].push(day);g.submitted=(g.submitted||[]).filter(n=>n!==id);g.votes={};g.cancel=[];}
 if(action==='group-submit'&&!g.date){g.submitted??=[];if(!g.submitted.includes(id))g.submitted.push(id);}
 const c=groupCalendar(g);
 if(c.ready&&!g.date){if(c.common.length===1)g.date=c.common[0];else if(action.startsWith('group-vote-')&&c.common.includes(action.slice(11))){g.votes[id]=action.slice(11);if(all.every(n=>n in g.votes)){const sorted=c.common.map(d=>[d,Object.values(g.votes).filter(x=>x===d).length]).sort((a,b)=>b[1]-a[1]);if(sorted[0][1]>sorted[1][1])g.date=sorted[0][0];}}else if(action==='group-cancel'&&!c.common.length&&team.captain===id){if(!g.cancel.includes(id))g.cancel.push(id);if(g.cancel.length===2)g.phase='cancelled';}}
 if(g.date&&action==='groupPlace')g.place=form.get('place').trim();
 if(g.date&&action==='group-end')g.phase='ended';
 }
 if(g.phase==='ended'){const other=g.choices[id],key=[id,other].sort().join('-');
 if(action.startsWith('group-pick-')&&!(id in g.choices)){const choice=action.slice(11);if(choice==='skip')g.choices[id]=null;else if(g.teams.some(t=>t!==team&&t.members.includes(Number(choice))))g.choices[id]=Number(choice);}
 if(action==='group-pay'){state.paid??={};state.tickets??={};if(!state.paid[id]){state.paid[id]=true;state.tickets[id]=3;}}
 if(action==='group-unlock'&&all.every(n=>n in g.choices)&&Number.isInteger(other)&&g.choices[other]===id&&!g.pairs[key]&&state.tickets?.[id]>0){state.tickets[id]--;g.pairs[key]=[];}
 if(action==='pairMessage'&&g.pairs[key]&&form.get('text').trim())g.pairs[key].push({id,text:form.get('text').trim()});
 }
}
