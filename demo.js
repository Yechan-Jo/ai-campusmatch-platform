function createPresentation(initialState) {
  const dayInSeoul = daysFromNow => {
    const date = new Date(Date.now() + daysFromNow * 86400000);
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(date);
  };

  const scenes = {
    offer: { route: 'alerts', title: '소개팅 제안', description: '알림을 열고 제안을 수락해 매칭을 성사시켜요.' },
    expired: { route: 'match', title: '24시간 응답 기한', description: '하루 동안 응답하지 않은 제안의 종료 상태를 보여줘요.' },
    calendar: { route: 'groups', title: '3:3 공유 캘린더', description: '6명이 가능한 날짜 중 하나에 투표해 일정을 확정해요.' },
    cancel: { route: 'groups', title: '공통 일정이 없을 때', description: '양쪽 그룹장 동의로 약속을 취소해요.' },
    choice: { route: 'signal', title: '만남 후 최종 선택', description: '무료 선택부터 구독 후 결과 확인, 채팅방 열기까지 이어져요.' },
  };

  function groupMeeting(hasCommonDates) {
    const first = dayInSeoul(7);
    const second = dayInSeoul(8);
    const group = newGroupFlow('과팅', 3);
    [group.teams[0].members, group.teams[1].members] = [[0, 1, 2], [3, 4, 5]];
    group.teams[0].captain = 0;
    group.teams[1].captain = 3;
    group.phase = 'meeting';
    group.submitted = [0, 1, 2, 3, 4, 5];
    group.chat = [{ id: 3, text: '이번 주에 다 같이 만날 날짜를 골라봐요!' }];
    for (const member of group.submitted) {
      group.availability[member] = hasCommonDates ? [first, second] : [member < 3 ? first : second];
    }
    if (hasCommonDates) {
      group.votes = { 1: first, 2: first, 3: first, 4: first, 5: second };
    } else {
      group.cancel = [3];
    }
    return group;
  }

  function start(scene) {
    const next = initialState();
    next.presentationStarted = true;
    if (scene === 'offer' || scene === 'expired') {
      const until = Date.now() + (scene === 'expired' ? -1000 : 86400000);
      next.offer = { status: 'pending', until, accept: [false, scene === 'offer'] };
    }
    if (scene === 'calendar' || scene === 'cancel') next.group = groupMeeting(scene === 'calendar');
    if (scene === 'choice') {
      next.offer = { status: 'confirmed', accept: [true, true] };
      next.met = true;
      next.picks = [false, 'yes'];
    }
    return next;
  }

  function menu(started) {
    if (!started) {
      return '<section class="welcome"><span class="mark" aria-hidden="true"></span><strong>연</strong><h1>우리의 인연이<br>시작되는 순간</h1><p>AI가 취향을 이해하고, 꼭 맞는 인연을 연결해요.</p></section><article class="account"><b>민지</b><span>발표용 계정</span></article>' +
        btn('demo-start', '시연 계정으로 시작');
    }
    const buttons = Object.entries(scenes).map(([id, scene]) =>
      '<button type="button" class="card scene" data-action="demo-' + id +
      '"><strong>' + scene.title + '</strong><span>' + scene.description + '</span></button>'
    ).join('');
    return '<h1>시연 메뉴</h1><p class="muted">민지 · 보여줄 장면을 선택하면 해당 장면의 예시 데이터가 새로 준비돼요.</p>' +
      buttons + btn('demo-reset', '시연 처음으로');
  }

  function transition(action) {
    const scene = action.slice(5);
    if (scene === 'reset') return { next: initialState(), route: 'demo' };
    if (scene === 'start') return { next: start('offer'), route: 'home' };
    if (Object.hasOwn(scenes, scene)) return { next: start(scene), route: scenes[scene].route };
    return null;
  }

  return { menu, transition };
}
