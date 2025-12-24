# Tower Defense Game - 환경설정 및 실행 가이드

## 📋 목차
1. [시스템 요구사항](#시스템-요구사항)
2. [환경설정](#환경설정)
3. [실행방법](#실행방법)
4. [게임 조작법](#게임-조작법)
5. [테스트 실행](#테스트-실행)
6. [문제해결](#문제해결)

## 🖥️ 시스템 요구사항

### 필수 요구사항
- **Node.js**: 16.0.0 이상
- **npm**: 7.0.0 이상
- **웹 브라우저**: Chrome, Firefox, Safari, Edge (최신 버전)
- **Python**: 3.x (개발 서버용, 선택사항)

### 권장 사양
- **RAM**: 4GB 이상
- **디스크 공간**: 500MB 이상
- **화면 해상도**: 1024x768 이상

## ⚙️ 환경설정

### 1. 프로젝트 클론 및 의존성 설치

```bash
# 프로젝트 디렉토리로 이동
cd tower-defense-game

# 의존성 설치
npm install
```

### 2. 설치된 패키지 확인

```bash
# package.json 확인
npm list --depth=0
```

**주요 의존성:**
- `typescript`: TypeScript 컴파일러
- `vitest`: 테스트 프레임워크
- `fast-check`: 속성 기반 테스트 라이브러리
- `jsdom`: DOM 환경 시뮬레이션
- `rimraf`: 크로스 플랫폼 파일 삭제

### 3. TypeScript 설정 확인

프로젝트는 다음 TypeScript 설정을 사용합니다:
- **Target**: ES2020
- **Module**: ESNext
- **Strict Mode**: 활성화
- **Source Maps**: 활성화
- **Declaration Files**: 생성

## 🚀 실행방법

### 1. 개발 모드 실행

```bash
# TypeScript 컴파일 (감시 모드)
npm run dev
```

별도 터미널에서:

```bash
# 개발 서버 시작 (Python 사용)
npm run serve
```

또는 다른 HTTP 서버 사용:

```bash
# Node.js http-server 사용 (전역 설치 필요)
npx http-server . -p 8000

# Live Server (VS Code 확장) 사용
# index.html 우클릭 → "Open with Live Server"
```

### 2. 프로덕션 빌드

```bash
# TypeScript 컴파일
npm run build

# 빌드 결과 확인
ls dist/
```

### 3. 게임 접속

웹 브라우저에서 다음 주소로 접속:
- **개발 서버**: http://localhost:8000
- **파일 직접 열기**: `index.html` 파일을 브라우저로 드래그

## 🎮 게임 조작법

### 기본 조작
- **마우스 클릭**: 타워 배치
- **마우스 이동**: 타워 배치 미리보기
- **ESC 키**: 타워 선택 취소
- **스페이스바**: 게임 일시정지/재개

### UI 버튼
- **Light Tower ($50)**: 빠른 공격, 낮은 데미지
- **Medium Tower ($100)**: 균형잡힌 성능
- **Heavy Tower ($150)**: 느린 공격, 높은 데미지
- **Start Next Wave**: 다음 웨이브 시작
- **Pause**: 게임 일시정지

### 개발자 테스트 키
- **L 키**: 생명력 1 감소 (테스트용)
- **G 키**: 골드 100 추가 (테스트용)
- **W 키**: 웨이브 번호 증가 (테스트용)

### 게임 목표
- **생존**: 적이 목표지점에 도달하면 생명력 감소
- **자원 관리**: 골드로 타워 구매
- **전략**: 적절한 위치에 타워 배치
- **승리 조건**: 웨이브 20 도달

## 🧪 테스트 실행

### 전체 테스트 실행

```bash
# 모든 테스트 실행
npm test

# 테스트 감시 모드
npm run test:watch
```

### 테스트 결과 예시

```
✓ src/systems/ProjectileSystem.test.ts (11)
✓ src/systems/GameEngine.test.ts (13)
✓ src/systems/WaveSystem.test.ts (16)
✓ src/systems/TowerSystem.test.ts (28)
✓ src/systems/ResourceManager.test.ts (20)
✓ src/systems/EnemySystem.test.ts (4)
✓ src/systems/MapSystem.test.ts (15)

Test Files  7 passed (7)
Tests  107 passed (107)
```

### 개별 시스템 테스트

```bash
# 특정 테스트 파일 실행
npx vitest src/systems/TowerSystem.test.ts --run

# 패턴으로 테스트 실행
npx vitest --run --reporter=verbose "**/*Tower*"
```

## 🔧 문제해결

### 일반적인 문제

#### 1. 컴파일 오류
```bash
# TypeScript 컴파일 오류 확인
npm run build

# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```

#### 2. 브라우저에서 게임이 로드되지 않음
- 브라우저 개발자 도구(F12) 콘솔 확인
- HTTP 서버가 실행 중인지 확인
- `dist/main.js` 파일이 존재하는지 확인

#### 3. 테스트 실패
```bash
# 테스트 캐시 클리어
npx vitest --run --no-cache

# 특정 테스트 디버깅
npx vitest --run --reporter=verbose
```

#### 4. 성능 문제
- 브라우저 하드웨어 가속 활성화 확인
- 다른 브라우저에서 테스트
- 개발자 도구 Performance 탭으로 프로파일링

### 로그 확인

게임 실행 시 브라우저 콘솔에서 다음 로그 확인:
```
Tower Defense Game - Starting...
Game engine started successfully
Systems initialized: { gameEngine: true, ... }
```

### 디버깅 팁

1. **브라우저 개발자 도구 활용**
   - Console: 에러 메시지 및 로그 확인
   - Network: 리소스 로딩 상태 확인
   - Performance: 게임 성능 분석

2. **TypeScript 소스맵 활용**
   - 브라우저에서 원본 TypeScript 코드 디버깅 가능
   - Breakpoint 설정하여 단계별 실행 확인

3. **테스트 기반 디버깅**
   - 특정 기능 문제 시 해당 테스트 실행
   - 속성 기반 테스트로 엣지 케이스 확인

## 📁 프로젝트 구조

```
tower-defense-game/
├── src/
│   ├── systems/          # 게임 시스템들
│   ├── types/           # TypeScript 타입 정의
│   ├── entities/        # 게임 엔티티
│   ├── utils/           # 유틸리티 함수
│   └── main.ts          # 메인 진입점
├── dist/                # 컴파일된 JavaScript
├── .kiro/specs/         # 게임 설계 문서
├── index.html           # 게임 HTML
├── package.json         # 프로젝트 설정
├── tsconfig.json        # TypeScript 설정
└── vitest.config.ts     # 테스트 설정
```

## 🔗 추가 리소스

- [TypeScript 공식 문서](https://www.typescriptlang.org/)
- [Vitest 테스트 프레임워크](https://vitest.dev/)
- [HTML5 Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Fast-check 속성 기반 테스트](https://fast-check.dev/)