
// boreogallae-compact-banner-copy.js  (2026-11-30)
//
// 목적: PC 초광폭 '컴팩트 배너'용 홈 제목/부제와, 기존 한국어 대분류 label 에 대응하는
//       짧은 새 부제(한국어) 및 영어·일본어·중국어(간체) 번역을 노출합니다.
//
// 원칙:
//   - 앱 DOM·자료(data)·기존 i18n 을 건드리지 않습니다. 순수 데이터/번역 모듈입니다.
//   - 외부 참조 없음(외부 라이브러리/네트워크 불필요). window 전역만 사용합니다.
//   - 기존 heroTopicForState 및 i18n 에 사용자가 직접 통합합니다.
//
// 노출:
//   window.BoreogallaeCompactBanners = {
//     homeTitle: "공연·방청 일정 한눈에",
//     homeText:  "공연·팬미팅·방청의 공식 일정을 확인하세요.",
//     topics: { "콘서트": {ko,en,ja,zh}, ... },   // 9개 대분류 + 뮤지컬
//     locales: ["ko","en","ja","zh"],
//     translate: function(text, locale) { ... }  // text(한국어 label 또는 부제) → locale 문자열/ null
//   };
//
//   * translate 는 (1) 대분류 label 이면 그 label 의 번역을, (2) 한국어 부제 string 이면
//     그 부제의 번역을 돌려줍니다. 알 수 없으면 null(추정 금지).
(function () {
  "use strict";

  // ---------------- 홈 배너 문구 ----------------
  var HOME_TITLE = "공연·방청 일정 한눈에";
  var HOME_TEXT = "공연·팬미팅·방청의 공식 일정을 확인하세요.";

  // 홈 부제 번역(참고용 — 홈 부제를 다국어로 보여 줄 때 사용).
  var HOME_I18N = {
    ko: HOME_TITLE,
    en: "All performance & audience schedules at a glance",
    ja: "公演・観覧のスケジュールをひと目で",
    zh: "演出与观演日程一目了然"
  };
  var HOME_TEXT_I18N = {
    ko: HOME_TEXT,
    en: "Check the official schedules for concerts, fan meetings, and audience programs.",
    ja: "コンサート・ファンミーティング・観覧の公式スケジュールを確認できます。",
    zh: "查看演出、粉丝见面会与观演活动的官方日程。"
  };

  // ---------------- 대분류별 짧은 부제 ----------------
  // key 는 '기존 한국어 대분류 label' 그대로입니다(앱 data/라벨과 일치해야 함).
  // top = hero-panel-title(대분류 표시), sub = 새 짧은 부제(한 줄).
  var TOPICS = {
    "콘서트": {
      top: { ko: "콘서트", en: "Concerts", ja: "コンサート", zh: "演唱会" },
      sub: {
        ko: "티켓·관람 준비를 공식 공지에서 확인하세요.",
        en: "Check ticketing and entry details from official notices.",
        ja: "チケット・観覧の準備を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认购票与观演准备事项。"
      }
    },
    "연극": {
      top: { ko: "연극", en: "Theater", ja: "演劇", zh: "话剧" },
      sub: {
        ko: "공연·티켓·관람 준비를 공식 공지에서 확인하세요.",
        en: "Check performance, ticketing, and entry details from official notices.",
        ja: "公演・チケット・観覧の準備を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认演出、购票与观演准备事项。"
      }
    },
    "뮤지컬": {
      top: { ko: "뮤지컬", en: "Musicals", ja: "ミュージカル", zh: "音乐剧" },
      sub: {
        ko: "회차·티켓·관람 조건을 공식 공지에서 확인하세요.",
        en: "Check showtimes, ticketing, and viewing conditions from official notices.",
        ja: "回・チケット・観覧条件を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认场次、购票与观演条件。"
      }
    },
    "페스티벌": {
      top: { ko: "페스티벌", en: "Festivals", ja: "フェスティバル", zh: "音乐节" },
      sub: {
        ko: "개최 일정과 입장 안내를 공식 공지에서 확인하세요.",
        en: "Check festival dates and entry guidance from official notices.",
        ja: "開催日程と入場案内を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认举办日程与入场须知。"
      }
    },
    "클래식": {
      top: { ko: "클래식", en: "Classical", ja: "クラシック", zh: "古典音乐" },
      sub: {
        ko: "공연 회차와 티켓 안내를 공식 공지에서 확인하세요.",
        en: "Check concert dates and ticketing from official notices.",
        ja: "公演回とチケット案内を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认演出场次与购票信息。"
      }
    },
    "팬미팅": {
      top: { ko: "팬미팅", en: "Fan Meetings", ja: "ファンミーティング", zh: "粉丝见面会" },
      sub: {
        ko: "출연자·모집·응모 안내를 공식 공지에서 확인하세요.",
        en: "Check guests, recruitment, and entry details from official notices.",
        ja: "出演者・募集・応募案内を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认出演者、招募与报名须知。"
      }
    },
    "음악방송": {
      top: { ko: "음악방송", en: "Music Shows", ja: "音楽番組", zh: "音乐节目" },
      sub: {
        ko: "방청 신청·녹화 일정을 공식 공지에서 확인하세요.",
        en: "Check audience application and recording schedules from official notices.",
        ja: "観覧申込・収録日程を公式のお知らせで確認してください。",
        zh: "请通过官方公告确认观演申请与录制日程。"
      }
    },
    "기타 행사·방송": {
      top: { ko: "기타 행사·방송", en: "Other Events & Broadcasts", ja: "その他のイベント・放送", zh: "其他活动·播出" },
      sub: {
        ko: "공개방청·전시·체험 등 안내 경로를 확인하세요.",
        en: "Check guidance for open recordings, exhibitions, and experiences.",
        ja: "公開収録・展示・体験などの案内先を確認してください。",
        zh: "请确认公开录制、展览与体验等活动的指引。"
      }
    },
    "기업공시": {
      top: { ko: "기업 공시", en: "Disclosures", ja: "企業開示", zh: "企业公告" },
      sub: {
        ko: "관심 기업의 공시를 분야별로 찾아보세요.",
        en: "Check disclosures by sector for companies you follow (collection paused).",
        ja: "関心のある企業の開示を分野別に確認できます（収集は保留中）。",
        zh: "按领域查看关注企业的公告（收集已暂停）。"
      }
    }
  };

  var LOCALES = ["ko", "en", "ja", "zh"];

  function normLocale(locale) {
    if (!locale) {
      return "";
    }
    var l = String(locale).trim().toLowerCase();
    if (l === "zh-cn" || l === "zh" || l.indexOf("zh") === 0) {
      return "zh";
    }
    if (l.indexOf("ja") === 0) {
      return "ja";
    }
    if (l.indexOf("en") === 0) {
      return "en";
    }
    if (l.indexOf("ko") === 0 || l.indexOf("kr") === 0) {
      return "ko";
    }
    return "";
  }

  // label(대분류) 또는 한국어 부제 string 을 locale 문자열로 변환합니다. 없으면 null.
  function translate(text, locale) {
    var loc = normLocale(locale);
    if (!loc || !text) {
      return null;
    }
    var key = String(text).trim();

    // 1) 대분류 label → 부제 번역(top/sub).
    var topic = TOPICS[key];
    if (topic && topic.sub && typeof topic.sub[loc] === "string") {
      return topic.sub[loc];
    }
    // 2) 대분류의 짧은 표시명(top) 도 지원.
    if (topic && topic.top && typeof topic.top[loc] === "string") {
      return topic.top[loc];
    }
    // 3) 홈 문구.
    if (key === HOME_TITLE && typeof HOME_I18N[loc] === "string") {
      return HOME_I18N[loc];
    }
    if (key === HOME_TEXT && typeof HOME_TEXT_I18N[loc] === "string") {
      return HOME_TEXT_I18N[loc];
    }
    return null;
  }

  var api = {
    homeTitle: HOME_TITLE,
    homeText: HOME_TEXT,
    topics: TOPICS,
    locales: LOCALES.slice(),
    translate: translate
  };

  if (typeof window !== "undefined") {
    window.BoreogallaeCompactBanners = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();

window.BoreogallaeCompactBanners.images = {"hero-v3-classical.webp": "./assets/bc30d3c2d660c63b04a89f7e26bdd320ee4518e93764f2e879f925d8492b7cf8.webp", "hero-v3-concert.webp": "./assets/24c923af81cdb2b305c3c31cd22ab326e9487c8d77b3d741d3560af5bdb9db76.webp", "hero-v3-disclosure.webp": "./assets/78027eabbe7f3c0d1c6bc0b302f1e74df905375719ea51b03e73f15a8d14107f.webp", "hero-v3-events-tv.webp": "./assets/b58f029b474f2829b2650b9d4a6614602e0500e4408ef280e76c1290fa86f76d.webp", "hero-v3-fanmeeting.webp": "./assets/bd9ce7b3289c29cf8aecd6014f98086526eef7b28c7cea076006c77475e6338b.webp", "hero-v3-festival.webp": "./assets/ae55f7bc98d9db05fc6a4458f9c7eed2ca497814ee9d5255786d0b59127d1592.webp", "hero-v3-home.webp": "./assets/ad4cd3638ad2e2388042abc5b8d1d51e53b0c5d61b9e2acf618bde4d3c6aba14.webp", "hero-v3-music-tv.webp": "./assets/78fc03b77bb48ba70b20f5cb58a606eef60fb8e6fcb14b51667345ad470d64a4.webp", "hero-v3-musical.webp": "./assets/a00039897dc4e7ff44a5b4c4a4830b719cf920f52b3c4cd4aef77806ec9dd547.webp", "hero-v3-theater.webp": "./assets/69d1a871c077f7676796772df5058445de50e25afaa288704e17d6cb6dad6baf.webp"};
window.BoreogallaeCompactBanners.localizedSubtitles = {"티켓·관람 준비를 공식 공지에서 확인하세요.":{"ko":"티켓·관람 준비를 공식 공지에서 확인하세요.","en":"Check ticketing and entry details from official notices.","ja":"チケット・観覧の準備を公式のお知らせで確認してください。","zh":"请通过官方公告确认购票与观演准备事项。"},"콘서트":{"ko":"콘서트","en":"Concerts","ja":"コンサート","zh":"演唱会"},"공연·티켓·관람 준비를 공식 공지에서 확인하세요.":{"ko":"공연·티켓·관람 준비를 공식 공지에서 확인하세요.","en":"Check performance, ticketing, and entry details from official notices.","ja":"公演・チケット・観覧の準備を公式のお知らせで確認してください。","zh":"请通过官方公告确认演出、购票与观演准备事项。"},"연극":{"ko":"연극","en":"Theater","ja":"演劇","zh":"话剧"},"회차·티켓·관람 조건을 공식 공지에서 확인하세요.":{"ko":"회차·티켓·관람 조건을 공식 공지에서 확인하세요.","en":"Check showtimes, ticketing, and viewing conditions from official notices.","ja":"回・チケット・観覧条件を公式のお知らせで確認してください。","zh":"请通过官方公告确认场次、购票与观演条件。"},"뮤지컬":{"ko":"뮤지컬","en":"Musicals","ja":"ミュージカル","zh":"音乐剧"},"개최 일정과 입장 안내를 공식 공지에서 확인하세요.":{"ko":"개최 일정과 입장 안내를 공식 공지에서 확인하세요.","en":"Check festival dates and entry guidance from official notices.","ja":"開催日程と入場案内を公式のお知らせで確認してください。","zh":"请通过官方公告确认举办日程与入场须知。"},"페스티벌":{"ko":"페스티벌","en":"Festivals","ja":"フェスティバル","zh":"音乐节"},"공연 회차와 티켓 안내를 공식 공지에서 확인하세요.":{"ko":"공연 회차와 티켓 안내를 공식 공지에서 확인하세요.","en":"Check concert dates and ticketing from official notices.","ja":"公演回とチケット案内を公式のお知らせで確認してください。","zh":"请通过官方公告确认演出场次与购票信息。"},"클래식":{"ko":"클래식","en":"Classical","ja":"クラシック","zh":"古典音乐"},"출연자·모집·응모 안내를 공식 공지에서 확인하세요.":{"ko":"출연자·모집·응모 안내를 공식 공지에서 확인하세요.","en":"Check guests, recruitment, and entry details from official notices.","ja":"出演者・募集・応募案内を公式のお知らせで確認してください。","zh":"请通过官方公告确认出演者、招募与报名须知。"},"팬미팅":{"ko":"팬미팅","en":"Fan Meetings","ja":"ファンミーティング","zh":"粉丝见面会"},"방청 신청·녹화 일정을 공식 공지에서 확인하세요.":{"ko":"방청 신청·녹화 일정을 공식 공지에서 확인하세요.","en":"Check audience application and recording schedules from official notices.","ja":"観覧申込・収録日程を公式のお知らせで確認してください。","zh":"请通过官方公告确认观演申请与录制日程。"},"음악방송":{"ko":"음악방송","en":"Music Shows","ja":"音楽番組","zh":"音乐节目"},"공개방청·전시·체험 등 안내 경로를 확인하세요.":{"ko":"공개방청·전시·체험 등 안내 경로를 확인하세요.","en":"Check guidance for open recordings, exhibitions, and experiences.","ja":"公開収録・展示・体験などの案内先を確認してください。","zh":"请确认公开录制、展览与体验等活动的指引。"},"기타 행사·방송":{"ko":"기타 행사·방송","en":"Other Events & Broadcasts","ja":"その他のイベント・放送","zh":"其他活动·播出"},"관심 기업의 공시를 분야별로 찾아보세요.":{"ko":"관심 기업의 공시를 분야별로 찾아보세요.","en":"Check disclosures by sector for companies you follow (collection paused).","ja":"関心のある企業の開示を分野別に確認できます（収集は保留中）。","zh":"按领域查看关注企业的公告（收集已暂停）。"},"기업 공시":{"ko":"기업 공시","en":"Disclosures","ja":"企業開示","zh":"企业公告"}};


