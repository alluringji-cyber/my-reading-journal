# 나의 독서 기록장 (PWA)

안드로이드 홈 화면에 설치할 수 있는 독서 기록장 기본 프로젝트입니다.

## 포함 기능
- 책 제목, 읽은 날짜, 내용 요약, 나의 생각 기록
- 목록 / 제목 검색 / 상세 보기 / 수정 / 삭제
- Google 로그인 및 사용자별 Firestore 클라우드 저장
- PWA 홈 화면 설치 및 기본 오프라인 캐시
- 로그인 전에는 해당 브라우저의 기기 로컬 저장소에 임시 저장

## 클라우드 연결 설정
1. https://console.firebase.google.com 에서 새 프로젝트를 만듭니다.
2. 프로젝트 설정 > 내 앱 > 웹 앱을 추가하고 Firebase 설정값을 복사합니다.
3. `app.js`의 `firebaseConfig` 객체에 실제 `apiKey`, `authDomain`, `projectId`, `appId`를 입력합니다.
4. Firebase Authentication > Sign-in method에서 Google 로그인을 활성화합니다.
5. Firestore Database를 생성하고 `firebase.rules`의 규칙을 게시합니다.
6. HTTPS를 지원하는 호스팅에 프로젝트 파일을 배포합니다. Firebase Hosting을 사용할 수 있습니다.
7. 안드로이드 Chrome으로 배포 주소에 접속한 뒤 메뉴 > 앱 설치 또는 홈 화면에 추가를 선택합니다.

## 중요
- 현재 프로젝트는 바로 배포 가능한 완성 서비스가 아니라 Firebase 설정이 필요한 시작용 프로젝트입니다.
- 실제 Google 로그인과 클라우드 저장은 Firebase 프로젝트 생성, 도메인 승인 및 배포 후 작동합니다.
- 로그인 전 작성한 로컬 기록은 자동으로 클라우드로 합쳐지지 않습니다. 클라우드 사용 전 중요한 로컬 기록은 별도로 보관하세요.
- Firebase 웹 설정의 API 키는 웹 앱에서 사용되는 공개 설정값이지만, Firestore 보안 규칙과 승인된 도메인 설정을 반드시 적용해야 합니다.
- 배포 전에 `firebase.rules`를 적용하고 인증되지 않은 접근이 차단되는지 확인하세요.
