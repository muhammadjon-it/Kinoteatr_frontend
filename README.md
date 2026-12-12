# Frontend-и Kinohouse

Kinohouse барои дидани киноҳо, интихоби ҷой ва брон кардани билет аст. Бахши админ киноҳо, залҳо, сеансҳо, бронҳо ва оморро идора мекунад.

## Оғоз

1. Backend-ро аз ҷузвдони kino_backend дар порти 4000 оғоз кунед.
2. Агар бастаҳо ҳанӯз насб нашуда бошанд, дар ин ҷузвдон `npm.cmd ci`-ро пеш аз оғоз иҷро кунед. Баъд `npm.cmd run dev`-ро иҷро кунед.
3. Дар браузер http://localhost:3000 кушоед. Вуруди админ дар /login аст.
4. Барои санҷиш `npm.cmd run lint`, `npm.cmd run typecheck` ва `npm.cmd run build`-ро иҷро кунед.

Пас аз build бо `npm.cmd run test:e2e` санҷиши браузерро иҷро кунед. Он Edge ё Chrome ва нусхаи муваққатии маълумотро истифода мебарад. Барои браузери дигар роҳи файли иҷрошавандаро дар BROWSER_PATH гузоред.

Дар PowerShell-и дорои маҳдуди иҷрои скриптҳо `npm.cmd` кор мекунад. Агар Turbopack аз хотира тамом шавад, сервери Frontend-ро қатъ кунед ва `npm.cmd run dev -- --webpack`-ро иҷро кунед. Агар `.env.local` мавҷуд набошад, аз `.env.example` нусха гиред. API_URL суроғаи Backend аст. Барои HTTPS метавонед COOKIE_SECURE=true гузоред.

Бо танзимоти намунавии Backend email **admin@example.com** ва парол **cinema-local-2026** мебошанд.

## Сохтор

- `src/app` саҳифаҳои App Router барои феҳрист, билетҳо, checkout, тасдиқ ва админро дар бар мегирад.
- `src/actions` Axios, Server Actions, FormData ва revalidatePath-ро барои кор бо API истифода мебарад.
- `src/api/cinema.ts` суроғаи API, хатогиҳо ва Authorization-ро танзим мекунад.
- `src/components` ҷадвалҳо, рӯйхатҳо, формаҳо ва нақшаи ҷойҳоро нигоҳ медорад. `src/components/ui` компонентҳои Shadcn UI аст.
- `src/providers`, `src/store` ва `src/schemas` TanStack Query, Zustand ва санҷиши формаҳоро таъмин мекунанд. `src/types` шакли маълумоти API-ро муайян мекунад.
- `src/app/globals.css` Tailwind-ро танзим мекунад. `src/app/cinema.css` намуди мизоҷ ва `src/app/admin/admin.css` намуди панелро муайян мекунанд.
- `src/components/cinema-graphics.tsx` нишони кинотеатр, экран, кресло, хати билет ва тасдиқи SVG-ро нигоҳ медорад.

## Забон ва намоиш

Дар сарлавҳаи кинотеатр, саҳифаи вуруд ва панели админ забони интерфейсро ба тоҷикӣ, русӣ ё англисӣ иваз кунед. Тугмаи офтоб ё моҳ режими равшан ва торикро иваз мекунад. Браузер интихобҳоро дар cookie нигоҳ медорад. Ном ва тавсифи сабтҳои феҳрист аз маълумоти воридшуда гирифта мешаванд.

## Брон ва иҷозат

Тавассути GET /movies, /sessions, /tickets ва /sessions/:id/seats саҳифаҳо маълумоти воқеӣ мегиранд. POST /bookings ҷой ва нархро дар Backend месанҷад. Саҳифаи Success аз ҷавоби API истифода мебарад ва QR танҳо рамзи бронро дар бар мегирад. Query ҷойҳоро ҳар 5 сония ва билетҳоро ҳар 10 сония нав мекунад. Барои 30 дақиқаи охир тахфифи 20% аз Backend меояд.

POST /auth/login token медиҳад, GET /auth/me иҷозатро месанҷад, ва logout cookie-и HttpOnly-ро пок мекунад. Дархостҳои CRUD ва /admin/* аз сервер бо Bearer token фиристода мешаванд. Бахши Backend тарзи сабти JSON ва маҳдудияти як раванди нависандаро мефаҳмонад.
