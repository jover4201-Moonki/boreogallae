
// boreogallae-nol-exhibitions.js
// '보러갈래'에 NOL 티켓 공식 원문에서 확인한 '전시·체험' 및 '미래 예매 일정' 표본을
// id 기준 중복 없이 추가하는 작은 스크립트.
//
// 목적:
//   NOL 티켓 공식 상품 원문에서 필드를 확인한 표본을 window.GUIDE_UPDATES.events 에
//   추가합니다. 기존 자료·시각·공시는 그대로 둡니다(덮어쓰기/삭제 없음).
//
// 원칙(자료 정책 준수):
//   - 공식 상품 원문(예매처 개별 상품 페이지)에서 확인한 필드만 넣습니다.
//   - 미확인 값(가격·연령 등)은 추정하지 않고 "확인 불가"/"미확인"으로 적습니다.
//   - 새 사실을 창작하지 않습니다. 숫자·날짜·주소는 원문 그대로 보존합니다.
//   - 이 스크립트는 로드 시 1회 실행되며, 같은 id 가 이미 있으면 건너뜁니다(중복 금지).
//
// 포함 표본:
//   1) 브래드 월스 사진전 (전시·체험)                 — NOL 26010389
//   2) 뮤지컬 스위니토드 10주년 (미래 예매 일정 확인)  — NOL 26014509
//      · 이용자가 독립 확인한 3차 티켓예매 2026-12-03 14:00 KST(일반예매 오픈).
//
// 사용법(앱 통합 담당자용):



//   * 이 파일은 app.js 병합 전에 로드해야 mergeEvents 가 추가분을 포함합니다.
(function () {
  "use strict";

  // window.GUIDE_UPDATES 가 아직 없으면 만들고, events 배열을 보장합니다.
  var guide = (typeof window !== "undefined" && window.GUIDE_UPDATES) || null;
  if (!guide) {
    if (typeof window !== "undefined") {
      window.GUIDE_UPDATES = { events: [] };
      guide = window.GUIDE_UPDATES;
    } else {
      return;
    }
  }
  if (!Array.isArray(guide.events)) {
    guide.events = [];
  }

  // ---- 확인 출처 ----
  // 브래드 월스 사진전 (NOL 티켓 공식 상품 원문)
  var NOL_BRAD_WALLS_URL = "https://nol.yanolja.com/ticket/products/26010389";
  // 뮤지컬 스위니토드 10주년 (NOL 티켓 공식 상품 원문)
  var NOL_SWEENEY_TODD_URL = "https://nol.yanolja.com/ticket/products/26014509";

  // ---- 검증된 표본 행사(전시 + 미래 예매 일정) ----
  // 모든 값은 위 공식 상품 원문에서 확인했습니다.
  var VERIFIED_EXHIBITIONS = [
  {
    "id": "brad-walls-photo-exhibition-seoul-20270301",
    "category": "기타 행사·방송",
    "categoryLabel": "전시·체험",
    "artist": "브래드 월스 사진전",
    "title": "브래드 월스 사진전 (BRAD WALLS)",
    "statusLabel": "전시 진행 (회차·개별 시간 미확인)",
    "checkDate": "2026-11-30",
    "startDate": "2026-09-11",
    "endDate": "2027-03-01",
    "dateText": "2026년 9월 11일(금) ~ 2027년 3월 1일(월), 한국 시각 (개별 회차·입장 시간은 아래 참고)",
    "placeText": "그라운드시소 용산 · 서울특별시 용산구 한강대로23길 55 (한강로3가) 아이파크몰 용산점 리빙파크 8F",
    "ageText": "전체관람가",
    "priceText": "일반 입장권 20,000원",
    "durationText": "60분",
    "addressText": "서울특별시 용산구 한강대로23길 55 (한강로3가) 아이파크몰 용산점 리빙파크 8F",
    "operatingText": "관람시간 오전 10:30 ~ 오후 8:00 (입장 및 매표소 마감 오후 7:00)",
    "exhibition": true,
    "exhibitionKinds": [
      "전시회",
      "체험"
    ],
    "steps": [
      "공식 상품 원문에서 운영 시간과 취소·환불 규정을 확인합니다.",
      "현장 매표소에서 예매내역 확인 후 입장합니다(별도 지류 티켓 없음)."
    ],
    "schedule": [
      {
        "label": "전시 기간(한국 시각)",
        "value": "2026년 9월 11일 ~ 2027년 3월 1일"
      },
      {
        "label": "관람 시간",
        "value": "오전 10시 30분 ~ 오후 8시 (입장·매표소 마감 오후 7시)"
      }
    ],
    "conditionsTitle": "확인된 관람 조건",
    "conditions": [
      "관람 시간: 오전 10시 30분 ~ 오후 8시 (입장 및 매표소 마감: 오후 7시)",
      "연령: 전체관람가",
      "가격: 일반 입장권 20,000원 (특정 기간·공연일 가격은 예매 전 가격 전체 보기에서 확인)",
      "취소·환불: 이미 발권한 티켓은 취소·환불 불가. 모든 티켓의 취소·환불은 2027년 2월 28일(일) 17시까지 가능.",
      "현장 매표소에서 예매내역 확인 후 입장하며, 별도 지류 티켓은 증정되지 않습니다."
    ],
    "resultTitle": "공식 예매·확인 방법",
    "resultNote": "NOL 티켓 공식 상품 페이지에서 예매·운영 정보를 확인합니다.",
    "memoryTitle": "개인 준비 메모 · 신청·결제와 무관",
    "memory": [
      "공식 원문에서 운영 시간 재확인",
      "취소·환불 기한(2027-02-28 17시) 확인"
    ],
    "sources": [
      {
        "label": "NOL 티켓",
        "url": "https://nol.yanolja.com/ticket/products/26010389"
      }
    ],
    "otherTypes": [
      "전시·체험"
    ],
    "region": "서울",
    "officialSourceUrl": "https://nol.yanolja.com/ticket/products/26010389"
  },
  {
    "id": "sweeney-todd-10th-musical-seoul-20270502",
    "category": "공연",
    "categoryLabel": "뮤지컬",
    "concertType": "뮤지컬",
    "performanceType": "뮤지컬",
    "artist": "뮤지컬 스위니토드(SWEENEY TODD) - 10주년",
    "title": "뮤지컬 스위니토드(SWEENEY TODD) - 10주년",
    "statusLabel": "공연 예정 (3차 일반예매 오픈 확인)",
    "checkDate": "2026-11-30",
    "startDate": "2026-12-04",
    "endDate": "2027-05-02",
    "dateText": "2026년 12월 4일(금) ~ 2027년 5월 2일(일), 한국 시각 · 회차별 시간 상이(아래 운영 시간 참고)",
    "placeText": "디큐브 링크아트센터 · 서울시 구로구 경인로 662 7층",
    "addressText": "서울시 구로구 경인로 662 7층",
    "ageText": "14세 이상 관람가",
    "priceText": "VIP석 180,000원 · R석 150,000원 · S석 110,000원 · A석 80,000원",
    "durationText": "170분 (인터미션 20분 포함)",
    "schedule": [
      {
        "label": "일반 예매",
        "value": "2026-12-03 (목) 14:00 (3차 티켓오픈)"
      },
      {
        "label": "3차 판매 공연기간",
        "value": "2027-01-19 (화) ~ 2027-02-07 (일)"
      },
      {
        "label": "운영 시간",
        "value": "화·목·금 19:30 / 수 14:30·19:30 / 토·공휴일 14:00·19:00 / 일 13:00·18:00 (월 공연 없음)"
      }
    ],
    "closedWeekdays": [
      1
    ],
    "closedDaysText": "월 공연 없음",
    "steps": [
      "공식 상품 원문에서 회차별 운영 시간과 예매 가능 시간을 확인합니다.",
      "14세 이상 관람가이며, 할인 적용 시 실관람자 본인이 증빙자료를 지참해 매표소에서 확인받습니다."
    ],
    "conditionsTitle": "확인된 관람 조건",
    "conditions": [
      "관람 시간: 170분 (인터미션 20분 포함)",
      "연령: 14세 이상 관람가 (미취학 아동·초등학생 관람 불가)",
      "가격: VIP석 180,000원 · R석 150,000원 · S석 110,000원 · A석 80,000원",
      "운영 시간: 화·목·금 7시 30분 / 수 2시 30분·7시 30분 / 토·공휴일 2시·7시 / 일 1시·6시 (월 공연 없음)",
      "사전배송 불가·현장수령만 가능, 회차당 1인 4매까지 구매 가능"
    ],
    "resultTitle": "공식 예매·확인 방법",
    "resultNote": "NOL 티켓 공식 상품 페이지에서 예매·운영 정보를 확인합니다.",
    "memoryTitle": "개인 준비 메모 · 신청·결제와 무관",
    "memory": [
      "공식 원문에서 회차 운영 시간 재확인",
      "14세 이상 관람가·현장수령 조건 확인"
    ],
    "sources": [
      {
        "label": "NOL 티켓",
        "url": "https://nol.yanolja.com/ticket/products/26014509"
      }
    ],
    "region": "서울",
    "officialSourceUrl": "https://nol.yanolja.com/ticket/products/26014509",
    "posterSourceUrl": "https://nol.yanolja.com/ticket/products/26014509"
  }
];

  var added = 0;
  var skipped = 0;
  var addedIds = [];
  var seen = {};
  guide.events.forEach(function (e) {
    if (e && e.id) {
      seen[e.id] = true;
    }
  });

  VERIFIED_EXHIBITIONS.forEach(function (event) {
    if (!event || !event.id) {
      return;
    }
    if (seen[event.id]) {
      skipped += 1;
      return; // id 기준 중복 방지: 기존 자료를 덮어쓰지 않습니다.
    }
    seen[event.id] = true;
    guide.events.push(event);
    added += 1;
    addedIds.push(event.id);
  });

  // 통합 기록(디버그 참고용, 화면에는 쓰지 않음).
  guide.nolSampleData = {
    script: "boreogallae-nol-exhibitions.js",
    added: added,
    skipped: skipped,
    addedIds: addedIds,
    total: guide.events.length,
    checkedAt: "2026-11-30"
  };
  // 이전 키 이름 호환(둘 다 같은 값을 가리킴).
  guide.exhibitionSample = guide.nolSampleData;
})();

