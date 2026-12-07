

/* ============================================================================
   boreogallae-multilingual.js — 보러갈래 PC 단일 HTML 다국어 보강 스크립트
   ----------------------------------------------------------------------------
   목적:
   - 기존 PC 단일 HTML(공연방청가이드-바로열기.html)의 app.js 뒤에 인라인되어,
     앱 코드/DOM/라우터를 수정하지 않고 한국어·일본어·중국어(간체)·영어 UI를
     선택할 수 있게 하는 "보강(add-on)" 스크립트입니다.
   - 상단 #color-mode-switch 바로 뒤에 접근 가능한 네이티브 <select id="guide-language">를
     삽입하고, 고른 언어를 사전(한국어 키 → [ja, zh-CN, en])으로 화면 문구에만 적용합니다.

   안전 원칙(중요):
   - DOM 구조·이벤트 리스너·해시 라우터·data-* 식별자·input 값·포커스·아이콘을 건드리지 않습니다.
   - 행사 제목·아티스트·인명·장소·공시 제목 등 "자유 텍스트"는 절대 번역하지 않습니다.
     (.card-title / .event-summary-title / .disclosure-title / .summary-title / 아티스트 라벨 등)
   - 정확히 일치하는 UI 문구(exact match)와 "잘 알려진 UI 접두사 + 공식 원문 값" 패턴만 번역합니다.
   - 번역 전 원래 한국어 문자열을 WeakMap으로 기억해, 언어를 한국어로 되돌리면 원문을 복원합니다.
     앱이 같은 노드에 새 한국어 문구를 넣으면(우리가 쓴 값과 달라짐) 옛 문자열로 되돌리지 않습니다.
   - script/style/svg/noscript 및 언어 선택 컨트롤 자신은 번역 대상에서 제외합니다.
   - 외부 통신/폰트/CDN 호출/의존성이 전혀 없습니다. 순수 로컬 스크립트입니다.
   ============================================================================ */
(function () {
  "use strict";

  // ---- 0. 이중 로드 방지 ----
  if (window.__boreogallaeMultilingualLoaded) {
    return;
  }
  window.__boreogallaeMultilingualLoaded = true;

  // ---- 1. 상단 색 모드 스위치 확인: 없으면 안전하게 중단 ----
  var colorSwitch = document.getElementById("color-mode-switch");
  if (!colorSwitch) {
    // 이 앱은 색 모드 스위치가 헤더에 있는 구조입니다. 없으면 아무 것도 하지 않습니다.
    return;
  }

  // ---- 2. 지원 언어 정의 ----
  var SUPPORTED = ["ko", "ja", "zh-CN", "en"];
  var DEFAULT_LANG = "ko";
  var STORAGE_KEY = "guide-language";
  var LANG_NAMES = {
    "ko": "한국어",
    "ja": "日本語",
    "zh-CN": "简体中文",
    "en": "English"
  };
  // 네이티브 option 라벨은 각 언어의 자기 표기(autonym)로 고정합니다(번역 대상 아님).
  // <html lang> 값: zh-CN 은 BCP47 에 맞춰 zh-Hans 로 표기합니다.
  function htmlLang(code) {
    return code === "zh-CN" ? "zh-Hans" : code;
  }
  // 사전 값 인덱스: [ja, zh-CN, en]
  function langIndex(code) {
    return code === "ja" ? 0 : code === "zh-CN" ? 1 : 2;
  }

  // 현재 언어 상태
  var currentLang = DEFAULT_LANG;

  // ---- 2b. 하위 안내(이벤트 상세·방송 안내) 번역 사전 연동 ----
  //   boreogallae-guide-translations.js 가 같은 HTML 에 인라인되어 있으면 그 API 로
  //   "행사 상세/방송 안내"의 긴 안내 문장(summary·steps·scheduleNote·conditions·
  //   resultNote·sourceNote·sources 라벨 등)을 번역합니다. 없으면 이 단계는 조용히 건너뜁니다.
  function guideTranslate(text) {
    var api = window.BoreogallaeGuideTranslations;
    if (!api || typeof api.translate !== "function" || currentLang === "ko") {
      return null;
    }
    try {
      return api.translate(text, currentLang);
    } catch (e) {
      return null;
    }
  }

  // ---- 3. 저장/복원(저장 불가 환경에서도 현재 화면에서 동작) ----
  function readStoredLang() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(v) !== -1 ? v : null;
    } catch (e) {
      return null;
    }
  }
  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // 저장 실패는 무시: 화면 전환은 그대로 동작합니다.
    }
  }

  // ==========================================================================
  // 4. 번역 사전
  //    - 키: 화면에 보이는 정확한 한국어 UI 문구(exact match)
  //    - 값: [일본어, 중국어(간체), 영어]
  //    - 긴 UI 문구를 우선하고, 자유 텍스트(행사/인명/장소/공시 제목)는 넣지 않습니다.
  // ==========================================================================
  var DICT = {
    // ---- 헤더/접근성 ----
    "상단 메뉴": ["ヘッダーメニュー", "顶部菜单", "Top menu"],
    "보러갈래 홈": ["ボロガルレ ホーム", "宝罗佳莱 首页", "Boreogallae home"],
    "통합 찾기": ["統合検索", "综合搜索", "Search"],
    "공연·기업·날짜 찾기 (예: 육, 삼, 12/5)": [
      "公演・企業・日付で検索 (例: 육, 삼, 12/5)",
      "搜索公演、企业、日期 (例: 육, 삼, 12/5)",
      "Search shows, companies, dates (e.g. 육, 삼, 12/5)"
    ],
    "찾기": ["検索", "搜索", "Search"],
    "안내·설정": ["案内・設定", "指南·设置", "Guides & settings"],
    "주요 분류": ["主要カテゴリ", "主要分类", "Main categories"],
    "화면 색 모드": ["画面カラーモード", "屏幕颜色模式", "Color mode"],
    "다크": ["ダーク", "深色", "Dark"],
    "화이트": ["ライト", "浅色", "Light"],
    "본문으로 바로 가기": ["本文へスキップ", "跳到正文", "Skip to content"],
    "분류 바로가기": ["カテゴリへの近道", "分类快捷入口", "Category shortcuts"],
    "언어": ["言語", "语言", "Language"],
    "언어 선택": ["言語の選択", "选择语言", "Select language"],

    // ---- 대분류(8개) + 홈 ----
    "홈": ["ホーム", "首页", "Home"],
    "콘서트": ["コンサート", "演唱会", "Concerts"],
    "연극": ["演劇", "话剧", "Plays"],
    "뮤지컬": ["ミュージカル", "音乐剧", "Musicals"],
    "페스티벌": ["フェスティバル", "音乐节", "Festivals"],
    "클래식": ["クラシック", "古典音乐", "Classical"],
    "팬미팅": ["ファンミーティング", "粉丝见面会", "Fan meetings"],
    "음악방송": ["音楽番組", "音乐节目", "Music shows"],
    "기타 행사·방송": ["その他のイベント・番組", "其他活动·节目", "Other events & shows"],
    "기업공시": ["企業開示", "企业公告", "Corporate filings"],
    "전체": ["すべて", "全部", "All"],

    // ---- 홈 배너/섹션 ----
    "공식 공지를 한곳에": ["公式のお知らせを一か所に", "官方公告一处掌握", "Official notices in one place"],
    // 홈 H1 은 <br> 로 두 줄로 나뉘어 있어 각 textNode 를 개별 번역합니다.
    "신청·준비·확인을": ["申込・準備・確認を", "申请·准备·确认", "Apply, prepare, and check"],
    "한 화면에서": ["一画面で", "一屏完成", "in one place"],
    // (합쳐진 문구가 어딘가에 그대로 있을 경우를 위한 보조 키)
    "신청·준비·확인을 한 화면에서": [
      "申込・準備・確認を一画面で",
      "申请·准备·确认一屏完成",
      "Apply, prepare, and check in one place"
    ],
    "진행 중이거나 예정된 공연·팬미팅·음악방송·기타 행사·방송을 공식 예매처·방송사·주최 공지에서 확인해 한 화면에 정리했습니다. 기업공시는 별도 프로젝트 완료 후 재개할 예정(보류)입니다.": [
      "開催中または予定の公演・ファンミーティング・音楽番組・その他のイベント・番組を、公式のチケットサイト・放送局・主催のお知らせで確認し、一画面にまとめました。企業開示は別プロジェクト完了後に再開予定(保留)です。",
      "把进行中或即将举行的公演、粉丝见面会、音乐节目及其他活动·节目，从官方票务、播出方、主办方公告中确认并汇总到一屏。企业公告将在另一项目完成后重启（暂缓）。",
      "Ongoing and upcoming shows, fan meetings, music shows, and other events are gathered from official ticketing, broadcaster, and organizer notices on one screen. Corporate filings will resume after a separate project (on hold)."
    ],
    "공연 찾기": ["公演を探す", "查找公演", "Find shows"],
    "팬미팅 보기": ["ファンミーティングを見る", "查看粉丝见面会", "View fan meetings"],
    "진행중·예정 행사": ["開催中・予定のイベント", "进行中·即将举行的活动", "Ongoing & upcoming events"],
    "기업공시": ["企業開示・保留", "企业公告·暂缓", "Corporate filings · on hold"],
    "기업공시": ["企業開示(保留)", "企业公告（暂缓）", "Corporate filings (on hold)"],
    "기업공시 보기": ["企業開示を見る", "查看企业公告", "View corporate filings"],
    "앱 안내": ["アプリ案内", "应用指南", "App guide"],
    "알림 설정": ["通知設定", "通知设置", "Notification settings"],
    "업데이트 상태": ["更新状況", "更新状态", "Update status"],
    "이용 안내": ["利用案内", "使用指南", "How to use"],
    "아래는 이 앱의 기능 안내 카드입니다. 위의 공시·공연 카드는 실제 확인 자료입니다.": [
      "以下はこのアプリの機能案内カードです。上の開示・公演カードは実際に確認した資料です。",
      "以下是本应用的功能说明卡片。上方的公告·公演卡片是实际确认的资料。",
      "Below are feature guide cards for this app. The filing and show cards above are actually verified data."
    ],
    "공식 공지": ["公式のお知らせ", "官方公告", "Official notice"],
    "티켓·관람·신청 준비를 공식 공지에서 확인하세요.": [
      "チケット・観覧・申込の準備を公式のお知らせで確認してください。",
      "请在官方公告中确认票务、观演、申请准备。",
      "Check ticketing, viewing, and application prep in official notices."
    ],

    // ---- 콘서트 장르(2차) 6개 ----
    "K-pop·아이돌": ["K-pop・アイドル", "K-pop·偶像", "K-pop · Idol"],
    "발라드·R&B": ["バラード・R&B", "抒情·R&B", "Ballad · R&B"],
    "힙합·댄스·전자음악": ["ヒップホップ・ダンス・電子音楽", "嘻哈·舞蹈·电子音乐", "Hip-hop · Dance · Electronic"],
    "록·밴드·인디": ["ロック・バンド・インディー", "摇滚·乐队·独立", "Rock · Band · Indie"],
    "트로트": ["トロット", "演歌（Trot）", "Trot"],
    "7080·추억의 음악": ["7080・思い出の音楽", "7080·怀旧音乐", "7080s · Nostalgic hits"],

    // ---- 연극 장르 7개 ----
    "로맨스극": ["ロマンス劇", "爱情剧", "Romance"],
    "코미디극": ["コメディ劇", "喜剧", "Comedy"],
    "드라마극": ["ドラマ劇", "剧情剧", "Drama"],
    "공포극": ["ホラー劇", "恐怖剧", "Horror"],
    "추리스릴러극": ["推理スリラー劇", "推理惊悚剧", "Mystery thriller"],
    "판타지극": ["ファンタジー劇", "奇幻剧", "Fantasy"],
    "시대/역사극": ["時代/歴史劇", "时代/历史剧", "Period / historical"],

    // ---- 기타 행사·방송 유형 ----
    "예능 방송": ["バラエティ番組", "综艺节目", "Variety show"],
    "토크 방송": ["トーク番組", "脱口秀节目", "Talk show"],
    "공개 녹화 방송": ["公開収録番組", "公开录制节目", "Public recording"],
    "라디오": ["ラジオ", "广播", "Radio"],
    "시사회": ["試写会", "试映会", "Preview screening"],
    "무대인사": ["舞台挨拶", "舞台问候", "Stage greeting"],
    "팬이벤트": ["ファンイベント", "粉丝活动", "Fan event"],
    "축제": ["祭り", "庆典", "Festival"],
    "기타 행사": ["その他のイベント", "其他活动", "Other event"],
    "공개녹화·라디오": ["公開収録・ラジオ", "公开录制·广播", "Public recording · Radio"],
    "시사회·무대인사": ["試写会・舞台挨拶", "试映会·舞台问候", "Preview · Stage greeting"],
    "축제·기타 행사": ["祭り・その他のイベント", "庆典·其他活动", "Festival · Other"],

    // ---- 기업 분야 소분류 ----
    "반도체": ["半導体", "半导体", "Semiconductor"],
    "전력": ["電力", "电力", "Power"],
    "전선": ["電線", "电缆", "Cables"],
    "바이오": ["バイオ", "生物", "Bio"],
    "제약": ["製薬", "制药", "Pharma"],
    "원자력": ["原子力", "核电", "Nuclear"],
    "건설": ["建設", "建设", "Construction"],
    "조선": ["造船", "造船", "Shipbuilding"],
    "로봇": ["ロボット", "机器人", "Robotics"],
    "2차전지": ["二次電池", "二次电池", "Batteries"],
    "ESS": ["ESS", "ESS", "ESS"],

    // ---- 검색/결과/상태 ----
    "전체 찾기": ["全体検索", "全部搜索", "Search all"],
    "통합 검색": ["統合検索", "综合搜索", "Global search"],
    "초기화": ["リセット", "重置", "Reset"],
    "행사 목록": ["イベント一覧", "活动列表", "Event list"],
    "행사 안내": ["イベント案内", "活动指南", "Event guide"],
    "기업 공시": ["企業開示", "企业公告", "Corporate filings"],
    "공시 대상 기업": ["開示対象企業", "公告对象企业", "Filing companies"],
    "확인된 공시": ["確認済みの開示", "已确认公告", "Verified filings"],
    "안내 보기": ["案内を見る", "查看指南", "View guide"],
    "요약 목록": ["概要一覧", "摘要列表", "Summary list"],
    "장르": ["ジャンル", "类型", "Genre"],
    "분야": ["分野", "领域", "Sector"],
    "가수·주체": ["歌手・主体", "歌手·主体", "Artist / host"],
    "가수·작품": ["歌手・作品", "歌手·作品", "Artist / work"],
    "작품": ["作品", "作品", "Title"],
    "연극 장르": ["演劇ジャンル", "话剧类型", "Play genre"],

    // ---- 상세 블록 제목(section() 정적 UI) ----
    "해야 할 순서": ["やるべき手順", "需要做的步骤", "Steps to take"],
    "시간표 — 한국 시각": ["タイムテーブル — 韓国時間", "时间表 — 韩国时间", "Timetable — Korea time"],
    "준비물과 참여 조건": ["持ち物と参加条件", "准备物与参与条件", "What to bring & conditions"],
    "공식 결과 확인 방법": ["公式結果の確認方法", "官方结果确认方法", "How to check official results"],
    "개인 준비 메모": ["個人メモ", "个人准备备忘", "Personal notes"],
    "공식 출처": ["公式の出典", "官方出处", "Official sources"],
    "일정 요약": ["日程の概要", "日程摘要", "Schedule summary"],

    // ---- 일정 표(.schedule-table) th 기본 라벨 ----
    //  ※ 실제 자료의 label 은 회차/날짜/'(예정)' 등 자유 표기가 섞여 있어,
    //     아래 "고정 기본 라벨"과 정확히 일치할 때만 th 안에서 번역합니다(td 값은 항상 원문).
    "공연": ["公演", "公演", "Show"],
    "공연 기간": ["公演期間", "公演期间", "Show period"],
    "공연 시간": ["公演時間", "公演时间", "Show time"],
    "공연 일시": ["公演日時", "公演日期时间", "Show date & time"],
    "행사 일정": ["イベント日程", "活动日程", "Event schedule"],
    "신청 기간": ["申込期間", "申请期间", "Application period"],
    "방청일시": ["観覧日時", "观览日期时间", "Audience date & time"],
    "당첨 발표일": ["当選発表日", "中选公布日", "Results date"],
    "정규 상연 시간": ["通常上演時間", "常规上演时间", "Regular show times"],
    "회차별 운영": ["回別運営", "按场次运营", "Per-session operation"],
    "공식 예매 안내": ["公式チケット案内", "官方购票指南", "Official ticketing info"],
    "원문 예매 오픈 안내": ["原文の予約開始案内", "原文购票开放指南", "Source booking-open info"],
    "티켓 오픈 (예정)": ["チケット販売開始 (予定)", "门票开售（预计）", "Tickets open (upcoming)"],
    "일반 예매 (예정)": ["一般予約 (予定)", "普通购票（预计）", "General sale (upcoming)"],
    "일반 예매 시작": ["一般予約開始", "普通购票开始", "General sale start"],
    "일반예매 오픈": ["一般予約開始", "普通购票开放", "General sale open"],
    "팬클럽 선예매": ["ファンクラブ先行予約", "粉丝俱乐部预售", "Fan club presale"],
    "팬클럽 선예매 (예정)": ["ファンクラブ先行予約 (予定)", "粉丝俱乐部预售（预计）", "Fan club presale (upcoming)"],
    "팬클럽 선예매 인증": ["ファンクラブ先行予約認証", "粉丝俱乐部预售认证", "Fan club presale verification"],
    "팬클럽 선예매 인증 마감": ["ファンクラブ先行予約認証締切", "粉丝俱乐部预售认证截止", "Fan club presale verification deadline"],
    "프리뷰 예매 오픈": ["プレビュー予約開始", "预演购票开放", "Preview sale open"],
    "휠체어석 예매 시작": ["車いす席予約開始", "轮椅席购票开始", "Wheelchair seats sale start"],
    // "공연"/"팬미팅"/"팬콘서트" 는 위쪽 분류 사전에 이미 있어 중복 정의하지 않습니다.

    // ---- 방송·기타 안내 고정 UI 제목(프로그램명 아님) ----
    "날짜별 방청 회차": ["日付別の観覧回", "按日期的观览场次", "Audience rounds by date"],
    "프로그램별 공식 안내": ["番組別の公式案内", "按节目的官方指南", "Official guides by program"],
    "행사·방송 공식 안내": ["イベント・番組の公式案内", "活动·节目官方指南", "Official guides for events & shows"],
    "안내 구역 바로 가기": ["案内エリアへ移動", "跳转到指南区域", "Jump to guide sections"],
    "방송별 신청 안내": ["番組別の申込案内", "按节目的申请指南", "Application guides by show"],
    "선택한 조건으로 확인된 행사·방송 공식 안내가 없습니다.": [
      "選択した条件で確認できたイベント・番組の公式案内はありません。",
      "按所选条件没有已确认的活动·节目官方指南。",
      "No confirmed official guides for events or shows match the selected conditions."
    ],

    // ---- 상태 라벨 ----
    "진행중": ["開催中", "进行中", "Ongoing"],
    "예정": ["予定", "即将", "Upcoming"],
    "최근 종료": ["最近終了", "最近结束", "Recently ended"],
    "미확인": ["未確認", "未确认", "Unconfirmed"],
    "시작일 미확인": ["開始日未確認", "开始日未确认", "Start date unconfirmed"],
    "공연 중": ["公演中", "上演中", "Now showing"],
    "공연 예정": ["公演予定", "即将上演", "Upcoming"],

    // ---- 빈 목록/안내 ----
    "일치하는 예시가 없습니다. 검색어를 지우거나 대분류를 바꾸세요.": [
      "一致する例がありません。検索語を消すか、大分類を変えてください。",
      "没有匹配的示例。请清除搜索词或更换大分类。",
      "No matching examples. Clear the search or change the category."
    ],
    "이 대분류는 아직 자료가 없습니다. 준비 중입니다. 가짜 자료를 넣지 않습니다.": [
      "この大分類にはまだ資料がありません。準備中です。偽の資料は入れません。",
      "该大分类暂无资料，正在准备中。不会填入虚假资料。",
      "No data yet for this category. It is being prepared. No fake data is added."
    ],
    "위 목록에서 ‘안내 보기’를 누르면 선택한 행사의 안내가 여기에 표시됩니다.": [
      "上の一覧で「案内を見る」を押すと、選んだイベントの案内がここに表示されます。",
      "在上方列表点击“查看指南”，所选活动的指南会显示在这里。",
      "Select “View guide” in the list above to see that event's guide here."
    ],
    "공시는 제목·회사·공시일·짧은 내용·공식 원문 링크만 표시합니다.": [
      "開示はタイトル・会社・開示日・短い内容・公式原文リンクのみ表示します。",
      "公告仅显示标题、公司、公告日、简要内容和官方原文链接。",
      "Filings show only title, company, date, a short summary, and the official source link."
    ],
    "조건에 맞는 기업이 없습니다. 검색어를 지우거나 분류를 바꾸세요.": [
      "条件に合う企業がありません。検索語を消すか、分類を変えてください。",
      "没有符合条件的企业。请清除搜索词或更换分类。",
      "No companies match. Clear the search or change the category."
    ],

    // ---- 상세 블록/메모 ----
    "이 칸은 개인 준비 메모입니다. 표시해도 신청·당첨 처리되지 않으며, 새로고침하면 초기화됩니다.": [
      "この欄は個人の準備メモです。チェックしても申込・当選処理はされず、再読み込みで初期化されます。",
      "此栏为个人准备备忘。勾选不会进行申请或抽选处理，刷新后即重置。",
      "This field is a personal prep note. Checking it does not apply or enter you, and it resets on reload."
    ],
    "보러갈래": ["ボロガルレ", "宝罗佳莱", "Boreogallae"],

    // ---- 이용 안내 뷰 ----
    "이 화면에 대한 안내": ["この画面についてのご案内", "关于本页面的说明", "About this screen"],

    // ---- 알림 뷰 ----
    "1. 휴대폰 푸시 등록": ["1. スマホプッシュ登録", "1. 手机推送注册", "1. Mobile push registration"],
    "2. 문자(SMS) 수신 등록": ["2. 文字(SMS)受信登録", "2. 短信（SMS）接收注册", "2. SMS reception registration"],
    "이 휴대폰 푸시 등록": ["このスマホをプッシュ登録", "注册本手机推送", "Register this phone for push"],
    "푸시 등록 해제": ["プッシュ登録解除", "取消推送注册", "Unregister push"],
    "푸시 테스트 발송": ["プッシュテスト送信", "发送推送测试", "Send push test"],
    "상태 다시 확인": ["状態を再確認", "重新检查状态", "Recheck status"],
    "전화번호 저장": ["電話番号を保存", "保存电话号码", "Save phone number"],
    "문자 시험 발송": ["文字テスト送信", "发送短信测试", "Send SMS test"],
    "(문자는 건당 요금이 발생합니다.)": [
      "(SMSは1件ごとに料金が発生します。)",
      "（短信按条计费。）",
      "(SMS is charged per message.)"
    ],

    // ---- 홈/검색 보강 (index.html 정적 텍스트) ----
    "공연 전체": ["公演全体", "全部演出", "All shows"],
    "상단 통합 검색에 한 글자를 입력하면 소분류·가수·회사명·행사명·종목코드에서 찾습니다. 저장된 행사의 시작일·종료일로도 찾을 수 있습니다(예: 2026-12-05, 12/5, 12월 5일). 날짜 검색은 저장된 시작일·종료일만 기준으로 하며, 기간 안의 특정 회차나 공연 중간 날짜를 추정하지 않습니다. 앞뒤 공백과 영문 대소문자는 무시합니다.": [
      "上部の統合検索に1文字を入力すると、小分類・歌手・会社名・イベント名・銘柄コードから探します。保存されたイベントの開始日・終了日でも探せます(例: 2026-12-05, 12/5, 12月5日)。日付検索は保存された開始日・終了日のみを基準とし、期間内の特定の回や公演の中間日を推定しません。前後の空白と英字の大文字・小文字は区別しません。",
      "在上方综合搜索输入一个字即可从小分类、歌手、公司名、活动名、股票代码中查找。也可用已保存活动的开始日、结束日查找（例：2026-12-05、12/5、12月5日）。日期搜索仅以已保存的开始日、结束日为准，不推测期间内的特定场次或演出中间日期。忽略前后空格与英文字母大小写。",
      "Type one character in the top search to find by subcategory, artist, company, event, or stock code. You can also search by a saved event's start/end date (e.g. 2026-12-05, 12/5, Dec 5). Date search uses only the saved start/end dates and does not infer a specific session or mid-run date. Leading/trailing spaces and letter case are ignored."],
    "지난 예시는 종료 후 7일이 지나 목록에서 내려갔습니다. ‘업데이트 상태’ 탭에서 확인 내용을 살펴보세요.": [
      "過去の例は終了後7日が過ぎて一覧から外れました。「更新状態」タブで確認内容をご覧ください。",
      "过去的示例在结束后满7天已从列表中移除。请在“更新状态”标签查看确认内容。",
      "Past examples were removed from the list 7 days after they ended. See the “Update status” tab for what was checked."],
    "공시는 제목·회사·공시일·짧은 내용·공식 원문 링크만 표시합니다. 매수 추천이나 거래 버튼은 제공하지 않습니다.": [
      "開示はタイトル・会社・開示日・短い内容・公式原文リンクのみ表示します。買い推奨や取引ボタンは提供しません。",
      "公告仅显示标题、公司、公告日、简要内容和官方原文链接。不提供买入推荐或交易按钮。",
      "Filings show only title, company, date, a short summary, and the official source link. No buy recommendations or trading buttons are provided."],

    // ---- 알림(푸시) 뷰 ----
    "PC에서 등록하면": ["PCで登録すると", "在电脑上注册后", "If you register on a PC,"],
    "이 PC 브라우저": ["このPCのブラウザ", "本电脑浏览器", "this PC's browser"],
    "의 알림으로 등록됩니다. 실제 휴대폰 알림은": [
      "の通知として登録されます。実際のスマホ通知は",
      "的通知进行注册。实际手机通知需",
      "notification. For actual phone notifications,"],
    "그 휴대폰의 Chrome에서 이 주소를 열고": [
      "そのスマホのChromeでこのアドレスを開き",
      "在该手机的Chrome中打开此地址，并",
      "open this address in Chrome on that phone and"],
    "아래 ‘이 휴대폰 푸시 등록’을 눌러야 등록됩니다. 기기마다 따로 등록합니다.": [
      "下の「このスマホをプッシュ登録」を押す必要があります。端末ごとに別々に登録します。",
      "须按下方的“注册本手机推送”。每台设备需分别注册。",
      "press “Register this phone for push” below. Each device is registered separately."],
    "HTTPS 주소가 연결되어 있습니다. 이 화면에서 ‘이 휴대폰 푸시 등록’을 누른 뒤 ‘푸시 테스트 발송’을 눌러 실제 기기에서 알림 수신을 확인해야 합니다. 서버가 전송을 접수했다는 것과 기기가 실제로 받았다는 것은 다르므로, 수신은 직접 확인이 필요합니다. (Android Chrome 사용자 등록·실수신은 아직 확인되지 않았습니다.)": [
      "HTTPSアドレスが接続されています。この画面で「このスマホをプッシュ登録」を押した後、「プッシュテスト送信」を押して実際の端末で通知受信を確認する必要があります。サーバーが送信を受け付けたことと端末が実際に受信したことは異なるため、受信は直接確認が必要です。(Android Chromeでのユーザー登録・実受信はまだ確認されていません。)",
      "已连接HTTPS地址。请在此页面点击“注册本手机推送”后，点击“发送推送测试”，在实际设备上确认通知接收。服务器接收发送与设备实际接收不同，因此需直接确认接收。（Android Chrome的用户注册与实际接收尚未确认。）",
      "An HTTPS address is connected. On this screen, press “Register this phone for push,” then “Send push test,” and confirm notification receipt on the actual device. The server accepting a send differs from the device actually receiving it, so receipt must be confirmed directly. (User registration and actual receipt on Android Chrome are not yet confirmed.)"],
    "정해진 시각(09:00·18:00 한국 시각) 확인 결과는 이 채팅으로 보고하고, 등록된 기기로도 발송합니다. 다만 실제 기기 수신은 등록·권한·네트워크 상태에 따라 다르므로 보장하지 않습니다.": [
      "定刻(09:00・18:00 韓国時間)の確認結果はこのチャットに報告し、登録済みの端末にも送信します。ただし実際の端末受信は登録・権限・ネットワーク状態により異なるため保証しません。",
      "定时（09:00·18:00 韩国时间）的确认结果会报告到此聊天，并发送到已注册设备。但实际设备接收因注册、权限、网络状态而异，故不作保证。",
      "Scheduled check results (09:00·18:00 Korean time) are reported to this chat and also sent to registered devices. However, actual device receipt varies with registration, permissions, and network state, so it is not guaranteed."],
    "알림 권한은 ‘이 휴대폰 푸시 등록’ 버튼을 누를 때만 요청합니다. 자동으로 권한을 요청하지 않습니다. HTTPS 또는 localhost에서만 등록할 수 있습니다.": [
      "通知権限は「このスマホをプッシュ登録」ボタンを押したときのみ要求します。自動では権限を要求しません。HTTPSまたはlocalhostでのみ登録できます。",
      "仅在按下“注册本手机推送”按钮时请求通知权限。不会自动请求权限。仅在HTTPS或localhost下可以注册。",
      "Notification permission is requested only when you press the “Register this phone for push” button. It is never requested automatically. Registration works only over HTTPS or localhost."],
    "로컬 Python 서버(`python -m http.server`)에는 알림 API가 없어 등록·발송을 할 수 없습니다. 기기 등록과 테스트 발송은 HTTPS 주소에서만 동작합니다.": [
      "ローカルPythonサーバー(`python -m http.server`)には通知APIがなく、登録・送信ができません。端末登録とテスト送信はHTTPSアドレスでのみ動作します。",
      "本地Python服务器（`python -m http.server`）没有通知API，无法注册·发送。设备注册与测试发送仅在HTTPS地址下运行。",
      "The local Python server (`python -m http.server`) has no notification API, so registration/sending is not possible. Device registration and test sending work only on the HTTPS address."],
    "아이폰(iOS/iPadOS 16.4 이상)은 홈 화면에 추가한 웹 앱에서만 푸시 알림을 받을 수 있습니다. Safari 탭 상태로는 등록되지 않습니다.": [
      "iPhone(iOS/iPadOS 16.4以上)はホーム画面に追加したWebアプリでのみプッシュ通知を受け取れます。Safariのタブ状態では登録されません。",
      "iPhone（iOS/iPadOS 16.4 以上）仅在添加到主屏幕的Web应用中才能接收推送通知。Safari标签页状态下不会注册。",
      "iPhone (iOS/iPadOS 16.4+) can receive push notifications only in a web app added to the home screen. It is not registered in a Safari tab."],

    // ---- 알림(문자/SMS) 뷰 ----
    "문자는": ["文字(SMS)は", "短信", "SMS is received at"],
    "이 화면에서 직접 입력한 휴대폰 번호": [
      "この画面で直接入力した携帯電話番号",
      "在此页面直接输入的手机号码",
      "the mobile number entered directly on this screen"],
    "로 받습니다. 번호는 이 앱의 본인 전용 화면에서만 입력하며, 채팅이나 외부에 번호를 남기지 않습니다. 실제 검증이 끝나기 전에는 ‘인증됨’으로 표시하지 않습니다.": [
      "で受け取ります。番号はこのアプリの本人専用画面でのみ入力し、チャットや外部に番号を残しません。実際の検証が終わるまでは「認証済み」と表示しません。",
      "接收。号码仅在本应用的本人专用页面输入，不会在聊天或外部留下号码。在实际验证完成前不会显示为“已验证”。",
      ". The number is entered only on this app's private screen, and is not left in the chat or externally. It is not shown as “verified” until actual verification is complete."],
    "(기본 미선택)": ["(初期状態は未選択)", "（默认未勾选）", "(unselected by default)"],
    "지금은 문자 서비스(SOLAPI) 서버 설정(활성화 값·API 키·발신번호)이 준비되지 않아": [
      "現在は文字サービス(SOLAPI)のサーバー設定(有効化値・APIキー・送信元番号)が準備されていないため",
      "目前短信服务（SOLAPI）的服务器设置（启用值、API密钥、发送号码）尚未就绪，因此",
      "The SMS service (SOLAPI) server settings (activation value, API key, sender number) are not yet ready, so"],
    "문자 시험 발송 버튼은 비활성(준비 중)": [
      "文字テスト送信ボタンは無効(準備中)",
      "发送短信测试按钮处于禁用（准备中）状态",
      "the Send SMS test button is disabled (in preparation)"],
    "입니다. 전화번호 저장은 가능하며, 설정이 완비된 뒤에만 실제 발송됩니다. 지금은 어떤 문자도 발송하지 않습니다.": [
      "です。電話番号の保存は可能で、設定が整ってから実際に送信されます。今はどのような文字も送信しません。",
      "。可以保存电话号码，仅在设置完备后才会实际发送。目前不发送任何短信。",
      ". Saving the phone number is possible, but actual sending occurs only after setup is complete. No SMS is sent for now."],
    "09:00·18:00 정기 확인 결과의 자동 문자 발송은 아직 연결하지 않았습니다. 가격 동의·시험 수신 확인 이후 후속으로 연결합니다(현재 기능 범위 아님).": [
      "09:00・18:00の定期確認結果の自動文字送信はまだ接続していません。料金同意・試験受信確認の後に後続で接続します(現在の機能範囲ではありません)。",
      "09:00·18:00定期确认结果的自动短信发送尚未连接。将在费用同意、试收确认之后作为后续连接（不在当前功能范围内）。",
      "Automatic SMS sending of the 09:00·18:00 scheduled check results is not yet connected. It will be connected later after pricing consent and test-receipt confirmation (not in the current feature scope)."],
    "문자 서비스 가입·발신번호 등록·API 연결은 사용자가 공식 페이지에서 직접 진행해야 합니다. 공식 안내:": [
      "文字サービスの加入・送信元番号の登録・API接続は、ユーザーが公式ページで直接行う必要があります。公式案内:",
      "短信服务的开通、发送号码注册、API连接需用户在官方页面自行办理。官方说明：",
      "Signing up for the SMS service, registering the sender number, and connecting the API must be done by the user on the official pages. Official guides:"],
    "SOLAPI 시작 가이드": ["SOLAPI スタートガイド", "SOLAPI 入门指南", "SOLAPI start guide"],
    "발신번호 등록": ["送信元番号の登録", "发送号码注册", "Sender number registration"],
    "요금 안내": ["料金案内", "费用说明", "Pricing"],
    ". (문자는 건당 요금이 발생합니다.)": [
      "。(SMSは1件ごとに料金が発生します。)",
      "。（短信按条计费。）",
      ". (SMS is charged per message.)"],
    "입력한 번호는": ["入力した番号は", "输入的号码", "The entered number is"],
    "수신 동의를 선택했을 때만": [
      "受信に同意を選択したときのみ",
      "仅在勾选接收同意时",
      "stored on the server only when you check the reception consent"],
    "서버에 저장되며, ‘등록 해제’를 누르면": [
      "サーバーに保存され、「登録解除」を押すと",
      "，按下“取消注册”后",
      ", and when you press “Unregister,”"],
    "저장된 번호와 수신 동의 기록이 삭제": [
      "保存された番号と受信同意の記録が削除",
      "已保存的号码与接收同意记录被删除",
      "the saved number and consent record are deleted"],
    "되어 더 이상 문자를 받지 않습니다. 화면에는 마스킹된 번호만 표시합니다.": [
      "され、もう文字を受け取りません。画面にはマスクされた番号のみ表示します。",
      "，不再接收短信。页面仅显示掩码后的号码。",
      ", and you will no longer receive SMS. Only a masked number is shown on screen."],

    // ---- 이용 안내 뷰(보강) ----
    "자동 신청·개인 당첨 확인·자동 결제는 제공하지 않습니다. 정해진 시각(09:00·18:00 한국 시각) 확인 결과는 이 채팅으로 보고하고, 이 기기 등록을 마친 기기로도 발송합니다. 실제 휴대폰 수신은 확인이 필요합니다.": [
      "自動申込・個人の当選確認・自動決済は提供しません。定刻(09:00・18:00 韓国時間)の確認結果はこのチャットに報告し、この端末の登録を終えた端末にも送信します。実際のスマホ受信は確認が必要です。",
      "不提供自动申请、个人中选查询、自动结算。定时（09:00·18:00 韩国时间）的确认结果会报告到此聊天，并发送到完成本设备注册的设备。实际手机接收需确认。",
      "Automatic applications, personal win checks, and automatic payments are not provided. Scheduled check results (09:00·18:00 Korean time) are reported to this chat and sent to devices that completed registration. Actual phone receipt requires confirmation."],
    "공식 공시 목록(OpenDART)을 수집해 표시합니다. 최종 확인 시각과 실제 범위는 업데이트 상태를 참고하세요. 공시 본문을 분석한 것이 아니므로 원문 확인이 필요하며, 건설·조선·ESS는 별도 기업 명단을 아직 확인하지 못했습니다.": [
      "公式開示リスト(OpenDART)を収集して表示します。最終確認時刻と実際の範囲は更新状態をご参照ください。開示本文を分析したものではないため原文確認が必要で、建設・造船・ESSは別途の企業名簿をまだ確認できていません。",
      "收集并显示官方公告列表（OpenDART）。最新确认时间与实际范围请参考更新状态。这并非对公告正文的分析，故需核对原文；建设、造船、ESS的单独企业名录尚未确认。",
      "Collects and shows the official filing list (OpenDART). See Update status for the last-checked time and actual scope. This is not an analysis of filing bodies, so the source should be checked; a separate company list for construction, shipbuilding, and ESS has not yet been confirmed."],
    "진행 중이거나 예정된 공연·팬미팅·음악방송·기타 행사·방송을 공식 예매처·방송사·주최 공지에서 확인해 정리한 로컬 화면입니다. 공연별 원문 확인일은 각 카드에서 확인하세요. 기업공시 수집은 별도 프로젝트 완료 후 재개 예정(보류)입니다.": [
      "開催中または予定の公演・ファンミーティング・音楽番組・その他イベント・放送を、公式予約サイト・放送局・主催告知で確認して整理したローカル画面です。公演ごとの原文確認日は各カードでご確認ください。企業開示の収集は別プロジェクトの完了後に再開予定(保留)です。",
      "这是将进行中或预计的公演、粉丝见面会、音乐节目、其他活动·播出，依据官方购票平台、电视台、主办方公告确认并整理的本地页面。各演出的原文确认日请在每张卡片查看。企业公告收集将在另一项目完成后重启（暂缓）。",
      "This is a local screen that organizes ongoing or upcoming shows, fan meetings, music shows, and other events/broadcasts confirmed from official ticketing sites, broadcasters, and organizer notices. Check each card for the source-confirmed date per event. Filing collection will resume after a separate project completes (on hold)."]
  };

  // ==========================================================================
  // 4b. UI 접두사 패턴
  //    - "UI 접두사 + 공식 원문 값" 형태만 번역합니다. 접두사만 바꾸고 값은 그대로 둡니다.
  //    - 값이 정확히 "미확인"인 경우에만 그 단어도 번역합니다(추정 금지).
  //    - 자유 텍스트(제목/아티스트/장소 등 순수 값)에는 적용되지 않습니다.
  //    - 각 항목: { re: 접두사 정규식(캡처 1=값), vals: [ja, zh, en] }
  // ==========================================================================
  var PREFIX_PATTERNS = [
    // 상세 fact-list / 요약 meta / 카드의 "라벨: 값" 형태
    { re: /^방청일: (.*)$/, vals: ["観覧日: ", "观览日：", "Audience date: "] },
    { re: /^방송일: (.*)$/, vals: ["放送日: ", "播出日：", "Air date: "] },
    { re: /^일시: (.*)$/, vals: ["日時: ", "日期时间：", "Date & time: "] },
    { re: /^일정: (.*)$/, vals: ["日程: ", "日程：", "Schedule: "] },
    { re: /^장소: (.*)$/, vals: ["会場: ", "场馆：", "Venue: "] },
    { re: /^출연자: (.*)$/, vals: ["出演者: ", "出演者：", "Cast: "] },
    { re: /^작품명: (.*)$/, vals: ["作品名: ", "作品名：", "Title: "] },
    { re: /^가수: (.*)$/, vals: ["歌手: ", "歌手：", "Artist: "] },
    { re: /^방송 프로그램: (.*)$/, vals: ["放送番組: ", "播出节目：", "Broadcast program: "] },
    { re: /^행사·프로그램: (.*)$/, vals: ["イベント・番組: ", "活动·节目：", "Event / program: "] },
    { re: /^분류: (.*)$/, vals: ["分類: ", "分类：", "Category: "] },
    { re: /^관람 등급: (.*)$/, vals: ["観覧等級: ", "观览等级：", "Viewing rating: "] },
    { re: /^연령: (.*)$/, vals: ["年齢: ", "年龄：", "Age: "] },
    { re: /^종료일: (.*)$/, vals: ["終了日: ", "结束日：", "End date: "] },
    { re: /^원문 확인: (.*)$/, vals: ["原文確認: ", "原文确认：", "Source checked: "] },
    { re: /^원문 확인일: (.*)$/, vals: ["原文確認日: ", "原文确认日：", "Source checked on: "] },
    // 업데이트 상태 줄(접두사 + 값)
    { re: /^방송·기타 안내 확인 상태: (.*)$/, vals: ["放送・その他の案内の確認状況: ", "播出·其他指南确认状态：", "Broadcast / other guide status: "] },
    { re: /^방송·기타 안내 마지막 확인 시각: (.*)$/, vals: ["放送・その他の案内の最終確認時刻: ", "播出·其他指南最后确认时间：", "Broadcast / other guide last checked: "] },
    { re: /^저장된 안내 건수: (.*)$/, vals: ["保存済み案内件数: ", "已保存指南条数：", "Stored guide count: "] },
    { re: /^방송·기타 안내 미확인 범위:$/, vals: ["放送・その他の案内の未確認範囲:", "播出·其他指南未确认范围：", "Broadcast / other guide unchecked scope:"] },
    {
      re: /^오픈런 기준일\(공식 원문 확인\): (.*)$/,
      vals: ["オープンラン基準日(公式原文確認): ", "长期公演基准日（官方原文确认）：", "Open-run as-of date (official source): "]
    },
    { re: /^오픈런 근거: (.*)$/, vals: ["オープンラン根拠: ", "长期公演依据：", "Open-run basis: "] },
    // 목록/요약 건수
    { re: /^총 (.*)개 행사$/, vals: ["イベント計 ", "活动共 ", "Total events: "], unit: "개 행사" },
    { re: /^총 (.*)건 공시$/, vals: ["開示計 ", "公告共 ", "Total filings: "], unit: "건 공시" },
    // 더 구체적인 형태를 먼저(전체 … 중 …), 그다음 일반 형태.
    {
      re: /^요약 목록 · 전체 (.*)건 중 (.*)건$/,
      build: function (m, idx) {
        return [
          "概要一覧 · 全" + m[1] + "件のうち " + m[2] + "件",
          "摘要列表 · 共" + m[1] + "条，显示 " + m[2] + "条",
          "Summary list · " + m[2] + " of " + m[1] + " shown"
        ][idx];
      }
    },
    { re: /^요약 목록 · ([0-9,]+)건$/, vals: ["概要一覧 · ", "摘要列表 · ", "Summary list · "], unit: "건" },
    // 결과 건수(여러 값이 붙는 형태) — 숫자는 그대로 두고 라벨만 번역
    {
      re: /^실제 행사 (.*)건 · 공식 안내 (.*)건$/,
      build: function (m, idx) {
        return [
          "実際のイベント " + m[1] + "件 · 公式案内 " + m[2] + "件",
          "实际活动 " + m[1] + "条 · 官方指南 " + m[2] + "条",
          "Events: " + m[1] + " · Official guides: " + m[2]
        ][idx];
      }
    },
    {
      re: /^실제 행사 (.*)건 · 공식 안내 (.*)건 · 시작·종료일 기준$/,
      build: function (m, idx) {
        return [
          "実際のイベント " + m[1] + "件 · 公式案内 " + m[2] + "件 · 開始・終了日基準",
          "实际活动 " + m[1] + "条 · 官方指南 " + m[2] + "条 · 按开始·结束日",
          "Events: " + m[1] + " · Official guides: " + m[2] + " · by start/end date"
        ][idx];
      }
    },
    {
      re: /^행사 (.*)건 · 공시 (.*)건 표시 중$/,
      build: function (m, idx) {
        return [
          "イベント " + m[1] + "件 · 開示 " + m[2] + "件を表示中",
          "活动 " + m[1] + "条 · 公告 " + m[2] + "条显示中",
          "Events: " + m[1] + " · Filings: " + m[2] + " shown"
        ][idx];
      }
    },
    {
      re: /^(.*)건 표시 중 · 시작·종료일 기준$/,
      build: function (m, idx) {
        return [
          m[1] + "件を表示中 · 開始・終了日基準",
          m[1] + "条显示中 · 按开始·结束日",
          m[1] + " shown · by start/end date"
        ][idx];
      }
    },
    { re: /^(.*)건 표시 중$/, vals: ["", "", ""], suffix: true, suffixWord: ["件を表示中", "条显示中", "shown"] },
    // 날짜 그룹 제목 끝의 " 시작" 접미사만 번역(앞의 날짜 값은 원문 유지).
    // 오역 위험을 줄이기 위해 앞부분이 짧은 날짜/상대표기일 때만 적용합니다.
    {
      re: /^([0-9월일화목금토일약.\-~ ]{1,20}) 시작$/,
      build: function (m, idx) {
        return [m[1] + " 開始", m[1] + " 开始", m[1] + " starts"][idx];
      }
    }
  ];

  // 값이 "미확인"이면 그 단어도 번역합니다(정확히 미확인일 때만).
  var UNKNOWN = "미확인";
  var UNKNOWN_TR = ["未確認", "未确认", "Unconfirmed"];

  // 값 하나(단일 조각)를 번역합니다. 사전(고유명/안내) → 날짜·요일 정규화 → 원문.
  function translateValuePart(part, idx) {
    if (part == null || part === "") {
      return part;
    }
    if (part === UNKNOWN) {
      return UNKNOWN_TR[idx];
    }
    var screen = screenTranslation(part);
    if (screen != null && screen !== part) {
      return screen;
    }
    var guide = guideTranslate(part);
    if (guide != null && guide !== part) {
      return guide;
    }
    var dateTr = translateDateTokens(part, idx);
    if (dateTr != null && dateTr !== part) {
      return dateTr;
    }
    return part;
  }

  // 한국어 날짜/요일 토큰만 현지어로 바꿉니다(숫자·기호·고유명은 보존).
  // 해당 토큰이 없으면 null 을 돌려 호출부가 원문을 유지하게 합니다.
  // 순서 중요: 년/월/일 토큰을 먼저 처리한 뒤 (요일)을 처리해야 부분 치환이 섞이지 않습니다.
  var WEEKDAY_TR = {
    "월": ["月", "周一", "Mon"], "화": ["火", "周二", "Tue"], "수": ["水", "周三", "Wed"],
    "목": ["木", "周四", "Thu"], "금": ["金", "周五", "Fri"], "토": ["土", "周六", "Sat"],
    "일": ["日", "周日", "Sun"]
  };
  function weekdayTr(d, idx) { return WEEKDAY_TR[d] ? WEEKDAY_TR[d][idx] : d; }
  function translateDateTokens(part, idx) {
    var changed = false;
    var out = part;
    // N년 N월 N일  (연·월·일 전체)
    if (/\d{4}년\s*\d{1,2}월\s*\d{1,2}일/.test(out)) {
      out = out.replace(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/g, function (m, y, mo, dd) {
        changed = true;
        if (idx === 2) { return dd + "/" + mo + "/" + y; }
        return y + "年" + mo + "月" + dd + "日";
      });
    }
    // N월 N일  (월 명시)
    if (/\d{1,2}월\s*\d{1,2}일/.test(out)) {
      out = out.replace(/(\d{1,2})월\s*(\d{1,2})일/g, function (m, mo, dd) {
        changed = true;
        if (idx === 2) { return mo + "/" + dd; }
        return mo + "月" + dd + "日";
      });
    }
    // N일(요일)  (월 생략된 범위 축약: "29일(일)")
    if (/\d{1,2}일\([월화수목금토일]\)/.test(out)) {
      out = out.replace(/(\d{1,2})일\(([월화수목금토일])\)/g, function (m, dd, d) {
        changed = true;
        return dd + "日(" + weekdayTr(d, idx) + ")";
      });
    }
    // (요일)  (앞선 치환으로 남은 괄호형)
    if (/\([월화수목금토일]\)/.test(out)) {
      out = out.replace(/\(([월화수목금토일])\)/g, function (m, d) {
        changed = true;
        return "(" + weekdayTr(d, idx) + ")";
      });
    }
    // 평일/주말/공휴일 등 요일 단어
    var wordTr = { "평일": ["平日", "平日", "weekdays"], "주말": ["週末", "周末", "weekends"],
      "공휴일": ["祝日", "公休日", "holidays"], "휴연": ["休演", "休演", "no show"] };
    Object.keys(wordTr).forEach(function (k) {
      if (out.indexOf(k) !== -1) { changed = true; out = out.split(k).join(wordTr[k][idx]); }
    });
    // "각 HH:MM" → "各/各/each"
    if (/(^|\s)각(\s)/.test(out)) {
      changed = true;
      out = out.replace(/(^|\s)각(\s)/g, function (m, a, b) {
        return a + ["各", "各", "each"][idx] + b;
      });
    }
    return changed ? out : null;
  }

  function translateValue(value, idx) {
    // 값 뒤 공백/문자는 그대로. 정확히 "미확인"이면 번역, 그 외에는 원문 유지.
    if (value === UNKNOWN) {
      return UNKNOWN_TR[idx];
    }
    // 1) 전체 문자열을 먼저 시도(고유명 전체 일치·안내 템플릿 우선).
    //    단, "완전 번역"(한국어 잔여 없음)이거나 구분자(" · ")가 없을 때만 여기서 종료합니다.
    //    날짜만 번역되고 장소 등 나머지 조각이 한국어로 남은 경우에는 2)로 내려가
    //    각 조각을 다시 처리합니다.
    var whole = translateValuePart(value, idx);
    if (whole !== value && !/[가-힣]/.test(whole)) {
      return whole;
    }
    // 2) 공용 메타데이터 결합: "A · B · C" 는 조각별로 번역 후 " · " 로 재결합.
    if (value.indexOf(" · ") !== -1) {
      var parts = value.split(" · ");
      var outParts = parts.map(function (p) { return translateValuePart(p, idx); });
      return outParts.join(" · ");
    }
    return whole !== value ? whole : value;
  }

  // ==========================================================================
  // 4c. document.title / 분류 제목 번역
  //    - app.js applyDocumentTitle() 이 만드는 패턴을 그대로 번역합니다.
  //    - 행사 이름이 제목인 경우(분류/뷰 제목이 아닌 경우)는 원문 유지.
  // ==========================================================================
  function translateDocumentTitle(ko, idx) {
    if (!ko) {
      return null;
    }
    var base = "보러갈래";
    var baseTr = DICT[base] ? DICT[base][idx] : base;
    // "… — 보러갈래" 형태를 분리
    var m = ko.match(/^(.*) — (.+)$/);
    if (m && m[2] === base) {
      var head = m[1];
      var headTr = translateTitleHead(head, idx) || screenTranslation(head);
      if (headTr == null) {
        return null; // 분류/뷰 제목이 아니면(임의 제목) 건드리지 않음
      }
      return headTr + " — " + baseTr;
    }
    // 그 밖의 제목은 사전/머리 패턴에 있을 때만
    var headOnly = translateTitleHead(ko, idx);
    if (headOnly != null) {
      return headOnly;
    }
    return null;
  }

  // 제목 "머리"를 번역. 분류/뷰 라벨 및 "○○ 찾기"/"통합 검색" 형태만 처리.
  function translateTitleHead(head, idx) {
    if (head == null) {
      return null;
    }
    // "○○ 찾기" (분류 대분류 라벨 + '찾기')
    var mFind = head.match(/^(.+) 찾기$/);
    if (mFind) {
      var majorLabel = mFind[1];
      if (DICT[majorLabel]) {
        return DICT[majorLabel][idx] + " " + DICT["찾기"][idx];
      }
      return null;
    }
    // 사전에 있는 정적 UI 제목(홈/알림 설정/업데이트 상태/이용 안내/통합 검색)
    if (DICT[head]) {
      // 행사 제목과 우연히 같을 위험을 줄이기 위해 알려진 제목만 허용
      if (KNOWN_TITLE_HEADS[head]) {
        return DICT[head][idx];
      }
    }
    return null;
  }
  var KNOWN_TITLE_HEADS = {
    "홈": 1,
    "알림 설정": 1,
    "업데이트 상태": 1,
    "이용 안내": 1,
    "통합 검색": 1
  };

  // ==========================================================================
  // 5. 번역 대상 제외 규칙
  //    - 자유 텍스트(행사/아티스트/공시 제목 등)를 담는 클래스는 번역하지 않습니다.
  //    - script/style/svg/noscript 및 언어 선택 컨트롤은 제외합니다.
  //    ※ .summary-meta / .summary-status 는 "접두사 + 공식 원문 값" 형태라
  //       blanket 제외하지 않고, 접두사 패턴으로만 번역합니다(값 보존).
  // ==========================================================================
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, CANVAS: 1, CODE: 1, PRE: 1, TEXTAREA: 1 };
  var NO_TRANSLATE_CLASSES = [
    "card-title",            // 행사 카드 제목(h3)
    "card-status",           // 카드 상태(행사별 원문 문구, 예: '예정 행사 · 마닐라') — 보존
    "card-meta",             // 날짜·장소·아티스트(원문 자유 텍스트)
    "card-check",
    "card-openrun",
    "event-summary-title",   // 요약 목록 행사 제목
    "summary-title",         // 요약 제목(링크/버튼, 행사명일 수 있음)
    "summary-title-btn",
    "disclosure-title",      // 공시 제목
    // .broadcast-guide-title 은 프로그램명이 아니라 '고정 UI 제목'(예: 프로그램별 공식 안내)이라
    // 사전 exact-match 로 번역합니다. 프로그램명 값은 .broadcast-guide-name 쪽입니다.
    "broadcast-guide-name",  // 프로그램 고유명(예: '쇼! 음악중심') — 보존
    "broadcast-guide-event-title",
    // 주의: 아래 "안내 본문" 클래스들은 이제 blanket 제외하지 않습니다.
    //   (하위 안내 번역 요구) 대신 번역 사전(boreogallae-guide-translations.js)이
    //   실제로 커버하는 문장만 번역하고, 사전에 없는 자유 텍스트(작품명 등)는 원문 유지됩니다.
    //   - detail-summary / block-note / limit-note / change-note / unknown-note
    //   - condition-list / step-list / result-list / source-list / source-note
    "poster-source",
    "guide-language",        // 언어 컨트롤 자신(select)
    "guide-language-label",  // 언어 라벨 — syncLanguageLabel 이 직접 관리
    "guide-language-wrap",   // 언어 컨트롤 묶음
    "guide-language-notice"  // 우리가 직접 넣은 원문 안내(언어별 문구)
  ];
  function hasNoTranslateClass(el) {
    // 하위 호환용(현재는 isBlockedByClass 가 패턴 예외를 포함해 대체합니다).
    return isBlockedByClass(el, el && el.textContent != null ? el.textContent : null);
  }

  // .card-status / .card-meta 에 정확히 일치하는 "상태 라벨" / "일정·장소" 패턴:
  //   예) "뮤지컬 · 서울", "예정 공연 · 서울", "오픈런(종료일 미정) · 마지막 확인 기준일 2026-11-21"
  //       "2026-12-25 19:00 · 한국 시각"
  // 이 경우는 보러갈래 안내사전이 "값(날짜·장소명)은 보존 + 라벨만 번역"하므로 적극 허용합니다.
  // 반대로 카드의 실제 제목/아티스트명만 있는 meta 는 사전에 없어 원문 유지됩니다.
  function isStatusOrMetaPattern(text) {
    if (!text || !/\S/.test(text)) {
      return false;
    }
    var G = window.BoreogallaeGuideTranslations;
    if (!G || typeof G.has !== "function") {
      return false;
    }
    if (!/[가-힣]/.test(text)) {
      return false;
    }
    return G.has(text);
  }

  // hasNoTranslateClass 의 "패턴 예외" 판단.
  //  - card-status / card-meta 라도 사전이 커버하는 상태/일정 패턴이면 번역 허용(false).
  //  - 그 외 보호 클래스(card-title 등)는 항상 보호(true).
  var PATTERN_EXEMPT_CLASSES = { "card-status": 1, "card-meta": 1 };
  function isBlockedByClass(p, text) {
    var node = p;
    while (node && node !== document.body) {
      if (node.classList) {
        for (var i = 0; i < NO_TRANSLATE_CLASSES.length; i += 1) {
          var cls = NO_TRANSLATE_CLASSES[i];
          if (node.classList.contains(cls)) {
            if (PATTERN_EXEMPT_CLASSES[cls] && text != null && isStatusOrMetaPattern(text)) {
              return false; // 패턴 예외: 이 클래스는 막지 않음
            }
            return true;
          }
        }
      }
      node = node.parentNode;
    }
    return false;
  }

  // 상세(#detail)의 첫 .detail-block 은 제목이 실제 "행사 제목"이라 번역하지 않습니다.
  // 두 번째 이후 섹션 제목("시간표 — 한국 시각" 등)은 번역합니다.
  function isFirstDetailBlockTitle(el) {
    if (!el || el.nodeType !== 1 || !el.classList || !el.classList.contains("detail-block-title")) {
      return false;
    }
    var detail = el.closest ? el.closest("#detail") : null;
    if (!detail) {
      return false;
    }
    var firstBlock = detail.querySelector(".detail-block");
    if (!firstBlock) {
      return false;
    }
    var firstTitle = firstBlock.querySelector(".detail-block-title");
    return firstTitle === el;
  }

  // 일정 표(.schedule-table) 안에서 th(라벨)는 허용, td(값)은 기본적으로 제외합니다.
  // 안전 이유: td 값의 날짜·시각·숫자는 원문 그대로 보존해야 하기 때문입니다.
  // 다만 td 값이 "날짜 + 번역 가능한 한국어 접미사" 형태일 때는,
  //   보러갈래 안내사전(window.BoreogallaeGuideTranslations)의 템플릿이
  //   날짜/숫자는 그대로 두고 접미사만 번역하므로, 그 경우에만 통과시킵니다.
  function isInsideScheduleTableValue(el) {
    var node = el;
    while (node && node !== document.body) {
      if (node.nodeName === "TD") {
        var tbl = node.closest ? node.closest(".schedule-table") : null;
        if (tbl) {
          return true;
        }
      }
      if (node.classList && node.classList.contains("schedule-table")) {
        // 표에 도달했는데 th 가 아니면(=caption 등) 값 취급
        return el.nodeName !== "TH";
      }
      node = node.parentNode;
    }
    return false;
  }

  // 일정 표 td 값이어도 "날짜 보존 + 접미사만 번역"이 가능한지 판단합니다.
  // 가이드 사전이 있고, 값 안에 번역 가능한 한국어 접미사가 확인될 때만 true 입니다.
  function isTranslatableScheduleValue(text) {
    if (!text || !/\S/.test(text)) {
      return false;
    }
    var G = window.BoreogallaeGuideTranslations;
    if (!G || typeof G.has !== "function") {
      return false;
    }
    // 순수 날짜/숫자 값은 번역 대상이 아님(원문 유지)
    if (!/[가-힣]/.test(text)) {
      return false;
    }
    return G.has(text);
  }

  // 노드의 "판정용 원문" 을 돌려줍니다.
  //   재전환 회귀 방지 핵심:
  //   일단 TD/card-meta/card-status 값이 외국어로 바뀌면 node.nodeValue 에는 한국어가
  //   없어 G.has() 가 false 가 되어, 다음 언어 전환 때 차단되어 번역/복원이 안 됩니다.
  //   따라서 "현재 값이 우리가 마지막으로 쓴 번역값"이면 WeakMap 에 기억한 한국어 원문을,
  //   아니면(처음 보는 노드/앱이 새로 넣은 한국어) 현재 값을 사용합니다.
  function resolveSourceText(node) {
    if (!node) {
      return "";
    }
    var value = node.nodeValue;
    if (value == null) {
      return "";
    }
    var prevOrig = ORIGINAL.get(node);
    var prevLast = LAST_WRITTEN.get(node);
    if (prevOrig != null && prevLast != null && value === prevLast) {
      return prevOrig;
    }
    return value;
  }

  // 이 텍스트 노드의 부모가 번역 대상이 아닌지 종합 판단

  function isTranslationBlocked(p) {
    for (var el = p; el && el !== document.body; el = el.parentNode) {
      if (SKIP_TAGS[el.nodeName] || el.isContentEditable ||
          (el.classList && (el.classList.contains("guide-language-wrap") || el.classList.contains("guide-language-notice")))) return true;
    }
    return false;
  }
  function isBlockedTextNode(node) { return !node || isTranslationBlocked(node.parentNode); }

  // ==========================================================================
  // 6. 번역 핵심 로직
  //    - 각 텍스트 노드의 원문(ko)을 WeakMap에 기억합니다.
  //    - 한국어로 되돌릴 때: 노드의 현재 값이 "우리가 마지막에 쓴 번역값"이면 원문을 복원합니다.
  //    - 앱이 같은 노드에 새 한국어 문구를 넣으면(우리가 쓴 값과 다름) 원문을 갱신합니다.
  // ==========================================================================
  var ORIGINAL = new WeakMap();    // textNode -> 원래 한국어 문자열
  var LAST_WRITTEN = new WeakMap(); // textNode -> 마지막으로 우리가 쓴 번역 문자열


  var knownNames = new Set();
  var indexedData;
  function knownName(source) {
    var data = window.GUIDE_UPDATES;
    if (data && data !== indexedData) {
      indexedData = data;
      knownNames.clear();
      ["events","broadcastGuides","discoveryGuides","disclosures"].forEach(function (group) {
        (Array.isArray(data[group]) ? data[group] : []).forEach(function (row) {
          ["placeText","artist","artistName","programName","broadcastName","broadcaster","broadcastProgram","program","companyName","name"].concat(group === "disclosures" ? [] : ["title"]).forEach(function (key) {
            if (typeof row[key] !== "string") return;
            var full = row[key].trim();
            if (!full) return;
            knownNames.add(full);
            // 장소 결합값("A · B")은 조각별로도 고유명으로 등록해,
            // 날짜·장소가 결합된 줄에서 조각이 고유명으로 인식되게 합니다.
            if (key === "placeText" && full.indexOf(" · ") !== -1) {
              full.split(" · ").forEach(function (seg) {
                var s = seg.trim();
                if (s) knownNames.add(s);
              });
            }
          });
        });
      });
    }
    return knownNames.has(source);
  }
  var pauseStatuses = {
    "아직 공시를 확인하지 않았습니다.":["未確認","尚未核查","Not yet checked"],
    "일부 기업·분야만 확인했습니다.":["一部の企業・業種のみ確認済み","仅核查了部分企业和行业","Only some companies and sectors have been checked"],
    "공시 확인을 완료했습니다.":["確認完了","核查完毕","Check complete"],
    "공시 확인에 실패했습니다.":["確認できませんでした","核查失败","Check failed"],
    "확인 상태를 알 수 없습니다.":["確認状況不明","核查状态未知","Check status unknown"]
  };
  function filingNotice(text, idx) {
    if (text === "저장된 최근 공시 보기(접힘)") return ["保存済みの最近の開示情報","查看已保存的近期公告","View saved recent filings"][idx];
    var m = /^공시 수집은 잠시 보류 중이며 기존 저장 자료를 그대로 보존합니다\. 최근 6개월 공시 (\d+)건 · 상태 (.+?)(?: · 마지막 확인 (.+?) \(한국 시각\))?$/.exec(text);
    if (!m || !pauseStatuses[m[2]]) return null;
    var lead = ["開示情報の収集は一時停止中です。保存済みの情報は引き続き閲覧できます。直近6か月の開示件数：","公告收集已暂停，仍可查看已保存的数据。近6个月的公告数量：","Collection is paused. Previously saved filings remain available. Filings from the past six months: "][idx];
    return lead + m[1] + " · " + pauseStatuses[m[2]][idx] + (m[3] ? [" · 最終確認："," · 最后核查："," · Last checked: "][idx] + m[3] + ["（韓国時間）","（韩国时间）"," (Korean time)"][idx] : "");
  }
  function screenTranslation(source) {
    if (!/[가-힣]/.test(source)) return source;
    var nol = window.BoreogallaeNolStrings;
    var translatedNol = nol && nol.translate(source, currentLang);
    if (translatedNol) return translatedNol;
    var bannerCopy = window.BoreogallaeCompactBanners;
    var subtitle = bannerCopy && bannerCopy.localizedSubtitles[source];
    var bannerText = subtitle ? subtitle[currentLang === "zh-CN" ? "zh" : currentLang] :
      (bannerCopy && (source === bannerCopy.homeTitle || source === bannerCopy.homeText) ? bannerCopy.translate(source, currentLang) : null);
    if (bannerText) return bannerText;
    var festivalNotice = {"개최 취소":["開催中止","活动取消","Cancelled"],"12월 26~27일 개최 예정이었던 페스티벌은 주최사 공지에 따라 취소됐습니다.":["12月26～27日に開催予定だったフェスティバルは、主催者の発表により中止されました。","主办方已宣布取消原定于12月26日至27日举行的音乐节。","The organizer cancelled the festival scheduled for December 26–27."],"NOL 공식 페이지에서 취소·환불 공지를 확인하세요.":["NOLの公式ページで中止・払い戻しのお知らせをご確認ください。","请在 NOL 官方页面查看取消及退款公告。","See NOL’s official page for the cancellation and refund notice."],"개최 취소 · 수원":["開催中止 · 水原","活动取消 · 水原","Cancelled · Suwon"]};
    if (Object.prototype.hasOwnProperty.call(festivalNotice, source)) return festivalNotice[source][langIndex(currentLang)];
    var filing = filingNotice(source, langIndex(currentLang));
    if (filing) return filing;
    var names = window.BoreogallaeEntityNames;

    var extra = window.BoreogallaeScreenText;
    if (extra) {
      var result = extra.translate(source,currentLang);
      if (result && result !== source) return result;
    }
    if (names && knownName(source)) return names.translate(source,currentLang);
    return null;
  }

  function pickTranslation(ko) {
    if (!ko) {
      return null;
    }
    if (currentLang === "ko") {
      return null;
    }
    var idx = langIndex(currentLang);

    // 1) exact match 우선
    if (Object.prototype.hasOwnProperty.call(DICT, ko)) {
      return DICT[ko][idx];
    }
    // 2) "라벨: 값" 메타 구조화 번역(라벨 + 값 조각·날짜 공용 처리).
    //    guide 부분 매칭이 한국어 라벨/요일을 남긴 채 끝나는 것을 막기 위해 먼저 처리합니다.
    var prefixed = prefixTranslate(ko, idx);
    if (prefixed != null) {
      return prefixed;
    }
    // 3) prefix 없는 카드 메타(dateText/placeText 결합 / ISO 날짜 시작 등)
    if (isStructuredMeta(ko)) {
      var metaTr = translateValue(ko, idx);
      if (metaTr != null && metaTr !== ko) {
        return metaTr;
      }
    }
    var screenHit = screenTranslation(ko);
    if (screenHit != null) return screenHit;
    // 4) 하위 안내(행사 상세/방송 안내) 전용 사전·템플릿(전체 문장)
    var guideHit = guideTranslate(ko);
    if (guideHit != null) {
      return guideHit;
    }
    return null;
  }

  // "라벨: 값" 형태를 라벨 번역 + 값 구조화 번역으로 처리합니다. 해당 없으면 null.
  function prefixTranslate(ko, idx) {
    for (var i = 0; i < PREFIX_PATTERNS.length; i += 1) {
      var p = PREFIX_PATTERNS[i];
      var m = ko.match(p.re);
      if (!m) {
        continue;
      }
      if (p.build) {
        return p.build(m, idx);
      }
      if (p.suffix) {
        // "N건 표시 중" 같은 접미사형: 숫자는 그대로 두고 접미사만 번역합니다.
        return m[1] + " " + p.suffixWord[idx];
      }
      var prefix = p.vals[idx];
      // 캡처 그룹 중 마지막(값)을 사용합니다.
      var value = "";
      for (var g = m.length - 1; g >= 1; g -= 1) {
        if (m[g] != null) {
          value = m[g];
          break;
        }
      }
      return prefix + translateValue(value, idx);
    }
    return null;
  }

  // prefix 없는 카드 메타 여부: ISO/한국어 날짜로 시작하거나 " · " 결합 메타.
  function isStructuredMeta(ko) {
    if (/^\d{4}-\d{2}-\d{2}/.test(ko)) return true;
    if (/^\d{4}년\s*\d{1,2}월/.test(ko)) return true;
    if (/^\d{1,2}월\s*\d{1,2}일/.test(ko)) return true;
    if (ko.indexOf(" ~ ") !== -1 && /\d{4}-\d{2}-\d{2}/.test(ko)) return true;
    if (ko.indexOf(" · ") !== -1 && /\d{4}-\d{2}-\d{2}|\d{1,2}월|\d{1,2}일/.test(ko)) return true;
    return false;
  }

  // 텍스트 노드 번역(원문 보존/복원 포함)

  // 2026-12 개선(PC 단일 HTML): on-device Translator API 와 비동기 큐를 제거했습니다.
  //   - 사전(고유명/안내/화면 텍스트) 기반 동기 번역만 사용합니다.
  //   - 사전에 없는 텍스트는 뒤늦게 바뀌지 않고 원문을 유지합니다.
  function translateVisibleText(source) {
    var direct = pickTranslation(source);
    if (direct && /[가-힣]/.test(direct)) {
      direct = direct.replace(/[가-힣]+(?:[ 	]+[가-힣]+)*/g,function (part) {
        return screenTranslation(part) || guideTranslate(part) || part;
      });
    }
    return direct;
  }

  function translateTextNode(node) {
    if (!node) {
      return;
    }
    var parent = node.parentNode;
    if (!parent) {
      return;
    }
    // 판정에는 "원문(한국어)"을 사용합니다. 일단 외국어로 바뀐 뒤에도
    // 한국어 원문으로 판정해야 재전환(다른 언어/한국어 복원)이 정상 동작합니다.
    var initialText = resolveSourceText(node);
    if (isTranslationBlocked(parent, initialText)) {
      return;
    }

    var value = node.nodeValue;
    if (value == null) {
      return;
    }
    if (!/\S/.test(value)) {
      return; // 공백만 있는 노드
    }
    // 앞뒤 공백 보존
    var leading = value.match(/^\s*/)[0];
    var trailing = value.match(/\s*$/)[0];
    var core = value.slice(leading.length, value.length - trailing.length);
    if (!core) {
      return;
    }

    var prevOrig = ORIGINAL.get(node);
    var prevLast = LAST_WRITTEN.get(node);

    if (currentLang === "ko") {
      // 한국어 복원: 현재 값이 "우리가 마지막에 쓴 번역값"이면 원문으로 되돌림.
      if (prevOrig != null && prevLast != null && value === prevLast) {
        node.nodeValue = leading + prevOrig + trailing;
      }
      return;
    }

    // 원문(ko) 추적:
    //  - 처음 보는 노드 → core 를 원문으로 저장
    //  - 앱이 값을 바꿨는데 그 값이 우리가 쓴 번역값이 아니면 → 새 한국어 원문으로 갱신
    //    (이전 코드는 prevLast 가 null 인 경우 갱신하지 못하는 버그가 있었음)
    if (prevOrig == null || value !== prevLast) {
      ORIGINAL.set(node, core);
    }

    var sourceCore = ORIGINAL.get(node);
    var translated = translateVisibleText(sourceCore);
    if (translated == null) {
      // 번역 사전에 없음: 우리가 이전에 쓴 값이면 원문으로 복원(언어 변경 대응)
      if (prevLast != null && value === prevLast) {
        node.nodeValue = leading + sourceCore + trailing;
      }
      return;
    }
    var next = leading + translated + trailing;
    if (value !== next) {
      node.nodeValue = next;
      LAST_WRITTEN.set(node, next);
    }
  }

  // placeholder / title / aria-label 등 속성 번역(아이콘·버튼·식별자·input 값 보존)
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];
  function translateAttributes(el) {
    if (!el || el.nodeType !== 1) {
      return;
    }
    if (isTranslationBlocked(el)) {
      return;
    }
    for (var a = 0; a < ATTRS.length; a += 1) {
      var attr = ATTRS[a];
      if (!el.hasAttribute(attr)) {
        continue;
      }
      var ko = el.getAttribute(attr);
      if (!ko || !/\S/.test(ko)) {
        continue;
      }
      var origKey = "__i18n_orig_" + attr;
      var lastKey = "__i18n_last_" + attr;

      if (currentLang === "ko") {
        if (el[lastKey] != null && ko === el[lastKey]) {
          el.setAttribute(attr, el[origKey]);
        }
        continue;
      }
      // 원문 추적: 처음 보거나, 앱이 새 값으로 바꾼 경우(우리가 쓴 값과 다름) 갱신
      if (el[origKey] == null || ko !== el[lastKey]) {
        el[origKey] = ko;
      }
      var src = el[origKey];
      var tr = translateVisibleText(src);
      if (tr == null) {
        continue;
      }
      if (ko !== tr) {
        el.setAttribute(attr, tr);
        el[lastKey] = tr;
      }
    }
  }

  // 서브트리 순회 번역(요소 단위)
  function translateSubtree(root) {
    if (!root) {
      return;
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        // isBlockedTextNode 는 WeakMap 에 기억한 "한국어 원문" 기준으로 판정하므로,
        // 일단 외국어로 바뀐 노드도 재전환/복원 때 정상 통과합니다.
        if (isBlockedTextNode(n)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var textNodes = [];
    var tn;
    while ((tn = walker.nextNode())) {
      textNodes.push(tn);
    }
    textNodes.forEach(translateTextNode);

    if (root.nodeType === 1) {
      translateAttributes(root);
    }
    var attrEls = root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label],[alt]") : [];
    for (var i = 0; i < attrEls.length; i += 1) {
      translateAttributes(attrEls[i]);
    }
  }

  // 전체 문서 번역(초기/언어 변경 시 1회).
  // 2026-12 개선: 첫 페인트에 한국어가 잠깐 노출되지 않도록 rAF 지연을 없애고
  // 동기 실행합니다. 사전 번역은 순수 로컬(동기)이므로 지연이 필요 없습니다.
  var fullRunInProgress = false;
  function runFullTranslation() {
    if (fullRunInProgress) {
      return;
    }
    fullRunInProgress = true;
    try {
      translateSubtree(document.body);
      applyDocumentTitleTranslation();
    } finally {
      fullRunInProgress = false;
    }
  }

  // document.title 번역(노드를 건드리지 않고 값만 갱신 — 원문 보존)
  var ORIG_TITLE = null;
  var LAST_TITLE = null;
  var writingTitle = false;
  function applyDocumentTitleTranslation() {
    var current = document.title;
    if (current == null) {
      return;
    }
    if (currentLang === "ko") {
      if (ORIG_TITLE != null && LAST_TITLE != null && current === LAST_TITLE) {
        writingTitle = true;
        try { document.title = ORIG_TITLE; } finally { writingTitle = false; }
      }
      return;
    }
    // 앱이 제목을 바꾼 경우 원문 갱신:
    //   지금 title 이 "우리가 마지막으로 쓴 번역값(LAST_TITLE)"과 다르면 = 앱이 바꾼 새 제목이므로
    //   그 값을 새 원문으로 기억합니다. (LAST_TITLE 이 null 이어도 동작)
    //   번역할 수 없는 실제 행사 제목이면 translateDocumentTitle 이 null 을 돌려주어
    //   document.title 은 그대로(원문 유지) 둡니다.
    if (ORIG_TITLE == null || current !== LAST_TITLE) {
      ORIG_TITLE = current;
    }
    var idx = langIndex(currentLang);
    var tr = translateDocumentTitle(ORIG_TITLE, idx);
    if (tr != null && document.title !== tr) {
      writingTitle = true;
      try { document.title = tr; } finally { writingTitle = false; }
      LAST_TITLE = tr;
    }
  }

  // ==========================================================================
  // 7. 동적 렌더 대응: MutationObserver
  //    - 추가된 노드만 번역합니다(전체 문서 재번역 방지).
  //    - childList + characterData + 속성(placeholder/title/aria-label)만 관찰합니다.
  //    - 우리 자신의 쓰기(재진입)는 mutating 플래그로 건너뜁니다.
  // ==========================================================================
  // 2026-12 개선: 동적 라우팅 렌더는 이 콜백에서 프레임 전에 동기로 번역합니다.
  var mutating = false;
  function handleMutations(mutations) {
    if (mutating) {
      return;
    }
    mutating = true;
    try {
      for (var i = 0; i < mutations.length; i += 1) {
        var mu = mutations[i];
        if (mu.type === "childList") {
          for (var j = 0; j < mu.addedNodes.length; j += 1) {
            var added = mu.addedNodes[j];
            if (added.nodeType === 3) {
              translateTextNode(added);
            } else if (added.nodeType === 1) {
              // 언어 컨트롤/우리 안내는 번역 제외
              if (
                added.id === "guide-language" ||
                (added.classList &&
                  (added.classList.contains("guide-language-wrap") ||
                    added.classList.contains("guide-language-notice")))
              ) {
                continue;
              }
              translateSubtree(added);
            }
          }
        } else if (mu.type === "characterData") {
          translateTextNode(mu.target);
        } else if (mu.type === "attributes") {
          translateAttributes(mu.target);
        }
      }
    } finally {
      mutating = false;
    }
  }

  // ==========================================================================
  // 8. 언어 선택 컨트롤 생성 + CSS 주입(헤더 한정)
  // ==========================================================================
  function injectStyles() {
    var css = [
      ".guide-language-wrap{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;margin-left:6px;}",
      ".guide-language-label{font-size:12px;font-weight:700;line-height:1;color:var(--ink-soft,#A8A59D);white-space:nowrap;}",
      "#guide-language{min-height:32px;padding:5px 8px;font-family:inherit;font-size:12px;font-weight:700;line-height:1;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.10));background:#14161A;color:#CFCCC4;cursor:pointer;}",
      "#guide-language:hover{border-color:var(--gold,#E7D3A8);}",
      "#guide-language:focus-visible{outline:2px solid var(--focus,#F0E2C2);outline-offset:2px;}",
      "html[data-color-mode='light'] #guide-language{background:#FFFFFF;color:#555150;border-color:#E3E0D9;}",
      "html[data-color-mode='light'] #guide-language:hover{border-color:#8A6A2F;}",
      "html[data-color-mode='light'] .guide-language-label{color:#555150;}",
      // 좁은 PC 창(720~1180px)에서 상단 nowrap 으로 언어 메뉴가 밀리지 않도록 줄바꿈 허용.
      // 앱 CSS 를 바꾸지 않고 우리 모듈 CSS 로만 처리하며, 한국어(원문)일 때는 적용하지 않습니다.
      "@media (min-width:720px) and (max-width:1180px){html:not([lang='ko']) .topbar-inner{flex-wrap:wrap;row-gap:6px;}}",
      "@media (max-width:719px){.guide-language-wrap{order:5;margin-left:0;}}"
    ].join("");
    var style = document.createElement("style");
    style.id = "guide-language-style";
    style.textContent = css;
    document.head.appendChild(style);
  }

  // 언어 라벨(현재 화면 언어)을 항상 새 언어로 적용 (option 은 네이티브 자기 표기 유지)
  function syncLanguageLabel() {
    var wrap = document.querySelector(".guide-language-wrap");
    if (!wrap) {
      return;
    }
    var label = wrap.querySelector(".guide-language-label");
    var sel = document.getElementById("guide-language");
    var idx = langIndex(currentLang);
    var labelText = currentLang === "ko" ? "언어" : DICT["언어"][idx];
    var ariaText = currentLang === "ko" ? "언어 선택" : DICT["언어 선택"][idx];
    if (label) {
      label.textContent = labelText;
    }
    if (sel) {
      sel.setAttribute("aria-label", ariaText);
    }
  }

  function buildLanguageControl() {
    var wrap = document.createElement("div");
    wrap.className = "guide-language-wrap";

    var label = document.createElement("label");
    label.className = "guide-language-label";
    label.setAttribute("for", "guide-language");
    label.textContent = "언어";

    var select = document.createElement("select");
    select.id = "guide-language";
    select.className = "guide-language";
    select.setAttribute("aria-label", "언어 선택");
    SUPPORTED.forEach(function (code) {
      var opt = document.createElement("option");
      opt.value = code;
      opt.textContent = LANG_NAMES[code]; // 네이티브 자기 표기(번역 제외)
      select.appendChild(opt);
    });
    select.value = currentLang;
    select.addEventListener("change", function () {
      setLanguage(select.value);
    });

    wrap.appendChild(label);
    wrap.appendChild(select);

    // #color-mode-switch 바로 뒤에 삽입(기존 DOM 구조·요소는 그대로)
    if (colorSwitch.parentNode) {
      colorSwitch.parentNode.insertBefore(wrap, colorSwitch.nextSibling);
    }
  }

  // ==========================================================================
  // 9. 언어 설정 + 문서 lang 갱신 + 저장
  // ==========================================================================
  function setLanguage(code) {
    var next = SUPPORTED.indexOf(code) !== -1 ? code : DEFAULT_LANG;
    currentLang = next;

    try {
      document.documentElement.lang = htmlLang(next);
    } catch (e) {
      // 무시
    }

    // select 값 동기화(외부에서 호출될 때)
    var sel = document.getElementById("guide-language");
    if (sel && sel.value !== next) {
      sel.value = next;
    }

    // 언어 라벨/aria-label 을 새 언어로 즉시 반영(option 은 원래 언어 그대로)
    syncLanguageLabel();
    // 원문 안내(문구 + lang 속성) 동기화
    // document.title 번역/복원
    applyDocumentTitleTranslation();
    // 전체 문서 번역/복원 1회 실행
    runFullTranslation();
    storeLang(next);
  }


  // ==========================================================================
  // 9b. 최초 페인트 가드(head 부트스트랩과 연동)
  //   head 인라인 스크립트가 저장 언어가 한국어가 아니면 html[data-guide-i18n-pending]
  //   를 켜고 본문을 잠시 숨깁니다. 여기서 동기 번역 후 플래그를 해제합니다.
  //   오류가 나도 플래그를 반드시 해제해 화면이 잠기지 않게 합니다.
  function clearInitialPending() {
    try {
      document.documentElement.removeAttribute("data-guide-i18n-pending");
    } catch (e) {
      // 무시
    }
  }

  // ==========================================================================
  // 10. 초기화
  // ==========================================================================
  function init() {
    var stored = readStoredLang();
    currentLang = stored || DEFAULT_LANG;
    // 초기화 어느 단계에서 실패해도 첫 페인트 가드는 반드시 해제합니다.
    window.setTimeout(clearInitialPending, 0);

    injectStyles();
    buildLanguageControl();

    try {
      document.documentElement.lang = htmlLang(currentLang);
    } catch (e) {}

    // 라벨/aria 를 현재 언어로
    syncLanguageLabel();

    // 최초 1회 전체 번역/제목 번역 — 첫 프레임 전에 동기 실행(한국어 깜빡임 방지)
    runFullTranslation();
    applyDocumentTitleTranslation();
    clearInitialPending();

    // 동적 렌더 대응
    var observer = new MutationObserver(handleMutations);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS
    });

    // <title> 변경(앱 라우터) 대응: head 의 title 문자 변경을 별도로 관찰
    var titleEl = document.querySelector("title");
    if (titleEl) {
      var titleObserver = new MutationObserver(function () {
        if (writingTitle) {
          return; // 우리가 쓴 제목 변경은 무시(재진입 방지)
        }
        applyDocumentTitleTranslation();
      });
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  }

  // body 준비 후 실행
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();


