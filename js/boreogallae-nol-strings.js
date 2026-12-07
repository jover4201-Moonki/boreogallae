
// boreogallae-nol-strings.js
// '보러갈래' NOL 개선안(2026-11-30)용 신규 UI 문자열 다국어 모듈.
//
// 목적:
//   이번 개선으로 추가되는 화면 문구(오늘/이번 주말/기간/시도 필터, 오픈런 공식 회차 안내,
//   예매 시작·방청 신청 시작/마감 일정, 상품 상세 요약 라벨 등)를 ja/zh-CN/en 로 번역합니다.
//
// API:
//   window.BoreogallaeNolStrings.translate(text, locale) -> string | null
//     - locale: "ja" | "zh-CN" | "en"
//     - 커버하지 못하면 null 을 돌려줍니다(오역 대신 원문 유지).
//   window.BoreogallaeNolStrings.has(text)   -> boolean
//   window.BoreogallaeNolStrings.locales     -> ["ja","zh-CN","en"]
//   window.BoreogallaeNolStrings.stats()     -> { entries, locales }
//
// 원칙:
//   - 외부 통신/폰트/CDN/의존성 없이 자체 포함(IIFE).
//   - 숫자·날짜·시간·URL·고유명은 원문을 그대로 보존하고, 없는 사실을 창작하지 않습니다.
//   - 사전은 런타임 norm()(공백 정리·trim) 후 조회합니다.
(function () {
  "use strict";

  var LOCALES = ["ja", "zh-CN", "en"];

  // 런타임 키 정규화: 앞뒤 공백 제거 + 연속 공백 1칸 축약.
  function norm(text) {
    return String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  }

  function normLocale(locale) {
    if (locale === "zh" || locale === "zh-CN" || locale === "zh-cn" || locale === "cn") {
      return "zh-CN";
    }
    if (locale === "jp" || locale === "ja") {
      return "ja";
    }
    if (locale === "en" || locale === "en-US" || locale === "en-us") {
      return "en";
    }
    return "";
  }

  // ---- 사전(정확 일치) ----
  // 새 UI 문자열만 담습니다. 값은 3개 언어(ja, zh-CN, en) 고정.
  var EXACT = {
    // 홈·목록 빠른 날짜 필터
    "오늘": { ja: "今日", "zh-CN": "今天", en: "Today" },
    "이번 주말": { ja: "今週末", "zh-CN": "本周末", en: "This weekend" },
    "기간": { ja: "期間", "zh-CN": "期间", en: "Date range" },
    "시도": { ja: "地域(市道)", "zh-CN": "地区(市道)", en: "Region (province)" },
    "지역": { ja: "地域", "zh-CN": "地区", en: "Region" },
    "전체 지역": { ja: "全地域", "zh-CN": "全部地区", en: "All regions" },
    "전체 기간": { ja: "全期間", "zh-CN": "全部期间", en: "All dates" },
    "날짜 조건": { ja: "日付条件", "zh-CN": "日期条件", en: "Date condition" },
    "일정 필터": { ja: "日程フィルター", "zh-CN": "日程筛选", en: "Schedule filters" },

    // 오픈런/회차 안내
    "공식 회차 확인": {
      ja: "公式回次を確認",
      "zh-CN": "确认官方场次",
      en: "Check official schedule"
    },
    "공식 회차 확인 중": {
      ja: "公式回次を確認中",
      "zh-CN": "正在确认官方场次",
      en: "Confirming official schedule"
    },
    "개별 회차 미확인": {
      ja: "個別回次は未確認",
      "zh-CN": "个别场次未确认",
      en: "Individual schedule not confirmed"
    },
    "상시 운영(회차 미확인)": {
      ja: "常時運営(回次未確認)",
      "zh-CN": "常设运营(场次未确认)",
      en: "Ongoing run (schedule not confirmed)"
    },
    "오픈런(종료일 미정)": {
      ja: "オープンラン(終了日未定)",
      "zh-CN": "长期公演(结束日未定)",
      en: "Open run (end date undecided)"
    },

    // 예매 시작·방청 신청 시작/마감(개별 일정)
    "예매 시작": { ja: "予約開始", "zh-CN": "售票开始", en: "Ticketing opens" },
    "예매 마감": { ja: "予約締切", "zh-CN": "售票截止", en: "Ticketing closes" },
    "방청 신청 시작": { ja: "観覧申込開始", "zh-CN": "旁听申请开始", en: "Audience application opens" },
    "방청 신청 마감": { ja: "観覧申込締切", "zh-CN": "旁听申请截止", en: "Audience application closes" },
    "신청 시작": { ja: "申込開始", "zh-CN": "申请开始", en: "Application opens" },
    "신청 마감": { ja: "申込締切", "zh-CN": "申请截止", en: "Application closes" },
    "녹화 예정": { ja: "収録予定", "zh-CN": "录制预定", en: "Recording scheduled" },
    "방송 예정": { ja: "放送予定", "zh-CN": "播出预定", en: "Broadcast scheduled" },
    "오픈 예정": { ja: "発売予定", "zh-CN": "开票预定", en: "Opening soon" },
    "다가오는 일정": { ja: "今後の日程", "zh-CN": "即将到来的日程", en: "Upcoming dates" },
    "일정 알림": { ja: "日程のお知らせ", "zh-CN": "日程提醒", en: "Schedule alerts" },
    "시각 미확인": { ja: "時刻未確認", "zh-CN": "时间未确认", en: "Time not confirmed" },
    "원문에 시각 없음": { ja: "原文に時刻記載なし", "zh-CN": "原文无时间", en: "No time in source" },

    // 상품 상세 상단 요약(확인 필드만)
    "가격": { ja: "料金", "zh-CN": "价格", en: "Price" },
    "연령": { ja: "年齢", "zh-CN": "年龄", en: "Age" },
    "관람시간": { ja: "所要時間", "zh-CN": "参观时长", en: "Duration" },
    "주소": { ja: "住所", "zh-CN": "地址", en: "Address" },
    "장소": { ja: "会場", "zh-CN": "地点", en: "Venue" },
    "입장 마감": { ja: "入場締切", "zh-CN": "入场截止", en: "Last entry" },
    "미확인": { ja: "未確認", "zh-CN": "未确认", en: "Not confirmed" },
    "확인된 정보만 표시": {
      ja: "確認できた情報のみ表示",
      "zh-CN": "仅显示已确认信息",
      en: "Only confirmed info shown"
    },
    "공식 원문 새 탭으로 열기": {
      ja: "公式原文を新しいタブで開く",
      "zh-CN": "在新标签页打开官方原文",
      en: "Open official source in new tab"
    },

    // 전시·체험 분류(기타 행사·방송)
    "전시·체험": { ja: "展示・体験", "zh-CN": "展览·体验", en: "Exhibition & Experience" },
    "전시회": { ja: "展覧会", "zh-CN": "展览", en: "Exhibition" },
    "뮤지엄": { ja: "ミュージアム", "zh-CN": "博物馆", en: "Museum" },
    "체험": { ja: "体験", "zh-CN": "体验", en: "Experience" },
    "행사·축제": { ja: "イベント・フェス", "zh-CN": "活动·庆典", en: "Events & Festivals" }
  };

  // ---- 접두/접미 조립형(값이 자유 텍스트인 라벨) ----
  // "라벨: 값" 형태로 쓰이므로, 라벨만 번역하고 값은 원문을 보존합니다.
  var LABEL_PREFIX = {
    "가격: ": { ja: "料金: ", "zh-CN": "价格: ", en: "Price: " },
    "연령: ": { ja: "年齢: ", "zh-CN": "年龄: ", en: "Age: " },
    "관람시간: ": { ja: "所要時間: ", "zh-CN": "参观时长: ", en: "Duration: " },
    "주소: ": { ja: "住所: ", "zh-CN": "地址: ", en: "Address: " },
    "장소: ": { ja: "会場: ", "zh-CN": "地点: ", en: "Venue: " },
    "입장 마감: ": { ja: "入場締切: ", "zh-CN": "入场截止: ", en: "Last entry: " },
    "예매 시작: ": { ja: "予約開始: ", "zh-CN": "售票开始: ", en: "Ticketing opens: " },
    "예매 마감: ": { ja: "予約締切: ", "zh-CN": "售票截止: ", en: "Ticketing closes: " },
    "방청 신청 시작: ": { ja: "観覧申込開始: ", "zh-CN": "旁听申请开始: ", en: "Audience application opens: " },
    "방청 신청 마감: ": { ja: "観覧申込締切: ", "zh-CN": "旁听申请截止: ", en: "Audience application closes: " },
    "녹화 예정: ": { ja: "収録予定: ", "zh-CN": "录制预定: ", en: "Recording scheduled: " },
    "방송 예정: ": { ja: "放送予定: ", "zh-CN": "播出预定: ", en: "Broadcast scheduled: " }
  };

  function normalizeDict(dict) {
    var out = {};
    Object.keys(dict).forEach(function (key) {
      out[norm(key)] = dict[key];
    });
    return out;
  }

  var EXACT_N = normalizeDict(EXACT);
  // 접두 라벨은 끝 공백을 제거한 키로 정규화합니다(키.trim() 과 일치시키기 위함).
  var PREFIX_N = {};
  Object.keys(LABEL_PREFIX).forEach(function (key) {
    PREFIX_N[norm(key)] = LABEL_PREFIX[key];
  });

  // 값(자유 텍스트)의 앞 공백을 제거하고 라벨과 한 칸으로 이어 붙입니다(이중 공백 방지).
  function joinLabelValue(labelText, restText) {
    var label = String(labelText).replace(/\s+$/, "");
    var rest = String(restText).replace(/^\s+/, "");
    if (rest === "") {
      return label;
    }
    return label + " " + rest;
  }

  function has(text) {
    var key = norm(text);
    if (key === "") {
      return false;
    }
    if (EXACT_N[key]) {
      return true;
    }
    for (var p in PREFIX_N) {
      if (PREFIX_N.hasOwnProperty(p) && key.indexOf(p) === 0) {
        return true;
      }
    }
    return false;
  }

  function translate(text, locale) {
    var loc = normLocale(locale);
    if (loc === "") {
      return null;
    }
    var key = norm(text);
    if (key === "") {
      return null;
    }
    var exact = EXACT_N[key];
    if (exact && typeof exact[loc] === "string") {
      return exact[loc];
    }
    // 접두 라벨 + 자유값: 라벨만 번역하고 값은 그대로 보존(이중 공백 없이).
    for (var p in PREFIX_N) {
      if (PREFIX_N.hasOwnProperty(p) && key.indexOf(p) === 0) {
        var entry = PREFIX_N[p];
        if (typeof entry[loc] === "string") {
          return joinLabelValue(entry[loc], key.slice(p.length));
        }
      }
    }
    return null;
  }

  function stats() {
    return {
      entries: Object.keys(EXACT_N).length + Object.keys(PREFIX_N).length,
      locales: LOCALES.slice()
    };
  }

  var api = {
    translate: translate,
    has: has,
    locales: LOCALES.slice(),
    stats: stats
  };

  if (typeof window !== "undefined") {
    window.BoreogallaeNolStrings = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();

