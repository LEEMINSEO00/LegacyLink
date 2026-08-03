/* 리거시링크 공용 데이터 스토어
 * localStorage에 자산/상속인/연동 상태를 저장해 대시보드·유언장·랜딩 페이지가
 * 하나의 실제 상태를 공유하도록 만든다. (백엔드 없는 프로토타입용 클라이언트 저장소)
 */
(function (global) {
  const STORE_KEY = 'legacylink-store-v1';

  const DEFAULT_STORE = {
    assets: [
      { id: 'a1', icon: '₿', iconBg: 'var(--blue-glow)', name: '비트코인 콜드월렛', meta: '샤딩 키 3/5 분할', category: '가상자산', heir: '배우자', status: 'transfer' },
      { id: 'a2', icon: '📷', iconBg: 'var(--green-glow)', name: '가족 사진첩 (클라우드)', meta: '약 12,400장', category: '문서/사진', heir: '자녀 2인', status: 'transfer' },
      { id: 'a3', icon: '💬', iconBg: 'rgba(255,92,122,0.1)', name: '개인 메신저 대화 기록', meta: '민감도 높음', category: '계정', heir: '-', status: 'delete' },
      { id: 'a4', icon: '📈', iconBg: 'var(--blue-glow)', name: '해외 증권 계좌', meta: '2차 인증 연동', category: '계정', heir: '배우자', status: 'partial' },
      { id: 'a5', icon: '📝', iconBg: 'rgba(255,92,122,0.1)', name: '개인 다이어리 / 노트 앱', meta: '암호화 문서 8건', category: '문서/사진', heir: '-', status: 'delete' },
      { id: 'a6', icon: '🔐', iconBg: 'var(--green-glow)', name: '이더리움 지갑 (거래소)', meta: '멀티시그 2/3', category: '가상자산', heir: '자녀 2인', status: 'transfer' },
      { id: 'a7', icon: '🏦', iconBg: 'var(--blue-glow)', name: '국내 증권사 계좌', meta: 'AI 자동 식별', category: '계정', heir: '배우자', status: 'partial' }
    ],
    discovered: [
      { id: 'd1', icon: '🏦', iconBg: 'var(--blue-glow)', name: '국내 증권사 계좌', meta: '이메일 알림 패턴 기반 자동 식별', confidence: 92 },
      { id: 'd2', icon: '🔐', iconBg: 'var(--green-glow)', name: '이더리움 지갑 (거래소)', meta: '거래 내역 이메일 분석 · 미등록 자산', confidence: 88 },
      { id: 'd3', icon: '🗂️', iconBg: 'rgba(168,85,247,0.15)', name: '개인 클라우드 백업', meta: '300GB · 문서·계약서 다수 포함 추정', confidence: 76 }
    ],
    heirs: [
      { id: 'h1', name: '이지현', relation: '배우자', verified: true, count: 3 },
      { id: 'h2', name: '홍준영', relation: '자녀', verified: true, count: 2 },
      { id: 'h3', name: '홍준서', relation: '자녀', verified: false, count: 2 }
    ],
    sources: { gmail: true, drive: true, upbit: true, icloud: false },
    deadman: { checkin: true, publicData: true, emergency: true, days: 90 },
    lastScan: Date.now() - 12 * 60 * 1000,
    lastSave: Date.now() - 5 * 24 * 60 * 60 * 1000,
    activity: [
      { text: '전체 메일함 스캔 완료', time: Date.now() - 12 * 60 * 1000, ok: true },
      { text: '신규 자산 3건 발견됨', time: Date.now() - 12 * 60 * 1000, ok: false },
      { text: '데드맨 스위치 응답 확인', time: Date.now() - 3 * 24 * 60 * 60 * 1000, ok: true },
      { text: '클라우드 드라이브 연동 완료', time: Date.now() - 6 * 24 * 60 * 60 * 1000, ok: false },
      { text: '보안 점검 통과 (98점)', time: Date.now() - 7 * 24 * 60 * 60 * 1000, ok: true }
    ],
    signups: []
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadStore() {
    let raw;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
    if (!raw) {
      const fresh = clone(DEFAULT_STORE);
      saveStore(fresh);
      return fresh;
    }
    try {
      const parsed = JSON.parse(raw);
      // 이전 버전 데이터에 새 필드가 없을 경우를 대비한 안전한 병합
      return Object.assign(clone(DEFAULT_STORE), parsed);
    } catch (e) {
      const fresh = clone(DEFAULT_STORE);
      saveStore(fresh);
      return fresh;
    }
  }

  function saveStore(store) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* 저장 공간 부족 등은 무시 */ }
  }

  function addActivity(store, text, ok) {
    store.activity.unshift({ text, time: Date.now(), ok: !!ok });
    store.activity = store.activity.slice(0, 8);
  }

  function uid(prefix) {
    return prefix + Math.random().toString(36).slice(2, 8);
  }

  function timeAgo(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return '방금 전';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}분 전`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}시간 전`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}일 전`;
    const w = Math.floor(d / 7);
    return `${w}주 전`;
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  global.LegacyStore = { loadStore, saveStore, addActivity, uid, timeAgo, formatDateTime };
})(window);
