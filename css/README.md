# A7-1 Let's Speak 1 - 숙제 체크 관리 시스템

영어 수업의 주간 숙제 완료 현황을 체계적으로 관리할 수 있는 웹 애플리케이션입니다.

## 🎯 주요 기능

### ✅ 현재 구현된 기능

1. **다중 반 관리**
   - 여러 반을 생성하고 관리 가능
   - 반별 독립적인 학생 및 숙제 데이터 관리
   - 반 간 쉬운 전환 및 삭제 기능

2. **학생 관리**
   - 학생 추가/삭제 기능
   - 개별 학생별 색상 지정
   - 학생별 주간 완료율 실시간 계산

3. **주간 숙제 체크**
   - **수정된 날짜 계산**: 월요일-금요일만 처리 (주말 제외)
   - 간편한 주간 네비게이션 (이전 주, 이번 주, 다음 주 버튼)
   - 선생님별 구분된 체크 기록
   - 실시간 완료율 계산 및 표시

4. **통계 및 목표 달성**
   - 반 전체 달성률 추적 (목표: 80% 이상)
   - 목표 달성 시 간식 파티 알림 🎉
   - 학생별 완료율 원형 차트
   - 일별 완료 현황 선형 차트

5. **데이터 저장**
   - 로컬 스토리지 기반 데이터 저장
   - 브라우저 종료 후에도 데이터 유지
   - 반별 독립적인 데이터 관리

## 📁 프로젝트 구조

```
homework-check-system/
├── index.html          # 메인 HTML 파일
├── css/
│   └── style.css      # 커스텀 스타일시트
├── js/
│   └── main.js        # 메인 JavaScript 애플리케이션
└── README.md          # 프로젝트 문서
```

## 🚀 시작하기

### 1. 로컬 실행
```bash
# 저장소 클론
git clone [repository-url]

# 프로젝트 폴더로 이동
cd homework-check-system

# 웹 서버 실행 (예: Live Server, Python 등)
# 또는 index.html을 브라우저에서 직접 열기
```

### 2. GitHub Pages 배포
1. GitHub에 저장소 생성
2. 파일들을 저장소에 업로드
3. Settings > Pages에서 "Deploy from a branch" 선택
4. Branch를 "main" 또는 "master"로 설정
5. 배포 완료 후 제공되는 URL로 접근

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Tailwind CSS (CDN)
- **아이콘**: Font Awesome
- **차트**: Chart.js
- **폰트**: Noto Sans KR (Google Fonts)
- **데이터 저장**: Local Storage

## 📋 사용법

### 학생 관리
1. "학생 관리" 탭에서 "학생 추가" 클릭
2. 학생 이름 입력 및 색상 선택
3. 추가된 학생 카드에서 삭제 가능

### 숙제 체크
1. "숙제 체크" 탭 선택
2. 주간 네비게이션으로 원하는 주 선택
3. 학생별 요일 버튼 클릭으로 완료 체크
4. 실시간으로 완료율 업데이트 확인

### 반 관리
1. 헤더의 "반 관리" 버튼 클릭
2. 새 반 추가 또는 기존 반 관리
3. 반 선택기에서 원하는 반으로 전환

### 통계 확인
1. "통계" 탭에서 전체 성과 확인
2. 반 달성률 80% 이상 시 간식 파티 알림
3. 학생별/일별 차트로 상세 분석

## 🔧 주요 수정사항

### 날짜 계산 개선
- **기존 문제**: ISO 8601 주 계산의 복잡성과 주말 포함
- **해결책**: 월요일 기준 단순 계산으로 변경 (월-금만 처리)
- **결과**: 직관적이고 정확한 주간 네비게이션

```javascript
// 수정된 getCurrentWeek() 함수
getCurrentWeek() {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    const daysFromMonday = day === 0 ? 6 : day - 1;
    monday.setDate(today.getDate() - daysFromMonday);
    return monday.toISOString().split('T')[0];
}
```

## 🎨 디자인 특징

- **반응형 디자인**: 모바일, 태블릿, 데스크톱 지원
- **접근성**: 키보드 네비게이션 및 스크린 리더 지원
- **색상 구분**: 학생별 개별 색상으로 시각적 구분
- **직관적 UI**: 명확한 아이콘과 상태 표시

## 📊 데이터 모델

### 학생 데이터
```javascript
{
  id: "timestamp",
  name: "학생이름",
  color: "blue|green|purple|red|yellow|pink|indigo|gray",
  createdAt: "ISO date string"
}
```

### 숙제 체크 데이터
```javascript
{
  id: "timestamp",
  studentId: "student_id",
  date: "YYYY-MM-DD",
  completed: boolean,
  teacher: "teacher_name",
  createdAt: "ISO date string",
  updatedAt: "ISO date string"
}
```

### 반 데이터
```javascript
{
  id: "class_id",
  name: "반 이름",
  schedule: "수업 시간",
  description: "반 설명"
}
```

## 🎯 목표 달성 시스템

- **목표**: 전체 학생의 80% 이상이 주간 숙제 완료
- **보상**: 목표 달성 시 간식 파티 🎉
- **시각적 피드백**: 달성률에 따른 이모지 및 메시지 변경

## 🔐 데이터 보안

- **로컬 저장**: 모든 데이터는 사용자의 브라우저에만 저장
- **개인정보 보호**: 서버로 전송되는 데이터 없음
- **백업 권장**: 중요한 데이터는 정기적으로 백업 권장

## 🐛 알려진 이슈

현재 알려진 주요 이슈는 없습니다.

## 🚧 향후 계획

### 고려중인 기능들
- [ ] 데이터 내보내기/가져오기 기능
- [ ] 프린트 최적화된 보고서 생성
- [ ] 학생별 메모 기능
- [ ] 월별/학기별 통계
- [ ] 숙제 유형별 분류
- [ ] 자동 백업 기능

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이센스

이 프로젝트는 MIT 라이센스 하에 있습니다.

## 📞 지원

문제가 발생하거나 개선사항이 있으시면 Issues 탭에서 제보해주세요.

---

**Made with ❤️ for A7-1 Let's Speak 1 Class**