# CareQueue Client

Frontend for CareQueue: appointment booking and a live serial queue. All data is fictional.

- Live app: https://carequeue-client.vercel.app
- Backend repository: https://github.com/Tamim379ta/CareQueue-server
- API: https://carequeue-server.onrender.com

## Tech

Next.js (App Router), Tailwind CSS, Better Auth client, Socket.IO client.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Patient | patient@test.com | Patient@123 |
| Receptionist | reception@test.com | Reception@123 |
| Doctor | doctor@test.com | Doctor@123 |

Use a normal window for the patient and a private window for staff to see the queue update live.

## Setup

1. Start the backend first (see its README)
2. `npm install`
3. Create `.env.local`:

```
API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

4. `npm run dev` and open http://localhost:3000/login
