"""Run with python v2/server.py. Local-only development service."""
import datetime as dt
import hmac
import hashlib
import json
import os
from pathlib import Path
import secrets
import sqlite3
import threading
import time
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

WEB = Path(__file__).resolve().parent
DATA = Path(os.getenv("YEON_DB", str(Path.home() / "AppData/Local/YeonDev/service.db")))
KST = dt.timezone(dt.timedelta(hours=9))
DAY = 86400
PREFERENCE_OPTIONS = {
    "faces": ["강아지상", "고양이상", "여우상", "토끼상", "곰상", "사슴상"],
    "traits": ["다정한", "차분한", "유머있는", "활동적인", "외향적인", "책임감있는"],
    "mbti": ["INTJ", "INTP", "ENTJ", "ENTP", "INFJ", "INFP", "ENFJ", "ENFP",
             "ISTJ", "ISFJ", "ESTJ", "ESFJ", "ISTP", "ISFP", "ESTP", "ESFP"],
}


def now():
    return dt.datetime.now(KST)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def user(name="", school=""):
    return dict(name=name, school=school, faces=[], ideal="", weight=3, paid=False, tickets=0,
                usage={}, demo=False, bot=False, blocked=[], reports=[])


def matching_ready(person):
    # Earlier profiles saved the photo and preferred face as part of other steps.
    photo = person.get("photo", bool(person["faces"]))
    prefs = person.get("preferences")
    return bool(photo and person["faces"] and (prefs or person["ideal"]))


def preference_score(person, peer):
    prefs = person.get("preferences")
    if not prefs:
        return person["weight"] if person["ideal"] in peer["faces"] else 0
    score = 0
    values = {"faces": peer["faces"], "traits": peer.get("traits", []), "mbti": [peer.get("mbti")]}
    for key, actual in values.items():
        if set(prefs[key]).intersection(actual):
            score += prefs["weights"][key]
    if peer.get("age") and prefs["ageMin"] <= peer["age"] <= prefs["ageMax"]:
        score += prefs["weights"]["age"]
    return score


def submit(db, uid, action, data):
    users, groups, matches = db["users"], db["groups"], db["matches"]
    me = users.get(uid)
    def make_group(kind, size, members):
        code = secrets.token_hex(3).upper()
        groups[code] = dict(kind=kind, size=size, members=members, queued=False, rejected=[])
        return code

    if action == "demo":
        uid = secrets.token_hex(12)
        me = users[uid] = user("민지", "단국대학교")
        me.update(demo=True)
    elif action == "signup":
        email = str(data.get("email","")).strip().lower()
        password = str(data.get("password",""))
        require("@" in email and len(password)>=8, "이메일과 8자 이상의 비밀번호를 입력해 주세요.")
        require(email not in db["accounts"], "이미 가입한 이메일이에요.")
        uid = secrets.token_hex(12)
        salt = secrets.token_bytes(16)
        digest = hashlib.scrypt(password.encode(),salt=salt,n=16384,r=8,p=1)
        db["accounts"][email] = [uid,salt.hex(),digest.hex()]
        users[uid] = user()
    elif action == "login":
        record = db["accounts"].get(str(data.get("email","")).strip().lower())
        require(record and hmac.compare_digest(hashlib.scrypt(str(data.get("password","")).encode(),salt=bytes.fromhex(record[1]),n=16384,r=8,p=1).hex(),record[2]), "로그인 정보를 확인해 주세요.")
        uid = record[0]
    elif action == "logout":
        return None
    elif action != "view":
        require(me, "로그인해 주세요.")
        group = next((g for g in groups.values() if uid in g["members"]), None)
        match = next((m for m in reversed(matches) if uid in m["members"] and m["phase"] not in ("declined","cancelled")), None)
        if action == "profile":
            for k in ("name","school","ideal"):
                me[k] = str(data.get(k,me[k])).strip()[:60]
            me["weight"] = min(5,max(1,int(data.get("weight",me["weight"]))))
            require(me["name"] and me["school"], "이름과 학교를 입력해 주세요.")
        elif action == "subscribe":
            require(me["demo"], "현재 결제는 시연 계정에서 체험할 수 있어요.")
            if not me["paid"]:
                me.update(paid=True,tickets=me["tickets"]+3)
        elif action == "photo":
            require(not me["faces"] or me["paid"], "사진 변경 후 재분석은 구독 후 이용할 수 있어요.")
            sample = data.get("sample") is True
            require(not sample or me["demo"], "시연 계정에서 예시 사진을 등록할 수 있어요.")
            name = "시연용 얼굴 사진" if sample else str(data.get("name", "")).strip()[:120]
            require(name, "사진을 선택해 주세요.")
            me["photo"] = dict(sample=sample, name=name)
            me["analysisStale"] = True
            me.pop("pendingAnalysis", None)
        elif action == "analyze":
            require(me["demo"], "AI 분석 서버 연동을 준비하고 있어요.")
            require(not me["faces"] or me["paid"], "재분석은 구독 후 이용할 수 있어요.")
            require(me.get("photo") and data.get("consent") is True, "사진을 등록하고 분석에 동의해 주세요.")
            me["pendingAnalysis"] = ["강아지상", "고양이상"]
        elif action == "save-analysis":
            require(me.get("pendingAnalysis"), "분석을 먼저 시작해 주세요.")
            require(not me["faces"] or me["paid"], "재분석은 구독 후 이용할 수 있어요.")
            me["faces"] = me.pop("pendingAnalysis")
            me["analysisStale"] = False
        elif action == "preferences":
            prefs = {}
            for key, options in PREFERENCE_OPTIONS.items():
                chosen = data.get(key, [])
                require(isinstance(chosen, list) and all(v in options for v in chosen), "선호 항목을 확인해 주세요.")
                prefs[key] = list(dict.fromkeys(chosen))
            require(any(prefs.values()), "얼굴상, 성격, MBTI 중 하나 이상을 골라 주세요.")
            low, high = int(data["ageMin"]), int(data["ageMax"])
            require(18 <= low <= high <= 35, "나이 범위는 18~35세 사이로 선택해 주세요.")
            prefs.update(ageMin=low, ageMax=high, weights={key: min(5, max(1, int(data.get("weight-" + key, 3)))) for key in (*PREFERENCE_OPTIONS, "age")})
            me["preferences"] = prefs
        elif action == "create":
            kind,size=data["kind"],int(data["size"])
            require(not group and kind in ("소개팅","과팅","미팅") and (size==1 if kind=="소개팅" else size in (2,3,4)), "현재 그룹과 인원을 확인해 주세요.")
            make_group(kind,size,[uid])
        elif action == "join":
            target=groups.get(str(data["code"]).upper().strip())
            require(not group and target and len(target["members"])<target["size"] and not users[target["members"][0]]["demo"],"참여할 수 없는 코드예요.")
            require(me["school"] and me["school"]==users[target["members"][0]]["school"],"같은 학교의 그룹에 참여할 수 있어요.")
            target["members"].append(uid)
            target["queued"]=False
        elif action == "leave":
            require(group and not match,"진행 중인 매칭을 확인해 주세요.")
            group["members"].remove(uid)
            group["queued"]=False
            if not group["members"]:
                del groups[next(k for k,v in groups.items() if v is group)]
        elif action == "pause":
            require(group and group["members"][0] == uid and not match, "배정 전 그룹장만 일시 중지할 수 있어요.")
            group["queued"] = False
        elif action in ("report", "block", "unblock"):
            target = data.get("peer")
            if action == "unblock":
                require(target in me["blocked"], "차단한 사용자를 확인해 주세요.")
                me["blocked"].remove(target)
            else:
                require(match and target in match["members"] and target != uid, "현재 매칭 상대를 선택해 주세요.")
                if action == "block" and target not in me["blocked"]:
                    me["blocked"].append(target)
                if action == "report":
                    reason = str(data.get("reason", "")).strip()[:300]
                    require(reason, "신고 사유를 입력해 주세요.")
                    me["reports"].append(dict(peer=target, reason=reason, reportedAt=now().isoformat()))
        elif action == "queue":
            require(group and group["members"][0]==uid and not match,"그룹장만 신청할 수 있어요.")
            require(matching_ready(me), "사진 등록, 얼굴상 분석, 선호도 설정을 완료해 주세요.")
            if me["demo"] and not group["queued"]:
                def bot(name,school):
                    key=secrets.token_hex(12)
                    users[key]=user(name,school)
                    users[key].update(bot=True,demo=True,faces=["강아지상","사슴상"],ideal="강아지상",
                                      traits=["다정한","유머있는"],mbti="ENFP",age=23)
                    return key
                while len(group["members"])<group["size"]:
                    group["members"].append(bot(["유나","지수","하린"][len(group["members"])-1],me["school"]))
                school="서울대학교" if group["kind"]=="미팅" else me["school"]
                peer=make_group(group["kind"],group["size"],[bot(n,school) for n in ["서윤","준호","도윤","지민"][:group["size"]]])
                groups[peer]["queued"]=True
                groups[peer]["demoOwner"]=uid
            require(len(group["members"])==group["size"] and all(matching_ready(users[i]) for i in group["members"]),"모든 참여자의 얼굴상과 이상형 설정이 필요해요.")
            group["queued"]=True
            if me["demo"]:
                allocate(db,True)
        else:
            require(match, "진행 중인 매칭이 없어요.")
            m=match
            members=m["members"]
            captains=m["captains"]
            phase=m["phase"]
            peers=m["sides"][1 if uid in m["sides"][0] else 0]
            if action in ("accept","reject"):
                require(phase=="offer" and uid in captains and time.time()<m["until"],"응답 기한과 권한을 확인해 주세요.")
                if action=="reject":
                    decline(db,m)
                else:
                    m["accepted"][uid]=True
                    if all(m["accepted"].get(i) for i in captains):
                        month=now().strftime("%Y-%m")
                        require(all(users[i]["paid"] or not users[i]["usage"].get(month) for i in captains),"이번 달 무료 성사 횟수를 사용했어요.")
                        for i in captains:
                            if not users[i]["paid"]: users[i]["usage"][month]=1
                        m["phase"]="meeting"
            elif action=="days":
                require(phase=="meeting" and not m["date"],"일정이 이미 확정됐어요.")
                days=sorted({dt.date.fromisoformat(d).isoformat() for d in data["days"]})
                m["days"][uid]=days
                m["votes"]={}
                m["cancel"]=[]
                m["poll"]=False
                if len(m["days"])==len(members) and len(common(m))==1: m["date"]=common(m)[0]
            elif action in ("poll","vote","cancel"):
                dates=common(m)
                require(phase=="meeting" and not m["date"] and len(m["days"])==len(members),"전원 일정을 먼저 제출해 주세요.")
                if action=="cancel":
                    require(not dates and uid in captains and len(members)>2,"취소 조건을 확인해 주세요.")
                    m["cancel"]=list(set(m["cancel"]+[uid]+[i for i in captains if users[i]["bot"]]))
                    if len(m["cancel"])==2: m["phase"]="cancelled"
                elif action=="poll":
                    require(len(dates)>1,"공통 날짜가 두 개 이상 필요해요.")
                    m["poll"]=True
                else:
                    require(m["poll"] and data["day"] in dates,"후보 날짜를 골라 주세요.")
                    m["votes"][uid]=data["day"]
                    for i in members:
                        if users[i]["bot"]: m["votes"][i]=data["day"]
                    if len(m["votes"])==len(members):
                        scores={d:list(m["votes"].values()).count(d) for d in dates}
                        winners=[d for d in dates if scores[d]==max(scores.values())]
                        if len(winners)==1: m["date"]=winners[0]
            elif action=="place":
                require(phase=="meeting" and m["date"],"일정을 먼저 확정해 주세요.")
                m["place"]=str(data["place"]).strip()[:100]
            elif action=="end":
                require(phase=="meeting" and m["date"] and m["place"],"날짜와 장소를 먼저 확정해 주세요.")
                m["phase"]="ended"
            elif action=="pick":
                require(phase=="ended" and uid not in m["picks"] and data["peer"] in peers,"상대 한 명을 선택해 주세요.")
                m["picks"][uid]=data["peer"]
            elif action in ("unlock","send"):
                other=m["picks"].get(uid)
                pair=":".join(sorted([uid,other])) if other else ""
                if action=="unlock":
                    require(phase=="ended" and me["paid"] and len(m["picks"])==len(members) and m["picks"].get(other)==uid,"서로 선택한 상대만 가능해요.")
                    if pair not in m["rooms"]:
                        require(me["tickets"]>0,"채팅권이 필요해요.")
                        me["tickets"]-=1
                        m["rooms"][pair]=m["chat"] if len(members)==2 else []
                else:
                    room=m["chat"] if phase=="meeting" else m["rooms"].get(pair)
                    msg=str(data["text"]).strip()[:500]
                    require(room is not None and msg,"메시지를 보낼 수 없어요.")
                    room.append([me["name"],msg])
            else: raise ValueError("지원하지 않는 요청이에요.")
    return uid


def common(m):
    if len(m["days"])!=len(m["members"]): return []
    return sorted(set.intersection(*(set(d) for d in m["days"].values())))


def decline(db, match, *, timed_out=False):
    match["phase"] = "declined"
    for index, code in enumerate(match["groups"]):
        group = db["groups"][code]
        captain = match["captains"][index]
        group["queued"] = True
        group["rejected"].append(match["groups"][1 - index])
        if timed_out and not match["accepted"].get(captain):
            group["skipNextRound"] = True
            db["users"][captain]["skipNextRound"] = True


def allocate(db,demo):
    groups=db["groups"]
    users=db["users"]
    month=now().strftime("%Y-%m")
    # Consume the pending exclusion once per round, even if the side paused
    # or cancelled its application. Keep a snapshot for the whole batch.
    skipped_captains = {
        uid for uid, person in users.items()
        if person["demo"] == demo and person.pop("skipNextRound", False)
    }
    eligible = {}
    for code,g in groups.items():
        captain=g["members"][0]
        a=users[captain]
        if a["demo"] != demo:
            continue
        skip = g.pop("skipNextRound", False)
        if skip or captain in skipped_captains or not g["queued"]:
            continue
        if a["paid"] or not a["usage"].get(month):
            eligible[code] = g
    for code,g in eligible.items():
        if not g["queued"]: continue
        captain=g["members"][0]
        a=users[captain]
        candidates=[]
        for key,h in eligible.items():
            if key==code or not h["queued"] or key in g["rejected"] or (h["size"],h["kind"])!=(g["size"],g["kind"]): continue
            b=users[h["members"][0]]
            if demo and not (h.get("demoOwner")==captain or g.get("demoOwner")==h["members"][0]): continue
            if g["kind"]!="소개팅" and (a["school"]==b["school"])!=(g["kind"]=="과팅"): continue
            if any(y in users[x]["blocked"] or x in users[y]["blocked"]
                   for x in g["members"] for y in h["members"]): continue
            score=sum(preference_score(users[x], users[y]) for side,op in ((g,h),(h,g))
                      for x in side["members"] for y in op["members"])
            candidates.append((score,key))
        if not candidates: continue
        key=max(candidates)[1]
        h=groups[key]
        g["queued"]=h["queued"]=False
        members=g["members"]+h["members"]
        bots=[i for i in members if users[i]["bot"]]
        days=[(now().date()+dt.timedelta(days=n)).isoformat() for n in (1,2,3)]
        db["matches"].append(dict(groups=[code,key],members=members,sides=[g["members"][:],h["members"][:]],captains=[captain,h["members"][0]],phase="offer",until=time.time()+DAY,accepted={i:True for i in bots},days={i:days for i in bots},votes={},date="",place="",cancel=[],poll=False,chat=[],rooms={},picks={i:next(iter(g["members"] if i in h["members"] else h["members"])) for i in bots}))


def view(db,uid):
    if not uid: return {"me":None}
    me=db["users"][uid]
    result=dict(me=me,group=None,match=None,preferenceOptions=PREFERENCE_OPTIONS,
                blockedUsers=[[key,db["users"][key]["name"]] for key in me["blocked"] if key in db["users"]])
    for code,g in db["groups"].items():
        if uid in g["members"]:
            result["group"]=dict(code=code,kind=g["kind"],size=g["size"],count=len(g["members"]),
                                 queued=g["queued"],leader=g["members"][0]==uid,
                                 skipNextRound=bool(g.get("skipNextRound") or
                                                    db["users"][g["members"][0]].get("skipNextRound")),
                                 members=[db["users"][member]["name"] for member in g["members"]])
    for m in reversed(db["matches"]):
        if uid not in m["members"] or m["phase"]=="declined": continue
        others=m["sides"][1 if uid in m["sides"][0] else 0]
        other=m["picks"].get(uid)
        ready=len(m["picks"])==len(m["members"])
        mutual=ready and other and m["picks"].get(other)==uid
        room=m["rooms"].get(":".join(sorted([uid,other]))) if other else None
        result["match"]=dict(phase=m["phase"],captain=uid in m["captains"],accepted=m["accepted"].get(uid),until=m["until"],peers=[[i,db["users"][i]["name"]] for i in others],days=m["days"].get(uid,[]),counts={d:sum(d in ds for ds in m["days"].values()) for ds in m["days"].values() for d in ds},total=len(m["members"]),submitted=len(m["days"]),common=common(m),poll=m["poll"],date=m["date"],place=m["place"],cancel=uid in m["cancel"],picked=bool(other),ready=ready,result=bool(mutual) if me["paid"] and ready else None,open=room is not None,chat=m["chat"] if m["phase"]=="meeting" else room or [])
        break
    return result


def transact(token,action,data):
    with sqlite3.connect(DATA,timeout=10) as con:
        con.execute("BEGIN IMMEDIATE")
        row=con.execute("SELECT body FROM state WHERE id=1").fetchone()
        db=json.loads(row[0]) if row else dict(users={},groups={},accounts={},matches=[],sessions={},last="")
        for m in db["matches"]:
            if m["phase"]=="offer" and m["until"]<=time.time(): decline(db,m,timed_out=True)
        today=now().date().isoformat()
        if db["last"]!=today:
            allocate(db,False)
            db["last"]=today
        uid=submit(db,db["sessions"].get(token),action,data)
        if action in ("login","signup","demo","logout"):
            db["sessions"].pop(token,None)
            token=secrets.token_urlsafe(32) if uid else ""
            if uid: db["sessions"][token]=uid
        con.execute("REPLACE INTO state VALUES(1,?)",(json.dumps(db),))
        return token,view(db,uid)


class Handler(BaseHTTPRequestHandler):
    def send(self,status,body,kind,cookie=None,remember=False):
        self.send_response(status)
        self.send_header("Content-Type",kind)
        self.send_header("Cache-Control","no-store")
        if cookie is not None:
            lifetime = "; Max-Age=0" if not cookie else "; Max-Age=2592000" if remember else ""
            self.send_header("Set-Cookie","session="+cookie+"; HttpOnly; Path=/; SameSite=Strict"+lifetime)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        assets={"/":("index.html","text/html"),"/app.js":("app.js","text/javascript"),
                "/screens.js":("screens.js","text/javascript"),"/figma.css":("figma.css","text/css"),
                "/theme.css":("theme.css","text/css"),
                "/onboarding.js":("onboarding.js","text/javascript"),"/onboarding.css":("onboarding.css","text/css"),
                "/style.css":("../style.css","text/css"),"/campus.jpg":("../campus.jpg","image/jpeg"),
                "/sample-face.jpg":("sample-face.jpg","image/jpeg")}
        if self.path not in assets: return self.send_error(404)
        name,kind=assets[self.path]
        self.send(200,(WEB/name).read_bytes(),kind)

    def do_POST(self):
        try:
            require(self.path=="/api" and self.headers.get_content_type()=="application/json","잘못된 요청이에요.")
            size=int(self.headers.get("Content-Length",0))
            require(0<size<=32000,"입력 크기를 확인해 주세요.")
            body=json.loads(self.rfile.read(size))
            cookies=SimpleCookie(self.headers.get("Cookie",""))
            token,value=transact(cookies["session"].value if "session" in cookies else "",body["action"],body)
            auth = body["action"] in ("login","signup","demo","logout")
            self.send(200,json.dumps(value).encode(),"application/json",token if auth else None,
                      body["action"]=="login" and body.get("remember") is True)
        except (KeyError,ValueError,TypeError) as error:
            self.send(400,json.dumps(dict(error=str(error))).encode(),"application/json")


if __name__=="__main__":
    DATA.parent.mkdir(parents=True,exist_ok=True)
    with sqlite3.connect(DATA) as con:
        con.execute("CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,body TEXT)")
    def scheduler():
        while True:
            transact("","view",{})
            time.sleep(30)
    threading.Thread(target=scheduler,daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1",int(os.getenv("YEON_PORT","5180"))),Handler).serve_forever()
