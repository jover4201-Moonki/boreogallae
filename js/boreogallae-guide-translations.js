
/* ============================================================================
   boreogallae-guide-translations.js — 보러갈래 "하위 안내" 번역 사전·조회
   ----------------------------------------------------------------------------
   목적:
   - 앱의 행사 상세/안내 카드에 들어가는 "안내 문장"(summary, steps, scheduleNote,
     conditions, unknownNote, resultNote, sourceNote, sources label, 방송 안내 등)을
     한국어 원문에서 ja / zh-CN / en 으로 번역합니다.
   - 단순 exact-match 사전만으로는 커버되지 않는 "장소명이 들어간 동일 템플릿"
     문장을 슬롯(placeholder) 기반 템플릿으로 번역합니다. 장소명·작품명·프로그램명·
     고유명사·날짜·숫자·연령·URL 은 그대로 보존합니다.

   안전 원칙:
   - 외부 통신/원격 번역/폰트/CDN/의존성이 전혀 없습니다(순수 로컬, 자체 포함).
   - 원문에 없는 사실을 만들지 않습니다. 미확인은 미확인으로 번역합니다.
   - 숫자·연령·날짜·시각·URL·고유명사(작품/출연자/프로그램/공연장/기업)는 보존합니다.
   - 국내/해외 시각 환산을 새로 추정하지 않습니다.

   노출 API:
   - window.BoreogallaeGuideTranslations.translate(text, locale)
       locale: "ja" | "zh-CN" | "en" → 번역 문자열, 커버 안 되면 null
       locale: "all"                → { ja, "zh-CN", en } (커버 안 된 언어는 null)
   - window.BoreogallaeGuideTranslations.has(text) → boolean
   ============================================================================ */
(function () {
  "use strict";

  var LOCALES = ["ja", "zh-CN", "en"];
  function li(locale) {
    var i = LOCALES.indexOf(locale);
    return i < 0 ? -1 : i;
  }

  // ==========================================================================
  // 1. EXACT 사전 — 한국어 원문 → [ja, zh-CN, en]
  //    실제 자료(updates.js 626건 감사 결과)에서 그대로 확인된 문장만 넣습니다.
  // ==========================================================================
  var EXACT = {
    "일부 회차 취소": ["一部公演中止", "部分场次取消", "Some performances canceled"],
    "12월 6~16일 공연 취소 · 12월 17일 이후 재개 미정": ["12月6〜16日の公演は中止 · 12月17日以降の再開は未定", "12月6日至16日演出取消 · 12月17日起能否复演待定", "Dec 6–16 canceled · Resumption from Dec 17 pending"],
    "12월 17일 이후 재개 여부는 12월 10일까지 안내 예정입니다. 취소 회차의 환불 절차는 국립극단 공지에서 확인할 수 있습니다.": ["12月17日以降の再開については、12月10日までに案内される予定です。中止公演の払い戻しは国立劇団のお知らせをご確認ください。", "12月17日起能否复演，预计于12月10日前公布。取消场次的退款流程请参阅韩国国立剧团公告。", "An update on performances from December 17 is expected by December 10. See the National Theater Company of Korea’s notice for refunds."],
    "공연 취소·환불 공지": ["公演中止・払い戻しのお知らせ", "演出取消及退款公告", "Cancellation and refund notice"],
    "주최 측 공연 안내": ["主催者の公演案内", "主办方演出详情", "Organizer’s performance details"],"관람 정보": ["観覧情報", "观演信息", "Visitor information"], "최근 공시 보기": ["最近の開示を見る", "查看近期公告", "View recent disclosures"], "조건에 맞는 행사가 없습니다.": ["条件に合うイベントがありません。", "没有符合条件的活动。", "No matching events."], "조건에 맞는 공시가 없습니다.": ["条件に合う開示がありません。", "没有符合条件的公告。", "No matching disclosures."], "조건에 맞는 방청 회차가 없습니다.": ["条件に合う観覧回がありません。", "没有符合条件的观众场次。", "No matching audience sessions."], "조건에 맞는 신청 안내가 없습니다.": ["条件に合う申込案内がありません。", "没有符合条件的申请信息。", "No matching application information."], "예매처 이용과 준비 메모": ["予約サイトと準備メモ", "购票网站与准备备忘", "Booking sites and prep notes"], "제목을 누르면 신청 안내로 이동합니다.": ["タイトルを選ぶと申込案内が開きます。", "选择标题即可打开申请指南。", "Select a title to open its application guide."], "공연명, 출연자, 회사명, 종목코드 또는 날짜를 입력하세요.": ["公演名、出演者、会社名、銘柄コード、日付で検索できます。", "请输入演出名称、演出人员、公司名称、股票代码或日期。", "Enter a show, performer, company, stock code, or date."], "공식 예매·방청 링크는 새 탭에서 열립니다.": ["公式予約・観覧リンクは新しいタブで開きます。", "官方售票和观众申请链接会在新标签页中打开。", "Official booking and audience links open in a new tab."], "개인 준비 메모는 새로고침하면 초기화됩니다.": ["個人メモは再読み込みするとリセットされます。", "刷新页面会清空个人准备备忘。", "Personal notes reset when you refresh."], "네이버 예약": ["NAVER予約", "NAVER预约", "Naver Booking"], "네이버 공연 정보": ["NAVER公演情報", "NAVER演出信息", "Performance details on Naver"], "NOL 티켓": ["NOLチケット", "NOL票务", "NOL Ticket"], "NOL 티켓 · 판매 종료": ["NOLチケット · 販売終了", "NOL票务 · 已停售", "NOL Ticket · Sales ended"], "NOL 티켓 · 1회차 판매 종료": ["NOLチケット · 第1回販売終了", "NOL票务 · 第一场已停售", "NOL Ticket · First performance sales ended"], "NOL 티켓 · 2회차 판매 종료": ["NOLチケット · 第2回販売終了", "NOL票务 · 第二场已停售", "NOL Ticket · Second performance sales ended"], "충청남도 공식 공연 일정": ["忠清南道公式公演日程", "忠清南道官方演出日程", "Chungcheongnam-do official schedule"], "1회차": ["第1回", "第一场", "First performance"], "2회차": ["第2回", "第二场", "Second performance"], "NOL 티켓 · 판매 취소": ["NOLチケット · 販売中止", "NOL票务 · 停止销售", "NOL Ticket · Sales canceled"], "네이버 예약 · 공연 연기 공지": ["NAVER予約 · 公演延期のお知らせ", "NAVER预约 · 演出延期公告", "Naver Booking · Postponement notice"], "네이버 예약 · 연극제 공통 페이지": ["NAVER予約 · 演劇祭の共通ページ", "NAVER预约 · 戏剧节统一页面", "Naver Booking · Theatre festival page"], "타임티켓 예매": ["TimeTicketで予約", "TimeTicket购票", "Book on TimeTicket"], "공연 연기 · 새 일정 미정": ["公演延期 · 新日程未定", "演出延期 · 新日期待定", "Postponed · New date pending"], "기존 12월 4~6일 공연은 연기됐으며, 기존 예약은 일괄 취소됩니다.": ["12月4〜6日の公演は延期され、予約は一括で取り消されます。", "原定12月4日至6日的演出延期，原有预约将统一取消。", "The December 4–6 performances were postponed. Existing bookings will be canceled."],
    "미확인": ["未確認","待确认","Unconfirmed"],
    "예정": ["開催予定","即将举行","Upcoming"],
    "진행중": ["開催中","进行中","Ongoing"],
    // ---- 1-A. summary (안내 요약) ----
    "팬클럽 선예매 인증은 11월 16일 23:59까지, 팬클럽 선예매는 11월 17일 20:00, 일반 예매는 11월 18일 20:00에 시작합니다. 공연은 12월 19~20일 예정입니다. 모두 한국 시각입니다.": [
      "ファンクラブ先行予約の認証は11月16日23:59まで、ファンクラブ先行予約は11月17日20:00、一般予約は11月18日20:00に開始します。公演は12月19~20日予定です。すべて韓国時間です。",
      "粉丝俱乐部预售认证截至11月16日23:59，粉丝俱乐部预售于11月17日20:00开始，普通购票于11月18日20:00开始。演出预计于12月19~20日举行。均为韩国时间。",
      "Fan club pre-sale verification runs until Nov 16 23:59; fan club pre-sale opens Nov 17 20:00 and general booking Nov 18 20:00. The show is scheduled for Dec 19–20. All times are Korean time."],
    "네이버 공연 상세의 '기간'에 '오픈런'이 명시되어 있고, 정확한 시작일을 2026-11-20에 확인했습니다. 2026-11-21 라이브 목록에도 표시되나 상세 기간 필드는 이번 재확인에서 파싱되지 않아 11/20 기준값을 사용합니다.": [
      "NAVER公演詳細の「期間」に「オープンラン」が明記されており、正確な開始日を2026-11-20に確認しました。2026-11-21のライブリストにも表示されますが、詳細期間フィールドは今回の再確認で解析されなかったため11/20の基準値を使用します。",
      "NAVER演出详情的“期间”中标注了“长期公演”，并于2026-11-20确认了准确的开始日。虽在2026-11-21的实时列表也有显示，但详情期间字段在本次复核中未能解析，故采用11/20的基准值。",
      "The NAVER show detail's 'period' states 'open run,' and the exact start date was confirmed as 2026-11-20. It also appears in the 2026-11-21 live list, but the detail period field did not parse in this recheck, so the 11/20 baseline is used."],
    "공식 개별 상품의 제목·공연 종류·공연 기간·극장을 독립 대조했습니다. 원문 게시일은 미확인입니다. 출연진 중 특정 인물을 대표 가수로 지정하지 않았습니다. 공식 예매처의 토·일 정규 상연 시간과 정가를 확인했습니다. 날짜별 예외는 예매처에서 확인하세요.": [
      "公式の個別商品のタイトル・公演種類・公演期間・劇場を独立照合しました。原文の掲載日は未確認です。出演者の中から特定の人物を代表歌手に指定していません。公式予約サイトの土・日の正規上演時間と定価を確認しました。日付別の例外は予約サイトで確認してください。",
      "已独立核对官方个别商品的标题·演出类型·公演期间·剧场。原文发布日期未确认。未将出演者中的特定人物指定为代表歌手。已确认官方购票平台周六·周日的常规上演时间和定价。按日期的例外请在购票平台确认。",
      "Independently cross-checked the official listing's title, show type, run period, and theater. The source posting date is unconfirmed. No specific person was designated as the representative artist. Confirmed the official site's regular Sat/Sun showtimes and list prices. Check the ticketing site for per-date exceptions."],
    "공식 개별 상품의 제목·공연 종류·공연 기간·극장을 독립 대조했습니다. 원문 게시일은 미확인입니다. 출연진 중 특정 인물을 대표 가수로 지정하지 않았습니다. 공식 예매처의 날짜별 회차와 정가를 확인했습니다.": [
      "公式の個別商品のタイトル・公演種類・公演期間・劇場を独立照合しました。原文の掲載日は未確認です。出演者の中から特定の人物を代表歌手に指定していません。公式予約サイトの日付別回と定価を確認しました。",
      "已独立核对官方个别商品的标题·演出类型·公演期间·剧场。原文发布日期未确认。未将出演者中的特定人物指定为代表歌手。已确认官方购票平台的按日期场次和定价。",
      "Independently cross-checked the official listing's title, show type, run period, and theater. The source posting date is unconfirmed. No specific person was designated as the representative artist. Confirmed the official site's per-date sessions and list prices."],
    "네이버 연극 목록과 개별 상세 카드에서 공연 기간(2026-12-17~12-20)·장소(북촌창우극장)를 확인했습니다. 공식 목록에 포스터가 없어 포스터는 넣지 않았습니다.": [
      "NAVER演劇リストと個別詳細カードで公演期間(2026-12-17~12-20)・会場(プクチョン・チャンウ劇場)を確認しました。公式リストにポスターがないため、ポスターは入れていません。",
      "已在NAVER话剧列表和个别详情卡片确认公演期间(2026-12-17~12-20)·地点(北村昌祐剧场)。因官方列表没有海报，故未添加海报。",
      "Confirmed the run period (2026-12-17~12-20) and venue (Bukchon Changwoo Theater) in the NAVER play list and its individual detail card. No poster was added as the official list had none."],
    "공식 원문에서 행사 일정과 장소를 확인했습니다. 예매 가능 여부·잔여석·입장 조건은 공식 예매처에서 확인하세요.": [
      "ファンクラブ先行予約の認証は11月16日23:59まで、ファンクラブ先行予約は11月17日20:00、一般予約は11月18日20:00に開始します。公演は12月19~20日予定です。すべて韓国時間です。",
      "粉丝俱乐部预售认证截至11月16日23:59，粉丝俱乐部预售于11月17日20:00开始，普通购票于11月18日20:00开始。演出预计于12月19~20日举行。均为韩国时间。",
      "Fan club pre-sale verification runs until Nov 16 23:59; fan club pre-sale opens Nov 17 20:00 and general booking Nov 18 20:00. The show is scheduled for Dec 19–20. All times are Korean time."],
    "공식 원문에서 행사 일정과 장소를 확인했습니다. 예매 가능 여부·잔여석·입장 조건은 공식 예매처에서 확인하세요.": [
      "公式原文で公演日程と会場を確認しました。予約可否・残席・入場条件は公式チケットサイトで確認してください。",
      "已在官方原文确认活动日程和地点。购票可否、剩余座位、入场条件请在官方购票平台确认。",
      "We confirmed the schedule and venue from the official source. Check ticket availability, remaining seats, and entry conditions on the official ticketing site."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 콘서트입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたコンサートです。",
      "已在官方购票平台(NOL)的个别原文中确认日期时间和地点的演唱会。",
      "A concert whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 팬미팅입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたファンミーティングです。",
      "已在官方购票平台(NOL)的个别原文中确认日期时间和地点的粉丝见面会。",
      "A fan meeting whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 공연입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認された公演です。",
      "已在官方购票平台(NOL)的个别原文中确认日期时间和地点的演出。",
      "A show whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 팬콘서트입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたファンコンサートです。",
      "已在官方购票平台(NOL)的个别原文中确认日期时间和地点的粉丝演唱会。",
      "A fan concert whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 페스티벌입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたフェスティバルです。",
      "已在官方购票平台(NOL)的个别原文中确认日期时间和地点的音乐节。",
      "A festival whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처 개별 상품 원문에서 행사 일정과 예매 오픈을 확인했습니다.": [
      "公式予約サイトの個別商品原文でイベント日程と予約開始を確認しました。",
      "已在官方购票平台的个别商品原文中确认活动日程和开票时间。",
      "We confirmed the event schedule and ticket-open time from the individual official listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 내한공연입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認された来韓公演です。",
      "已在官方购票平台(NOL)的个别原文确认日期时间和地点的来韩演出。",
      "A Korea-visit concert whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 단독 콘서트입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認された単独コンサートです。",
      "已在官方购票平台(NOL)的个别原文确认日期时间和地点的单独演唱会。",
      "A solo concert whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 팬 콘서트입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたファンコンサートです。",
      "已在官方购票平台(NOL)的个别原文确认日期时间和地点的粉丝演唱会。",
      "A fan concert whose date, time, and venue were confirmed from the individual official NOL listing."],
    "공식 예매처(NOL) 개별 원문에서 일시·장소가 확인된 콘서트입니다. 아직 예매가 시작되지 않은 예정 행사입니다.": [
      "公式予約サイト(NOL)の個別原文で日時・会場が確認されたコンサートです。まだ予約が始まっていない予定行事です。",
      "已在官方购票平台(NOL)的个别原文确认日期时间和地点的演唱会。为尚未开始购票的预计活动。",
      "A concert whose date, time, and venue were confirmed from the individual official NOL listing. It is an upcoming event whose booking has not yet started."],
    "정해인 2027 팬미팅 투어의 서울 회차입니다. 원문에 날짜(3월 20~21일)만 확인되며 상세 일정·장소·예매는 추후 공지 예정입니다. 아직 신청·예매 가능한 안내가 아닙니다.": [
      "チョン・ヘイン2027ファンミーティングツアーのソウル回です。原文では日付(3月20~21日)のみ確認され、詳細日程・会場・予約は後日告知予定です。まだ申込・予約可能な案内ではありません。",
      "郑海仁2027粉丝见面会巡演的首尔场次。原文仅确认了日期（3月20~21日），详细日程·地点·购票将日后公告。目前尚非可申请·购票的说明。",
      "The Seoul stop of the 2027 Jung Hae In fan meeting tour. Only the dates (Mar 20–21) are confirmed in the source; detailed schedule, venue, and ticketing will be announced later. This is not yet an application/booking notice."],
    "정해인 2027 팬미팅 투어의 마닐라 회차입니다. 원문에 일시·장소·티켓 오픈이 확인됩니다. 아직 예매가 시작되지 않은 예정 행사입니다.": [
      "チョン・ヘイン2027ファンミーティングツアーのマニラ回です。原文で日時・会場・チケットオープンが確認されます。まだ予約が始まっていない予定行事です。",
      "郑海仁2027粉丝见面会巡演的马尼拉场次。原文确认了日期时间·地点·开票。为尚未开始购票的预计活动。",
      "The Manila stop of the 2027 Jung Hae In fan meeting tour. The date/time, venue, and ticket open are confirmed in the source. It is an upcoming event whose booking has not yet started."],
    "FTISLAND 마카오 콘서트입니다. 공식 소속사 공지에서 일시·장소·티켓 오픈이 확인됩니다. 아직 예매가 시작되지 않은 예정 공연입니다.": [
      "FTISLANDマカオコンサートです。公式所属事務所の告知で日時・会場・チケットオープンが確認されます。まだ予約が始まっていない予定公演です。",
      "FTISLAND澳门演唱会。官方所属公司公告确认了日期时间·地点·开票。为尚未开始购票的预计演出。",
      "The FTISLAND Macau concert. The date/time, venue, and ticket open are confirmed in the official agency notice. It is an upcoming show whose booking has not yet started."],
    "강동아트센터 대극장 한강에서 진행하는 뮤지컬입니다. 예매 가능 여부와 잔여석은 공식 예매처에서 회차별로 확인하세요.": [
      "カンドンアートセンター大劇場ハンガンで上演するミュージカルです。予約可否と残席は公式予約サイトで回別に確認してください。",
      "在江东艺术中心大剧场汉江上演的音乐剧。购票可否与剩余座位请在官方购票平台按场次确认。",
      "A musical at Gangdong Arts Center Grand Theater Hangang. Check availability and remaining seats per session on the official ticketing site."],
    "광림아트센터 BBCH홀에서 진행하는 뮤지컬입니다. 예매 가능 여부와 잔여석은 공식 예매처에서 회차별로 확인하세요.": [
      "クァンリムアートセンターBBCHホールで上演するミュージカルです。予約可否と残席は公式予約サイトで回別に確認してください。",
      "在光林艺术中心BBCH厅上演的音乐剧。购票可否与剩余座位请在官方购票平台按场次确认。",
      "A musical at Gwanglim Art Center BBCH Hall. Check availability and remaining seats per session on the official ticketing site."],
    "LG아트센터 서울 LG SIGNATURE 홀에서 진행하는 뮤지컬입니다. 회차별 예매 상태와 입장 안내는 공식 페이지에서 확인하세요.": [
      "LGアートセンターソウルLG SIGNATUREホールで上演するミュージカルです。回別の予約状態と入場案内は公式ページで確認してください。",
      "在LG艺术中心首尔LG SIGNATURE厅上演的音乐剧。每场购票状态与入场说明请在官方页面确认。",
      "A musical at LG Arts Center Seoul LG SIGNATURE Hall. Check per-session booking status and entry info on the official page."],
    "세종문화회관 대극장에서 진행하는 발레입니다. 회차별 예매 상태와 입장 안내는 공식 페이지에서 확인하세요.": [
      "世宗文化会館大劇場で上演するバレエです。回別の予約状態と入場案内は公式ページで確認してください。",
      "在世宗文化会馆大剧场上演的芭蕾。每场购票状态与入场说明请在官方页面确认。",
      "A ballet at Sejong Center Grand Theater. Check per-session booking status and entry info on the official page."],
    "두산아트센터 연강홀에서 진행하는 뮤지컬입니다. 회차별 예매 상태와 입장 안내는 공식 페이지에서 확인하세요.": [
      "斗山アートセンター蓮崗ホールで上演するミュージカルです。回別の予約状態と入場案内は公式ページで確認してください。",
      "在斗山艺术中心莲岗厅上演的音乐剧。每场购票状态与入场说明请在官方页面确认。",
      "A musical at Doosan Art Center Yeongang Hall. Check per-session booking status and entry info on the official page."],
    "블루스퀘어 우리은행홀에서 2026-12-18 ~ 2027-02-28 기간에 진행하는 뮤지컬입니다. 공연일·회차·캐스팅·예매 가능 여부는 공식 예매처에서 확인하세요.": [
      "ブルースクエア友利銀行ホールで2026-12-18 ~ 2027-02-28の期間に上演するミュージカルです。公演日・回・キャスト・予約可否は公式予約サイトで確認してください。",
      "在Blue Square友利银行厅于2026-12-18 ~ 2027-02-28期间上演的音乐剧。演出日·场次·演员·购票可否请在官方购票平台确认。",
      "A musical at Blue Square Woori Bank Hall running 2026-12-18 ~ 2027-02-28. Check show dates, sessions, cast, and availability on the official ticketing site."],
    "신청은 KBS 회원 로그인 후 진행합니다.": [
      "申込はKBS会員ログイン後に進めます。", "申请在登录KBS会员后进行。", "Applications are made after logging in as a KBS member."],
    "공식 회차 관람 등급: 15세 이상": [
      "公式回の観覧等級: 15歳以上", "官方场次观览分级: 15岁以上", "Official session rating: age 15+"],
    "전체 관람가로 안내되어 있습니다.": [
      "全年齢観覧可と案内されています。", "说明为全年龄可观看。", "It is stated as suitable for all ages."],
    "관람 연령은 공식 원문에서 확인하세요.": [
      "観覧年齢は公式原文で確認してください。", "观览年龄请在官方原文确认。", "Check the viewing age in the official source."],
    "입장 신분증·준비물은 확인하지 못했습니다.": [
      "入場の身分証・持ち物は確認できませんでした。", "未能确认入场身份证·物品。", "The entry ID and items could not be confirmed."],
    "장소·예매 시작·입장 준비물은 확인하지 못했습니다.": [
      "会場・予約開始・入場の持ち物は確認できませんでした。", "未能确认地点·开票时间·入场物品。", "The venue, ticket-open time, and entry items could not be confirmed."],
    "원문에 '자세한 사항은 추후 공지 예정'으로만 안내되어 있습니다.": [
      "原文には「詳細は後日告知予定」とのみ案内されています。", "原文仅说明“详细事项将日后公告”。", "The source only states that 'details will be announced later.'"],
    "예매 내역·회차·입장 준비물·본인 확인 조건은 공식 예매처에서 확인하세요.": [
      "予約内訳・回・入場の持ち物・本人確認条件は公式予約サイトで確認してください。",
      "购票记录·场次·入场物品·本人确认条件请在官方购票平台确认。",
      "Check booking details, sessions, entry items, and identity verification conditions on the official ticketing site."],
    "관람 연령은 공식 예매처 확인": [
      "観覧年齢は公式予約サイトを確認", "观览年龄请确认官方购票平台", "Check official ticketing site for viewing age"],
    "관람 연령 미확인": [
      "観覧年齢未確認", "观览年龄未确认", "Viewing age unconfirmed"],

    // ---- 1-B. scheduleNote (일정 안내) ----
    "회차별 공연 시간과 휴연일은 연결된 상세 안내에서 확인하세요.": [
      "回別の公演時間と休演日はリンクされた詳細案内で確認してください。",
      "每场的演出时间和休演日请在链接的详细说明中确认。",
      "Check each session's show time and rest days in the linked detailed guide."],
    "회차·종료일은 공식 예매처 안내를 확인하세요. 종료일 미정(오픈런)입니다.": [
      "回・終了日は公式予約サイトの案内を確認してください。終了日未定(オープンラン)です。",
      "场次和结束日期请查看官方购票平台说明。结束日期未定（长期公演）。",
      "Check the official ticketing site for sessions and the end date. The end date is undecided (open run)."],
    "국내 공연은 한국 시각 기준이며, 공연 기간의 모든 날짜에 회차가 있는 것은 아닙니다. 휴연일·회차별 운영을 원문에서 확인하세요.": [
      "国内公演は韓国時間基準で、公演期間のすべての日に回があるわけではありません。休演日・回別の運営は原文で確認してください。",
      "国内演出以韩国时间为准，公演期间并非每天都有场次。休演日和每场安排请在原文确认。",
      "Domestic shows are based on Korean time, and not every date in the run has a session. Check rest days and per-session operation in the source."],
    "회차·시각은 공식 예매처 안내를 확인하세요.": [
      "回・時刻は公式予約サイトの案内を確認してください。",
      "场次和时间请查看官方购票平台说明。",
      "Check the official ticketing site for sessions and times."],
    "모두 한국 시각입니다.": [
      "すべて韓国時間です。",
      "均为韩国时间。",
      "All times are Korean time."],
    "국내 일정은 한국 시각입니다. 확인되지 않은 시각은 추정하지 않았습니다.": [
      "国内日程は韓国時間です。確認できていない時刻は推定していません。",
      "国内日程为韩国时间。未确认的时间未作推测。",
      "Domestic schedules are Korean time. Unconfirmed times were not estimated."],
    "한국 시각입니다. 공개 목록에 표시된 방청일시·당첨 발표일이며, 신청 마감시각·현장 출석시각은 미확인입니다.": [
      "韓国時間です。公開リストに表示された観覧日時・当選発表日であり、申込締切時刻・現場出席時刻は未確認です。",
      "为韩国时间。公开列表所示的观览日期时间与中选公布日，申请截止时间和现场出席时间未确认。",
      "Korean time. These are the audience date/time and results date shown in the public list; the application deadline time and on-site check-in time are unconfirmed."],
    "모두 한국 시각입니다. 원문에서 시작 시각을 확인하지 못해 표기하지 않았습니다.": [
      "すべて韓国時間です。原文で開始時刻を確認できなかったため記載していません。",
      "均为韩国时间。因未能在原文确认开始时间，故未标注。",
      "All times are Korean time. The start time was not stated because it could not be confirmed in the source."],
    "모두 한국 시각입니다. 회차별 시각은 예매처에서 확인합니다.": [
      "すべて韓国時間です。回別の時刻は予約サイトで確認します。",
      "均为韩国时间。每场时间请在购票平台确认。",
      "All times are Korean time. Check per-session times on the ticketing site."],
    "공연 기간 중 개별 회차와 운영 시각은 공식 원문에서 확인하세요.": [
      "公演期間中の個別回と運営時刻は公式原文で確認してください。",
      "公演期间各场次和运营时间请在官方原文确认。",
      "Check individual sessions and operating times during the run in the official source."],
    "모두 한국 시각입니다. 이미 지난 예매 오픈·인증 일정은 과거 안내이며, 현재 예매 가능 여부는 공식 예매처에서 확인하세요.": [
      "すべて韓国時間です。すでに過ぎた予約開始・認証日程は過去の案内であり、現在の予約可否は公式予約サイトで確認してください。",
      "均为韩国时间。已过去的开票与认证日程为过往信息，当前是否可购票请在官方购票平台确认。",
      "All times are Korean time. Past ticket-open and verification dates are historical; check current availability on the official ticketing site."],
    "모두 한국 시각입니다. 예매 일정은 예정입니다.": [
      "すべて韓国時間です。予約日程は予定です。",
      "均为韩国时间。购票日程为预计。",
      "All times are Korean time. The ticketing schedule is upcoming."],
    "공연 기간은 작품의 전체 일정입니다. 상세 회차와 휴연일은 원문에서 확인하세요.": [
      "公演期間は作品の全体日程です。詳細な回と休演日は原文で確認してください。",
      "公演期间为作品的整体日程。详细场次和休演日请在原文确认。",
      "The run period is the work's overall schedule. Check detailed sessions and rest days in the source."],
    "방청일시입니다. 방송 편성일은 확인하지 못했습니다.": [
      "観覧日時です。放送編成日は確認できませんでした。",
      "为观览日期时间。未能确认播出编排日。",
      "This is the audience date/time. The broadcast air date could not be confirmed."],
    "원문에 날짜만 있어 시각은 표기하지 않았습니다. 모두 예정 일정입니다.": [
      "原文に日付のみのため時刻は記載していません。すべて予定日程です。",
      "原文仅有日期，故未标注时间。均为预计日程。",
      "Only dates appear in the source, so times are not shown. All are upcoming schedules."],
    "한국 시각을 먼저 표시하고 마닐라 현지 시각을 함께 적었습니다. 모두 예정 일정입니다.": [
      "韓国時間を先に表示し、マニラ現地時間を併記しました。すべて予定日程です。",
      "先显示韩国时间，并一并标注马尼拉当地时间。均为预计日程。",
      "Korean time is shown first with the local Manila time alongside. All are upcoming schedules."],
    "현지 시간 기준입니다. 모두 예정 일정입니다.": [
      "現地時間基準です。すべて予定日程です。",
      "以当地时间为准。均为预计日程。",
      "Based on local time. All are upcoming schedules."],
    "마카오 현지 UTC+8과 한국 UTC+9의 시차 1시간을 적용했습니다.": [
      "マカオ現地 UTC+8と韓国 UTC+9の時差1時間を適用しました。",
      "已应用澳门当地 UTC+8 与韩国 UTC+9 的1小时时差。",
      "Applied the 1-hour time difference between Macau local UTC+8 and Korean UTC+9."],
    "한국 시각입니다. KBS 목록의 방청일시와 당첨 발표일이며, 별도 방송일은 미확인입니다.": [
      "韓国時間です。KBSリストの観覧日時と当選発表日であり、別途の放送日は未確認です。",
      "为韩国时间。为KBS列表中的观览日期时间与中选公布日，单独的播出日未确认。",
      "Korean time. These are the audience date/time and results date in the KBS list; a separate broadcast date is unconfirmed."],

    // ---- 1-C. resultNote (결과 확인) ----
    "실제 예매하신 곳에서 확인하세요.": [
      "実際に予約した場所で確認してください。",
      "请在您实际购票的平台确认。",
      "Check where you actually booked."],
    "이 앱은 예매·결과를 조회하지 않습니다. 공식 예매처에서 확인하세요.": [
      "このアプリは予約・結果を照会しません。公式予約サイトで確認してください。",
      "本应用不查询购票及结果。请在官方购票平台确认。",
      "This app does not look up bookings or results. Check the official ticketing site."],
    "이 앱은 개인 예매·당첨 결과를 조회하지 않습니다. 공식 예매처에서 직접 확인하세요.": [
      "このアプリは個人の予約・当選結果を照会しません。公式予約サイトで直接確認してください。",
      "本应用不查询个人购票及中选结果。请在官方购票平台直接确认。",
      "This app does not look up personal bookings or win results. Check directly on the official ticketing site."],
    "이 앱은 개인 예매·결과를 조회하지 않습니다. 예매처에서 직접 확인합니다.": [
      "このアプリは個人の予約・結果を照会しません。予約サイトで直接確認します。",
      "本应用不查询个人购票及结果。请在购票平台直接确认。",
      "This app does not look up personal bookings or results. Check directly on the ticketing site."],
    "이 앱은 개인 예매·당첨 결과를 조회하지 않습니다. 공식 예매처에서 확인하세요.": [
      "このアプリは個人の予約・当選結果を照会しません。公式予約サイトで確認してください。",
      "本应用不查询个人购票及中选结果。请在官方购票平台确认。",
      "This app does not look up personal bookings or win results. Check the official ticketing site."],
    "KBS 방청 확인/취소에서 확인합니다. 이 앱은 개인 신청·당첨 결과를 조회하지 않습니다.": [
      "KBS観覧確認/キャンセルで確認します。このアプリは個人の申込・当選結果を照会しません。",
      "在KBS观览确认/取消中确认。本应用不查询个人申请及中选结果。",
      "Check in KBS audience confirmation/cancellation. This app does not look up personal applications or win results."],
    "예매하신 곳에서 확인하세요.": [
      "予約した場所で確認してください。",
      "请在您购票的平台确认。",
      "Check where you booked."],
    "행사별 예매 내역·당첨 결과 확인 경로는 원문에서 확인하지 못했습니다. 이 앱은 개인 결과를 조회하지 않습니다.": [
      "イベントごとの予約内訳・当選結果の確認経路は原文で確認できませんでした。このアプリは個人結果を照会しません。",
      "未能从原文确认各活动的购票记录与中选结果查询途径。本应用不查询个人结果。",
      "The per-event path to check bookings and win results could not be confirmed in the source. This app does not look up personal results."],
    "예매처에서 직접 확인하세요.": [
      "予約サイトで直接確認してください。",
      "请在购票平台直接确认。",
      "Check directly on the ticketing site."],
    "KBS 방청 확인/취소에서 공식 결과를 확인하세요.": [
      "KBS観覧確認/キャンセルで公式結果を確認してください。",
      "请在KBS观览确认/取消中查看官方结果。",
      "Check the official result in KBS audience confirmation/cancellation."],
    "멜론티켓의 예매 내역에서 확인하세요.": [
      "Melonチケットの予約内訳で確認してください。",
      "请在Melon Ticket的购票记录中确认。",
      "Check your booking record on Melon Ticket."],

    // ---- 1-D. sources.label (출처 라벨) ----
    "네이버 공연 개별 상세": [
      "NAVER公演 個別詳細", "NAVER演出 个别详情", "NAVER show detail"],
    "네이버 공연 상세 원문": [
      "NAVER公演 詳細原文", "NAVER演出 详情原文", "NAVER show detail source"],
    "NOL 공식 예매 페이지": [
      "NOL公式予約ページ", "NOL官方购票页面", "NOL official ticketing page"],
    "NOL 공식 개별 뮤지컬 예매 페이지": [
      "NOL公式 個別ミュージカル予約ページ", "NOL官方 音乐剧个别购票页面", "NOL official individual musical page"],
    "NOL 공식 개별 연극 예매 페이지": [
      "NOL公式 個別演劇予約ページ", "NOL官方 话剧个别购票页面", "NOL official individual play page"],
    "NOL 티켓 개별 상품 원문": [
      "NOLチケット 個別商品原文", "NOL票务 个别商品原文", "NOL Ticket individual listing source"],
    "NOL 공식 개별 상품 원문": [
      "NOL公式 個別商品原文", "NOL官方 个别商品原文", "NOL official individual listing source"],
    "NOL 공식 개별 예매 페이지": [
      "NOL公式 個別予約ページ", "NOL官方 个别购票页面", "NOL official individual ticketing page"],
    "KBS 공식 공통 방청 가이드": [
      "KBS公式 共通観覧ガイド", "KBS官方 通用观览指南", "KBS official common audience guide"],
    "KBS 공식 공통 방청신청 가이드": [
      "KBS公式 共通観覧申込ガイド", "KBS官方 通用观览申请指南", "KBS official common audience application guide"],
    "KBS 방청신청 가이드": [
      "KBS観覧申込ガイド", "KBS观览申请指南", "KBS audience application guide"],
    "KBS 공식 회차 신청 목록": [
      "KBS公式 回申込リスト", "KBS官方 场次申请列表", "KBS official session application list"],
    "KBS 말자쇼 공식 회차 신청 목록": [
      "KBSマルジャショー公式 回申込リスト", "KBS 马자秀官方场次申请列表", "KBS Malja Show official session list"],
    "KBS 개그콘서트 공식 회차 신청 목록": [
      "KBSギャグコンサート公式 回申込リスト", "KBS 搞笑演唱会官方场次申请列表", "KBS Gag Concert official session list"],
    "KBS 가요무대 공식 회차 신청 목록": [
      "KBS歌謡舞台公式 回申込リスト", "KBS 歌谣舞台官方场次申请列表", "KBS Gayo Stage official session list"],
    "YES24 공식 개별 뮤지컬 예매 페이지": [
      "YES24公式 個別ミュージカル予約ページ", "YES24官方 音乐剧个别购票页面", "YES24 official individual musical page"],
    "YES24 공식 개별 연극 예매 페이지": [
      "YES24公式 個別演劇予約ページ", "YES24官方 话剧个别购票页面", "YES24 official individual play page"],
    "YES24 공식 행사 원문": [
      "YES24公式 イベント原文", "YES24官方 活动原文", "YES24 official event source"],
    "공식 공연 상세": [
      "公式公演詳細", "官方演出详情", "Official show detail"],
    "티켓링크 공식 행사 원문": [
      "Ticketlink公式 イベント原文", "Ticketlink官方 活动原文", "Ticketlink official event source"],
    "티켓링크 공식 예매 페이지": [
      "Ticketlink公式 予約ページ", "Ticketlink官方 购票页面", "Ticketlink official ticketing page"],
    "멜론티켓 공식 개별 상품": [
      "Melonチケット公式 個別商品", "Melon Ticket官方 个别商品", "Melon Ticket official individual listing"],
    "NOL 티켓 공식 상품 · 2차 티켓オープン": [
      "NOLチケット公式商品 · 2次チケットオープン", "NOL票务官方商品 · 第二轮开票", "NOL Ticket official listing · 2nd ticket open"],
    "NOL 티켓 공식 상품 · 2차 티켓오픈": [
      "NOLチケット公式商品 · 2次チケットオープン", "NOL票务官方商品 · 第二轮开票", "NOL Ticket official listing · 2nd ticket open"],
    "공식 공연장 또는 예매처의 개별 상세에서 제목·기간·장소·대표 포스터를 대조했습니다.": [
      "公式の会場または予約サイトの個別詳細でタイトル・期間・会場・代表ポスターを照合しました。",
      "已在官方场馆或购票平台的个别详情中核对标题、期间、地点与代表海报。",
      "Cross-checked the title, period, venue, and main poster in the official venue or ticketing detail."],
    "공연장 공지": [
      "会場のお知らせ", "场馆公告", "Venue notice"],
    "출연 그룹 활동 분야 참고": [
      "出演グループの活動分野を参照", "参考出演团体的活动领域", "Reference to the performing group's field"],
    "출연자 음악 장르 · 위키백과": [
      "出演者の音楽ジャンル · Wikipedia", "出演者音乐类型 · 维基百科", "Performer's music genre · Wikipedia"],
    "FNC Entertainment 공식 공지": [
      "FNC Entertainment 公式告知", "FNC Entertainment 官方公告", "FNC Entertainment official notice"],

    // ---- 1-C2. 상태 라벨(statusLabel) — 장르/상태 단어와 "상태 · 지역" 조합 ----
    //   지역·장소명 값은 보존합니다(템플릿에서 {n} 로 유지).
    "연극": ["演劇", "话剧", "Play"],
    "뮤지컬": ["ミュージカル", "音乐剧", "Musical"],
    "발레": ["バレエ", "芭蕾", "Ballet"],
    "콘서트": ["コンサート", "演唱会", "Concert"],
    "확인된 공연": ["確認された公演", "已确认的演出", "Confirmed show"],
    "오픈런(종료일 미정) · 마지막 확인 기준일 2026-11-21": [
      "オープンラン(終了日未定) · 最終確認基準日 2026-11-21",
      "长期公演（结束日期未定） · 最后确认基准日 2026-11-21",
      "Open run (end date undecided) · last checked as of 2026-11-21"],
    "오픈런(종료일 미정) · 마지막 확인 기준일 2026-11-20": [
      "オープンラン(終了日未定) · 最終確認基準日 2026-11-20",
      "长期公演（结束日期未定） · 最后确认基准日 2026-11-20",
      "Open run (end date undecided) · last checked as of 2026-11-20"],
    "공식 목록 신청가능 표시 · 마감시각 미확인": [
      "公式リスト申込可能表示 · 締切時刻未確認",
      "官方列表显示可申请 · 截止时间未确认",
      "Marker shows applications open · deadline time unconfirmed"],
    "신청 마감 · 방청 일정 예정": [
      "申込締切 · 観覧日程予定",
      "申请截止 · 观览日程预计",
      "Applications closed · audience date scheduled"],
    "뮤지컬 · 서울": ["ミュージカル · ソウル", "音乐剧 · 首尔", "Musical · Seoul"],
    "연극 · 서울": ["演劇 · ソウル", "话剧 · 首尔", "Play · Seoul"],
    "발레 · 서울": ["バレエ · ソウル", "芭蕾 · 首尔", "Ballet · Seoul"],
    "콘서트 · 대전": ["コンサート · 大田", "演唱会 · 大田", "Concert · Daejeon"],
    "연극 · 대전": ["演劇 · 大田", "话剧 · 大田", "Play · Daejeon"],
    "뮤지컬 · 대구": ["ミュージカル · 大邱", "音乐剧 · 大邱", "Musical · Daegu"],
    "뮤지컬 · 부산": ["ミュージカル · 釜山", "音乐剧 · 釜山", "Musical · Busan"],
    "연극 · 부산": ["演劇 · 釜山", "话剧 · 釜山", "Play · Busan"],
    "뮤지컬 · 인천": ["ミュージカル · 仁川", "音乐剧 · 仁川", "Musical · Incheon"],
    "뮤지컬 · 세종": ["ミュージカル · 世宗", "音乐剧 · 世宗", "Musical · Sejong"],
    "연극 · 광주": ["演劇 · 光州", "话剧 · 光州", "Play · Gwangju"],
    "연극 · 울산": ["演劇 · 蔚山", "话剧 · 蔚山", "Play · Ulsan"],
    "뮤지컬 · 경남 창원": ["ミュージカル · 慶南 昌原", "音乐剧 · 庆南 昌原", "Musical · Changwon, Gyeongnam"],
    "연극 · 경남 창원": ["演劇 · 慶南 昌原", "话剧 · 庆南 昌原", "Play · Changwon, Gyeongnam"],
    "뮤지컬 · 경기 평택": ["ミュージカル · 京畿 平沢", "音乐剧 · 京畿 平泽", "Musical · Pyeongtaek, Gyeonggi"],
    "뮤지컬 · 경기 수원": ["ミュージカル · 京畿 水原", "音乐剧 · 京畿 水原", "Musical · Suwon, Gyeonggi"],
    "연극 · 경기 용인": ["演劇 · 京畿 龍仁", "话剧 · 京畿 龙仁", "Play · Yongin, Gyeonggi"],
    "연극 · 경기 화성": ["演劇 · 京畿 華城", "话剧 · 京畿 华城", "Play · Hwaseong, Gyeonggi"],
    "연극 · 경기 부천": ["演劇 · 京畿 富川", "话剧 · 京畿 富川", "Play · Bucheon, Gyeonggi"],
    "연극 · 충북 청주": ["演劇 · 忠北 清州", "话剧 · 忠北 清州", "Play · Cheongju, Chungbuk"],
    "연극 · 전북 전주": ["演劇 · 全北 全州", "话剧 · 全北 全州", "Play · Jeonju, Jeonbuk"],
    "콘서트 · 경기 고양": ["コンサート · 京畿 高陽", "演唱会 · 京畿 高阳", "Concert · Goyang, Gyeonggi"],
    "예정 공연 · 11월 17일 20:00 예매 오픈": [
      "予定公演 · 11月17日20:00 予約オープン",
      "预计演出 · 11月17日20:00 开票",
      "Upcoming show · ticket open Nov 17 20:00"],
    "예정 팬콘 · 11월 20일 예매 오픈": [
      "予定ファンコン · 11月20日 予約オープン",
      "预计粉丝演唱会 · 11月20日 开票",
      "Upcoming fan concert · ticket open Nov 20"],

    // ---- 1-C3. 관람 연령(ageText) — 숫자는 보존, 단위 문구만 현지어로 ----
    "전체 관람가": ["全年齢観覧可", "全年龄可观看", "All ages"],
    "8세 이상 관람가능": ["8歳以上観覧可", "8岁以上可观看", "Suitable for ages 8+"],
    "8세이상 관람가능": ["8歳以上観覧可", "8岁以上可观看", "Suitable for ages 8+"],
    "8세 이상": ["8歳以上", "8岁以上", "Ages 8+"],
    "8세이상": ["8歳以上", "8岁以上", "Ages 8+"],
    "7세 이상": ["7歳以上", "7岁以上", "Ages 7+"],
    "7세 이상 관람가능": ["7歳以上観覧可", "7岁以上可观看", "Suitable for ages 7+"],
    "4세 이상": ["4歳以上", "4岁以上", "Ages 4+"],
    "10세 이상 관람가": ["10歳以上観覧可", "10岁以上可观看", "Suitable for ages 10+"],
    "11세 이상 관람가능": ["11歳以上観覧可", "11岁以上可观看", "Suitable for ages 11+"],
    "12세 이상": ["12歳以上", "12岁以上", "Ages 12+"],
    "12세이상": ["12歳以上", "12岁以上", "Ages 12+"],
    "12세 이상 관람가": ["12歳以上観覧可", "12岁以上可观看", "Suitable for ages 12+"],
    "14세 이상": ["14歳以上", "14岁以上", "Ages 14+"],
    "14세 이상 관람가": ["14歳以上観覧可", "14岁以上可观看", "Suitable for ages 14+"],
    "15세이상": ["15歳以上", "15岁以上", "Ages 15+"],
    "15세이상 관람가": ["15歳以上観覧可", "15岁以上可观看", "Suitable for ages 15+"],
    "16세 이상 관람가": ["16歳以上観覧可", "16岁以上可观看", "Suitable for ages 16+"],
    "17세 이상 관람가": ["17歳以上観覧可", "17岁以上可观看", "Suitable for ages 17+"],
    "19세 이상 관람가능": ["19歳以上観覧可", "19岁以上可观看", "Suitable for ages 19+"],
    "미취학 아동 입장 불가": ["未就学児の入場不可", "学龄前儿童不可入场", "Preschool children not admitted"],
    "8세 이상 관람 가능 (미취학 아동 입장 불가)": [
      "8歳以上観覧可(未就学児の入場不可)",
      "8岁以上可观看（学龄前儿童不可入场）",
      "Suitable for ages 8+ (preschool children not admitted)"],
    "중학생 이상": ["中学生以上", "初中生以上", "Middle school and up"],
    "중학생 이상 관람가": ["中学生以上観覧可", "初中生以上可观看", "Suitable for middle school and up"],
    "중학생 이상 관람가능": ["中学生以上観覧可", "初中生以上可观看", "Suitable for middle school and up"],
    "중학생이상 관람가": ["中学生以上観覧可", "初中生以上可观看", "Suitable for middle school and up"],
    "고등학생이상 관람가": ["高校生以上観覧可", "高中生以上可观看", "Suitable for high school and up"],
    "초등학생 이상": ["小学生以上", "小学生以上", "Elementary school and up"],
    "초등학생 이상 관람가": ["小学生以上観覧可", "小学生以上可观看", "Suitable for elementary school and up"],
    "초등학생이상 관람가": ["小学生以上観覧可", "小学生以上可观看", "Suitable for elementary school and up"],

    // ---- 1-C4. 오픈런 근거(openRunBasis) — 출처·확인일 값은 보존 ----
    "네이버 공연 상세 '기간'에 '오픈런' 명시(종료일 없음)": [
      "NAVER公演詳細の「期間」に「オープンラン」明記(終了日なし)",
      "NAVER演出详情的“期间”中标注“长期公演”（无结束日期）",
      "The NAVER show detail's 'period' states 'open run' (no end date)"],
    "네이버 공연 상세 '기간'에 '오픈런' 명시(종료일 없음) — 2026-11-20 확인": [
      "NAVER公演詳細の「期間」に「オープンラン」明記(終了日なし) — 2026-11-20確認",
      "NAVER演出详情的“期间”中标注“长期公演”（无结束日期） — 2026-11-20 确认",
      "The NAVER show detail's 'period' states 'open run' (no end date) — confirmed 2026-11-20"],

    // ---- 1-C5. 대분류 라벨(categoryLabel) — 지역·국내/해외·장르 단어만 번역 ----
    "공연 · 국내": ["公演 · 国内", "演出 · 国内", "Show · Domestic"],
    "공연 · 국내 · 연극": ["公演 · 国内 · 演劇", "演出 · 国内 · 话剧", "Show · Domestic · Play"],
    "공연 · 국내 · 뮤지컬": ["公演 · 国内 · ミュージカル", "演出 · 国内 · 音乐剧", "Show · Domestic · Musical"],
    "공연 · 국내 · 콘서트": ["公演 · 国内 · コンサート", "演出 · 国内 · 演唱会", "Show · Domestic · Concert"],
    "공연 · 국내 · 발레": ["公演 · 国内 · バレエ", "演出 · 国内 · 芭蕾", "Show · Domestic · Ballet"],
    "공연 · 해외": ["公演 · 海外", "演出 · 海外", "Show · Overseas"],
    "공연 · 해외 아티스트 내한": ["公演 · 海外アーティスト来韓", "演出 · 海外艺人访韩", "Show · Overseas artist visiting Korea"],
    "팬미팅 · 국내": ["ファンミーティング · 国内", "粉丝见面会 · 国内", "Fan meeting · Domestic"],
    "팬미팅 · 국내 · 팬콘": ["ファンミーティング · 国内 · ファンコン", "粉丝见面会 · 国内 · 粉丝演唱会", "Fan meeting · Domestic · Fan concert"],
    "팬미팅 · 해외": ["ファンミーティング · 海外", "粉丝见面会 · 海外", "Fan meeting · Overseas"],
    "팬미팅 · 해외(마카오)": ["ファンミーティング · 海外(マカオ)", "粉丝见面会 · 海外（澳门）", "Fan meeting · Overseas (Macau)"],
    "음악방송 · KBS · 가요무대": ["音楽番組 · KBS · 歌謡舞台", "音乐节目 · KBS · 歌谣舞台", "Music show · KBS · Gayo Stage"],
    "음악방송 · KBS · 뮤직뱅크": ["音楽番組 · KBS · ミュージックバンク", "音乐节目 · KBS · 音乐银行", "Music show · KBS · Music Bank"],
    "음악방송 · KBS · 열린음악회": ["音楽番組 · KBS · オープンコンサート", "音乐节目 · KBS · 开放音乐会", "Music show · KBS · Open Concert"],
    "기타 행사·방송 · KBS 공개방청": ["その他イベント·放送 · KBS公開観覧", "其他活动·播出 · KBS 公开观览", "Other events/broadcasts · KBS open audience"],

    // ---- 1-C6. 방송 안내 라벨(broadcastGuides) — 프로그램 고유명은 보존 ----
    "공식 회차 신청 목록": ["公式回申込リスト", "官方场次申请列表", "Official session application list"],
    "SBS 공식 방청 신청 안내": ["SBS公式観覧申込案内", "SBS官方观览申请说明", "SBS official audience application guide"],
    "기타 음악 프로그램·특집": ["その他の音楽番組·特集", "其他音乐节目·特辑", "Other music programs & specials"],

    // ---- 1-C7. 일정 표 라벨(schedule.label) ----
    "공연 기간": ["公演期間", "公演期间", "Run period"],
    "회차별 운영": ["回別運営", "每场安排", "Per-session operation"],
    "공연": ["公演", "演出", "Show"],
    "방청일시": ["観覧日時", "观览日期时间", "Audience date/time"],
    "당첨 발표일": ["当選発表日", "中选公布日", "Results date"],
    "신청 기간": ["申込期間", "申请期间", "Application period"],
    "행사 일정": ["イベント日程", "活动日程", "Event schedule"],
    "공연 일시": ["公演日時", "演出日期时间", "Show date/time"],
    "공연 시간": ["公演時間", "演出时间", "Show time"],
    "정규 상연 시간": ["正規上演時間", "常规上演时间", "Regular showtimes"],
    "티켓 오픈 (예정)": ["チケットオープン(予定)", "开票（预计）", "Ticket open (upcoming)"],
    "공식 예매 안내": ["公式予約案内", "官方购票说明", "Official ticketing info"],
    "일반예매 오픈": ["一般予約オープン", "普通购票开票", "General booking open"],
    "일반 예매 (예정)": ["一般予約(予定)", "普通购票（预计）", "General booking (upcoming)"],
    "일반 예매 시작": ["一般予約開始", "普通购票开始", "General booking start"],
    "팬미팅 (예정)": ["ファンミーティング(予定)", "粉丝见面会（预计）", "Fan meeting (upcoming)"],
    "팬미팅": ["ファンミーティング", "粉丝见面会", "Fan meeting"],
    "팬콘서트": ["ファンコンサート", "粉丝演唱会", "Fan concert"],
    "팬콘 (예정)": ["ファンコン(予定)", "粉丝演唱会（预计）", "Fan concert (upcoming)"],
    "공연 (예정)": ["公演(予定)", "演出（预计）", "Show (upcoming)"],
    "팬클럽 선예매": ["ファンクラブ先行予約", "粉丝俱乐部预售", "Fan club pre-sale"],
    "팬클럽 선예매 (예정)": ["ファンクラブ先行予約(予定)", "粉丝俱乐部预售（预计）", "Fan club pre-sale (upcoming)"],
    "팬클럽 선예매 인증": ["ファンクラブ先行予約認証", "粉丝俱乐部预售认证", "Fan club pre-sale verification"],
    "팬클럽 선예매 인증 마감": ["ファンクラブ先行予約認証締切", "粉丝俱乐部预售认证截止", "Fan club pre-sale verification deadline"],
    "휠체어석 예매 시작": ["車いす席予約開始", "轮椅席购票开始", "Wheelchair seat booking start"],
    "프리뷰 예매 오픈": ["プレビュー予約オープン", "预演开票", "Preview booking open"],
    "원문 예매 오픈 안내": ["原文の予約オープン案内", "原文开票说明", "Source ticket-open info"],
    "11월 28~29일 회차": ["11月28~29日の回", "11月28~29日场次", "Nov 28–29 sessions"],
    "2차 티켓오픈": ["2次チケットオープン", "第二轮开票", "2nd ticket open"],

    // ---- 1-E. conditionsTitle / resultTitle / memoryTitle ----
    "관람 전 확인할 내용": [
      "観覧前に確認する内容", "观览前需确认的内容", "Check before attending"],
    "확인된 안내": [
      "確認された案内", "已确认的说明", "Confirmed information"],
    "확인된 안내와 미확인 준비물": [
      "確認された案内と未確認の持ち物", "已确认的说明与未确认的物品", "Confirmed info and unconfirmed items"],
    "회차 조건과 공통 방청 준비": [
      "回の条件と共通の観覧準備", "场次条件与通用观览准备", "Session conditions and common audience prep"],
    "확인된 안내와 준비물": [
      "確認された案内と持ち物", "已确认的说明与物品", "Confirmed info and items"],
    "회차 조건": [
      "回の条件", "场次条件", "Session conditions"],
    "공식 상품 관람 조건": [
      "公式商品の観覧条件", "官方商品观览条件", "Official listing viewing conditions"],
    "예매 내역 확인": [
      "予約内訳の確認", "确认购票记录", "Check booking"],
    "예매·일정 확인": [
      "予約・日程の確認", "确认购票·日程", "Check booking & schedule"],
    "공식 결과 확인 방법": [
      "公式結果の確認方法", "官方结果确认方法", "How to check official results"],
    "공식 당첨 결과 확인": [
      "公式当選結果の確認", "官方中选结果确认", "Check official win results"],
    "공식 예매 내역 확인": [
      "公式予約内訳の確認", "官方购票记录确认", "Check official booking"],
    "개인 관람 준비 메모 — 공식 예매가 아닙니다": [
      "個人の観覧準備メモ — 公式予約ではありません", "个人观览准备备忘 — 非官方购票", "Personal viewing prep note — not an official booking"],
    "개인 확인 메모 — 공식 접수·결과가 아닙니다": [
      "個人確認メモ — 公式受付・結果ではありません", "个人确认备忘 — 非官方受理·结果", "Personal note — not official acceptance or results"],
    "개인 방청 준비 메모 — 공식 신청이 아닙니다": [
      "個人観覧準備メモ — 公式申込ではありません", "个人观览准备备忘 — 非官方申请", "Personal audience prep note — not an official application"],
    "개인 관람 준비 메모": [
      "個人観覧準備メモ", "个人观览准备备忘", "Personal viewing prep note"],

    // ---- 1-F. memory 항목 ----
    "관람 날짜·회차 확인": ["観覧日・回の確認", "确认观览日期·场次", "Check viewing date/session"],
    "캐스팅·관람 연령 확인": ["キャスト・観覧年齢の確認", "确认演员·观览年龄", "Check cast/viewing age"],
    "예매 내역·티켓 수령 조건 확인": ["予約内訳・チケット受取条件の確認", "确认购票记录·取票条件", "Check booking/ticket pickup conditions"],
    "공식 예매처 원문 확인": ["公式予約サイトの原文確認", "确认官方购票平台原文", "Check the official ticketing source"],
    "일시·장소 확인": ["日時・会場の確認", "确认日期时间·地点", "Check date/time and venue"],
    "공식 원문 확인": ["公式原文の確認", "确认官方原文", "Check the official source"],
    "회차·장소 확인": ["回・会場の確認", "确认场次·地点", "Check session and venue"],
    "공식 회차 신청 상태·마감 확인": ["公式回の申込状態・締切の確認", "确认官方场次申请状态·截止", "Check session application status/deadline"],
    "KBS 공식 신청 내역·당첨 여부 확인": ["KBS公式申込内訳・当選有無の確認", "确认KBS官方申请记录·中选与否", "Check KBS application and win status"],
    "방청권·신분증·현장 안내 확인": ["観覧券・身分証・現場案内の確認", "确认观览券·身份证·现场说明", "Check audience ticket/ID/on-site info"],
    "공식 예매 오픈 시각 확인": ["公式予約開始時刻の確認", "确认官方开票时间", "Check official ticket-open time"],
    "예매 내역·입장 준비물 확인": ["予約内訳・入場の持ち物の確認", "确认购票记录·入场物品", "Check booking and entry items"],
    "관람 날짜와 장소 확인": ["観覧日と会場の確認", "确认观览日期和地点", "Check viewing date and venue"],
    "티켓 수령 조건 확인": ["チケット受取条件の確認", "确认取票条件", "Check ticket pickup conditions"],
    "예정 행사임을 확인": ["予定行事であることを確認", "确认为预计活动", "Confirm it is an upcoming event"],
    "관람 날짜와 회차 확인": ["観覧日と回の確認", "确认观览日期和场次", "Check viewing date and session"],
    "입장과 티켓 수령 안내 확인": ["入場とチケット受取案内の確認", "确认入场与取票说明", "Check entry and ticket pickup info"],
    "공식 원문이 '추후 공지'임을 확인": ["公式原文が「後日告知」であることを確認", "确认官方原文为“日后公告”", "Confirm the source says 'to be announced'"],
    "예정 공연임을 확인": ["予定公演であることを確認", "确认为预计演出", "Confirm it is an upcoming show"],
    "예매 일정 확인": ["予約日程の確認", "确认购票日程", "Check ticketing schedule"],
    "티켓 오픈 시각 확인": ["チケットオープン時刻の確認", "确认开票时间", "Check ticket-open time"],

    // ---- 1-G. steps (해야 할 순서) ----
    "공식 예매처에서 관람할 날짜와 회차를 선택합니다.": [
      "公式予約サイトで観覧する日付と回を選択します。", "在官方购票平台选择观览日期和场次。", "Select the viewing date and session on the official ticketing site."],
    "회차별 캐스팅과 관람 연령·입장 조건을 확인합니다.": [
      "回別のキャストと観覧年齢・入場条件を確認します。", "确认每场的演员和观览年龄·入场条件。", "Check the per-session cast, viewing age, and entry conditions."],
    "공식 예매처에서 예매 내역과 티켓 수령 방법을 확인합니다.": [
      "公式予約サイトで予約内訳とチケット受取方法を確認します。", "在官方购票平台确认购票记录和取票方式。", "Check the booking record and ticket pickup method on the official ticketing site."],
    "공식 예매처에서 일시·장소를 확인합니다.": [
      "公式予約サイトで日時・会場を確認します。", "在官方购票平台确认日期时间·地点。", "Check the date/time and venue on the official ticketing site."],
    "예매 내역·입장 조건은 예매처 안내를 확인합니다.": [
      "予約内訳・入場条件は予約サイトの案内を確認します。", "购票记录与入场条件请在购票平台说明中确认。", "Check the ticketing site for booking details and entry conditions."],
    "공식 원문에서 회차·일정·장소를 확인합니다.": [
      "公式原文で回・日程・会場を確認します。", "在官方原文确认场次·日程·地点。", "Check the session, schedule, and venue in the official source."],
    "예매 시작과 입장 조건을 공식 예매처에서 확인합니다.": [
      "予約開始と入場条件を公式予約サイトで確認します。", "在官方购票平台确认开票时间和入场条件。", "Check the ticket-open time and entry conditions on the official ticketing site."],
    "공식 회차 목록에서 날짜와 신청 상태를 다시 확인합니다.": [
      "公式の回リストで日付と申込状態を再確認します。", "在官方场次列表中再次确认日期和申请状态。", "Recheck the date and application status in the official session list."],
    "KBS 회원 로그인 후 해당 회차의 신청 기간·자격·동반자 조건을 확인하고 공식 화면에서 신청합니다.": [
      "KBS会員ログイン後、該当回の申込期間・資格・同伴者条件を確認し、公式画面で申し込みます。",
      "登录KBS会员后，确认该场次的申请期间·资格·同行者条件，并在官方页面申请。",
      "After logging in as a KBS member, check the session's application period, eligibility, and companion conditions, then apply on the official page."],
    "KBS 방청 확인/취소에서 당첨 여부를 확인하고, 지정석은 당첨 후 좌석 선택·방청권을 확인합니다.": [
      "KBS観覧確認/キャンセルで当選有無を確認し、指定席は当選後に座席選択・観覧券を確認します。",
      "在KBS观览确认/取消中确认是否中选，指定席在中选后确认选座和观览券。",
      "Check win status in KBS audience confirmation/cancellation; for reserved seats, check seat selection and the audience ticket after winning."],
    "공식 예매처에서 회차·예매 시작 시각을 확인합니다.": [
      "公式予約サイトで回・予約開始時刻を確認します。", "在官方购票平台确认场次和开票时间。", "Check sessions and ticket-open times on the official ticketing site."],
    "예매자 정보와 입장 조건을 공식 원문에서 확인합니다.": [
      "予約者情報と入場条件を公式原文で確認します。", "在官方原文确认购票人信息和入场条件。", "Check the booker information and entry conditions in the official source."],
    "KBS 방청 확인/취소에서 신청 내역과 당첨 여부를 확인합니다.": [
      "KBS観覧確認/キャンセルで申込内訳と当選有無を確認します。", "在KBS观览确认/取消中确认申请记录和是否中选。", "Check the application record and win status in KBS audience confirmation/cancellation."],
    "공식 상세에서 관람 날짜와 예매 상태를 확인합니다.": [
      "公式詳細で観覧日と予約状態を確認します。", "在官方详情确认观览日期和购票状态。", "Check the viewing date and booking status in the official detail."],
    "좌석, 관람 연령과 티켓 수령 조건을 확인합니다.": [
      "座席・観覧年齢・チケット受取条件を確認します。", "确认座位、观览年龄和取票条件。", "Check seats, viewing age, and ticket pickup conditions."],
    "당첨자는 방청권과 현장 안내를 확인합니다.": [
      "当選者は観覧券と現場案内を確認します。", "中选者请确认观览券和现场说明。", "Winners should check the audience ticket and on-site information."],
    "예정 행사임을 먼저 확인합니다.": [
      "予定行事であることをまず確認します。", "请先确认为预计活动。", "First confirm it is an upcoming event."],
    "예정 공연임을 먼저 확인합니다.": [
      "予定公演であることをまず確認します。", "请先确认为预计演出。", "First confirm it is an upcoming show."],
    "공식 예매처에서 공연 회차와 예매 가능 여부를 확인합니다.": [
      "公式予約サイトで公演回と予約可否を確認します。", "在官方购票平台确认演出场次和是否可购票。", "Check the sessions and availability on the official ticketing site."],
    "관람 연령과 입장 조건을 확인합니다.": [
      "観覧年齢と入場条件を確認します。", "确认观览年龄和入场条件。", "Check the viewing age and entry conditions."],
    "공식 공지에서 상세 일정·장소·예매 안내가 공개되면 다시 확인합니다.": [
      "公式告知で詳細日程・会場・予約案内が公開されたら再確認します。",
      "官方公告公开详细日程·地点·购票说明后请再次确认。",
      "Recheck once the official notice publishes the detailed schedule, venue, and ticketing info."],
    "공식 공지에서 예매처와 티켓 오픈 시각을 확인합니다.": [
      "公式告知で予約サイトとチケットオープン時刻を確認します。", "在官方公告确认购票平台和开票时间。", "Check the ticketing platform and ticket-open time in the official notice."],
    "공식 공지에서 티켓 오픈 시각과 예매처를 확인합니다.": [
      "公式告知でチケットオープン時刻と予約サイトを確認します。", "在官方公告确认开票时间和购票平台。", "Check the ticket-open time and ticketing platform in the official notice."],
    "예정 팬미팅임을 먼저 확인합니다.": [
      "予定ファンミーティングであることをまず確認します。", "请先确认为预计粉丝见面会。", "First confirm it is an upcoming fan meeting."],
    "공식 예매처에서 선예매·일반 예매 일정을 확인합니다.": [
      "公式予約サイトで先行予約・一般予約の日程を確認します。", "在官方购票平台确认预售·普通购票日程。", "Check the presale and general sale schedule on the official ticketing site."],
    "팬베네핏·입장 조건은 예매처 안내를 확인합니다.": [
      "ファンベネフィット・入場条件は予約サイトの案内を確認します。", "粉丝福利·入场条件请在购票平台说明中确认。", "Check the ticketing site for fan benefits and entry conditions."],
    "공식 예매처에서 티켓 오픈 시각을 확인합니다.": [
      "公式予約サイトでチケットオープン時刻を確認します。", "在官方购票平台确认开票时间。", "Check the ticket-open time on the official ticketing site."],
    "예매·입장 조건은 예매처 안내를 확인합니다.": [
      "予約・入場条件は予約サイトの案内を確認します。", "购票·入场条件请在购票平台说明中确认。", "Check the ticketing site for booking and entry conditions."],
    "팬클럽 인증·입장 조건은 예매처 안내를 확인합니다.": [
      "ファンクラブ認証・入場条件は予約サイトの案内を確認します。", "粉丝俱乐部认证·入场条件请在购票平台说明中确认。", "Check the ticketing site for fan club verification and entry conditions."],
    "팬클럽 예매·입장 조건은 예매처 안내를 확인합니다.": [
      "ファンクラブ予約・入場条件は予約サイトの案内を確認します。", "粉丝俱乐部购票·入场条件请在购票平台说明中确认。", "Check the ticketing site for fan club booking and entry conditions."],
    "전석 스탠딩 입장 번호 안내를 확인합니다.": [
      "全席スタンディングの入場番号案内を確認します。", "确认全站席入场序号说明。", "Check the standing-only entry number information."],
    "당첨된 경우 방청권과 현장 안내를 확인합니다.": [
      "当選した場合、観覧券と現場案内を確認します。", "中选时请确认观览券和现场说明。", "If selected, check the audience ticket and on-site information."],
    "멜론티켓 공식 상품에서 회차별 시각과 예매 가능 상태를 확인하세요.": [
      "Melonチケット公式商品で回別の時刻と予約可否を確認してください。",
      "请在Melon Ticket官方商品确认每场时间和可购票状态。",
      "Check per-session times and availability on the official Melon Ticket listing."],

    // ---- 1-H. conditionsNote (확인 범위·기준) ----
    "공식 개별 예매 페이지에서 확인한 범위만 표시합니다.": [
      "公式の個別予約ページで確認した範囲のみ表示します。", "仅显示在官方个别购票页面确认的范围。", "Only what was confirmed on the official individual ticketing page is shown."],
    "공식 예매처 원문 기준입니다.": [
      "公式予約サイトの原文基準です。", "以官方购票平台原文为准。", "Based on the official ticketing source."],
    "이번 개별 행사 원문에서 확인한 범위입니다.": [
      "今回の個別イベント原文で確認した範囲です。", "为本次个别活动原文确认的范围。", "This is the scope confirmed in this event's individual source."],
    "연령·장소는 해당 회차 목록, 나머지는 KBS 공통 가이드 기준입니다.": [
      "年齢・会場は該当回リスト、その他はKBS共通ガイド基準です。",
      "年龄·地点以该场次列表为准，其余以KBS通用指南为准。",
      "Age and venue follow the session list; the rest follows the KBS common guide."],
    "일정·장소·관람등급을 공식 원문과 대조했습니다.": [
      "日程・会場・観覧等級を公式原文と照合しました。", "已将日程·地点·观览分级与官方原文核对。", "Cross-checked the schedule, venue, and rating against the official source."],
    "공식 예매처 상품 본문 기준입니다.": [
      "公式予約サイトの商品本文基準です。", "以官方购票平台商品正文为准。", "Based on the official ticketing listing body."],
    "이 서울 회차에만 해당하는 공지입니다.": [
      "このソウル回のみに該当する告知です。", "仅适用于首尔场次的公告。", "This notice applies only to the Seoul session."],
    "이 마닐라 회차에만 해당하는 공지입니다.": [
      "このマニラ回のみに該当する告知です。", "仅适用于马尼拉场次的公告。", "This notice applies only to the Manila session."],
    "이 마카오 회차에만 해당하는 공지입니다.": [
      "このマカオ回のみに該当する告知です。", "仅适用于澳门场次的公告。", "This notice applies only to the Macau session."],
    "15세 이상·장소는 해당 회차 목록, 나머지는 KBS 공통 방청 가이드 기준입니다.": [
      "15歳以上・会場は該当回リスト、その他はKBS共通観覧ガイド基準です。",
      "15岁以上·地点以该场次列表为准，其余以KBS通用观览指南为准。",
      "Age 15+ and venue follow the session list; the rest follows the KBS common audience guide."],

    // ---- 1-I. unknownNote (미확인 항목) ----
    "공지 게시일·개인 예매 결과 경로·상세 입장 준비물은 이번 수집에서 확인하지 않았습니다.": [
      "告知掲載日・個人の予約結果経路・詳細な入場の持ち物は今回の収集で確認していません。",
      "公告发布日期、个人购票结果途径、详细入场物品在本次收集中未确认。",
      "The notice date, personal booking-result path, and detailed entry items were not confirmed in this collection."],
    "입장 준비물·개인 결과 확인 경로는 미확인입니다.": [
      "入場の持ち物・個人結果の確認経路は未確認です。", "入场物品与个人结果查询途径未确认。", "The entry items and personal result-check path are unconfirmed."],
    "공지 게시일·개인 예매 결과 경로·상세 입장 준비물은 이번 수집에서 확인하지 않았습니다. 회차별 세부 시간은 앱에 확정 입력하지 않았습니다.": [
      "告知掲載日・個人の予約結果経路・詳細な入場の持ち物は今回の収集で確認していません。回別の詳細時刻はアプリに確定入力していません。",
      "公告发布日期、个人购票结果途径、详细入场物品在本次收集中未确认。每场详细时间未在应用中确定录入。",
      "The notice date, personal booking-result path, and detailed entry items were not confirmed in this collection. Per-session times were not fixed into the app."],
    "입장 준비물·개인 예매 및 당첨 결과 확인 경로는 미확인입니다.": [
      "入場の持ち物・個人の予約および当選結果の確認経路は未確認です。", "入场物品及个人购票、中选结果查询途径未确认。", "The entry items and personal booking/win result-check path are unconfirmed."],
    "정확한 신청 시작·마감시각·정원·세부 자격·현장 출석시각은 미확인입니다. 공식 공개 목록을 확인했으며 로그인한 신청 상세를 확인한 것은 아닙니다.": [
      "正確な申込開始・締切時刻・定員・詳細資格・現場出席時刻は未確認です。公式公開リストを確認したもので、ログインした申込詳細を確認したものではありません。",
      "准确的申请开始·截止时间·名额·详细资格·现场出席时间未确认。仅确认了官方公开列表，并非登录后的申请详情。",
      "The exact application start/deadline times, capacity, detailed eligibility, and on-site check-in time are unconfirmed. The official public list was checked, not the logged-in application detail."],
    "시작 시각·입장 준비물·개인 결과 확인 경로는 미확인입니다.": [
      "開始時刻・入場の持ち物・個人結果の確認経路は未確認です。", "开始时间、入场物品、个人结果查询途径未确认。", "The start time, entry items, and personal result-check path are unconfirmed."],
    "회차별 잔여석과 자세한 예매 조건은 공식 예매처에서 확인하세요.": [
      "回別の残席と詳細な予約条件は公式予約サイトで確認してください。", "每场剩余座位和详细购票条件请在官方购票平台确认。", "Check per-session remaining seats and detailed ticketing conditions on the official site."],
    "현재 잔여석·입장 준비물·공지 게시일·개인 당첨 결과는 미확인입니다.": [
      "現在の残席・入場の持ち物・告知掲載日・個人の当選結果は未確認です。", "当前剩余座位、入场物品、公告发布日期、个人中选结果未确认。", "Current remaining seats, entry items, notice date, and personal win results are unconfirmed."],
    "공지 게시일과 개인 예매·당첨 결과 확인 경로는 미확인입니다.": [
      "告知掲載日と個人の予約・当選結果の確認経路は未確認です。", "公告发布日期及个人购票·中选结果查询途径未确认。", "The notice date and personal booking/win result-check path are unconfirmed."],
    "공지 게시일·회차별 잔여석·예매 마감 시각은 이번 확인에서 확정하지 않았습니다.": [
      "告知掲載日・回別の残席・予約締切時刻は今回の確認で確定していません。", "公告发布日期·每场剩余座位·购票截止时间在本次确认中未确定。", "The notice date, per-session remaining seats, and ticket deadline were not fixed in this check."],
    "신청 시작·마감시각, 정원, 회차별 준비물과 별도 방송일은 미확인입니다.": [
      "申込開始・締切時刻、定員、回別の持ち物と別途の放送日は未確認です。", "申请开始·截止时间、名额、每场物品及单独播出日未确认。", "Application start/deadline times, capacity, per-session items, and a separate broadcast date are unconfirmed."],
    "장르·시각·장소·관람 연령·입장 준비물·예매 시작과 개인 결과 확인 경로는 미확인입니다.": [
      "ジャンル・時刻・会場・観覧年齢・入場の持ち物・予約開始と個人結果の確認経路は未確認です。",
      "类型·时间·地点·观览年龄·入场物品·开票时间及个人结果查询途径未确认。",
      "Genre, time, venue, viewing age, entry items, ticket-open time, and the personal result-check path are unconfirmed."],
    "장르·관람 연령·입장 준비물·개인 예매 및 당첨 결과 확인 경로는 미확인입니다.": [
      "ジャンル・観覧年齢・入場の持ち物・個人の予約および当選結果の確認経路は未確認です。",
      "类型·观览年龄·入场物品·个人购票及中选结果查询途径未确认。",
      "Genre, viewing age, entry items, and the personal booking/win result-check path are unconfirmed."],
    "관람 연령·입장 준비물·개인 예매 결과 확인 경로는 미확인입니다.": [
      "観覧年齢・入場の持ち物・個人の予約結果の確認経路は未確認です。", "观览年龄·入场物品·个人购票结果查询途径未确认。", "Viewing age, entry items, and the personal booking-result check path are unconfirmed."],
    "신청 시작·마감시각·정원·세부 자격·현장 출석시각은 미확인입니다. 공개 목록을 확인했으며 로그인한 신청 상세 화면을 확인한 것은 아닙니다.": [
      "申込開始・締切時刻・定員・詳細資格・現場出席時刻は未確認です。公開リストを確認したもので、ログインした申込詳細画面を確認したものではありません。",
      "申请开始·截止时间·名额·详细资格·现场出席时间未确认。仅确认了公开列表，并非登录后的申请详情页面。",
      "The application start/deadline times, capacity, detailed eligibility, and on-site check-in time are unconfirmed. The public list was checked, not the logged-in application detail screen."],
    "회차 시작 시각, 예매 시작·마감, 입장 준비물은 이번 확인 범위에서 미확인입니다.": [
      "回の開始時刻、予約開始・締切、入場の持ち物は今回の確認範囲では未確認です。",
      "场次开始时间、开票开始/截止、入场物品在本次确认范围内未确认。",
      "The session start time, ticket open/close, and entry items are unconfirmed within this check's scope."],

    // ---- 1-J. scopeNote ----
    "KBS 공식 공개방청 목록에서 확인한 회차입니다.": [
      "KBS公式の公開観覧リストで確認した回です。", "为在KBS官方公开观览列表中确认的场次。", "This session was confirmed in the KBS official public audience list."],
    "SF9·TNX 우선 관심 대상 외에 확인된 추가 공식 팬미팅 후보입니다.": [
      "SF9・TNX優先関心対象以外で確認された追加の公式ファンミーティング候補です。",
      "为SF9·TNX优先关注对象以外确认的追加官方粉丝见面会候选。",
      "An additional official fan-meeting candidate confirmed outside the SF9/TNX priority targets."],

    // ---- 1-K. 방송·기타 안내 카드 공통 라벨/문구 ----
    "확인된 항목": ["確認された項目", "已确认项目", "Confirmed items"],
    "미확인 항목": ["未確認項目", "未确认项目", "Unconfirmed items"],
    "공식 안내 경로": ["公式案内経路", "官方说明途径", "Official guide path"],
    "방송 안내 · 방청 모집 미확인": ["放送案内 · 観覧募集は未確認", "播出说明 · 观览招募未确认", "Broadcast info · audience recruitment unconfirmed"],
    "프로그램 홈": ["番組ホーム", "节目首页", "Program home"],
    "공식 안내 새 탭": ["公式案内を新しいタブで開く", "在新标签页打开官方说明", "Open official guide in new tab"],
    "공식 게시판": ["公式掲示板", "官方公告板", "Official board"],
    "근거: ": ["根拠: ", "依据: ", "Basis: "],
    "확인한 신청 방법: ": ["確認した申込方法: ", "已确认的申请方式: ", "Confirmed application method: "],
    "공식 안내 조회 시각: ": ["公式案内の照会時刻: ", "官方说明查询时间: ", "Official guide checked at: "],
    " (한국 시각)": [" (韓国時間)", "（韩国时间）", " (Korean time)"],
    "공식 안내 조회 시각: 미확인": ["公式案内の照会時刻: 未確認", "官方说明查询时间: 未确认", "Official guide checked at: unconfirmed"],

    // ---- 1-L. 방송 안내 카드 본문 (broadcastGuides) ----
    "SBS Player 앱에서 방청신청·당첨확인·입장을 진행합니다. 홈페이지에서는 신청·당첨확인이 불가하다고 안내합니다.": [
      "SBS Playerアプリで観覧申込・当選確認・入場を行います。ホームページでは申込・当選確認ができないと案内しています。",
      "在SBS Player应用中完成观览申请·中选确认·入场。官网说明无法进行申请和中选确认。",
      "Audience applications, win confirmation, and entry are handled in the SBS Player app. The website states that applications and win confirmation cannot be done there."],
    "SBS 공식 방청 안내 본문": [
      "SBS公式観覧案内の本文", "SBS官方观览说明正文", "SBS official audience guide body"],
    "SBS Player 앱을 통해 방청신청·당첨확인·방청입장을 진행합니다.": [
      "SBS Playerアプリを通じて観覧申込・当選確認・観覧入場を行います。", "通过SBS Player应用进行观览申请·中选确认·观览入场。", "Audience applications, win confirmation, and audience entry are handled via the SBS Player app."],
    "홈페이지에서는 방청 신청 및 당첨 확인이 불가합니다.": [
      "ホームページでは観覧申込および当選確認ができません。", "官网上无法进行观览申请和中选确认。", "Applications and win confirmation cannot be done on the website."],
    "당첨 알림은 앱 푸시로 발송되며 별도 SMS는 발송하지 않는다고 안내합니다.": [
      "当選通知はアプリのプッシュで送信され、別途SMSは送信しないと案内しています。", "说明中选通知通过应用推送发送，不另发短信。", "The notice states that win notifications are sent via app push, with no separate SMS."],
    "현재 인기가요 모집 회차·모집 기간·정원·상세 자격": [
      "現在の「人気歌謡」募集回・募集期間・定員・詳細資格", "当前《人气歌谣》招募场次·招募期间·名额·详细资格", "Current Inkigayo recruitment session, period, capacity, and detailed eligibility"],
    "프로그램별 앱 화면의 세부 위치는 이번 원문에서 확인하지 못했습니다.": [
      "番組ごとのアプリ画面の詳細位置は今回の原文で確認できませんでした。", "各节目应用界面的具体位置未能在本次原文确认。", "The detailed location in the app for each program could not be confirmed in this source."],
    "SBS Player 앱에서 확인합니다. 이 앱은 개인 당첨 결과를 조회하지 않습니다.": [
      "SBS Playerアプリで確認します。このアプリは個人の当選結果を照会しません。", "在SBS Player应用中确认。本应用不查询个人中选结果。", "Check in the SBS Player app. This app does not look up personal win results."],
    "공식 공통 방청 안내 확인(현재 모집 회차 미확인)": [
      "公式共通観覧案内を確認(現在の募集回は未確認)", "已确认官方通用观览说明（当前招募场次未确认）", "Official common audience guide confirmed (current recruitment session unconfirmed)"],
    "공식 안내(시청자위원회모집)": [
      "公式案内(視聴者委員会募集)", "官方说明（观众委员会招募）", "Official guide (viewer committee recruitment)"],
    "공식 방청 게시판": ["公式観覧掲示板", "官方观览公告板", "Official audience board"],
    "공식 시청자위원회·방청 게시판에서 현재 모집 여부를 확인하세요. 아래 추첨 조건은 지난 11/14 회차 사례입니다.": [
      "公式の視聴者委員会・観覧掲示板で現在の募集有無を確認してください。下記の抽選条件は前回11/14回の事例です。",
      "请在官方观众委员会·观览公告板确认当前是否招募。下方抽签条件为上一次11/14场次的事例。",
      "Check the current recruitment status on the official viewer committee / audience board. The lottery conditions below are from the previous 11/14 session."],
    "공식 게시판(방청 게시판) 본문": [
      "公式掲示板(観覧掲示板)の本文", "官方公告板（观览公告板）正文", "Official board (audience board) body"],
    "방청권 당첨자는 별도 방청신청이 아니라 '시청자위원회' 활동자 중 추첨되는 구조(지난 2026-11-14 회차 81기 시청자위원회 대상 추첨 안내 기준)": [
      "観覧券の当選者は別途の観覧申込ではなく「視聴者委員会」活動者の中から抽選される構造(前回2026-11-14回 81期視聴者委員会対象の抽選案内基準)",
      "观览券中选者并非另行申请，而是从“观众委员会”活动者中抽签产生（基于2026-11-14场次第81期观众委员会抽签说明）",
      "Audience ticket winners are drawn from 'viewer committee' participants rather than a separate application (based on the 2026-11-14 session's 81st viewer committee lottery notice)"],
    "공식 신청/공지 진입 경로: 쇼! 음악중심 홈 → '시청자위원회모집'(recruit)": [
      "公式申込/告知の入口: ショー!音楽中心 ホーム → 「視聴者委員会募集」(recruit)",
      "官方申请/公告入口：Show! 音乐中心 首页 → “观众委员会招募”(recruit)",
      "Official application/notice entry: Show! Music Core home → 'Viewer Committee Recruitment' (recruit)"],
    "현재 모집중인 시청자위원회 기수·모집 기간·신청 자격": [
      "現在募集中の視聴者委員会の期・募集期間・申込資格", "当前招募中的观众委员会期数·招募期间·申请资格", "Current viewer committee round, recruitment period, and eligibility"],
    "2020년 31기 모집 폼은 마감된 과거 자료로 현재 회차가 아님": [
      "2020年の31期募集フォームは締切済みの過去資料であり現在の回ではない", "2020年第31期招募表单为已截止的过往资料，非当前场次", "The 2020 31st-round recruitment form is closed past material, not the current session"],
    "2026-11-14(토) 14:20 방청 안내(81기 시청자위원회 대상 추첨)는 지난 회차 사례이며, 현재 신청 가능·동일 기수라는 뜻이 아닙니다.": [
      "2026-11-14(土)14:20の観覧案内(81期視聴者委員会対象抽選)は前回回の事例であり、現在申込可能・同一期という意味ではありません。",
      "2026-11-14(六) 14:20 观览说明（第81期观众委员会抽签）为上一场次事例，并非表示当前可申请或同一期数。",
      "The 2026-11-14 (Sat) 14:20 audience notice (81st viewer committee lottery) is a past-session case and does not mean it is currently open or the same round."],
    "MBC 공식 방청 게시판에 11월 21일 방청권 당첨자 안내가 11월 19일 14:30 게시되었습니다. 안내의 입장 시각은 11월 21일 14:20입니다. 새 모집 여부는 확인되지 않았습니다.": [
      "MBC公式観覧掲示板に11月21日の観覧券当選者案内が11月19日14:30に掲載されました。案内の入場時刻は11月21日14:20です。新規募集の有無は確認されていません。",
      "MBC官方观览公告板于11月19日14:30发布了11月21日观览券中选者说明。说明中的入场时间为11月21日14:20。是否新增招募未确认。",
      "The MBC official audience board posted the Nov 21 audience ticket winner notice on Nov 19 at 14:30. The entry time in the notice is Nov 21 at 14:20. Whether there is a new recruitment is unconfirmed."],
    "11월 21일 회차 당첨자 안내 확인 · 새 모집 미확인": [
      "11月21日回の当選者案内を確認 · 新規募集は未確認", "已确认11月21日场次中选者说明 · 新增招募未确认", "Nov 21 session winner notice confirmed · new recruitment unconfirmed"],
    "KBS 뮤직뱅크": ["KBSミュージックバンク", "KBS 音乐银行", "KBS Music Bank"],
    "일반 신청 안내": ["一般申込案内", "普通申请说明", "General application info"],
    "KBS 회원 로그인 후 공식 회차 목록에서 날짜를 선택해 신청합니다. 목록 상태와 회차별 신청 기간을 다시 확인하세요.": [
      "KBS会員ログイン後、公式の回リストで日付を選択して申し込みます。リストの状態と回別の申込期間を再確認してください。",
      "登录KBS会员后在官方场次列表选择日期申请。请再次确认列表状态和各场次申请期间。",
      "Log in as a KBS member, select a date in the official session list, and apply. Recheck the list status and each session's application period."],
    "KBS 공식 공통 가이드와 프로그램별 공개 회차 목록": [
      "KBS公式共通ガイドと番組別の公開回リスト", "KBS官方通用指南及各节目公开场次列表", "KBS official common guide and per-program public session lists"],
    "KBS 회원 로그인 후 회차를 선택해 신청합니다.": [
      "KBS会員ログイン後に回を選択して申し込みます。", "登录KBS会员后选择场次申请。", "Log in as a KBS member, select a session, and apply."],
    "당첨 여부는 방청 확인/취소에서 확인하며 지정석은 당첨 후 좌석 선택이 필요합니다.": [
      "当選有無は観覧確認/キャンセルで確認し、指定席は当選後に座席選択が必要です。", "是否中选在观览确认/取消中查看，指定席需在中选后选座。", "Check win status in audience confirmation/cancellation; reserved seats require seat selection after winning."],
    "공통 가이드는 본인·동반자 신분증과 방청권·좌석권 확인을 안내합니다.": [
      "共通ガイドは本人・同伴者の身分証と観覧券・座席券の確認を案内します。", "通用指南说明需核对本人及同行者身份证、观览券、座席券。", "The common guide states to verify your and your companion's ID and the audience/seat tickets."],
    "확인한 회차: 2026.11.20 17:15 · 신청마감": [
      "確認した回: 2026.11.20 17:15 · 申込締切", "已确认场次：2026.11.20 17:15 · 申请截止", "Confirmed session: 2026.11.20 17:15 · Application closed"],
    "회차별 신청 시작·마감시각·정원·세부 자격": [
      "回別の申込開始・締切時刻・定員・詳細資格", "各场次申请开始·截止时间·名额·详细资格", "Per-session application start/deadline times, capacity, and detailed eligibility"],
    "공통 가이드 조건을 개별 회차의 모든 조건으로 확정하지 않습니다.": [
      "共通ガイドの条件を個別回のすべての条件として確定しません。", "不将通用指南条件确定为各场次的全部条件。", "The common guide conditions are not treated as the full conditions of each individual session."],
    "KBS 공식 방청 확인/취소에서 확인하세요. 이 앱은 개인 결과를 조회하지 않습니다.": [
      "KBS公式の観覧確認/キャンセルで確認してください。このアプリは個人結果を照会しません。", "请在KBS官方观览确认/取消中查看。本应用不查询个人结果。", "Check in KBS official audience confirmation/cancellation. This app does not look up personal results."],
    "일반 신청 안내 · 확인한 회차 신청마감": [
      "一般申込案内 · 確認した回は申込締切", "普通申请说明 · 已确认场次申请截止", "General application info · confirmed session closed"],

    // ---- 1-M2. 업데이트 상태 / 알림 설정 / 이용 안내 (정적 UI) ----
    "자료 확인 상태: 아직 확인 전": [
      "資料確認状態: 未確認", "资料确认状态：尚未确认", "Data status: not yet checked"],
    "마지막 확인 시각: 아직 없음": [
      "最終確認時刻: まだなし", "最后确认时间：暂无", "Last checked: none yet"],
    "자료 확인 상태: 일부 확인": [
      "資料確認状態: 一部確認", "资料确认状态：部分确认", "Data status: partially checked"],
    "자료 확인 상태: 확인 완료": [
      "資料確認状態: 確認完了", "资料确认状态：确认完成", "Data status: check complete"],
    "자료 확인 상태: 확인 실패": [
      "資料確認状態: 確認失敗", "资料确认状态：确认失败", "Data status: check failed"],
    "자료 확인 상태: 상태 알 수 없음": [
      "資料確認状態: 不明", "资料确认状态：未知", "Data status: unknown"],
    "아직 실제 공시 확인 결과가 이 화면에 반영되지 않았습니다. 결과가 반영되면 이 화면에 표시됩니다.": [
      "まだ実際の開示確認結果がこの画面に反映されていません。反映されるとこの画面に表示されます。",
      "实际的公告确认结果尚未反映到此页面。一旦反映将在此页面显示。",
      "The actual filing check results have not yet been reflected on this screen. They will appear here once reflected."],
    "아직 확인하지 않은 분야: 없음": [
      "まだ確認していない分野: なし", "尚未确认的领域：无", "Fields not yet checked: none"],
    "확인 예정: 매일 09:00·18:00 (한국 시각)": [
      "確認予定: 毎日09:00・18:00 (韓国時間)", "计划确认：每日09:00·18:00（韩国时间）", "Scheduled check: daily 09:00 & 18:00 (Korean time)"],
    "현재 예약 상태: 매일 09:00·18:00(한국 시각) 정기 확인 활성화": [
      "現在の予約状態: 毎日09:00・18:00(韓国時間)の定期確認が有効",
      "当前预约状态：每日09:00·18:00（韩国时间）定期确认已启用",
      "Current schedule: daily 09:00 & 18:00 (Korean time) regular checks enabled"],
    "정기 확인(공연·방청 공지와 기업 공시)이 활성화되어 있습니다. 확인 결과는 이 채팅으로 보고하고, HTTPS 앱에 등록한 기기로 발송을 요청합니다.": [
      "定期確認(公演・観覧告知と企業開示)が有効です。確認結果はこのチャットで報告し、HTTPSアプリに登録した端末へ送信を要求します。",
      "定期确认（演出·观览公告与企业公告）已启用。确认结果将在此聊天报告，并向HTTPS应用已注册的设备请求发送。",
      "Regular checks (show/audience notices and corporate filings) are enabled. Results are reported in this chat, and sending to devices registered in the HTTPS app is requested."],
    "발송 요청이 서버에 접수되는 것과 휴대폰이 실제로 알림을 받는 것은 다릅니다. 실제 수신은 사용자가 해당 기기에서 직접 확인해야 합니다.": [
      "送信要求がサーバーに受理されることと、携帯が実際に通知を受け取ることは異なります。実際の受信はユーザーが該当端末で直接確認する必要があります。",
      "发送请求被服务器受理与手机实际收到通知是不同的。实际接收需用户在相应设备上直接确认。",
      "A send request being accepted by the server differs from the phone actually receiving a notification. Actual receipt must be confirmed by the user on the device."],
    "1. 휴대폰 푸시 등록": [
      "1. 携帯プッシュ登録", "1. 手机推送注册", "1. Mobile push registration"],
    "그 휴대폰의 Chrome에서 이 주소를 열고": [
      "その携帯のChromeでこのアドレスを開き", "在该手机的Chrome中打开此地址，并", "Open this address in Chrome on that phone and"],
    "휴대폰 푸시 연결 준비 중": [
      "携帯プッシュ接続を準備中", "手机推送连接准备中", "Preparing mobile push connection"],
    "이 휴대폰 푸시 등록": [
      "この携帯をプッシュ登録", "注册此手机推送", "Register this phone for push"],
    "푸시 등록 해제": [
      "プッシュ登録解除", "取消推送注册", "Unregister push"],
    "푸시 테스트 발송": [
      "プッシュテスト送信", "推送测试发送", "Send push test"],
    "상태 다시 확인": [
      "状態を再確認", "重新确认状态", "Recheck status"],
    "휴대폰 번호(한국 010)": [
      "携帯番号(韓国 010)", "手机号码（韩国 010）", "Phone number (Korea 010)"],
    "숫자만 또는 하이픈 포함 입력 가능. 한국 휴대폰(010)만 등록됩니다.": [
      "数字のみまたはハイフン付きで入力可能。韓国の携帯(010)のみ登録されます。",
      "可输入纯数字或含连字符。仅可注册韩国手机（010）。",
      "Enter digits only or with hyphens. Only Korean mobile numbers (010) can be registered."],
    "문자(SMS) 수신에 동의합니다.": [
      "短信(SMS)受信に同意します。", "同意接收短信(SMS)。", "I agree to receive SMS."],
    "전화번호 저장": [
      "電話番号を保存", "保存电话号码", "Save phone number"],
    "등록 해제": [
      "登録解除", "取消注册", "Unregister"],
    "문자 시험 발송": [
      "短信テスト送信", "短信测试发送", "Send SMS test"],
    "이 화면에 대한 안내": [
      "この画面についての案内", "关于此页面的说明", "About this screen"],
    "모든 시각은 한국 시각으로 표시합니다.": [
      "すべての時刻は韓国時間で表示します。", "所有时间均以韩国时间显示。", "All times are shown in Korean time."],
    "지난 공연·방청 예시는 종료 다음날부터 7일이 지나면 목록에서 내려갑니다. 종료 당일과 7일째는 표시합니다.": [
      "過去の公演・観覧例は終了翌日から7日が過ぎると一覧から外れます。終了当日と7日目は表示します。",
      "往期演出·观览示例自结束次日起满7天后从列表移除。结束当日和第7天仍会显示。",
      "Past show/audience examples are dropped from the list 7 days after the day following the end. The end day and the 7th day are shown."],
    "종료일을 확인하지 못한 행사도 표시하지 않습니다. 최근 종료로 추정하지 않습니다.": [
      "終了日を確認できなかった行事も表示しません。最近終了と推定しません。",
      "结束日期未能确认的活动也不显示。不推测为近期结束。",
      "Events whose end date could not be confirmed are not shown either. They are not assumed to have ended recently."],
    "기업 공시는 한국 오늘 기준 최근 6개월(오늘 포함)만 표시합니다.": [
      "企業開示は韓国の今日基準で直近6か月(今日を含む)のみ表示します。",
      "企业公告仅显示以韩国今日为准的最近6个月（含今日）。",
      "Corporate filings are shown only for the last 6 months as of today in Korea (including today)."],
    "개인 준비 메모는 공식 접수·인증·당첨 결과와 다르며 새로고침하면 초기화됩니다.": [
      "個人の準備メモは公式の受付・認証・当選結果とは異なり、再読み込みで初期化されます。",
      "个人准备备忘与官方受理·认证·中选结果不同，刷新后即重置。",
      "Personal prep notes differ from official acceptance/verification/win results and reset on reload."],
    "원문은 새 탭으로 열립니다.": [
      "原文は新しいタブで開きます。", "原文将在新标签页打开。", "Source links open in a new tab."],
    "자동 신청·개인 당첨 확인·자동 결제는 제공하지 않습니다.": [
      "自動申込・個人の当選確認・自動決済は提供しません。", "不提供自动申请·个人中选确认·自动支付。", "Automatic applications, personal win checks, and automatic payments are not provided."],
    "홈 대표 화면의 큰 사진은 이 앱을 위해 만든 테마 이미지이며 실제 행사 사진이 아닙니다.": [
      "ホーム代表画面の大きな写真はこのアプリ用に作成したテーマ画像で、実際の行事写真ではありません。",
      "首页主画面的大图为该应用制作的主题图片，并非实际活动照片。",
      "The large image on the home screen is a theme image made for this app, not an actual event photo."],
    "하단 메뉴": ["下部メニュー", "底部菜单", "Footer menu"],
    "홈": ["ホーム", "首页", "Home"],
    "알림 설정": ["通知設定", "通知设置", "Notification settings"],

    // ---- 1-M. 기타 방송 안내 (discoveryGuides) 공통 문구 ----
    "공식 안내 경로입니다. 방청 모집을 확인한 것이 아니며, 지난 회차 조건을 현재 안내로 쓰지 않습니다.": [
      "公式案内経路です。観覧募集を確認したものではなく、前回回の条件を現在の案内として使いません。",
      "为官方说明途径。并非确认了观览招募，也不将上一场次条件作为当前说明。",
      "This is the official guide path. It does not confirm audience recruitment, and past-session conditions are not used as current info."],
    "프로그램 홈에 방청객 모집 게시판이 있습니다.": [
      "番組ホームに観覧客募集掲示板があります。", "节目首页有观览观众招募公告板。", "The program home has an audience recruitment board."],
    "프로그램 홈에 방청신청 게시판이 있습니다.": [
      "番組ホームに観覧申込掲示板があります。", "节目首页有观览申请公告板。", "The program home has an audience application board."],
    "공개 공지는 지난 회차 1건뿐이며 이후는 비밀글입니다.": [
      "公開告知は前回回の1件のみで、以降は非公開(秘密)です。", "公开公告仅有上一场次1条，之后为私密帖。", "Only one public notice from the previous session exists; later ones are private."],
    "신청 방법·현재 모집 회차·자격·정원": [
      "申込方法・現在の募集回・資格・定員", "申请方式·当前招募场次·资格·名额", "Application method, current recruitment session, eligibility, capacity"],
    "공식 소개상 가수·배우·개그맨 장르 불문 노래·퍼포먼스 음악 쇼입니다.": [
      "公式紹介上、歌手・俳優・コメディアンなどジャンルを問わない歌・パフォーマンスの音楽ショーです。",
      "据官方介绍，是不分歌手、演员、喜剧人类型的歌唱·表演音乐秀。",
      "Per the official description, it is a music show featuring singing and performances regardless of performer type (singer/actor/comedian)."],
    "현재 회차 방청 모집 여부·일정·자격·정원": [
      "現在回の観覧募集有無・日程・資格・定員", "当前场次观览招募与否·日程·资格·名额", "Current session's recruitment status, schedule, eligibility, capacity"],
    "방송 안내 · 방청 모집 미확인. 확인한 공개 모집은 8월 11일 녹화분(7월 31일 게시)으로 종료되었으며 현재 모집으로 단정하지 않습니다.": [
      "放送案内 · 観覧募集は未確認。確認した公開募集は8月11日収録分(7月31日掲載)で終了しており、現在の募集とは断定しません。",
      "播出说明 · 观览招募未确认。已确认的公开招募为8月11日录制（7月31日发布）且已结束，不将其断定为当前招募。",
      "Broadcast info · audience recruitment unconfirmed. The confirmed public recruitment was for the Aug 11 recording (posted Jul 31) and has ended; it is not assumed to be the current recruitment."],
    "프로그램 홈에 시청소감·사연신청 게시판만 있고 방청 게시판이 없습니다.": [
      "番組ホームには視聴感想・エピソード募集掲示板のみで、観覧掲示板はありません。", "节目首页仅有观后感想·故事征集公告板，没有观览公告板。", "The program home has only a viewer-feedback/story board, with no audience board."],
    "지역을 찾아가는 출장 라이브 디너ショー 형식입니다.": [
      "地域を訪れる出張ライブディナーショー形式です。", "为走访各地的外景现场晚餐秀形式。", "It is a traveling live dinner-show format that visits different regions."],
    "현장 관객·공개녹화 모집 여부": [
      "現場観客・公開収録の募集有無", "现场观众·公开录制招募与否", "Whether on-site audience / public recording is recruited"],
    "방송 안내 · 방청 모집 미확인. 사연신청은 방청 신청이 아닙니다. 공개녹화·라디오 방청 근거는 확인하지 못했습니다.": [
      "放送案内 · 観覧募集は未確認。エピソード募集は観覧申込ではありません。公開収録・ラジオ観覧の根拠は確認できませんでした。",
      "播出说明 · 观览招募未确认。故事征集并非观览申请。未能确认公开录制·广播观览的依据。",
      "Broadcast info · audience recruitment unconfirmed. Story submissions are not audience applications. No basis for public recording or radio audience was confirmed."],
    "공식 페이지에 방송시간이 토요일 밤 9시 20분으로 안내됩니다.": [
      "公式ページに放送時間が土曜日午後9時20分と案内されています。", "官方页面说明播出时间为周六晚9点20分。", "The official page states the broadcast time as Saturday 9:20 PM."],

    // ---- 1-N. 홈/정적 UI 추가 보강 ----
    "공식 공지를 한곳에": [
      "公式告知をひとつの場所に", "把官方公告汇集一处", "Official notices in one place"],
    "진행중·예정 행사": [
      "開催中・予定のイベント", "进行中·预计活动", "Ongoing & upcoming events"],
    "기업공시": [
      "企業開示 · 保留", "企业公告 · 暂缓", "Corporate filings · on hold"],
    "기업공시": [
      "企業開示(保留)", "企业公告（暂缓）", "Corporate filings (on hold)"],
    "앱 안내": [
      "アプリ案内", "应用指南", "App guide"],
    "아래는 이 앱의 기능 안내 카드입니다. 위의 공시·공연 카드는 실제 확인 자료입니다.": [
      "以下はこのアプリの機能案内カードです。上部の開示・公演カードは実際に確認した資料です。",
      "以下是本应用的功能说明卡片。上方的公告·演出卡片为实际确认的资料。",
      "The cards below describe this app's features. The filing/show cards above are actually confirmed data."],
    "알림 설정": ["通知設定", "通知设置", "Notification settings"],
    "업데이트 상태": ["更新状況", "更新状态", "Update status"],
    "이용 안내": ["利用案内", "使用指南", "How to use"],
    "공연·팬미팅·음악방송·기타 행사": [
      "公演・ファンミーティング・音楽番組・その他イベント", "演出·粉丝见面会·音乐节目·其他活动", "Shows, fan meetings, music shows & other events"],
    "공연·방청 준비 안내": [
      "公演・観覧準備の案内", "演出·观览准备指南", "Show & audience prep guide"],
    "티켓·관람·신청 준비를 공식 공지에서 확인하세요.": [
      "チケット・観覧・申込の準備は公式告知で確認してください。", "请在官方公告确认门票·观览·申请的准备工作。", "Check the official notice for ticket/viewing/application prep."],
    "전체 찾기": ["全体検索", "全部搜索", "Search all"],
    "분류": ["分類", "分类", "Category"],
    "선택한 분류": ["選択した分類", "已选分类", "Selected categories"],
    "초기화": ["リセット", "重置", "Reset"],
    "찾을 항목": ["探す項目", "要查找的项目", "Items to find"],
    "행사 목록": ["イベント一覧", "活动列表", "Event list"],
    "일치하는 예시가 없습니다. 검색어를 지우거나 대분류를 바꾸세요.": [
      "一致する例がありません。検索語を消すか大分類を変更してください。", "没有匹配的示例。请清除搜索词或更换大分类。", "No matching examples. Clear the search or change the main category."],
    "행사 안내": ["イベント案内", "活动指南", "Event guide"],
    "기업 공시": ["企業開示", "企业公告", "Corporate filings"],
    "공시 대상 기업": ["開示対象企業", "公告对象企业", "Filing target companies"],
    "공시 대상 기업 목록 펼치기": ["開示対象企業リストを展開", "展开公告对象企业列表", "Expand filing target company list"],
    "확인된 공시": ["確認された開示", "已确认的公告", "Confirmed filings"],
    "1. 휴대폰 푸시 등록": ["1. 携帯プッシュ登録", "1. 手机推送注册", "1. Mobile push registration"],
    "2. 문자(SMS) 수신 등록": ["2. 短信(SMS)受信登録", "2. 短信(SMS)接收注册", "2. SMS receipt registration"],
    "업데이트 상태": ["更新状況", "更新状态", "Update status"],
    "이 화면에 대한 안내": ["この画面についての案内", "关于此页面的说明", "About this screen"],
    "이 칸은 개인 준비 메모입니다. 표시해도 신청·당첨 처리되지 않으며, 새로고침하면 초기화됩니다.": [
      "この欄は個人の準備メモです。チェックしても申込・当選処理はされず、再読み込みで初期化されます。",
      "此栏为个人准备备忘。勾选也不会进行申请·中选处理，刷新后即重置。",
      "This field is a personal prep note. Checking it does not apply or win anything, and it resets on reload."],
    "직업 분야 확인 출처(공식 프로필):": [
      "職業分野の確認出典(公式プロフィール):", "职业领域确认来源（官方简介）：", "Field verification source (official profile):"],
    "포스터 출처(공식) 새 탭으로 열기": [
      "ポスター出典(公式)を新しいタブで開く", "在新标签页打开海报来源（官方）", "Open poster source (official) in new tab"],
    "종료일: 미정(공식 원문에 '오픈런' 명시)": [
      "終了日: 未定(公式原文に「オープンラン」明記)", "结束日期：未定（官方原文标注“长期公演”）", "End date: undecided (source states 'open run')"],

    // ---- 1-O. 상세 섹션 제목(정적) ----
    "해야 할 순서": ["やることの順序", "需做事项顺序", "Steps to take"],
    "시간표 — 한국 시각": ["タイムテーブル — 韓国時間", "时间表 — 韩国时间", "Schedule — Korean time"],
    "일정 안내": ["日程案内", "日程说明", "Schedule info"],
    "행사 요약": ["イベント概要", "活动概要", "Event summary"],
    "공식 안내": ["公式案内", "官方说明", "Official guide"],
    "공식 출처": ["公式の出典", "官方出处", "Official sources"],
    "방송별 신청 안내": ["番組別の申込案内", "按节目分类的申请说明", "Application guide by program"],
    "기타 행사·방송 안내": ["その他のイベント・番組案内", "其他活动·节目指南", "Other events & shows guide"],

    // ---- 1-P. broadcastGuides 잔여 ----
    "일반 신청 안내 · 확인한 회차 신청가능 표시(마감시각 미확인)": [
      "一般申込案内 · 確認した回は申込可能表示(締切時刻未確認)",
      "一般申请说明 · 已确认场次显示“可申请”（截止时间未确认）",
      "General application guide · confirmed session shows 'open' (deadline time unconfirmed)"],
    "확인한 회차: 2026.11.30 19:00 · 신청가능 표시, 시작·마감시각 미확인": [
      "確認した回: 2026.11.30 19:00 · 申込可能表示、開始・締切時刻未確認",
      "已确认场次: 2026.11.30 19:00 · 显示“可申请”，开始·截止时间未确认",
      "Confirmed session: 2026.11.30 19:00 · shown as 'open'; start/deadline times unconfirmed"],

    // ---- 1-Q. discoveryGuides 잔여 (기타 방송·시사회·공모 안내 본문) ----
    "신청 시작·마감시각·로그인 신청 상세의 자격·정원": [
      "申込開始・締切時刻・ログイン申込詳細の資格・定員",
      "申请开始·截止时间·登录申请详情的资格·名额",
      "Application start/deadline times; login application eligibility and capacity"],
    "공통 가이드 외 회차별 동반자·좌석·현장 조건": [
      "共通ガイド以外の回別の同伴者・座席・現場条件",
      "通用指南之外各场次的同行者·座席·现场条件",
      "Per-session companion, seating, and on-site conditions beyond the common guide"],
    "지역을 찾아가는 출장 라이브 디너쇼 형식입니다.": [
      "地域を訪ねる出張ライブディナーショー形式です。",
      "为走访各地的巡回现场晚餐秀形式。",
      "It is a traveling live dinner-show format that visits regional venues."],
    "현재 방송 안내 · 방청 모집 미확인. 토요일 21:20은 방송 시간이며 녹화·신청 시각이 아닙니다.": [
      "現在の番組案内 · 観覧募集は未確認。土曜21:20は放送時間であり、収録・申込時刻ではありません。",
      "当前节目说明 · 观览招募未确认。周六21:20为播出时间，并非录制·申请时间。",
      "Current program guide · audience recruitment unconfirmed. Saturday 21:20 is the broadcast time, not the recording/application time."],
    "메뉴는 시청자 게시판·공지사항만 있고 방청객 모집 메뉴가 없습니다.": [
      "メニューは視聴者掲示板・お知らせのみで、観覧客募集メニューがありません。",
      "菜单仅有观众公告板·通知事项，没有观览观众招募菜单。",
      "The menu has only a viewer board and notices; there is no audience recruitment menu."],
    "방청·공개녹화 모집 여부와 일정": [
      "観覧・公開収録募集の有無と日程",
      "观览·公开录制招募与否及日程",
      "Whether audience/public-recording recruitment exists and its schedule"],
    "공식 공개방청 페이지의 존재는 확인했습니다. 다만 ‘기간 종료’ 표기와 ‘언제나 방청가능’ 옵션이 함께 확인되어 현재 신청 가능 여부는 미확인입니다. 특정 회차 모집이 아니며 나이·도착 시각 등 조건을 이번 회차 준비물로 단정하지 않습니다.": [
      "公式の公開観覧ページの存在は確認しました。ただし「期間終了」表記と「いつでも観覧可能」オプションが同時に確認され、現在の申込可否は未確認です。特定回の募集ではなく、年齢・到着時刻などの条件を今回の回の持ち物と断定しません。",
      "已确认官方公开观览页面的存在。但“期间已结束”标记与“随时可观览”选项同时出现，当前是否可申请未确认。并非特定场次招募，也不将年龄·到达时间等条件断定为本次场次的物品。",
      "Confirmed that the official public audience page exists. However, both an 'ended' marker and an 'always available' option appear, so whether applications are currently open is unconfirmed. This is not a specific-session recruitment, and conditions such as age or arrival time are not asserted as this session's requirements."],
    "SBS 파워FM ‘두시탈출 컬투쇼’ 프로그램 공식 홈이 있고, 그 안에 공식 방청신청(radioticket) 페이지가 있습니다.": [
      "SBSパワーFM「2時脱出 コルトショー」の公式ホームがあり、その中に公式観覧申込(radioticket)ページがあります。",
      "有SBS Power FM“两点逃脱 Cultwo Show”节目官方首页，其中有官方观览申请（radioticket）页面。",
      "There is an official home for SBS Power FM's 'Two O'Clock Escape Cultwo Show,' and within it an official audience application (radioticket) page."],
    "공식 방청신청 페이지 응답에서 ‘기간이 종료 되었습니다’(isended=true) 표기와 ‘언제나 방청가능’(alwaysattend=true) 옵션이 함께 확인됩니다.": [
      "公式観覧申込ページの応答で「期間が終了しました」(isended=true)表記と「いつでも観覧可能」(alwaysattend=true)オプションが同時に確認されます。",
      "在官方观览申请页面的响应中，“期间已结束”（isended=true）标记与“随时可观览”（alwaysattend=true）选项同时出现。",
      "In the official application page's response, both an 'period ended' (isended=true) marker and an 'always available' (alwaysattend=true) option appear."],
    "현재 실제 방청 신청이 접수 중인지(종료 표기와 상시 옵션이 상충하여 원문만으로 확정 불가)": [
      "現在実際に観覧申込を受付中か(終了表記と常時オプションが相反し、原文のみでは確定不可)",
      "当前是否实际在受理观览申请（结束标记与常设选项相矛盾，仅凭原文无法确定）",
      "Whether audience applications are actually open now (the 'ended' marker and the always-on option conflict, so it cannot be determined from the source alone)"],
    "확인된 신청 가능 일시(공식 응답의 날짜 값이 유효하지 않음)": [
      "確認された申込可能日時(公式応答の日付値が有効でない)",
      "已确认的可申请日期时间（官方响应的日期值无效）",
      "Confirmed application availability (the official response's date value is not valid)"],
    "나이·도착 시각·요일 등 조건이 이번 회차에 실제로 유효한지": [
      "年齢・到着時刻・曜日などの条件が今回の回に実際に有効か",
      "年龄·到达时间·星期等条件在本次场次是否实际有效",
      "Whether conditions such as age, arrival time, and weekday are actually valid for this session"],
    "공식 안내·신청 경로의 존재를 확인한 것입니다. 개별 영화·회차는 이 자료에 만들지 않았습니다(일시 미확인). 특정 영화가 지금 신청 가능하다고 단정하지 않으며, 특정 작품의 현재 신청 가능 여부는 공식 안내에서 직접 확인하세요.": [
      "公式案内・申込経路の存在を確認したものです。個別の映画・回はこの資料に作成していません(日時未確認)。特定の映画が今申込可能と断定せず、特定作品の現在の申込可否は公式案内で直接確認してください。",
      "此为确认了官方说明·申请途径的存在。个别电影·场次未在本资料中生成（日期时间未确认）。不断定特定电影当前可申请，特定作品当前是否可申请请在官方说明直接确认。",
      "This confirms the existence of the official guide/application path. Individual films/sessions are not created in this material (dates unconfirmed). It does not assert that a specific film is currently open; check the official guide directly for a given title's current availability."],
    "SBS ‘접속! 무비월드’ 프로그램 공식 홈과 그 안의 공식 ‘시사회&예매권 신청’ 게시판 경로가 있습니다.": [
      "SBS「接続！ムービーワールド」の公式ホームと、その中の公式「試写会&予約券申込」掲示板の経路があります。",
      "有SBS“连接！Movie World”节目官方首页，以及其中官方“试映会&预售券申请”公告板途径。",
      "There is an official home for SBS's 'Connect! Movie World,' and within it a path to the official 'preview & ticket application' board."],
    "프로그램 공식 SNS(인스타그램 @sbsmovieworld)에서도 시사회·예매권 이벤트를 안내합니다.": [
      "番組公式SNS(Instagram @sbsmovieworld)でも試写会・予約券イベントを案内します。",
      "节目官方SNS（Instagram @sbsmovieworld）也介绍试映会·预售券活动。",
      "The program's official social media (Instagram @sbsmovieworld) also announces preview and ticket events."],
    "개별 시사회·예매권 이벤트의 날짜·장소·발표 방식·무대인사 유무": [
      "個別の試写会・予約券イベントの日付・会場・発表方式・舞台挨拶の有無",
      "个别试映会·预售券活动的日期·地点·公布方式·是否有舞台问候",
      "Individual preview/ticket events' dates, venues, announcement method, and whether there is a stage greeting"],
    "개별 이벤트의 신청 시작/마감 일시(공식 SNS 게시글 원문 미접근)": [
      "個別イベントの申込開始/締切日時(公式SNS投稿原文未アクセス)",
      "个别活动的申请开始/截止日期时间（官方SNS帖子原文未访问）",
      "Individual events' application start/deadline (official SNS post source not accessed)"],
    "공식 시청자 공모 안내 경로를 확인한 것입니다. 이는 시청자 참여·공모이며 일반 관객 방청 모집과 다릅니다. 폼 본문·현재 접수 여부·결과 방법은 미확인이며, 폼에 직접 가입하거나 제출하지 않았습니다.": [
      "公式の視聴者公募案内経路を確認したものです。これは視聴者参加・公募であり、一般観客の観覧募集とは異なります。フォーム本文・現在の受付有無・結果方法は未確認で、フォームに直接登録・提出していません。",
      "此为确认了官方观众招募说明途径。这是观众参与·招募，与普通观众的观览招募不同。表单正文·当前是否受理·结果方式未确认，且未在表单中直接注册或提交。",
      "This confirms the official viewer-call guide path. It is viewer participation/recruitment and differs from general audience recruitment. The form body, current acceptance status, and result method are unconfirmed, and no sign-up or submission was made to the form."],
    "SBS ‘틈만나면,’ 프로그램 공식 홈에 공식 시청자 공모 안내 페이지가 있습니다.": [
      "SBS「隙あらば、」の公式ホームに公式視聴者公募案内ページがあります。",
      "SBS“得空的话，”节目官方首页有官方观众招募说明页面。",
      "The official home of SBS's 'Whenever Possible,' has an official viewer-call guide page."],
    "안내 페이지의 신청 링크가 외부 ‘네이버 폼’으로 연결되는 것을 확인했습니다.": [
      "案内ページの申込リンクが外部の「NAVERフォーム」に接続されることを確認しました。",
      "已确认说明页面的申请链接连接到外部“NAVER表单”。",
      "Confirmed that the guide page's application link connects to an external 'Naver Form'."],
    "신청 폼의 세부 항목·결과 안내 방식(네이버 폼 본문 미확인)": [
      "申込フォームの詳細項目・結果案内方式(NAVERフォーム本文未確認)",
      "申请表单的详细项目·结果说明方式（NAVER表单正文未确认）",
      "The application form's detail fields and result-notification method (Naver Form body unconfirmed)"],
    "현재 접수 중인지 여부": [
      "現在受付中かどうか", "当前是否受理中", "Whether it is currently accepting"],
    "이 공모가 일반 관객 방청 모집인지 초대·섭외인지 (시청자 참여·공모이며 일반 관객 방청과 다름)": [
      "この公募が一般観客の観覧募集か招待・出演交渉か(視聴者参加・公募であり一般観客観覧とは異なる)",
      "该招募是普通观众观览招募还是邀请·联系（为观众参与·招募，与普通观众观览不同）",
      "Whether this call is general audience recruitment or invitation/casting (it is viewer participation/recruitment and differs from general audience viewing)"],
    "공식 안내 경로(방청프로그램 목록+개별 회차)를 확인했습니다. 조회 시점 신청가능 회차와 마감 회차가 모두 있으며, 이 상태는 조회 시점 표시입니다. 방송 편성 시각과 녹화 신청 시각을 구분합니다.": [
      "公式案内経路(観覧プログラム一覧+個別回)を確認しました。照会時点で申込可能回と締切回が両方あり、この状態は照会時点の表示です。放送編成時刻と収録申込時刻を区別します。",
      "已确认官方说明途径（观览节目列表+个别场次）。查询时点可申请场次与截止场次都存在，此状态为查询时点显示。区分播出编排时间与录制申请时间。",
      "Confirmed the official guide path (audience program list + individual sessions). At the time of checking, both open and closed sessions existed, and this status reflects the time of checking. Broadcast scheduling time and recording application time are distinguished."],
    "공식 공개 목록에서 2026년 11월 25일·12월 2일의 신청가능 표시 2회차를 확인했습니다.": [
      "公式公開リストで2026年11月25日・12月2日の申込可能表示2回を確認しました。",
      "已在官方公开列表确认2026年11月25日·12月2日的“可申请”标记2个场次。",
      "Confirmed in the official public list two sessions marked 'open' on 2026-11-25 and 2026-12-02."],
    "두 회차의 장소는 KBS 별관 공개홀·15세 이상입니다. 이전 회차의 KBS 신관 장소와 구분합니다.": [
      "2回の会場はKBS別館公開ホール・15歳以上です。以前の回のKBS新館の会場とは区別してください。",
      "两场次地点为KBS别馆公开厅·15岁以上。与上一场次的KBS新馆地点相区分。",
      "Both sessions are at KBS Annex Open Hall, ages 15+. This is distinguished from the previous session's KBS New Wing venue."],
    "공식 안내 경로(방청프로그램 목록+개별 회차)를 확인했습니다. 예정 회차가 여러 건 조회되며 조회 시점 신청가능/마감이 섞여 있습니다. 이 상태는 조회 시점 표시입니다.": [
      "公式案内経路(観覧プログラム一覧+個別回)を確認しました。予定回が複数照会され、照会時点で申込可能/締切が混在しています。この状態は照会時点の表示です。",
      "已确认官方说明途径（观览节目列表+个别场次）。查询到多个预定场次，查询时点的可申请/截止状态混杂。此状态为查询时点显示。",
      "Confirmed the official guide path (audience program list + individual sessions). Multiple scheduled sessions were found, with open/closed mixed at the time of checking. This status reflects the time of checking."],
    "공식 공개 목록에서 2026년 11월 29일~2027년 1월 31일의 신청가능 표시 10회차를 확인했습니다.": [
      "公式公開リストで2026年11月29日~2027年1月31日の申込可能表示10回を確認しました。",
      "已在官方公开列表确认2026年11月29日~2027年1月31日的“可申请”标记10个场次。",
      "Confirmed in the official public list ten sessions marked 'open' from 2026-11-29 to 2027-01-31."],
    "회차별 방청일시·장소·관람등급·당첨 발표일이 표시됩니다.": [
      "回別の観覧日時・会場・観覧等級・当選発表日が表示されます。",
      "按场次显示观览日期时间·地点·观览分级·中签公布日。",
      "Per session, the audience date/time, venue, rating, and winner-announcement date are shown."],
    "11월 28일(토)·29일(일) 각 14:00·18:30": [
      "11月28日（土）・29日（日） 各14:00・18:30",
      "11月28日（周六）和29日（周日）各14:00、18:30",
      "Nov 28 (Sat) and 29 (Sun), 14:00 and 18:30 each day"],
    "회차(날짜)가 확인되지 않은 기간 공연은 선택한 날짜에 ‘관람 가능 후보’로 표시합니다(확정 아님).": [
      "公演回が未確認の場合、選択した日の観劇候補として表示します。上演の有無は公式情報でご確認ください。",
      "场次尚未确认的演出会列为所选日期的候选。请以官方公布的场次为准。",
      "Shows with unconfirmed sessions appear as possible options for the selected date. Check the official listing to confirm a session."],
    "공식 목록의 확인된 회차는 KBS 별관 공개홀·15세 이상입니다.": [
      "公式リストの確認された回はKBS別館公開ホール・15歳以上です。",
      "官方列表中已确认的场次为KBS别馆公开厅·15岁以上。",
      "The confirmed sessions in the official list are at KBS Annex Open Hall, ages 15+."],

    // ---- 홈 필터·상태칩·요약(정적 고정 문장) ----
    "확인 범위: 공식 예매처·방송사·주최 공지에서 확인한 저장 자료입니다. 신청 가능 여부와 회차 조건은 원문에서 다시 확인하세요.": [
      "公式チケットサイト、放送局、主催者の告知に基づく情報です。申込受付状況や各回の参加条件は、公式の告知でご確認ください。",
      "信息来自官方票务平台、电视台及主办方公告。请查看原公告，确认是否仍可报名以及各场次的参加条件。",
      "Listings are based on notices from official ticket sellers, broadcasters and event organizers. Check the original notice for availability and entry requirements for each session."],
    "행사기간이 확인되지 않은 행사가 없습니다. 기간이 확인된 행사만 진행중/예정으로 분류합니다.": [
      "開催期間が確認されていないイベントはありません。期間が確認されたイベントのみ開催中/予定に分類します。",
      "没有未确认活动期间的简介。仅将已确认期间的活动归类为进行中/即将举行。",
      "There are no events with an unconfirmed period. Only events with a confirmed period are classified as ongoing/upcoming."],
    "지금은 새로 표시할 공연·팬미팅·음악방송 행사가 없습니다. 정기 확인 결과는 ‘업데이트 상태’에서 볼 수 있습니다.": [
      "現在、新たに表示する公演・ファンミーティング・音楽番組のイベントはありません。定期確認の結果は「更新状況」で確認できます。",
      "目前没有新可显示的演出·粉丝见面会·音乐节目活动。定期确认结果可在“更新状态”查看。",
      "There are no new shows, fan meetings, or music shows to display right now. See “Update status” for scheduled check results."],
    "업데이트 상태 보기": ["更新状況を見る", "查看更新状态", "View update status"],
    "휴대폰 푸시 알림 등록·해제와 상태를 관리합니다.": [
      "スマホプッシュ通知の登録・解除と状態を管理します。",
      "管理手机推送通知的注册·解除与状态。",
      "Manage registration, cancellation, and status of phone push notifications."],
    "정기 확인 시각과 수집·갱신 상태를 봅니다.": [
      "定期確認の時刻と収集・更新状況を見ます。",
      "查看定期确认时间与收集·更新状态。",
      "View the scheduled check times and collection/update status."],
    "이 화면의 범위와 한계를 안내합니다.": [
      "この画面の範囲と限界を案内します。",
      "说明本页面的范围与局限。",
      "Explains the scope and limitations of this screen."],
    "공시 수집 재개 시각은 미정입니다(단타시스템 구축 완료 후).": [
      "開示収集の再開時刻は未定です(短期売買システム構築の完了後)。",
      "公告收集的重启时间未定（短期交易系统构建完成后）。",
      "The restart time for filing collection is undecided (after the short-term trading system is built)."],
    "(제목 없음)": ["(タイトルなし)", "（无标题）", "(No title)"],
    "공식 원문 새 탭으로 열기": [
      "公式原文を新しいタブで開く",
      "在新标签页打开官方原文",
      "Open official source in a new tab"],
    "전체 상태": ["すべての状態", "全部状态", "All statuses"],
    "전체": ["すべて", "全部", "All"],
    "진행중·예정": ["開催中・予定", "进行中·即将举行", "Ongoing & upcoming"]
  };

  // ==========================================================================
  // 2. TEMPLATE 사전 — 슬롯({0},{1},…)을 가진 고정 문장. 슬롯 값(장소명·날짜 등)은 보존합니다.
  //    자료에서 장소명·날짜만 바뀌며 수백 번 반복되는 템플릿만 넣습니다.
  //    형태: { re: 정규식, out: [ja, zh-CN, en] }
  //    ※ {0} = 첫 번째 캡처 그룹(m[1]), {1} = 두 번째 캡처 그룹(m[2]) … 입니다.
  //      (m[0] 은 매치 전체이므로 {0} 이 m[0] 이 되면 원문이 중복되던 버그를 수정했습니다.)
  // ==========================================================================
  var TEMPLATES = [
    // 분류 칩: "전체 120", "공연 92", "팬미팅 15", "음악방송 1", "기타 행사·방송 12"
    { re: /^전체 (\d+)$/, out: ["すべて {0}", "全部 {0}", "All {0}"] },
    { re: /^공연 (\d+)$/, out: ["公演 {0}", "演出 {0}", "Shows {0}"] },
    { re: /^팬미팅 (\d+)$/, out: ["ファンミーティング {0}", "粉丝见面会 {0}", "Fan meetings {0}"] },
    { re: /^음악방송 (\d+)$/, out: ["音楽番組 {0}", "音乐节目 {0}", "Music shows {0}"] },
    { re: /^기타 행사·방송 (\d+)$/, out: ["その他のイベント・番組 {0}", "其他活动·节目 {0}", "Other events & shows {0}"] },
    // 표시 요약: "표시 대상 행사 106건 중 8건 표시 · <RANGE> · 행사 확인 2026-11-18 09:00:00 (한국 시각)"
    //   RANGE 는 고정 문장이므로 정규식에 리터럴로 넣고, 출력에 번역문을 직접 씁니다.
    { re: /^표시 대상 행사 (\d+)건 중 (\d+)건 표시 · 확인 범위: 공식 예매처·방송사·주최 공지에서 확인한 저장 자료입니다\. 신청 가능 여부와 회차 조건은 원문에서 다시 확인하세요\. · 행사 확인 (.+?) \(한국 시각\)$/,
      out: ["該当するイベント{0}件のうち{1}件を表示 · 公式チケットサイト、放送局、主催者の告知に基づく情報です。申込受付状況や各回の参加条件は、公式の告知でご確認ください。 · イベント確認 {2} (韓国時間)",
            "共找到 {0} 项活动，当前显示 {1} 项 · 信息来自官方票务平台、电视台及主办方公告。请查看原公告，确认是否仍可报名以及各场次的参加条件。 · 活动确认 {2}（韩国时间）",
            "{1} of {0} matching events shown · Listings are based on notices from official ticket sellers, broadcasters and event organizers. Check the original notice for availability and entry requirements for each session. · Events checked {2} (Korean time)"] },
    { re: /^표시 대상 행사 (\d+)건 중 (\d+)건 표시 · 확인 범위: 공식 예매처·방송사·주최 공지에서 확인한 저장 자료입니다\. 신청 가능 여부와 회차 조건은 원문에서 다시 확인하세요\.$/,
      out: ["該当するイベント{0}件のうち{1}件を表示 · 公式チケットサイト、放送局、主催者の告知に基づく情報です。申込受付状況や各回の参加条件は、公式の告知でご確認ください。",
            "共找到 {0} 项活动，当前显示 {1} 项 · 信息来自官方票务平台、电视台及主办方公告。请查看原公告，确认是否仍可报名以及各场次的参加条件。",
            "{1} of {0} matching events shown · Listings are based on notices from official ticket sellers, broadcasters and event organizers. Check the original notice for availability and entry requirements for each session."] },
    // 조건 없음(빈 목록)
    { re: /^선택한 조건에 해당하는 행사가 없습니다\. 확인 범위: 공식 예매처·방송사·주최 공지에서 확인한 저장 자료입니다\. 신청 가능 여부와 회차 조건은 원문에서 다시 확인하세요\. · 행사 확인 (.+?) \(한국 시각\)$/,
      out: ["選択した条件に該当するイベントがありません。公式チケットサイト、放送局、主催者の告知に基づく情報です。申込受付状況や各回の参加条件は、公式の告知でご確認ください。 · イベント確認 {0} (韓国時間)",
            "没有符合所选条件的活动。信息来自官方票务平台、电视台及主办方公告。请查看原公告，确认是否仍可报名以及各场次的参加条件。 · 活动确认 {0}（韩国时间）",
            "No events match the selected conditions. Listings are based on notices from official ticket sellers, broadcasters and event organizers. Check the original notice for availability and entry requirements for each session. · Events checked {0} (Korean time)"] },
    { re: /^선택한 조건에 해당하는 행사가 없습니다\. 확인 범위: 공식 예매처·방송사·주최 공지에서 확인한 저장 자료입니다\. 신청 가능 여부와 회차 조건은 원문에서 다시 확인하세요\.$/,
      out: ["選択した条件に該当するイベントがありません。公式チケットサイト、放送局、主催者の告知に基づく情報です。申込受付状況や各回の参加条件は、公式の告知でご確認ください。",
            "没有符合所选条件的活动。信息来自官方票务平台、电视台及主办方公告。请查看原公告，确认是否仍可报名以及各场次的参加条件。",
            "No events match the selected conditions. Listings are based on notices from official ticket sellers, broadcasters and event organizers. Check the original notice for availability and entry requirements for each session."] },

    // 날짜 그룹 제목: "2026-12-05 시작" — 날짜 값은 보존, " 시작" 접미사만 번역
    { re: /^(\d{4}-\d{2}-\d{2}) 시작$/, out: ["{0} 開始", "{0} 开始", "{0} starts"] },
    // 더 보기: "더 보기 (98건 남음)"
    { re: /^더 보기 \((\d+)건 남음\)$/, out: ["もっと見る (残り{0}件)", "查看更多（剩余{0}条）", "Show more ({0} remaining)"] },
    // 서비스 요약: "정기 확인 시각과 수집·갱신 상태를 봅니다. (행사 확인 <dt>) · 공시 확인 <dt>"
    //  ※ "기록 없음" 고정 문구를 먼저 처리하고, 그다음 날짜 슬롯형을 둡니다.
    { re: /^정기 확인 시각과 수집·갱신 상태를 봅니다\. \(행사 확인 기록 없음\) · 공시 확인 기록 없음$/,
      out: ["定期確認の時刻と収集・更新状況を見ます。(イベント確認記録なし) · 開示確認記録なし",
            "查看定期确认时间与收集·更新状态。（无活动确认记录） · 无公告确认记录",
            "View scheduled check times and collection/update status. (No event check record) · No filing check record"] },
    { re: /^정기 확인 시각과 수집·갱신 상태를 봅니다\. \(행사 확인 (.+?)\) · 공시 확인 기록 없음$/,
      out: ["定期確認の時刻と収集・更新状況を見ます。(イベント確認 {0}) · 開示確認記録なし",
            "查看定期确认时间与收集·更新状态。（活动确认 {0}） · 无公告确认记录",
            "View scheduled check times and collection/update status. (Events checked {0}) · No filing check record"] },
    { re: /^정기 확인 시각과 수집·갱신 상태를 봅니다\. \(행사 확인 기록 없음\) · 공시 확인 (.+)$/,
      out: ["定期確認の時刻と収集・更新状況を見ます。(イベント確認記録なし) · 開示確認 {0}",
            "查看定期确认时间与收集·更新状态。（无活动确认记录） · 公告确认 {0}",
            "View scheduled check times and collection/update status. (No event check record) · Filings checked {0}"] },
    { re: /^정기 확인 시각과 수집·갱신 상태를 봅니다\. \(행사 확인 (.+?)\) · 공시 확인 (.+)$/,
      out: ["定期確認の時刻と収集・更新状況を見ます。(イベント確認 {0}) · 開示確認 {1}",
            "查看定期确认时间与收集·更新状态。（活动确认 {0}） · 公告确认 {1}",
            "View scheduled check times and collection/update status. (Events checked {0}) · Filings checked {1}"] },
    { re: /^정기 확인 시각과 수집·갱신 상태를 봅니다\. \(행사 확인 (.+?)\)$/,
      out: ["定期確認の時刻と収集・更新状況を見ます。(イベント確認 {0})",
            "查看定期确认时间与收集·更新状态。（活动确认 {0}）",
            "View scheduled check times and collection/update status. (Events checked {0})"] },

    // 홈 공시 카드: "공시일 2026-11-18"
    { re: /^공시일 (\d{4}-\d{2}-\d{2})$/, out: ["開示日 {0}", "公告日 {0}", "Filing date {0}"] },

    { re: /^일정 (\d{4}-\d{2}-\d{2}(?: ~ \d{4}-\d{2}-\d{2})?) · 한국 시각$/, out: ["日程 {0}（韓国時間）", "日期 {0}（韩国时间）", "Date: {0} (Korean time)"] },
    // "○○에서 열리는 연극입니다. 회차별 공연 시간과 예매 상태는 상세 안내에서 확인하세요."
    {
      re: /^(.+?)에서 열리는 연극입니다\. 회차별 공연 시간과 예매 상태는 상세 안내에서 확인하세요\.$/,
      out: [
        "{0}で行われる演劇です。回別の公演時間と予約状況は詳細案内で確認してください。",
        "在{0}上演的话剧。每场的演出时间与购票状态请在详细说明中确认。",
        "A play held at {0}. Check each session's show time and booking status in the detailed guide."]
    },
    // "○○에서 공연되는 연극입니다. 공식 상세의 기간·장소를 확인했습니다."
    {
      re: /^(.+?)에서 공연되는 연극입니다\. 공식 상세의 기간·장소를 확인했습니다\.$/,
      out: [
        "{0}で上演される演劇です。公式詳細の期間・会場を確認しました。",
        "在{0}上演的话剧。已在官方详情确认期间·地点。",
        "A play staged at {0}. The period and venue were confirmed in the official detail."]
    },
    // "○○에서 진행 중인 오픈런 연극입니다. 종료일이 공식 원문에 없어 임의로 만들지 않았습니다."
    {
      re: /^(.+?)에서 진행 중인 오픈런 연극입니다\. 종료일이 공식 원문에 없어 임의로 만들지 않았습니다\.$/,
      out: [
        "{0}で上演中のオープンラン演劇です。終了日が公式原文にないため任意に作成していません。",
        "在{0}正在上演的长期公演话剧。因官方原文没有结束日期，故未擅自设定。",
        "An open-run play currently running at {0}. The end date is not in the official source, so it was not invented."]
    },
    // "공연장: ○○"  (conditions)
    {
      re: /^공연장: (.+)$/,
      out: ["会場: {0}", "场馆: {0}", "Venue: {0}"]
    },
    // "장소: ○○"  (conditions)
    {
      re: /^장소: (.+)$/,
      out: ["場所: {0}", "地点: {0}", "Location: {0}"]
    },
    // "공식 회차 장소: ○○"
    {
      re: /^공식 회차 장소: (.+)$/,
      out: ["公式回の会場: {0}", "官方场次地点: {0}", "Official session venue: {0}"]
    },
    // "확인 기준일: YYYY-MM-DD"
    {
      re: /^확인 기준일: (\d{4}-\d{2}-\d{2})$/,
      out: ["確認基準日: {0}", "确认基准日: {0}", "Checked as of: {0}"]
    },
    // "종료일: 공식 원문에 미표시(오픈런)"
    {
      re: /^종료일: 공식 원문에 미표시\(오픈런\)$/,
      out: [
        "終了日: 公式原文に未表示(オープンラン)",
        "结束日期：官方原文未标注（长期公演）",
        "End date: not shown in the official source (open run)"]
    },
    // "회차·관람 조건은 공식 원문 확인"
    {
      re: /^회차·관람 조건은 공식 원문 확인$/,
      out: ["回・観覧条件は公式原文を確認", "场次·观览条件请确认官方原文", "Confirm sessions and viewing conditions in the official source"]
    },

    // ---- 관람 연령 전용 규칙(숫자 캡처) ----
    //  중요: generic "관람 연령: (.+)$" 보다 "먼저" 두어 나이 숫자·단위까지 번역합니다.
    //  숫자는 그대로 유지하고, 만 나이·학생 표기·관람가 단위만 현지어로 바꿉니다.
    { re: /^관람 연령: 만 (\d+)세이상 관람가능$/, out: ["観覧年齢: 満{0}歳以上観覧可", "观览年龄：满{0}周岁以上可观看", "Viewing age: ages {0}+ (full age)"] },
    { re: /^관람 연령: 만 (\d+)세 이상 관람가$/, out: ["観覧年齢: 満{0}歳以上観覧可", "观览年龄：满{0}周岁以上可观看", "Viewing age: ages {0}+ (full age)"] },
    { re: /^관람 연령: 만 (\d+)세이상 관람가$/, out: ["観覧年齢: 満{0}歳以上観覧可", "观览年龄：满{0}周岁以上可观看", "Viewing age: ages {0}+ (full age)"] },
    { re: /^관람 연령: 만 (\d+)세이상$/, out: ["観覧年齢: 満{0}歳以上", "观览年龄：满{0}周岁以上", "Viewing age: {0} and older (full age)"] },
    { re: /^관람 연령: 만 (\d+)세 이상$/, out: ["観覧年齢: 満{0}歳以上", "观览年龄：满{0}周岁以上", "Viewing age: {0} and older (full age)"] },
    { re: /^관람 연령: (\d+)세이상 관람가능$/, out: ["観覧年齢: {0}歳以上観覧可", "观览年龄：{0}周岁以上可观看", "Viewing age: ages {0}+"] },
    { re: /^관람 연령: (\d+)세 이상 관람가능$/, out: ["観覧年齢: {0}歳以上観覧可", "观览年龄：{0}周岁以上可观看", "Viewing age: ages {0}+"] },
    { re: /^관람 연령: (\d+)세이상 관람가$/, out: ["観覧年齢: {0}歳以上観覧可", "观览年龄：{0}周岁以上可观看", "Viewing age: ages {0}+"] },
    { re: /^관람 연령: (\d+)세 이상 관람가$/, out: ["観覧年齢: {0}歳以上観覧可", "观览年龄：{0}周岁以上可观看", "Viewing age: ages {0}+"] },
    { re: /^관람 연령: (\d+)세 이상 관람 가능 \(미취학 아동 입장 불가\)$/, out: ["観覧年齢: {0}歳以上観覧可(未就学児の入場不可)", "观览年龄：{0}周岁以上可观看（学龄前儿童不可入场）", "Viewing age: ages {0}+ (preschool children not admitted)"] },
    { re: /^관람 연령: (\d+)세이상$/, out: ["観覧年齢: {0}歳以上", "观览年龄：{0}周岁以上", "Viewing age: {0} and older"] },
    { re: /^관람 연령: (\d+)세 이상$/, out: ["観覧年齢: {0}歳以上", "观览年龄：{0}周岁以上", "Viewing age: {0} and older"] },
    { re: /^관람 연령: (\d+)세이상 관람가$/, out: ["観覧年齢: {0}歳以上観覧可", "观览年龄：{0}周岁以上可观看", "Viewing age: ages {0}+"] },
    { re: /^관람 연령: 중학생이상 관람가$/, out: ["観覧年齢: 中学生以上観覧可", "观览年龄：初中生以上可观看", "Viewing age: middle school and up"] },
    { re: /^관람 연령: 중학생 이상 관람가능$/, out: ["観覧年齢: 中学生以上観覧可", "观览年龄：初中生以上可观看", "Viewing age: middle school and up"] },
    { re: /^관람 연령: 중학생 이상 관람가$/, out: ["観覧年齢: 中学生以上観覧可", "观览年龄：初中生以上可观看", "Viewing age: middle school and up"] },
    { re: /^관람 연령: 중학생 이상$/, out: ["観覧年齢: 中学生以上", "观览年龄：初中生以上", "Viewing age: middle school and up"] },
    { re: /^관람 연령: 초등학생이상 관람가$/, out: ["観覧年齢: 小学生以上観覧可", "观览年龄：小学生以上可观看", "Viewing age: elementary school and up"] },
    { re: /^관람 연령: 초등학생 이상 관람가$/, out: ["観覧年齢: 小学生以上観覧可", "观览年龄：小学生以上可观看", "Viewing age: elementary school and up"] },
    { re: /^관람 연령: 초등학생 이상$/, out: ["観覧年齢: 小学生以上", "观览年龄：小学生以上", "Viewing age: elementary school and up"] },
    { re: /^관람 연령: 고등학생이상 관람가$/, out: ["観覧年齢: 高校生以上観覧可", "观览年龄：高中生以上可观看", "Viewing age: high school and up"] },
    { re: /^관람 연령: 고등학생 이상 관람가$/, out: ["観覧年齢: 高校生以上観覧可", "观览年龄：高中生以上可观看", "Viewing age: high school and up"] },
    { re: /^관람 연령: 관람 연령 미확인$/, out: ["観覧年齢: 観覧年齢未確認", "观览年龄：观览年龄未确认", "Viewing age: viewing age unconfirmed"] },
    // 숫자·학생 표기 + 추가 조건 괄호(출생연도 기준)까지 — 숫자/연도는 보존
    { re: /^관람 연령: (\d+)세 이상 \(중학생 이상 관람가\) - (\d{4})년 기준 (\d{4})년 포함 이전 출생자, (\d{4})년 기준 (\d{4})년 포함 이전$/, out: ["観覧年齢: {0}歳以上(中学生以上観覧可) - {1}年基準 {2}年を含む以前の出生者、{3}年基準 {4}年を含む以前", "观览年龄：{0}周岁以上（初中生以上可观看） - 以{1}年为基准，{2}年（含）以前出生者；以{3}年为基准，{4}年（含）以前", "Viewing age: ages {0}+ (middle school and up) — born in {2} or earlier (as of {1}), or {4} or earlier (as of {3})"] },
    { re: /^관람 연령: (\d+)세이상\((\d{4})년생부터\)$/, out: ["観覧年齢: {0}歳以上({1}年生まれから)", "观览年龄：{0}周岁以上（{1}年出生起）", "Viewing age: ages {0}+ (born {1} or later)"] },
    { re: /^관람 연령: (\d+)세 이상 관람가\((\d{4})년 공연 기준 (\d{4})년생 포함 이전 출생자\)$/, out: ["観覧年齢: {0}歳以上観覧可({1}年公演基準 {2}年生まれを含む以前の出生者)", "观览年龄：{0}周岁以上可观看（以{1}年演出为基准，{2}年出生（含）以前出生者）", "Viewing age: ages {0}+ (born in {2} or earlier, per the {1} run)"] },

    // "관람 연령 ○○으로 안내되어 있습니다." 문장형 — 나이 숫자·단위까지 번역
    { re: /^관람 연령 만 (\d+)세 이상으로 안내되어 있습니다\.$/, out: ["観覧年齢は満{0}歳以上と案内されています。", "观览年龄说明为满{0}周岁以上。", "The viewing age is stated as {0} and older (full age)."] },
    { re: /^관람 연령 (\d+)세(?:이상| 이상)으로 안내되어 있습니다\.$/, out: ["観覧年齢は{0}歳以上と案内されています。", "观览年龄说明为{0}周岁以上。", "The viewing age is stated as {0} or older."] },
    { re: /^관람 연령 초등학생 이상으로 안내되어 있습니다\.$/, out: ["観覧年齢は小学生以上と案内されています。", "观览年龄说明为小学生以上。", "The viewing age is stated as elementary school and up."] },
    { re: /^관람 연령 중학생 이상으로 안내되어 있습니다\.$/, out: ["観覧年齢は中学生以上と案内されています。", "观览年龄说明为初中生以上。", "The viewing age is stated as middle school and up."] },
    { re: /^관람 연령 고등학생 이상으로 안내되어 있습니다\.$/, out: ["観覧年齢は高校生以上と案内されています。", "观览年龄说明为高中生以上。", "The viewing age is stated as high school and up."] },

    // "관람 연령: ○○" (값 보존 — 위 전용 규칙에 걸리지 않은 나머지)
    {
      re: /^관람 연령: (.+)$/,
      out: ["観覧年齢: {0}", "观览年龄: {0}", "Viewing age: {0}"]
    },
    // "관람 연령 ○○으로 안내되어 있습니다." (예: 만 7세 이상)
    {
      re: /^관람 연령 (.+?)으로 안내되어 있습니다\.$/,
      out: ["観覧年齢は{0}と案内されています。", "观览年龄说明为{0}。", "The viewing age is stated as {0}."]
    },
    // "○○으로 안내되어 있습니다." (예: 4세 이상 / 전체 관람가)
    {
      re: /^(전체 관람가|미취학[ ]?아동[ ]?입장[ ]?불가|[0-9]+세 이상|[0-9]+세이상|[0-9]+세이상 관람가|[0-9]+세 이상 관람가|[0-9]+세 이상 관람가능)으로 안내되어 있습니다\.$/,
      out: ["{0}と案内されています。", "说明为{0}。", "It is stated as {0}."]
    },
    // "회차별 캐스팅·잔여석·입장 준비물·티켓 수령 조건은 예매처에서 확인하세요."
    {
      re: /^회차별 캐스팅·잔여석·입장 준비물·티켓 수령 조건은 예매처에서 확인하세요\.$/,
      out: [
        "回別のキャスト・残席・入場の持ち物・チケット受取条件は予約サイトで確認してください。",
        "每场的演员、剩余座位、入场物品、取票条件请在购票平台确认。",
        "Check per-session cast, remaining seats, entry items, and ticket pickup conditions on the ticketing site."]
    },
    // "예매 내역·회차·입장 준비물·본인 확인 조건은 공식 예매처에서 확인하세요."
    {
      re: /^예매 내역·회차·입장 준비물·본인 확인 조건은 공식 예매처에서 확인하세요\.$/,
      out: [
        "予約内訳・回・入場の持ち物・本人確認条件は公式予約サイトで確認してください。",
        "购票记录、场次、入场物品、本人确认条件请在官方购票平台确认。",
        "Check booking details, sessions, entry items, and identity verification conditions on the official ticketing site."]
    },
    // "티켓 정가 N,NNN~N,NNN원. 회차별 잔여석은 공식 예매처에서 확인하세요."
    {
      re: /^티켓 정가 (.+?)원\. 회차별 잔여석은 공식 예매처에서 확인하세요\.$/,
      out: [
        "チケット定価 {0}ウォン。回別の残席は公式予約サイトで確認してください。",
        "门票定价 {0}韩元。每场剩余座位请在官方购票平台确认。",
        "Ticket list price {0} KRW. Check per-session remaining seats on the official ticketing site."]
    },
    // "KBS 공통 가이드는 본인·동반자 신분증과 방청권·좌석권 확인을 안내합니다. 회차별 좌석·동반자·현장 조건은 신청 상세에서 확인하세요."
    {
      re: /^KBS 공통 가이드는 본인·동반자 신분증과 방청권·좌석권 확인을 안내합니다\. 회차별 좌석·동반자·현장 조건은 신청 상세에서 확인하세요\.$/,
      out: [
        "KBS共通ガイドは本人・同伴者の身分証と観覧券・座席券の確認を案内しています。回別の座席・同伴者・現場条件は申込詳細で確認してください。",
        "KBS通用指南说明需核对本人及同行者身份证、观览券、座席券。每场座位、同行者及现场条件请在申请详情确认。",
        "The KBS common guide states to verify your and your companion's ID and the audience/seat tickets. Check per-session seats, companion, and on-site conditions in the application detail."]
    },
    // "관람 연령 N세 이상으로 안내되어 있습니다." 등 숫자형
    {
      re: /^관람 연령 ([0-9]+세[^ ]*) 이상으로 안내되어 있습니다\.$/,
      out: ["観覧年齢は{0}以上と案内されています。", "观览年龄说明为{0}以上。", "The viewing age is stated as {0} or older."]
    },
    // "확인한 회차: ○○ · 신청마감/신청가능"
    {
      re: /^확인한 회차: (.+?) · (신청마감|신청가능)$/,
      out: [
        "確認した回: {0} · {1}",
        "已确认场次：{0} · {1}",
        "Confirmed session: {0} · {1}"]
    },
    // 상세 facts 라벨 (값=날짜 등 보존)
    { re: /^원문 확인: (.+)$/, out: ["原文確認: {0}", "原文确认: {0}", "Source checked: {0}"] },
    { re: /^원문 확인일: (.+)$/, out: ["原文確認日: {0}", "原文确认日: {0}", "Source date: {0}"] },
    // 관람 등급: 나이 숫자 캡처 — 숫자는 보존, 등급 단위만 번역 (generic 규칙보다 먼저)
    { re: /^관람 등급: 만 (\d+)세이상 관람가능$/, out: ["観覧等級: 満{0}歳以上観覧可", "观览分级：满{0}周岁以上可观看", "Rating: ages {0}+ (full age)"] },
    { re: /^관람 등급: 만 (\d+)세 이상$/, out: ["観覧等級: 満{0}歳以上", "观览分级：满{0}周岁以上", "Rating: {0} and older (full age)"] },
    { re: /^관람 등급: 만 (\d+)세이상$/, out: ["観覧等級: 満{0}歳以上", "观览分级：满{0}周岁以上", "Rating: {0} and older (full age)"] },
    { re: /^관람 등급: (\d+)세이상 관람가능$/, out: ["観覧等級: {0}歳以上観覧可", "观览分级：{0}周岁以上可观看", "Rating: ages {0}+"] },
    { re: /^관람 등급: (\d+)세 이상 관람가능$/, out: ["観覧等級: {0}歳以上観覧可", "观览分级：{0}周岁以上可观看", "Rating: ages {0}+"] },
    { re: /^관람 등급: (\d+)세이상 관람가$/, out: ["観覧等級: {0}歳以上観覧可", "观览分级：{0}周岁以上可观看", "Rating: ages {0}+"] },
    { re: /^관람 등급: (\d+)세 이상 관람가$/, out: ["観覧等級: {0}歳以上観覧可", "观览分级：{0}周岁以上可观看", "Rating: ages {0}+"] },
    { re: /^관람 등급: (\d+)세이상$/, out: ["観覧等級: {0}歳以上", "观览分级：{0}周岁以上", "Rating: {0} and older"] },
    { re: /^관람 등급: (\d+)세 이상$/, out: ["観覧等級: {0}歳以上", "观览分级：{0}周岁以上", "Rating: {0} and older"] },
    { re: /^관람 등급: 전체 관람가$/, out: ["観覧等級: 全年齢観覧可", "观览分级：全年龄可观看", "Rating: all ages"] },
    { re: /^관람 등급: (.+)$/, out: ["観覧等級: {0}", "观览分级: {0}", "Rating: {0}"] },
    { re: /^종료일: (\d{4}-\d{2}-\d{2})$/, out: ["終了日: {0}", "结束日期: {0}", "End date: {0}"] },
    { re: /^오픈런 기준일\(공식 원문 확인\): (.+)$/, out: ["オープンラン基準日(公式原文確認): {0}", "长期公演基准日（官方原文确认）：{0}", "Open-run as-of (source-checked): {0}"] },
    { re: /^오픈런 근거: (.+)$/, out: ["オープンランの根拠: {0}", "长期公演依据: {0}", "Open-run basis: {0}"] },
    { re: /^근거: (.+)$/, out: ["根拠: {0}", "依据: {0}", "Basis: {0}"] },
    // ---- 공연 일시(composite) — 날짜·숫자 보존, 요일/월일 표기만 번역 ----
    { re: /^(\d{4}-\d{2}-\d{2} ~ \d{4}-\d{2}-\d{2}) · (.+)$/, out: ["{0} · {1}", "{0} · {1}", "{0} · {1}"] },
    { re: /^확인한 신청 방법: (.+)$/, out: ["確認した申込方法: {0}", "已确认的申请方式: {0}", "Confirmed application method: {0}"] },

    // ---- 출처 sourceNote 템플릿 (고정 문장, 날짜/고유명 보존) ----
    {
      re: /^네이버 연극 목록의 포스터를 연결하고, 작품별 상세에서 공연 기간과 장소를 확인했습니다\.$/,
      out: [
        "NAVER演劇リストのポスターを紐づけ、作品別詳細で公演期間と会場を確認しました。",
        "已关联NAVER话剧列表的海报，并在各作品详情确认了公演期间和地点。",
        "Linked the posters from the NAVER play list and confirmed each work's run period and venue in its detail."]
    },
    {
      re: /^네이버 공연 상세의 '기간'에 '오픈런'이 명시되어 있고, 정확한 시작일과 최종 업데이트 날짜를 함께 확인했습니다\.$/,
      out: [
        "NAVER公演詳細の「期間」に「オープンラン」が明記されており、正確な開始日と最終更新日を併せて確認しました。",
        "NAVER演出详情的“期间”中标注了“长期公演”，并一并确认了准确的开始日和最后更新日期。",
        "The NAVER show detail's 'period' states 'open run,' and the exact start date and last-updated date were confirmed together."]
    },
    { re: /^(\d{4}-\d{2}-\d{2}) 네이버 연극 진행중 목록\(u8=000002 ingplan\)에서 확인하고 상세에서 기간·장소를 확인했습니다\.$/,
      out: [
        "{0} NAVER演劇開催中リスト(u8=000002 ingplan)で確認し、詳細で期間・会場を確認しました。",
        "在{0} NAVER话剧进行中列表(u8=000002 ingplan)确认，并在详情确认了期间·地点。",
        "Confirmed in the {0} NAVER ongoing-plays list (u8=000002 ingplan), and confirmed the period and venue in the detail."]
    },
    {
      re: /^공식 개별 상품의 제목·공연 종류·공연 기간·극장을 독립 대조했습니다\. 원문 게시일은 미확인입니다\. 출연진 중 특정 인물을 대표 가수로 지정하지 않았습니다\.$/,
      out: [
        "公式の個別商品のタイトル・公演種類・公演期間・劇場を独立照合しました。原文の掲載日は未確認です。出演者の中から特定の人物を代表歌手に指定していません。",
        "已独立核对官方个别商品的标题·演出类型·公演期间·剧场。原文发布日期未确认。未将出演者中的特定人物指定为代表歌手。",
        "Independently cross-checked the official listing's title, show type, run period, and theater. The source posting date is unconfirmed. No specific person was designated as the representative artist."]
    },
    {
      re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 장르는 원문에 표기 근거가 없어 넣지 않았습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。ジャンルは原文に表記根拠がないため記載していません。",
        "已在官方购票平台的个别商品原文确认日期·地点。类型因原文无标注依据而未填写。",
        "Confirmed the date and venue in the official listing source. No genre was added because the source has no basis for it."]
    },
    {
      re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 장르는 근거가 없어 넣지 않았습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。ジャンルは根拠がないため記載していません。",
        "已在官方购票平台的个别商品原文确认日期·地点。类型因无依据而未填写。",
        "Confirmed the date and venue in the official listing source. No genre was added because there is no basis for it."]
    },
    {
      re: /^이번 River 조사에 저장된 공식 개별 페이지의 원문 본문에서 제목·기간·장소·관람등급을 별도 대조했습니다\. Astra의 직접 재접속은 접근 제한으로 실패했습니다\. 원문 게시일과 세부 회차는 미확인입니다\.$/,
      out: [
        "今回のRiver調査で保存した公式個別ページの原文本文から、タイトル・期間・会場・観覧等級を別途照合しました。Astraの直接再接続はアクセス制限で失敗しました。原文の掲載日と詳細な回は未確認です。",
        "已从本次River调查保存的官方个别页面原文正文中，单独核对了标题·期间·地点·观览分级。Astra的直接重新访问因访问限制而失败。原文发布日期与详细场次未确认。",
        "Separately cross-checked the title, period, venue, and rating from the official individual page bodies saved in this River survey. Astra's direct re-access failed due to access limits. The source posting date and detailed sessions are unconfirmed."]
    },
    {
      re: /^이번 River 조사에 보존된 공식 개별 페이지의 원문 본문에서 제목·기간·장소·관람등급을 별도 대조했습니다\. Astra의 직접 재접속은 접근 제한으로 실패했습니다\. 원문 게시일·회차별 시각·캐스팅·잔여석은 미확인입니다\.$/,
      out: [
        "今回のRiver調査で保存した公式個別ページの原文本文から、タイトル・期間・会場・観覧等級を別途照合しました。Astraの直接再接続はアクセス制限で失敗しました。原文の掲載日・回別時刻・キャスト・残席は未確認です。",
        "已从本次River调查保存的官方个别页面原文正文中，单独核对了标题·期间·地点·观览分级。Astra的直接重新访问因访问限制而失败。原文发布日期·每场时间·演员·剩余座位未确认。",
        "Separately cross-checked the title, period, venue, and rating from the official individual page bodies preserved in this River survey. Astra's direct re-access failed due to access limits. The posting date, per-session times, cast, and remaining seats are unconfirmed."]
    },
    {
      re: /^공식 개별 상품의 제목·공연 종류·공연 기간·극장을 직접 대조했습니다\. 원문 게시일·회차별 시각·캐스팅·잔여석은 미확인입니다\.$/,
      out: [
        "公式の個別商品のタイトル・公演種類・公演期間・劇場を直接照合しました。原文の掲載日・回別時刻・キャスト・残席は未確認です。",
        "已直接核对官方个别商品的标题·演出类型·公演期间·剧场。原文发布日期·每场时间·演员·剩余座位未确认。",
        "Directly cross-checked the official listing's title, show type, run period, and theater. The posting date, per-session times, cast, and remaining seats are unconfirmed."]
    },
    {
      re: /^(\d{4})년 (\d{1,2})월 (\d{1,2})일 KBS 공식 목록에서 (신청가능|신청마감) 표시와 방청일시·장소·발표일·등급을 확인했습니다\. 정확한 신청 마감시각과 로그인 상세 조건은 미확인입니다\.$/,
      out: [
        "{0}年{1}月{2}日のKBS公式リストで{3}表示と観覧日時・会場・発表日・等級を確認しました。正確な申込締切時刻とログイン詳細条件は未確認です。",
        "在{0}年{1}月{2}日的KBS官方列表确认了{3}标记及观览日期时间·地点·公布日·分级。准确的申请截止时间和登录详细条件未确认。",
        "Confirmed the '{3}' marker and the audience date/time, venue, results date, and rating in the KBS official list for {0}-{1}-{2}. The exact application deadline and detailed login conditions are unconfirmed."]
    },
    {
      re: /^네이버 연극 목록과 같은 작품의 개별 상세에서 공연 기간, 장소, 포스터를 대조했습니다\.$/,
      out: [
        "NAVER演劇リストと同じ作品の個別詳細で公演期間・会場・ポスターを照合しました。",
        "已在NAVER话剧列表中同一作品的个别详情核对了公演期间、地点、海报。",
        "Cross-checked the run period, venue, and poster in the individual detail of the same work from the NAVER play list."]
    },
    {
      re: /^이번 River 조사에서 확보한 공식 원문 본문과 나무위키 인물 문서 본문을 독립 대조했습니다\. 직접 상품 페이지 재접속은 본문 미노출 또는 접근 제한이 있어 별도 성공으로 계산하지 않았습니다\.$/,
      out: [
        "今回のRiver調査で取得した公式原文本文とNamuwiki人物文書の本文を独立照合しました。直接の商品ページ再接続は本文非表示またはアクセス制限のため、別途の成功として計算していません。",
        "已独立核对本次River调查获取的官方原文正文与Namuwiki人物文档正文。直接重新访问商品页面因正文未显示或访问限制，未另计为成功。",
        "Independently cross-checked the official source bodies obtained in this River survey with the Namuwiki person-page bodies. Direct re-access to the product pages is not counted as a separate success due to hidden bodies or access limits."]
    },
    {
      re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 장르는 근거가 없어 넣지 않았습니다\. 공식 예매처의 날짜별 회차와 정가를 확인했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。ジャンルは根拠がないため記載していません。公式予約サイトの日付別回と定価を確認しました。",
        "已在官方购票平台的个别商品原文确认日期·地点。类型因无依据而未填写。已确认官方购票平台的按日期场次和定价。",
        "Confirmed the date and venue in the official listing source. No genre was added because there is no basis for it. Confirmed the per-date sessions and list prices on the official site."]
    },
    {
      re: /^공식 상품 본문을 독립 대조했습니다\. 게시일은 미확인입니다\. 인물·그룹 분야는 나무위키 우선 확인 후 기록했습니다\.$/,
      out: [
        "公式商品本文を独立照合しました。掲載日は未確認です。人物・グループの分野はNamuwikiで優先確認して記録しました。",
        "已独立核对官方商品正文。发布日期未确认。人物·团体领域已优先在Namuwiki确认后记录。",
        "Independently cross-checked the official listing body. The posting date is unconfirmed. Person/group fields were recorded after checking Namuwiki first."]
    },
    {
      re: /^공식 개별 상품의 제목·기간·극장·연령·공연 시간을 현행 원문과 대조했습니다\.$/,
      out: [
        "公式の個別商品のタイトル・期間・劇場・年齢・公演時間を現行原文と照合しました。",
        "已将官方个别商品的标题·期间·剧场·年龄·演出时间与现行原文核对。",
        "Cross-checked the official listing's title, period, theater, age, and show times against the current source."]
    },
    {
      re: /^수집 당시 확보한 YES24 공식 개별 원문에서 제목·기간·장소·대표 포스터를 대조했습니다\.$/,
      out: [
        "収集時に確保したYES24公式個別原文でタイトル・期間・会場・代表ポスターを照合しました。",
        "已在收集时获取的YES24官方个别原文核对标题·期间·地点·代表海报。",
        "Cross-checked the title, period, venue, and main poster in the YES24 official individual source obtained at collection time."]
    },
    {
      re: /^KBS 공식 공개 신청 목록에서 해당 회차의 표시를 확인했습니다\. 로그인 화면은 확인하지 않았습니다\.$/,
      out: [
        "KBS公式の公開申込リストで該当回の表示を確認しました。ログイン画面は確認していません。",
        "已在KBS官方公开申请列表确认该场次的显示。未确认登录页面。",
        "Confirmed the session's marker in the KBS official public application list. The login screen was not checked."]
    },
    {
      re: /^2026-11-21 네이버 연극 진행중 목록\(u8=000002 ingplan\)에서 확인하고 상세에서 기간·장소를 확인했습니다\.$/,
      out: [
        "2026-11-21 NAVER演劇開催中リスト(u8=000002 ingplan)で確認し、詳細で期間・会場を確認しました。",
        "在2026-11-21 NAVER话剧进行中列表(u8=000002 ingplan)确认，并在详情确认了期间·地点。",
        "Confirmed in the 2026-11-21 NAVER ongoing-plays list (u8=000002 ingplan), and confirmed the period and venue in the detail."]
    },
    {
      re: /^행사 일정·장소·관람 등급은 공식 멜론티켓 상품 기준입니다\.$/,
      out: [
        "イベント日程・会場・観覧等級は公式Melonチケット商品基準です。",
        "活动日程·地点·观览分级以官方Melon Ticket商品为准。",
        "The event schedule, venue, and rating are based on the official Melon Ticket listing."]
    },
    {
      re: /^공식 게시일 (\d{4}-\d{2}-\d{2})\. 날짜 외 시각·장소는 원문에 없어 추정해 넣지 않았습니다\. 장르는 확인되지 않아 넣지 않았습니다\.$/,
      out: [
        "公式掲載日 {0}。日付以外の時刻・会場は原文になく、推定して記載していません。ジャンルは確認できず記載していません。",
        "官方发布日期 {0}。除日期外的时刻·地点原文没有，故未推测填写。类型未确认，未填写。",
        "Official posting date {0}. Times and venues other than the date are not in the source and were not estimated. No genre was added as it was unconfirmed."]
    },
    {
      re: /^공식 게시일 (\d{4}-\d{2}-\d{2})\. 확인되지 않은 장르는 추정해 넣지 않았습니다\. 마닐라 현지 UTC\+8과 한국 UTC\+9의 시차 1시간을 적용했습니다\.$/,
      out: [
        "公式掲載日 {0}。確認できていないジャンルは推定して記載していません。マニラ現地UTC+8と韓国UTC+9の時差1時間を適用しました。",
        "官方发布日期 {0}。未确认的类型未作推测填写。已应用马尼拉当地UTC+8与韩国UTC+9的1小时时差。",
        "Official posting date {0}. Unconfirmed genres were not estimated. Applied the 1-hour difference between Manila local UTC+8 and Korean UTC+9."]
    },
    {
      re: /^공식 게시일 (\d{4}-\d{2}-\d{2})\. 마카오 현지 시각이며 한국 시각으로 추정 표기하지 않았습니다\. 장르는 원문에 표기 근거가 없어 넣지 않았습니다\.$/,
      out: [
        "公式掲載日 {0}。マカオ現地時間であり、韓国時間として推定表記していません。ジャンルは原文に表記根拠がないため記載していません。",
        "官方发布日期 {0}。为澳门当地时间，未推测标注为韩国时间。类型因原文无标注依据而未填写。",
        "Official posting date {0}. This is Macau local time and was not estimated as Korean time. No genre was added because the source has no basis for it."]
    },
    {
      re: /^공식 예매처 개별 상품 원문에서 날짜·장소·예매 일정을 확인했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場・予約日程を確認しました。",
        "已在官方购票平台的个别商品原文确认日期·地点·购票日程。",
        "Confirmed the date, venue, and ticketing schedule in the official listing source."]
    },
    {
      re: /^공식 개별 원문 확인\. 게시일은 미확인입니다\. 장르는 추정하지 않았습니다\.$/,
      out: [
        "公式個別原文を確認。掲載日は未確認です。ジャンルは推定していません。",
        "已确认官方个别原文。发布日期未确认。未推测类型。",
        "Official individual source confirmed. The posting date is unconfirmed. No genre was estimated."]
    },
    {
      re: /^공식 개별 원문 확인\. 게시일은 미확인입니다\. 장르는 추정하지 않았습니다\. 공식 예매처의 날짜별 회차와 정가를 확인했습니다\.$/,
      out: [
        "公式個別原文を確認。掲載日は未確認です。ジャンルは推定していません。公式予約サイトの日付別回と定価を確認しました。",
        "已确认官方个别原文。发布日期未确认。未推测类型。已确认官方购票平台的按日期场次和定价。",
        "Official individual source confirmed. The posting date is unconfirmed. No genre was estimated. Confirmed the per-date sessions and list prices on the official site."]
    },
    {
      re: /^(\S+) 팬미팅입니다\. 공식 티켓링크 공지 원문에서 날짜·장소·행사 시간을 확인했습니다\.$/,
      out: [
        "{0}のファンミーティングです。公式Ticketlink告知の原文で日付・会場・イベント時間を確認しました。",
        "{0}的粉丝见面会。已在官方Ticketlink公告原文确认日期·地点·活动时间。",
        "A {0} fan meeting. Confirmed the date, venue, and event time in the official Ticketlink notice source."]
    },
    {
      re: /^(\S+) 팬미팅입니다\. 공식 YES24 개별 상품 원문에서 날짜·장소·행사 시간을 확인했습니다\.$/,
      out: [
        "{0}のファンミーティングです。公式YES24個別商品原文で日付・会場・イベント時間を確認しました。",
        "{0}的粉丝见面会。已在官方YES24个别商品原文确认日期·地点·活动时间。",
        "A {0} fan meeting. Confirmed the date, venue, and event time in the official YES24 individual listing source."]
    },
    {
      re: /^KBS 공식 방청 목록에서 (\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2}) (.+)의 신청 마감을 확인했습니다\. 기존 신청자는 KBS 방청 확인\/취소에서 결과를 확인하세요\.$/,
      out: [
        "KBS公式観覧リストで{0}月{1}日{2} {3}の申込締切を確認しました。既存の申込者はKBS観覧確認/キャンセルで結果を確認してください。",
        "在KBS官方观览列表确认了{0}月{1}日{2} {3}的申请截止。已申请者请在KBS观览确认/取消中查看结果。",
        "Confirmed in the KBS official audience list that applications for {3} on {0}/{1} {2} have closed. Existing applicants should check results in KBS audience confirmation/cancellation."]
    },
    {
      re: /^KBS 공식 방청 목록에서 (\d{4}-\d{2}-\d{2}) (\d{1,2}:\d{2}) 회차의 신청가능 표시를 직접 확인했습니다\. 신청 시작·마감시각과 로그인 상세 조건은 미확인이므로 신청 전 공식 화면에서 다시 확인하세요\.$/,
      out: [
        "KBS公式観覧リストで{0} {1}の回の申込可能表示を直接確認しました。申込開始・締切時刻とログイン詳細条件は未確認のため、申込前に公式画面で再確認してください。",
        "已在KBS官方观览列表直接确认{0} {1}场次的“可申请”标记。申请开始·截止时间与登录详细条件未确认，请在申请前于官方页面再次确认。",
        "Directly confirmed the 'open' marker for the {0} {1} session in the KBS official audience list. The application start/deadline times and detailed login conditions are unconfirmed, so recheck on the official page before applying."]
    },
    {
      re: /^KBS 공식 목록에서 이 회차의 신청가능 표시를 확인했습니다\. 정확한 신청 기간은 공개 목록에서 확인되지 않았습니다\.$/,
      out: [
        "KBS公式リストでこの回の申込可能表示を確認しました。正確な申込期間は公開リストでは確認されていません。",
        "已在KBS官方列表确认该场次的“可申请”标记。准确的申请期间未在公开列表中确认。",
        "Confirmed the 'open' marker for this session in the KBS official list. The exact application period was not confirmed in the public list."]
    },
    {
      re: /^멜론티켓 공식 상품에서 (.+) KBS 부산홀 팬콘을 확인했습니다\.$/,
      out: [
        "Melonチケット公式商品で{0} KBS釜山ホールのファンコンを確認しました。",
        "已在Melon Ticket官方商品确认{0} KBS釜山厅的粉丝演唱会。",
        "Confirmed the {0} fan concert at KBS Busan Hall in the official Melon Ticket listing."]
    },
    {
      re: /^(.+?)에서 (\d{4}-\d{2}-\d{2} ~ \d{4}-\d{2}-\d{2}) 기간에 진행하는 (뮤지컬|연극)입니다\. (공연일·회차·캐스팅·예매 가능 여부|회차·휴연일·캐스팅·예매 가능 여부)는 공식 예매처에서 확인하세요\.$/,
      out: [
        "{0}で{1}の期間に上演する{2}です。{3}は公式予約サイトで確認してください。",
        "在{0}于{1}期间上演的{2}。{3}请在官方购票平台确认。",
        "A {2} running at {0} from {1}. Check {3} on the official ticketing site."]
    },
    {
      re: /^(.+?)에서 진행하는 (뮤지컬|연극|발레|콘서트)입니다\. (예매 가능 여부와 잔여석은 공식 예매처에서 회차별로 확인하세요\.|회차별 예매 상태와 입장 안내는 공식 페이지에서 확인하세요\.)$/,
      out: [
        "{0}で上演する{1}です。{2}",
        "在{0}上演的{1}。{2}",
        "A {1} held at {0}. {2}"]
    },
    {
      re: /^(.+?)에서 열리는 연극입니다\. 회차별 공연 시간과 예매 상태는 상세 안내에서 확인하세요\. NOL 티켓 공식 상품에 (\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2}) 2차 티켓오픈이 표시되어 있습니다\.$/,
      out: [
        "{0}で行われる演劇です。回別の公演時間と予約状況は詳細案内で確認してください。NOLチケット公式商品に{1}月{2}日{3}の2次チケットオープンが表示されています。",
        "在{0}上演的话剧。每场的演出时间与购票状态请在详细说明确认。NOL票务官方商品显示{1}月{2}日{3}进行第二轮开票。",
        "A play held at {0}. Check each session's show time and booking status in the detailed guide. The official NOL Ticket listing shows a 2nd ticket open on {1}/{2} {3}."]
    },
    {
      re: /^신규 방청 신청은 마감됐습니다\. 이미 신청했다면 KBS 방청 확인\/취소에서 결과와 입장 안내를 확인하세요\.$/,
      out: [
        "新規の観覧申込は締め切られました。すでに申し込んだ場合はKBS観覧確認/キャンセルで結果と入場案内を確認してください。",
        "新的观览申请已截止。如已申请，请在KBS观览确认/取消中查看结果和入场说明。",
        "New audience applications have closed. If you already applied, check the result and entry info in KBS audience confirmation/cancellation."]
    },
    {
      re: /^KBS 공식 방청 목록에서 (\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2}) (.+?)(\d+)회의 신청 마감을 확인했습니다\. 기존 신청자는 KBS 방청 확인\/취소에서 결과를 확인하세요\.$/,
      out: [
        "KBS公式観覧リストで{0}月{1}日{2} {3}{4}回の申込締切を確認しました。既存の申込者はKBS観覧確認/キャンセルで結果を確認してください。",
        "在KBS官方观览列表确认了{0}月{1}日{2} {3}{4}场的申请截止。已申请者请在KBS观览确认/取消中查看结果。",
        "Confirmed in the KBS official audience list that applications for {3}{4} on {0}/{1} {2} have closed. Existing applicants should check results in KBS audience confirmation/cancellation."]
    },

    // ---- 날짜/값 뒤 고정 접미사 (날짜·시각은 보존, 접미사만 번역) ----
    { re: /^(.+?) · 회차별 운영일·시각은 공식 예매처 확인$/, out: ["{0} · 回別の運営日・時刻は公式予約サイトで確認", "{0} · 每场运营日·时间请确认官方购票平台", "{0} · Per-session days/times: check the official ticketing site"] },
    { re: /^(.+?) · 세부 회차는 공식 안내 확인$/, out: ["{0} · 詳細な回は公式案内で確認", "{0} · 详细场次请确认官方说明", "{0} · Detailed sessions: check the official guide"] },
    { re: /^(.+?) · 한국 시각, 세부 회차 시각은 공식 원문 확인$/, out: ["{0} · 韓国時間、回別時刻は公式原文で確認", "{0} · 韩国时间，每场时间请确认官方原文", "{0} · Korean time; per-session times: check the official source"] },
    { re: /^(.+?) · 한국 시각 · 공식 목록의 방청일시$/, out: ["{0} · 韓国時間 · 公式リストの観覧日時", "{0} · 韩国时间 · 官方列表的观览日期时间", "{0} · Korean time · audience date/time from the official list"] },
    { re: /^(.+?) · 한국 시각$/, out: ["{0} · 韓国時間", "{0} · 韩国时间", "{0} · Korean time"] },
    // ---- 한국어 날짜 표기: 숫자는 보존하고 년/월/일/요일 표기만 현지어로 ----
    //   예) 2026년 11월 30일(월) 19:00 → 2026年11月30日(月) 19:00 / 2026年11月30日（周一） 19:00
    { re: /^(\d{4})년 (\d{1,2})월 (\d{1,2})일\(([월화수목금토일])\)(.*)$/, out: ["{0}年{1}月{2}日({3}){4}", "{0}年{1}月{2}日（{3}）{4}", "{3} {1}/{2}/{0}{4}"] },
    { re: /^(\d{4})년 (\d{1,2})월 (\d{1,2})일(.*)$/, out: ["{0}年{1}月{2}日{3}", "{0}年{1}月{2}日{3}", "{2} {1}/{0}{3}"] },
    { re: /^(\d{1,2})월 (\d{1,2})일(\(([월화수목금토일])\))?(.*)$/, out: ["{0}月{1}日{4}", "{0}月{1}日{4}", "{1}/{0}{4}"] },
    { re: /^(.+?) 한국 시각$/, out: ["{0} 韓国時間", "{0} 韩国时间", "{0} Korean time"] },
    { re: /^(.+?) 현지 시간$/, out: ["{0} 現地時間", "{0} 当地时间", "{0} local time"] },
    { re: /^(.+?) 한국 \/ (.+?) 현지$/, out: ["{0} 韓国 / {1} 現地", "{0} 韩国 / {1} 当地", "{0} Korea / {1} local"] },
    // ---- 날짜 + 원문 접미사(오픈런·미확인 등): 날짜는 보존, 접미사만 번역 ----
    { re: /^(.+?) ~ 오픈런$/, out: ["{0} ~ オープンラン", "{0} ~ 长期公演", "{0} ~ open run"] },
    { re: /^(.+?) · 발표 시각 미확인$/, out: ["{0} · 発表時刻未確認", "{0} · 公布时间未确认", "{0} · announcement time unconfirmed"] },
    { re: /^(.+?) · 각 (\d{1,2}:\d{2})·(\d{1,2}:\d{2})$/, out: ["{0} · 各 {1}·{2}", "{0} · 各 {1}·{2}", "{0} · each {1}·{2}"] },
    { re: /^(.+?) · 토 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \/ 일 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \(정규 시간\)$/, out: ["{0} · 土 {1}·{2} / 日 {3}·{4} (正規時間)", "{0} · 周六 {1}·{2} / 周日 {3}·{4}（常规时间）", "{0} · Sat {1}·{2} / Sun {3}·{4} (regular hours)"] },
    { re: /^(.+?) · 토·일 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \(정규 시간\)$/, out: ["{0} · 土・日 {1}·{2} (正規時間)", "{0} · 周六日 {1}·{2}（常规时间）", "{0} · Sat/Sun {1}·{2} (regular hours)"] },
    { re: /^(.+?) · 토 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \/ 일 (\d{1,2}:\d{2}) \(정규 시간\)$/, out: ["{0} · 土 {1}·{2} / 日 {3} (正規時間)", "{0} · 周六 {1}·{2} / 周日 {3}（常规时间）", "{0} · Sat {1}·{2} / Sun {3} (regular hours)"] },
    { re: /^(.+?) · (\d{1,2})월 (\d{1,2})일\(([월화수목금토일])\)·(\d{1,2})일\(([월화수목금토일])\) 각 (\d{1,2}:\d{2})·(\d{1,2}:\d{2})$/, out: ["{0} · {1}月{2}日({3})·{4}日({5}) 各 {6}·{7}", "{0} · {1}月{2}日（{3}）·{4}日（{5}） 各 {6}·{7}", "{0} · {1}/{2}({3}) & {4}({5}) each {6}·{7}"] },
    // ---- 운영 시간/공연일시: 요일·장소·시간은 값 보존, 라벨·문구만 번역 ----
    { re: /^운영 시간 (.+?)\. 장소 (.+?)\.$/, out: ["運営時間 {0}。会場 {1}。", "运营时间 {0}。地点 {1}。", "Operating hours {0}. Venue {1}."] },
    { re: /^운영 시간 (.+?)\. 장소 (.+?)\. 전석 (.+?)원\.$/, out: ["運営時間 {0}。会場 {1}。全席 {2}ウォン。", "运营时间 {0}。地点 {1}。全场 {2}韩元。", "Operating hours {0}. Venue {1}. All seats KRW {2}."] },
    { re: /^운영 시간 (.+?)\. 장소 (.+?)\. 전석 (.+?)원\. (.+)$/, out: ["運営時間 {0}。会場 {1}。全席 {2}ウォン。{3}", "运营时间 {0}。地点 {1}。全场 {2}韩元。{3}", "Operating hours {0}. Venue {1}. All seats KRW {2}. {3}"] },
    { re: /^공연일시 (.+?)\. 장소 (.+?)\.$/, out: ["公演日時 {0}。会場 {1}。", "演出日期时间 {0}。地点 {1}。", "Show date/time {0}. Venue {1}."] },
    { re: /^공연일시 (.+?)\. 장소 (.+?)\. (총 (\d+)회)\.$/, out: ["公演日時 {0}。会場 {1}。{2}。", "演出日期时间 {0}。地点 {1}。{2}。", "Show date/time {0}. Venue {1}. {2}."] },
    { re: /^공연 일시 (.+?)\. 장소 (.+?)\.$/, out: ["公演日時 {0}。会場 {1}。", "演出日期时间 {0}。地点 {1}。", "Show date/time {0}. Venue {1}."] },
    { re: /^(.+?)분 \(인터미션 (\d+)분 포함\)$/, out: ["{0}分(休憩{1}分を含む)", "{0}分钟（含中场休息{1}分钟）", "{0} min (incl. {1}-min intermission)"] },
    { re: /^(.+?)분$/, out: ["{0}分", "{0}分钟", "{0} min"] },
    // ---- 날짜 범위 값(요일 포함, 숫자 보존) ----
    { re: /^(\d{4})년 (\d{1,2})월 (\d{1,2})일\(([월화수목금토일])\)~(\d{1,2})일\(([월화수목금토일])\)$/, out: ["{0}年{1}月{2}日({3})～{4}日({5})", "{0}年{1}月{2}日（{3}）～{4}日（{5}）", "{2}–{4} {1}/{0} ({3}, {5})"] },
    { re: /^(\d{4})년 (\d{1,2})월 (\d{1,2})일~(\d{1,2})월 (\d{1,2})일$/, out: ["{0}年{1}月{2}日～{3}月{4}日", "{0}年{1}月{2}日～{3}月{4}日", "{1}/{2}–{3}/{4}/{0}"] },
    { re: /^(\d{1,2})월 (\d{1,2})일\(([월화수목금토일])\)~(\d{1,2})일\(([월화수목금토일])\)$/, out: ["{0}月{1}日({2})～{3}日({4})", "{0}月{1}日（{2}）～{3}日（{4}）", "{2} {0}/{1} – {4} {0}/{3}"] },
    // ---- 요일 약어 + 시간(요일·시간 숫자는 값 보존, 요일 단어만 번역) ----
    { re: /^토 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \/ 일 (\d{1,2}:\d{2})$/, out: ["土 {0}·{1} / 日 {2}", "周六 {0}·{1} / 周日 {2}", "Sat {0}·{1} / Sun {2}"] },
    { re: /^토 (\d{1,2}:\d{2})·(\d{1,2}:\d{2}) \/ 일 (\d{1,2}:\d{2})·(\d{1,2}:\d{2})$/, out: ["土 {0}·{1} / 日 {2}·{3}", "周六 {0}·{1} / 周日 {2}·{3}", "Sat {0}·{1} / Sun {2}·{3}"] },
    { re: /^토·일 (\d{1,2}:\d{2})·(\d{1,2}:\d{2})$/, out: ["土・日 {0}·{1}", "周六日 {0}·{1}", "Sat/Sun {0}·{1}"] },
    { re: /^목, 금 (\d{1,2}:\d{2}) \/ 토, 일 (\d{1,2}:\d{2})$/, out: ["木、金 {0} / 土、日 {1}", "周四、五 {0} / 周六、日 {1}", "Thu, Fri {0} / Sat, Sun {1}"] },
    { re: /^화수목금 (\d{1,2}:\d{2}) \/ 토 (\d{1,2}:\d{2}), (\d{1,2}:\d{2}) \/ 일·공휴일 (\d{1,2}:\d{2}), (\d{1,2}:\d{2}) \/ 월 공연없음$/, out: ["火水木金 {0} / 土 {1}, {2} / 日・祝日 {3}, {4} / 月 公演なし", "周二三四五 {0} / 周六 {1}, {2} / 周日·公休日 {3}, {4} / 周一 无演出", "Tue–Fri {0} / Sat {1}, {2} / Sun & holidays {3}, {4} / Mon no show"] },
    { re: /^수 (\d{1,2}:\d{2}) │ 목 (\d{1,2}:\d{2}) │ 금 (\d{1,2}:\d{2}), (\d{1,2}:\d{2}) │ 토, 일, 공휴일 (\d{1,2}:\d{2}), (\d{1,2}:\d{2})$/, out: ["水 {0} │ 木 {1} │ 金 {2}, {3} │ 土、日、祝日 {4}, {5}", "周三 {0} │ 周四 {1} │ 周五 {2}, {3} │ 周六、日、公休日 {4}, {5}", "Wed {0} │ Thu {1} │ Fri {2}, {3} │ Sat, Sun, holidays {4}, {5}"] },
    { re: /^2차 티켓 오픈 안내 : (\d{1,2})월 (\d{1,2})일 오후 (\d{1,2})시$/, out: ["2次チケットオープン案内 : {0}月{1}日 午後{2}時", "第二轮开票说明 ： {0}月{1}日 下午{2}点", "2nd ticket open: {0}/{1} {2} PM"] },
    { re: /^(\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2}), (\d{1,2})일 (\d{1,2}:\d{2}) 마감\.$/, out: ["{0}月{1}日{2}、{3}日{4} 締切。", "{0}月{1}日{2}、{3}日{4} 截止。", "Deadline: {0}/{1} {2}, {3} {4}."] },
    { re: /^온라인 예매·취소 마감은 토요일 회차 (\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2})\(마감 지남\), 일요일 회차 (\d{1,2})월 (\d{1,2})일 (\d{1,2}:\d{2})\.$/, out: ["オンライン予約・キャンセル締切は土曜回 {0}月{1}日{2}(締切済)、日曜回 {3}月{4}日{5}。", "在线购票·取消截止为周六场次{0}月{1}日{2}（已截止）、周日场次{3}月{4}日{5}。", "Online booking/cancellation deadline: Sat session {0}/{1} {2} (passed), Sun session {3}/{4} {5}."] },
    { re: /^온라인 예매는 공연 시작 (\d+)시간 전까지로 안내됩니다\. (.+?) 마감\.$/, out: ["オンライン予約は公演開始{0}時間前までと案内されています。{1}締切。", "在线购票说明为演出开始前{0}小时截止。{1} 截止。", "Online booking is stated to close {0} hours before the show. Deadline: {1}."] },
    { re: /^현장 판매 없이 잔여석에 한해 공연 시작 (\d+)분 후까지 온라인 구매 안내\.$/, out: ["当日販売なし、残席に限り公演開始{0}分後までオンライン購入の案内。", "无现场售票，仅剩余座位可在演出开始{0}分钟后在线购买。", "No on-site sales; for remaining seats only, online purchase is offered up to {0} min after the show starts."] },
    { re: /^현장 판매 없이 잔여석에 한해 공연 시작 전까지 온라인 구매 안내\.$/, out: ["当日販売なし、残席に限り公演開始前までオンライン購入の案内。", "无现场售票，仅剩余座位可在演出开始前在线购买。", "No on-site sales; for remaining seats only, online purchase is offered until the show starts."] },
    { re: /^(.+?) · 공식 목록의 방송\(녹화\)일시$/, out: ["{0} · 公式リストの放送(収録)日時", "{0} · 官方列表的播出（录制）日期时间", "{0} · broadcast (recording) date/time from the official list"] },
    { re: /^(.+?) · 원문에 날짜만 확인, 시각 미확인$/, out: ["{0} · 原文は日付のみ確認、時刻未確認", "{0} · 原文仅确认日期，时间未确认", "{0} · only the date is confirmed in the source; time unconfirmed"] },
    { re: /^(.+?) \(시각 미확인\)$/, out: ["{0} (時刻未確認)", "{0}（时间未确认）", "{0} (time unconfirmed)"] },
    { re: /^시작·마감시각 미확인 — 로그인 후 공식 신청 화면에서 확인$/, out: ["開始・締切時刻未確認 — ログイン後、公式申込画面で確認", "开始·截止时间未确认 — 请登录后在官方申请页面确认", "Start/deadline time unconfirmed — check after logging in on the official application screen"] },
    { re: /^신청 마감 · 정확한 마감 시각 미확인$/, out: ["申込締切 · 正確な締切時刻は未確認", "申请截止 · 准确截止时间未确认", "Applications closed · exact deadline unconfirmed"] },
    { re: /^회차별 시각·휴연일·캐스팅은 공식 예매처에서 확인$/, out: ["回別の時刻・休演日・キャストは公式予約サイトで確認", "每场时间·休演日·演员请确认官方购票平台", "Per-session times, rest days, and cast: check the official ticketing site"] },
    { re: /^방청일시 · 한국 시각$/, out: ["観覧日時 · 韓国時間", "观览日期时间 · 韩国时间", "Audience date/time · Korean time"] },

    // ---- 상태 라벨: "예정 (공연|행사|팬미팅|팬콘) · (지역/장소/부가)" — 지역·장소·부가 문구는 보존 ----
    { re: /^예정 (공연|행사|팬미팅|팬콘) · (.+)$/, out: ["予定{0} · {1}", "预计{0} · {1}", "Upcoming {0} · {1}"] },
    { re: /^확인된 (공연|행사|팬미팅|팬콘)$/, out: ["確認された{0}", "已确认的{0}", "Confirmed {0}"] },
    // ---- 장르 · 지역/장소: 장르 단어만 번역하고 지역·장소명은 원문 보존 ----
    //   예) 연극 · 수원(경기) → 演劇 · 수원(경기) / 话剧 · 수원(경기) / Play · 수원(경기)
    { re: /^뮤지컬 · (.+)$/, out: ["ミュージカル · {0}", "音乐剧 · {0}", "Musical · {0}"] },
    { re: /^연극 · (.+)$/, out: ["演劇 · {0}", "话剧 · {0}", "Play · {0}"] },
    { re: /^발레 · (.+)$/, out: ["バレエ · {0}", "芭蕾 · {0}", "Ballet · {0}"] },
    { re: /^콘서트 · (.+)$/, out: ["コンサート · {0}", "演唱会 · {0}", "Concert · {0}"] },
    // ---- "공연|팬미팅 · 국내|해외 [· 세부유형]" (3-part) — 분류 단어만 번역, 세부유형 보존 ----
    { re: /^공연 · 국내 · (.+)$/, out: ["公演 · 国内 · {0}", "演出 · 国内 · {0}", "Show · Domestic · {0}"] },
    { re: /^공연 · 해외 · (.+)$/, out: ["公演 · 海外 · {0}", "演出 · 海外 · {0}", "Show · Overseas · {0}"] },
    { re: /^공연 · 국내$/, out: ["公演 · 国内", "演出 · 国内", "Show · Domestic"] },
    { re: /^공연 · 해외$/, out: ["公演 · 海外", "演出 · 海外", "Show · Overseas"] },
    { re: /^공연 · 해외 아티스트 내한$/, out: ["公演 · 海外アーティスト来韓", "演出 · 海外艺人访韩", "Show · Overseas artist visit"] },
    { re: /^팬미팅 · 국내 · (.+)$/, out: ["ファンミーティング · 国内 · {0}", "粉丝见面会 · 国内 · {0}", "Fan meeting · Domestic · {0}"] },
    { re: /^팬미팅 · 국내$/, out: ["ファンミーティング · 国内", "粉丝见面会 · 国内", "Fan meeting · Domestic"] },
    { re: /^팬미팅 · 해외$/, out: ["ファンミーティング · 海外", "粉丝见面会 · 海外", "Fan meeting · Overseas"] },
    { re: /^팬미팅 · (.+)$/, out: ["ファンミーティング · {0}", "粉丝见面会 · {0}", "Fan meeting · {0}"] },
    // ---- "(프로그램명) (날짜) 방청권 당첨자 안내" — 프로그램·날짜 보존, 안내 문구만 번역 ----
    { re: /^(.+?) (11월 21일) 방청권 당첨자 안내$/, out: ["{0} {1} 観覧券当選者案内", "{0} {1} 观览券中选者通知", "{0} {1}: audience-ticket winner notice"] },
    { re: /^(쇼! 음악중심) (.+?) 방청권 당첨자 안내$/, out: ["{0} {1} 観覧券当選者案内", "{0} {1} 观览券中选者通知", "{0} {1}: audience-ticket winner notice"] },
    { re: /^(.+?) 방청권 당첨자 안내$/, out: ["{0} 観覧券当選者案内", "{0} 观览券中选者通知", "{0}: audience-ticket winner notice"] },


    // ---- 관람 연령: "만 N세(이상) …" — 숫자는 보존, 만 나이 문구만 번역 ----
    { re: /^만 (\d+)세이상$/, out: ["満{0}歳以上", "{0}周岁以上", "Ages {0}+"] },
    { re: /^만 (\d+)세 이상$/, out: ["満{0}歳以上", "{0}周岁以上", "Ages {0}+"] },
    { re: /^만 (\d+)세이상 관람가능$/, out: ["満{0}歳以上観覧可", "{0}周岁以上可观看", "Suitable for ages {0}+"] },
    { re: /^만 (\d+)세 이상 관람가$/, out: ["満{0}歳以上観覧可", "{0}周岁以上可观看", "Suitable for ages {0}+"] },
    { re: /^만 (\d+)세이상 관람가$/, out: ["満{0}歳以上観覧可", "{0}周岁以上可观看", "Suitable for ages {0}+"] },
    { re: /^14세 이상 \(중학생 이상 관람가\) - (\d{4})년 기준 (\d{4})년 포함 이전 출생자, (\d{4})년 기준 (\d{4})년 포함 이전$/, out: ["14歳以上(中学生以上観覧可) - {0}年基準 {1}年を含む以前の出生者、{2}年基準 {3}年を含む以前", "14岁以上（初中生以上可观看） - 以{0}年为基准，{1}年（含）以前出生者；以{2}年为基准，{3}年（含）以前", "Ages 14+ (middle school and up) — born in {1} or earlier (as of {0}), or {3} or earlier (as of {2})"] },
    { re: /^14세이상\((\d{4})년생부터\)$/, out: ["14歳以上({0}年生まれから)", "14岁以上（{0}年出生起）", "Ages 14+ (born {0} or later)"] },
    { re: /^14세 이상 관람가\((\d{4})년 공연 기준 (\d{4})년생 포함 이전 출생자\)$/, out: ["14歳以上観覧可({0}年公演基準 {1}年生まれを含む以前の出生者)", "14岁以上可观看（以{0}年演出为基准，{1}年出生（含）以前出生者）", "Suitable for ages 14+ (born in {1} or earlier, per the {0} run)"] },

    // ---- 오픈런/기간 요약 뒤 접미사(장소명·기간 값은 보존) ----
    { re: /^(.+?)에서 진행 중인 오픈런 (연극|뮤지컬)입니다\. 종료일이 공식 원문에 없어 임의로 만들지 않았습니다\.$/,
      out: [
        "{0}で開催中のオープンラン{1}です。終了日が公式原文にないため、任意に作成していません。",
        "在{0}正在进行的长期公演{1}。因官方原文没有结束日，故未随意编造。",
        "An open-run {1} currently playing at {0}. The end date is not in the official source and was not invented."] },
    { re: /^(.+?)에서 진행 중인 오픈런 (연극|뮤지컬)입니다\. 공식 원문에 종료일이 없어 (.+)까지로 임의 지정하지 않았습니다\.$/,
      out: [
        "{0}で開催中のオープンラン{1}です。公式原文に終了日がないため、{2}までと任意指定していません。",
        "在{0}正在进行的长期公演{1}。因官方原文没有结束日，故未随意指定为{2}。",
        "An open-run {1} currently playing at {0}. As there is no end date in the official source, it was not arbitrarily set to {2}."] },

    // ---- 연령(summary 라벨) ----
    { re: /^연령: (.+)$/, out: ["年齢: {0}", "年龄：{0}", "Age: {0}"] },
    { re: /^관람 연령: (.+)$/, out: ["観覧年齢: {0}", "观看年龄：{0}", "Viewing age: {0}"] },
    // ---- 관람 연령·조건 값(값은 보존) ----
    // 회차 목록 관람 등급: 나이 숫자 캡처 — 숫자 보존, 등급 단위만 번역 (generic 규칙보다 먼저)
    { re: /^회차 목록 관람 등급: 만 (\d+)세 이상 관람가$/, out: ["回リスト観覧等級: 満{0}歳以上観覧可", "场次列表观览分级：满{0}周岁以上可观看", "Session list rating: ages {0}+ (full age)"] },
    { re: /^회차 목록 관람 등급: 만 (\d+)세이상$/, out: ["回リスト観覧等級: 満{0}歳以上", "场次列表观览分级：满{0}周岁以上", "Session list rating: {0} and older (full age)"] },
    { re: /^회차 목록 관람 등급: 만 (\d+)세 이상$/, out: ["回リスト観覧等級: 満{0}歳以上", "场次列表观览分级：满{0}周岁以上", "Session list rating: {0} and older (full age)"] },
    { re: /^회차 목록 관람 등급: (\d+)세이상 관람가능$/, out: ["回リスト観覧等級: {0}歳以上観覧可", "场次列表观览分级：{0}周岁以上可观看", "Session list rating: ages {0}+"] },
    { re: /^회차 목록 관람 등급: (\d+)세 이상 관람가능$/, out: ["回リスト観覧等級: {0}歳以上観覧可", "场次列表观览分级：{0}周岁以上可观看", "Session list rating: ages {0}+"] },
    { re: /^회차 목록 관람 등급: (\d+)세이상 관람가$/, out: ["回リスト観覧等級: {0}歳以上観覧可", "场次列表观览分级：{0}周岁以上可观看", "Session list rating: ages {0}+"] },
    { re: /^회차 목록 관람 등급: (\d+)세 이상 관람가$/, out: ["回リスト観覧等級: {0}歳以上観覧可", "场次列表观览分级：{0}周岁以上可观看", "Session list rating: ages {0}+"] },
    { re: /^회차 목록 관람 등급: (\d+)세이상$/, out: ["回リスト観覧等級: {0}歳以上", "场次列表观览分级：{0}周岁以上", "Session list rating: {0} and older"] },
    { re: /^회차 목록 관람 등급: (\d+)세 이상$/, out: ["回リスト観覧等級: {0}歳以上", "场次列表观览分级：{0}周岁以上", "Session list rating: {0} and older"] },
    { re: /^회차 목록 관람 등급: (.+)$/, out: ["回リスト観覧等級: {0}", "场次列表观览分级: {0}", "Session list rating: {0}"] },
    { re: /^공식 공연장: (.+)$/, out: ["公式公演場: {0}", "官方演出场馆: {0}", "Official venue: {0}"] },
    { re: /^장소: (.+)$/, out: ["会場: {0}", "地点: {0}", "Venue: {0}"] },
    { re: /^장소:\s*$/, out: ["会場:", "地点：", "Venue:"] },
    { re: /^장소:$/, out: ["会場:", "地点：", "Venue:"] },
    { re: /^관람 연령: (.+)$/, out: ["観覧年齢: {0}", "观览年龄: {0}", "Viewing age: {0}"] },

    // ---- 연령·기간 라벨(값은 별도 규칙/구성 처리로 번역) ----
    { re: /^공연기간: (.+)$/, out: ["公演期間: {0}", "演出期间：{0}", "Run: {0}"] },
    { re: /^공연일시: (.+)$/, out: ["公演日時: {0}", "演出日期时间：{0}", "Show date/time: {0}"] },
    { re: /^공연 일시: (.+)$/, out: ["公演日時: {0}", "演出日期时间：{0}", "Show date/time: {0}"] },
    { re: /^운영 시간: (.+)$/, out: ["運営時間: {0}", "运营时间：{0}", "Operating hours: {0}"] },
    // ---- 순수 연령 값(라벨 없이 값만 오는 경우) ----
    { re: /^(\d+)세 이상 관람가$/, out: ["{0}歳以上観覧可", "{0}岁以上可观看", "Suitable for ages {0}+"] },
    { re: /^(\d+)세 이상$/, out: ["{0}歳以上", "{0}岁以上", "Ages {0}+"] },
    { re: /^(\d+)세 이상 관람가\((.+)\)$/, out: ["{0}歳以上観覧可({1})", "{0}岁以上可观看（{1}）", "Suitable for ages {0}+ ({1})"] },
    // ---- 잔여 conditions(고정 문장) ----
    { re: /^8세 이상 관람가$/, out: ["8歳以上観覧可", "8岁以上可观看", "Suitable for ages 8+"] },
    { re: /^15세 이상$/, out: ["15歳以上", "15岁以上", "Ages 15+"] },
    { re: /^일반좌석$/, out: ["一般席", "普通座席", "General seating"] },
    { re: /^미취학아동 입장불가$/, out: ["未就学児の入場不可", "学龄前儿童不可入场", "Preschool children not admitted"] },
    { re: /^공식 공지에 온라인 예매처\((.+?)\)가 안내되어 있습니다\.$/, out: ["公式告知にオンライン予約サイト({0})が案内されています。", "官方公告中说明了在线购票平台（{0}）。", "The official notice lists online ticketing platforms ({0})."] },
    { re: /^팬클럽 선예매 인증이 필요하다고 안내되어 있습니다\.$/, out: ["ファンクラブ先行予約の認証が必要と案内されています。", "公告说明需要粉丝俱乐部预售认证。", "It is stated that fan club pre-sale verification is required."] },
    { re: /^VIP 팬베네핏 안내가 있습니다\.$/, out: ["VIPファンベネフィットの案内があります。", "有VIP粉丝福利说明。", "There is a VIP fan benefit notice."] },
    { re: /^본인 인증 완료 계정만 예매 가능하다고 안내되어 있습니다\.$/, out: ["本人認証完了アカウントのみ予約可能と案内されています。", "公告说明仅限完成本人认证的账户可购票。", "It is stated that only accounts with completed identity verification can book."] },
    { re: /^전석 스탠딩으로 입장 번호 순 입장이라고 안내되어 있습니다\.$/, out: ["全席スタンディングで入場番号順に入場と案内されています。", "公告说明全场站席，按入场编号顺序入场。", "It is stated that all seats are standing, with entry in ticket-number order."] },
    { re: /^미취학 아동 입장 불가로 안내되어 있습니다\.$/, out: ["未就学児の入場不可と案内されています。", "公告说明学龄前儿童不可入场。", "It is stated that preschool children are not admitted."] },
    { re: /^현장 판매를 진행하지 않는다고 안내되어 있습니다\.$/, out: ["当日販売を行わないと案内されています。", "公告说明不进行现场售票。", "It is stated that there is no on-site sales."] },
    { re: /^예매자와 실관람자 정보가 일치해야 하며 신분증 지참 안내가 있습니다\.$/, out: ["予約者と実際の観覧者の情報が一致する必要があり、身分証持参の案内があります。", "公告说明购票者与实际观览者信息须一致，并须携带身份证件。", "It is stated that the booker and actual attendee info must match, and an ID must be brought."] },
    { re: /^디지털 포토 티켓으로 이용하며 자세한 수령·배송 조건은 공식 원문을 확인하세요\.$/, out: ["デジタルフォトチケットで利用し、詳細な受け取り・配送条件は公式原文を確認してください。", "以数字照片票使用，详细领取·配送条件请确认官方原文。", "It is used as a digital photo ticket; check the official source for detailed receipt/shipping conditions."] },
    { re: /^일반예매는 회차당 1인 (\d+)매, 전석 (.+)원으로 안내되어 있습니다\.$/, out: ["一般予約は回ごとに1人{0}枚、全席{1}ウォンと案内されています。", "公告说明普通购票每场每人{0}张，全场{1}韩元。", "It is stated that general booking allows {0} ticket(s) per person per session, all seats KRW {1}."] },
    { re: /^국내 휠체어석은 NOL 고객센터 전화 예매 안내가 있으며, 등록증·실물 신분증을 현장에서 확인합니다\.$/, out: ["国内の車いす席はNOLカスタマーセンターの電話予約案内があり、登録証・実物の身分証を現場で確認します。", "国内轮椅席有NOL客服中心电话购票说明，现场核验登记证·实体身份证件。", "For domestic wheelchair seats, phone booking via the NOL customer center is offered; the registration card and physical ID are checked on site."] },
    { re: /^회차별 예매 마감과 일반 관객의 입장 준비물은 공식 원문을 확인하세요\.$/, out: ["回別の予約締切と一般観客の入場持ち物は公式原文を確認してください。", "每场购票截止与普通观众的入场物品请确认官方原文。", "Check the official source for per-session booking deadlines and general audience entry items."] },
    { re: /^팬클럽 선예매는 공식 팬클럽 2기 멤버십과 사전 인증이 필요하며, 팬클럽 가입자·예매자·실제 관람자 이름이 일치해야 합니다\.$/, out: ["ファンクラブ先行予約は公式ファンクラブ2期メンバーシップと事前認証が必要で、ファンクラブ加入者・予約者・実際の観覧者の名前が一致する必要があります。", "粉丝俱乐部预售需要官方粉丝俱乐部2期会员资格和事前认证，且粉丝俱乐部加入者·购票者·实际观览者姓名须一致。", "Fan club pre-sale requires the official fan club 2nd-gen membership and prior verification, and the fan club member, booker, and actual attendee names must match."] },
    { re: /^회차 목록 관람 등급: 15세 이상$/, out: ["回リスト観覧等級: 15歳以上", "场次列表观览分级: 15岁以上", "Session list rating: ages 15+"] },
    { re: /^KBS 공통 가이드는 방청권·좌석권·신분증 확인을 안내합니다\. 동반자가 있으면 동반자 신분증도 지참하도록 안내합니다\.$/, out: ["KBS共通ガイドは観覧券・座席券・身分証の確認を案内します。同伴者がいる場合は同伴者の身分証も持参するよう案内します。", "KBS通用指南说明核验观览券·座席券·身份证件。如有同行者，说明也须携带同行者身份证件。", "The KBS common guide describes checking the audience pass, seat pass, and ID. If there is a companion, it also asks to bring the companion's ID."] },
    { re: /^신청자 정보·동반자 조건·회차별 세부 준비물은 로그인한 공식 신청 화면에서 확인하세요\.$/, out: ["申込者情報・同伴者条件・回別の詳細な持ち物は、ログインした公式申込画面で確認してください。", "申请者信息·同行者条件·每场详细物品请在登录后的官方申请页面确认。", "Check applicant info, companion conditions, and per-session items on the logged-in official application screen."] },

    // ---- 장소 접두가 비어 있는 경우(장소명은 별도 필드) 등 ----
    { re: /^에서 진행 중인 오픈런 (연극|뮤지컬)입니다\. 종료일이 공식 원문에 없어 임의로 만들지 않았습니다\.$/, out: ["開催中のオープンラン{0}です。終了日が公式原文にないため、任意に作成していません。", "正在进行的长期公演{0}。因官方原文没有结束日，故未随意编造。", "An open-run {0} currently playing. The end date is not in the official source and was not invented."] },

    // ---- unknownNote(고정 문장) ----
    { re: /^현재 잔여석·입장 준비물·공지 게시일·개인 당첨 결과는 미확인입니다\. 예매 오픈 날짜는 공식 원문에서 확인하지 못해 표시하지 않습니다\.$/, out: ["現在の残席・入場の持ち物・告知掲載日・個人の当選結果は未確認です。予約オープン日は公式原文で確認できなかったため表示していません。", "当前剩余座位·入场物品·公告发布日期·个人中签结果未确认。购票开售日期因未能在官方原文确认，故不显示。", "Current remaining seats, entry items, notice posting date, and personal results are unconfirmed. The ticket-open date could not be confirmed in the official source, so it is not shown."] },

    // ---- sources.label (출처 라벨 — 고유명·문서명 보존) ----
    { re: /^나무위키 (.+?) — (활동 분야|그룹 분야) 확인$/, out: ["Namuwiki {0} — {1}確認", "Namuwiki {0} — 已确认{1}", "Namuwiki {0} — {1} confirmed"] },
    { re: /^FNC 공식 팬미팅 투어 2차 안내\(서울 포함\)$/, out: ["FNC公式ファンミーティングツアー第2次案内(ソウル含む)", "FNC官方粉丝见面会巡演第二次公告（含首尔）", "FNC official fan meeting tour 2nd notice (incl. Seoul)"] },
    { re: /^FNC 공식 마닐라 팬미팅 공지$/, out: ["FNC公式マニラファンミーティング告知", "FNC官方马尼拉粉丝见面会公告", "FNC official Manila fan meeting notice"] },
    { re: /^FNC 공식 콘서트 공지$/, out: ["FNC公式コンサート告知", "FNC官方演唱会公告", "FNC official concert notice"] },

    // ---- sourceNote (나무위키 인물명/날짜 슬롯 — 값은 보존) ----
    { re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 이 공연은 공식 상품명이 '단독 콘서트'로, 뮤지컬 작품이 아닙니다\. 출연자 분야\((.+?)\)는 나무위키 '(.+?)' 문서를 (\d{4}-\d{2}-\d{2})에 확인했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。この公演は公式商品名が「単独コンサート」で、ミュージカル作品ではありません。出演者分野({0})はNamuwiki「{1}」文書を{2}に確認しました。",
        "已在官方购票平台的个别商品原文确认日期·地点。本演出官方商品名为“单独演唱会”，并非音乐剧作品。出演者领域({0})已于{2}在Namuwiki“{1}”文档确认。",
        "Confirmed the date and venue in the official individual listing source. This show's official listing name is 'solo concert,' not a musical work. The performer's field ({0}) was confirmed on {2} in the Namuwiki article '{1}'."] },
    { re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 이 공연은 공식 상품명이 '단독 콘서트'로, 뮤지컬 작품이 아닙니다\. 장르 근거\((.+?)\)와 출연자 분야는 나무위키 '(.+?)' 문서를 (\d{4}-\d{2}-\d{2})에 확인했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。この公演は公式商品名が「単独コンサート」で、ミュージカル作品ではありません。ジャンル根拠({0})と出演者分野はNamuwiki「{1}」文書を{2}に確認しました。",
        "已在官方购票平台的个别商品原文确认日期·地点。本演出官方商品名为“单独演唱会”，并非音乐剧作品。类型依据({0})与出演者领域已于{2}在Namuwiki“{1}”文档确认。",
        "Confirmed the date and venue in the official individual listing source. This show's official listing name is 'solo concert,' not a musical work. The genre basis ({0}) and performer's field were confirmed on {2} in the Namuwiki article '{1}'."] },
    { re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 장르는 나무위키 '(.+?)' 문서\((.+?)\)를 (\d{4}-\d{2}-\d{2})에 확인해 보완했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。ジャンルはNamuwiki「{0}」文書({1})を{2}に確認して補完しました。",
        "已在官方购票平台的个别商品原文确认日期·地点。类型已通过{2}确认Namuwiki“{0}”文档（{1}）加以补充。",
        "Confirmed the date and venue in the official individual listing source. The genre was supplemented by checking the Namuwiki article '{0}' ({1}) on {2}."] },
    { re: /^공식 개별 원문 확인\. 게시일은 미확인입니다\. 장르는 나무위키 '(.+?)' 문서\((.+?)\)를 (\d{4}-\d{2}-\d{2})에 확인해 보완했습니다\.$/,
      out: [
        "公式個別原文を確認。掲載日は未確認です。ジャンルはNamuwiki「{0}」文書({1})を{2}に確認して補完しました。",
        "已确认官方个别原文。发布日期未确认。类型已通过{2}确认Namuwiki“{0}”文档（{1}）加以补充。",
        "Official individual source confirmed. The posting date is unconfirmed. The genre was supplemented by checking the Namuwiki article '{0}' ({1}) on {2}."] },
    { re: /^공식 예매처 개별 상품 원문에서 날짜·장소를 확인했습니다\. 장르는 원문에 표기 근거가 없어 넣지 않았습니다\. 공식 예매처의 날짜별 회차와 정가를 확인했습니다\.$/,
      out: [
        "公式予約サイトの個別商品原文で日付・会場を確認しました。ジャンルは原文に表記根拠がないため記載していません。公式予約サイトの日付別回と定価を確認しました。",
        "已在官方购票平台的个别商品原文确认日期·地点。类型因原文无标注依据而未填写。已确认官方购票平台的按日期场次和定价。",
        "Confirmed the date and venue in the official individual listing source. No genre was added because the source has no basis for it. Confirmed the official site's per-date sessions and list prices."] },

    // ==========================================================================
    // ---- 홈 필터·상태칩·요약(동적 조합) ----
    //  건수/날짜/확인시각이 런타임에 붙는 문장. 숫자·날짜 값은 보존합니다.
    // ==========================================================================

  ];
  var SESSION_STATUS = { "신청마감": ["申込締切", "申请截止", "Application closed"], "신청가능": ["申込可能", "可申请", "Applications open"] };

  // ==========================================================================
  // 3. 조회 로직
  // ==========================================================================
  function normalize(text) {
    if (typeof text !== "string") {
      return "";
    }
    return text.replace(/\s+/g, " ").trim();
  }

  function exactLookup(key) {
    if (Object.prototype.hasOwnProperty.call(EXACT, key)) {
      return EXACT[key];
    }
    return null;
  }

  function templateLookup(text, idx) {
    for (var i = 0; i < TEMPLATES.length; i += 1) {
      var t = TEMPLATES[i];
      var m = text.match(t.re);
      if (!m) {
        continue;
      }
      var out = t.out[idx];
      if (out == null) {
        return null;
      }
      // 캡처 그룹을 {n} 로 치환합니다.
      //   ※ 중요: out 의 {0} 은 정규식의 "첫 번째 캡처 그룹"=m[1] 을 뜻합니다.
      //     m[0] 은 매치 전체(원문)이므로 {0}→m[0] 은 원문 중복 버그를 만듭니다.
      //   값(장소명·날짜·시각·연령 등)은 그대로 보존하고, 내부 재귀 번역은 하지 않습니다.
      var result = out.replace(/\{(\d+)\}/g, function (whole, n) {
        var g = m[Number(n) + 1];
        if (g == null) {
          return "";
        }
        // 세션 상태 값(신청마감/신청가능)만 별도 번역합니다.
        if (SESSION_STATUS[g]) {
          return SESSION_STATUS[g][idx];
        }
        return g;
      });
      return result;
    }
    return null;
  }

  // 한 언어 번역
  function translateOne(text, locale) {
    var idx = li(locale);
    if (idx < 0) {
      return null;
    }
    var key = normalize(text);
    if (!key) {
      return null;
    }
    var hit = exactLookup(key);
    if (hit && hit[idx] != null) {
      return hit[idx];
    }
    return templateLookup(key, idx);
  }

  // 공개 API
  var api = {
    translate: function (text, locale) {
      if (locale === "all" || locale == null) {
        var out = {};
        for (var i = 0; i < LOCALES.length; i += 1) {
          out[LOCALES[i]] = translateOne(text, LOCALES[i]);
        }
        return out;
      }
      return translateOne(text, locale);
    },
    has: function (text) {
      var key = normalize(text);
      if (!key) {
        return false;
      }
      return !!exactLookup(key) || !!templateLookup(key, 0);
    },
    locales: LOCALES.slice()
  };

  window.BoreogallaeGuideTranslations = api;
})();

