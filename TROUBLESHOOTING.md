# Tower Defense Game - 문제해결 가이드

## 🚨 주요 문제 및 해결방법

### 1. 게임 화면이 하얗게 나오는 문제

**증상**: UI는 정상적으로 표시되지만 게임 Canvas 영역이 하얗게 나타남

**원인**: 
- ES 모듈 로딩 오류 (가장 일반적)
- JavaScript 실행 오류
- Canvas 렌더링 오류

**해결방법**:

#### A. ES 모듈 로딩 문제 (주요 원인)
```html
<!-- 잘못된 방법 -->
<script src="dist/main.js"></script>

<!-- 올바른 방법 -->
<script type="module" src="dist/main.js"></script>
```

**확인 단계**:
1. `index.html`에서 script 태그에 `type="module"` 속성이 있는지 확인
2. 브라우저 개발자 도구(F12) → Console 탭에서 오류 메시지 확인
3. Network 탭에서 JavaScript 파일들이 제대로 로드되는지 확인

#### B. 빌드 문제
```bash
# 1. 클린 빌드
npm run clean
npm run build

# 2. node_modules 재설치
rm -rf node_modules package-lock.json
npm install
npm run build
```

#### C. 브라우저 캐시 문제
- Ctrl+F5 (강제 새로고침)
- 개발자 도구 → Network 탭 → "Disable cache" 체크
- 브라우저 캐시 완전 삭제

### 2. 모듈 로딩 오류

**증상**: Console에 "Failed to load module" 또는 import 관련 오류

**해결방법**:
```bash
# 1. TypeScript 컴파일 확인
npm run build

# 2. 파일 구조 확인
ls dist/
ls dist/systems/
ls dist/types/

# 3. HTTP 서버 사용 (file:// 프로토콜 사용 금지)
npm run serve
# 또는
npx http-server . -p 8000
```

### 3. Canvas 렌더링 문제

**증상**: Canvas가 검은색이거나 부분적으로만 렌더링됨

**테스트 방법**:
1. `test-canvas.html` 파일 열기
2. 기본 Canvas 렌더링이 작동하는지 확인

**해결방법**:
```javascript
// 브라우저 Console에서 테스트
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.fillStyle = 'red';
ctx.fillRect(0, 0, 100, 100);
```

### 4. 성능 문제

**증상**: 게임이 느리게 실행되거나 끊김

**해결방법**:
1. **브라우저 하드웨어 가속 활성화**
   - Chrome: 설정 → 고급 → 시스템 → "사용 가능한 경우 하드웨어 가속 사용"

2. **다른 브라우저에서 테스트**
   - Chrome, Firefox, Edge에서 각각 테스트

3. **성능 프로파일링**
   - F12 → Performance 탭 → Record 버튼
   - 게임 실행 후 분석

### 5. 테스트 실패

**증상**: `npm test` 실행 시 테스트 실패

**해결방법**:
```bash
# 1. 테스트 캐시 클리어
npx vitest --run --no-cache

# 2. 특정 테스트 실행
npx vitest src/systems/MapSystem.test.ts --run

# 3. 상세 로그 확인
npx vitest --run --reporter=verbose
```

## 🔧 디버깅 도구

### 1. 브라우저 개발자 도구 활용

**Console 탭**:
- JavaScript 오류 및 로그 확인
- 게임 시작 시 다음 메시지들이 나타나야 함:
```
Tower Defense Game - Starting...
Canvas found: 750x500
Canvas 2D context obtained successfully
Core systems initialized successfully
Generating initial map...
Initial map generated
Game engine started successfully
```

**Network 탭**:
- 모든 JavaScript 파일이 200 상태로 로드되는지 확인
- 실패한 요청(빨간색)이 있는지 확인

**Performance 탭**:
- 게임 성능 분석
- 프레임 드롭 확인

### 2. 테스트 파일 활용

**기본 Canvas 테스트**:
```bash
# test-canvas.html 파일 열기
# 기본 렌더링이 작동하는지 확인
```

**디버그 모드**:
```bash
# debug.html 파일 열기
# 단계별 초기화 과정 확인
```

### 3. 로그 레벨 조정

게임 실행 중 Console에서 다음 명령어로 추가 정보 확인:
```javascript
// 게임 상태 확인
console.log('Game State:', gameEngine.getGameState());

// 맵 정보 확인
console.log('Map:', mapSystem.getMap());

// 타워 정보 확인
console.log('Towers:', towerSystem.getAllTowers());
```

## 📋 체크리스트

### 게임이 실행되지 않을 때
- [ ] Node.js 16+ 설치됨
- [ ] `npm install` 완료
- [ ] `npm run build` 성공
- [ ] `index.html`에 `type="module"` 속성 있음
- [ ] HTTP 서버 실행 중 (file:// 사용 안 함)
- [ ] 브라우저 Console에 오류 없음
- [ ] dist/ 폴더에 모든 파일 존재

### Canvas가 하얗게 나올 때
- [ ] 브라우저 Console 오류 확인
- [ ] `test-canvas.html`로 기본 렌더링 테스트
- [ ] 강제 새로고침 (Ctrl+F5)
- [ ] 다른 브라우저에서 테스트
- [ ] 하드웨어 가속 활성화

### 성능 문제가 있을 때
- [ ] 다른 브라우저에서 테스트
- [ ] 하드웨어 가속 확인
- [ ] 백그라운드 프로그램 종료
- [ ] Performance 탭으로 프로파일링

## 🆘 추가 지원

### 로그 수집
문제 보고 시 다음 정보를 포함해주세요:

1. **브라우저 정보**:
   - 브라우저 종류 및 버전
   - 운영체제

2. **Console 로그**:
   - F12 → Console 탭의 모든 메시지
   - 오류 메시지 전체 텍스트

3. **Network 상태**:
   - F12 → Network 탭 스크린샷
   - 실패한 요청 정보

4. **재현 단계**:
   - 문제가 발생하는 정확한 단계
   - 예상 결과 vs 실제 결과

### 일반적인 해결 순서

1. **브라우저 Console 확인** (가장 중요)
2. **강제 새로고침** (Ctrl+F5)
3. **다른 브라우저에서 테스트**
4. **클린 빌드** (`npm run clean && npm run build`)
5. **node_modules 재설치**
6. **테스트 파일로 기본 기능 확인**

대부분의 문제는 ES 모듈 로딩 오류이므로, `index.html`의 script 태그에 `type="module"` 속성이 있는지 먼저 확인하세요!