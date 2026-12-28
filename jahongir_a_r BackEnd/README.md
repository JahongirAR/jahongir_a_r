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
{"name":"Jahongir Abduvahobov","city":"Toshkent","summary":"Talaba, dasturchi va CTF ishtirokchisi.","contacts":[{"label":"GitHub","url":"https://github.com/JahongirAR"}]}
```

### `GET /api/education`

```json
[{"place":"Xalqaro Islom akademiyasi","major":"Axborot xavfsizligi","group":"AX-2024/2028","year":"2-bosqich"}]
```

### `GET /api/hobbies`

```json
[{"title":"Recurve kamondan o‘q otish","description":"Recurve kamondan o‘q otish bilan shug‘ullanadi."}]
```

### `GET /api/programming`

```json
{"languages":["Java","Python","C++","Kotlin"],"technologies":["Spring Boot","REST API","OOP","PostgreSQL","Oracle XE"],"tools":["Windows 10","Linux WSL","VS Code","PyCharm","IntelliJ IDEA","Android Studio"],"projects":[{"name":"for Teachers","description":"aiogram 3 va HEMIS bilan ishlovchi Telegram bot.","url":"TODO"}],"ctf":{"team":"NetForce","events":["Cyberkent CTF"],"areas":["Veb","Forensics","Steganografiya"]}}
```

### `GET /api/topics`

```json
[{"title":"Etik xakerlik","description":"Etik xakerlik mavzusiga qiziqadi."}]
```

### `GET /api/books`

```json
[{"title":"O‘tkan kunlar","author":"TODO","note":"Audio kitoblarni 1.75x tezlikda eshitadi."}]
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

Biografiya bo‘limlari `src/main/resources/data/` ichidagi alohida JSON fayllardan o‘qiladi. Berilmagan ma’lumotlar `TODO` bilan belgilangan.