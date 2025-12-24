# Tower Defense Game - 빠른 시작 가이드

## 🚀 5분 만에 게임 실행하기

### 1단계: 의존성 설치
```bash
npm install
```

### 2단계: 게임 빌드
```bash
npm run build
```

### 3단계: 서버 시작
```bash
npm run serve
```

### 4단계: 게임 접속
브라우저에서 http://localhost:8000 접속

## ⚠️ 게임 화면이 하얗게 나올 때

**가장 일반적인 원인**: `index.html`에서 ES 모듈 로딩 오류

**해결방법**: `index.html` 파일에서 다음과 같이 수정되어 있는지 확인
```html
<!-- 올바른 방법 -->
<script type="module" src="dist/main.js"></script>
```

**추가 확인사항**:
1. 브라우저 개발자 도구(F12) → Console 탭에서 오류 확인
2. Ctrl+F5로 강제 새로고침
3. HTTP 서버 사용 (파일을 직접 열지 말고 서버 사용)

## 🎮 게임 방법

### 기본 조작
1. **타워 선택**: Light/Medium/Heavy Tower 버튼 클릭
2. **타워 배치**: 빈 타일(회색)에 클릭
3. **웨이브 시작**: "Start Next Wave" 버튼 클릭
4. **일시정지**: 스페이스바 또는 "Pause" 버튼

### 게임 목표
- 적들이 골(G)에 도달하지 못하도록 타워로 방어
- 생명력(Lives) 20개를 모두 잃으면 게임 오버
- 웨이브 20까지 생존하면 승리

### 타워 종류
- **Light Tower ($50)**: 빠른 공격, 낮은 데미지
- **Medium Tower ($100)**: 균형잡힌 성능  
- **Heavy Tower ($150)**: 느린 공격, 높은 데미지

### 적 종류
- **Scout (파란색)**: 빠르고 약함 (보상: 10골드)
- **Soldier (주황색)**: 보통 속도와 체력 (보상: 20골드)
- **Tank (빨간색)**: 느리고 강함 (보상: 50골드)

## 🧪 테스트 실행
```bash
npm test
```

## 🔧 개발 모드
```bash
# TypeScript 감시 모드
npm run dev

# 별도 터미널에서 서버 실행
npm run serve
```

## 🚨 문제해결

### Canvas 렌더링 테스트
문제가 있다면 `test-canvas.html` 파일을 열어서 기본 렌더링이 작동하는지 확인하세요.

### 일반적인 해결 순서
1. 브라우저 Console(F12) 오류 확인
2. Ctrl+F5로 강제 새로고침
3. 다른 브라우저에서 테스트
4. 클린 빌드: `npm run clean && npm run build`

## 📋 체크리스트
- [ ] Node.js 16+ 설치됨
- [ ] npm install 완료
- [ ] npm run build 성공
- [ ] HTTP 서버 실행 중
- [ ] 브라우저에서 게임 로드됨
- [ ] Canvas에 그리드와 타일이 표시됨
- [ ] 타워 배치 가능
- [ ] 웨이브 시작 가능
- [ ] 적들이 이동함
- [ ] 타워가 공격함

**문제가 지속되면** `TROUBLESHOOTING.md` 파일을 참고하세요!