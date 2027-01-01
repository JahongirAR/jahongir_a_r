# Jahongir Abduvahobov biografiya API

Java 21, Spring Boot va Maven asosidagi faqat o‘qish REST API. Ma’lumotlar bazasi, login, foydalanuvchilar yoki admin panel mavjud emas; endpointlar faqat `GET` so‘rovlarini qabul qiladi.

## Ishga tushirish

Java 21 va Maven o‘rnatilgan bo‘lishi kerak. Backend katalogida PowerShell orqali:

```powershell
$env:FRONTEND_URL = "http://localhost:3000"
# Ixtiyoriy: GitHub API rate limitini oshirish uchun
# $env:GITHUB_TOKEN = "<token>"
mvn spring-boot:run
```

Server `http://localhost:8080` manzilida ishga tushadi. Testlar uchun `mvn test`, JAR yaratish uchun `mvn clean package` buyrug‘ini bajaring.

| Muhit o‘zgaruvchisi | Talab | Vazifasi |
| --- | --- | --- |
| `FRONTEND_URL` | Ha | CORS ruxsat beradigan yagona frontend origin’i. |
| `GITHUB_TOKEN` | Yo‘q | GitHub API uchun ixtiyoriy token; faqat muhitdan olinadi. |

GitHub va Open-Meteo so‘rovlarining connect/read timeout’i 5 soniya. CORS faqat `FRONTEND_URL`dagi manzil uchun `/api/**` yo‘llarida yoqilgan.

## Endpointlar

### `GET /api/about`

```json
{"name":"Jahongir Abduvahobov","city":"Toshkent","summary":"Axborot xavfsizligi yo‘nalishida tahsil olayotgan talaba...","contacts":[{"label":"GitHub","url":"https://github.com/JahongirAR"}],"focusAreas":["Java va Spring Boot backend dasturlash","Python va Telegram botlar","Axborot xavfsizligi va CTF","Kotlin va Android ilovalar","Veb interfeyslar va REST API"],"highlights":["Axborot xavfsizligi yo‘nalishida tahsil oladi","NetForce jamoasi bilan CTF musobaqalarida qatnashadi"]}
```

### `GET /api/education`

```json
[{"place":"Xalqaro Islom akademiyasi","major":"Axborot xavfsizligi","group":"AX-2024/2028","year":"2-bosqich","overview":"Profilidagi o‘qish yo‘nalishi va amaliy qiziqishlar.","focusAreas":["Veb xavfsizligi","Tarmoq xavfsizligi","Kriptografiya","Forensics"],"skills":["Muammoni aniqlash","Texnik mavzuni amalda o‘rganish","Natijani hujjatlashtirish","Jamoada ishlash"]}]
```

### `GET /api/hobbies`

```json
[{"title":"Recurve kamondan o‘q otish","description":"Recurve kamon bilan nishonga otish mashg‘uloti.","category":"Sport","relatedTopics":["Recurve kamon","Nishonga olish"],"highlights":["Tana holati va muvozanat","Nafas va harakat nazorati","Xavfsizlik qoidalari"]}]
```

### `GET /api/programming`

```json
{"languages":["Java","Python","C++","Kotlin","JavaScript","TypeScript","HTML","CSS"],"technologies":["Spring Boot","Spring Security","REST API","React","PostgreSQL","H2","SQLite","Pyodide","PWA"],"tools":["Windows 10","Linux WSL","VS Code","IntelliJ IDEA","Android Studio","Git","Maven","Gradle"],"projects":[{"name":"Toshkent avtobus boti","description":"GTFS ma’lumotlari va Telegram mini app asosidagi loyiha.","url":"https://github.com/JahongirAR/BusToBot","category":"Telegram bot","technologies":["Python","Telegram Mini App","GTFS","Yandex Maps"]}],"ctf":{"team":"NetForce","events":["Cyberkent CTF"],"areas":["Veb","Forensics","Steganografiya"]}}
```

### `GET /api/topics`

```json
[{"title":"Etik xakerlik","description":"Zaifliklarni ruxsat bilan aniqlash va himoyani kuchaytirish.","category":"Kiberxavfsizlik","concepts":["Ruxsat va qamrov","Tahdid modeli"],"learningPath":["Tarmoq va veb asoslari","Ruxsatli laboratoriyada test","Topilmani hujjatlashtirish"],"practiceIdeas":["Faqat o‘quv laboratoriyasida ishlash"]}]
```

### `GET /api/books`

```json
[{"title":"O‘tkan kunlar","author":"Abdulla Qodiriy","note":"Audio kitoblarni 1.75x tezlikda eshitadi.","genre":"Tarixiy roman","summary":"Otabek va Kumush taqdiri orqali XIX asr Turkistonidagi muhabbat va ijtimoiy hayot tasvirlanadi.","themes":["Muhabbat","Oila","Jamiyat"],"audio":true}]
```

### `GET /api/repos`

Javob GitHub API’dan olingan repo obyektlari ro‘yxati bo‘ladi. Quyidagi qiymatlar faqat shakl namunasi, jonli javobda GitHub’dagi qiymatlar keladi:

```json
[{"name":"<repo-name>","description":null,"language":"<language-or-null>","stars":0,"url":"<html-url>","updatedAt":"<ISO-8601>"}]
```

Manba `https://api.github.com/users/JahongirAR/repos?per_page=100&sort=updated`; forklar chiqariladi. Muvaffaqiyatli javob 1 soat keshlanadi. GitHub ishlamasa oxirgi muvaffaqiyatli cache qaytariladi, cache bo‘lmasa `503` yuboriladi.

### `GET /api/cities`

```json
[{"id":"nukus","name":"Nukus"},{"id":"andijon","name":"Andijon"},{"id":"buxoro","name":"Buxoro"},{"id":"jizzax","name":"Jizzax"},{"id":"qarshi","name":"Qarshi"},{"id":"navoiy","name":"Navoiy"},{"id":"namangan","name":"Namangan"},{"id":"samarqand","name":"Samarqand"},{"id":"termiz","name":"Termiz"},{"id":"guliston","name":"Guliston"},{"id":"nurafshon","name":"Nurafshon"},{"id":"fargona","name":"Farg‘ona"},{"id":"urganch","name":"Urganch"},{"id":"tashkent","name":"Toshkent"}]
```

Koordinatalar `src/main/resources/data/cities.json` faylida saqlanadi, lekin javobda faqat `id` va `name` bor.

### `GET /api/weather?city=tashkent`

`city` berilmasa `tashkent` ishlatiladi. Quyidagi javob namunasi maydonlarni ko‘rsatadi; haqiqiy `daily` ro‘yxatida 5 kun bo‘ladi.

```json
{"city":{"id":"tashkent","name":"Toshkent"},"updatedAt":"2026-12-28T18:00:00+05:00","effect":"snow","intensity":"moderate","isDay":false,"current":{"temperature":-2.1,"feelsLike":-5.4,"humidity":80,"windSpeed":9.3,"weatherCode":73},"daily":[{"date":"2026-12-28","min":-4,"max":1,"precipitationProbability":70,"weatherCode":73}]}
```

Manba — Open-Meteo forecast API; shahar bo‘yicha alohida cache 15 daqiqa amal qiladi. Manba xato bersa oxirgi cache ishlatiladi, cache bo‘lmasa `503` yuboriladi. Noma’lum shahar `400` qaytaradi.

## Xatolar

Xato javoblari stack trace oshkor qilmaydi:

```json
{"status":400,"message":"Noma’lum shahar: unknown","timestamp":"2026-12-28T14:00:00Z"}
```

Biografiya bo‘limlari `src/main/resources/data/` ichidagi alohida JSON fayllardan o‘qiladi. Ikki kitob uchun muallif ma’lumoti tekshirilayotgan bo‘lsa ham, holat brauzerda aniq ko‘rsatiladi.