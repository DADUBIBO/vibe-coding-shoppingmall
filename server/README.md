# Shopping Mall Server

Node.js, Express, MongoDB(Mongoose) 기반 백엔드 서버입니다.

## 시작하기

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Windows PowerShell에서 `.env` 파일을 복사하려면:

```powershell
Copy-Item .env.example .env
```

## 환경 변수

- `PORT`: 서버 포트, 기본값은 `5000`
- `NODE_ENV`: 실행 환경
- `MONGODB_URI`: 기본으로 사용할 MongoDB 연결 문자열. 값이 없거나 연결에 실패하면 로컬 MongoDB(`mongodb://127.0.0.1:27017/shopping-mall-demo`)를 사용합니다.
- `CLIENT_ORIGIN`: CORS를 허용할 프론트엔드 주소
- `JWT_SECRET`: 로그인 토큰 서명에 사용할 비밀 키
- `JWT_EXPIRES_IN_SECONDS`: 로그인 토큰 만료 시간(초), 기본값은 `86400`

## API 확인

서버 실행 후 아래 주소로 상태를 확인할 수 있습니다.

```text
GET http://localhost:5000/api/health
```
