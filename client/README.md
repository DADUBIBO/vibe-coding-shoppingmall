# Shopping Mall Client

React + Vite 기반 프론트엔드 프로젝트입니다.

## 시작하기

```bash
cd client
npm install
npm run dev
```

개발 서버는 기본적으로 아래 주소에서 실행됩니다.

```text
http://localhost:3000
```

## 백엔드 연결

Vite 개발 서버는 `/api` 요청을 Express 서버로 프록시합니다.

```text
client /api/* -> server http://localhost:5000/api/*
```

서버를 함께 실행하려면 별도 터미널에서:

```bash
cd server
npm run dev
```

## 주요 명령어

- `npm run dev`: 개발 서버 실행
- `npm run build`: 프로덕션 빌드
- `npm run preview`: 빌드 결과 미리보기
- `npm run lint`: ESLint 검사
