# Jahongir Abduvahobov — shaxsiy biografiya sayti

Shaxsiy biografiya loyihasi: ma’lumotlarni ko‘rsatadigan statik frontend va Java Spring Boot asosidagi REST API.

## Imkoniyatlar

- Bosh sahifa va biografiya bo‘limlari: ta’lim, qiziqishlar, dasturlash, mavzular va kitoblar.
- Backend orqali biografiya ma’lumotlarini, GitHub repozitoriyalarini va ob-havoni olish.
- Yorug‘/qorong‘i mavzu va moslashuvchan sahifa ko‘rinishi.

## Texnologiyalar

- **Frontend:** HTML, CSS, JavaScript, Node.js 18+
- **Backend:** Java 21, Spring Boot 3, Maven
- **Tashqi API:** GitHub REST API va Open-Meteo

## Loyihani ishga tushirish

Node.js 18+, Java 21 va Maven o‘rnatilgan bo‘lishi kerak. Frontend va backend’ni alohida terminal oynalarida ishga tushiring.

### 1. Backend

PowerShell’da:

```powershell
Set-Location ".\jahongir_a_r BackEnd"
$env:FRONTEND_URL = "http://localhost:3000"
mvn spring-boot:run
```

API `http://localhost:8080` manzilida ishlaydi. Backend testlarini ishga tushirish:

```powershell
mvn test
```

### 2. Frontend

Ikkinchi terminalda, loyiha ildizidan:

```powershell
Set-Location ".\jahongir_a_r FrontEnd"
npm start
```

Sayt `http://localhost:3000` manzilida ochiladi.

Mahalliy ishga tushirishda frontend va backend turli portlarda bo‘lgani uchun `jahongir_a_r FrontEnd/js/config.js` faylidagi API manzilini quyidagicha sozlang:

```js
apiBaseUrl: 'http://localhost:8080/api',
```

Backend CORS sozlamasidagi `FRONTEND_URL` qiymati frontend manzili (`http://localhost:3000`) bilan mos bo‘lishi kerak. Bir xil domen orqali joylashtirilganda standart `/api` manzilidan foydalanish mumkin.

## API yo‘llari

| Yo‘l | Tavsif |
| --- | --- |
| `GET /api/about` | Qisqacha ma’lumot va kontaktlar |
| `GET /api/education` | Ta’lim ma’lumotlari |
| `GET /api/hobbies` | Qiziqishlar |
| `GET /api/programming` | Dasturlash ko‘nikmalari va loyihalar |
| `GET /api/topics` | Qiziqtirgan mavzular |
| `GET /api/books` | Kitoblar |
| `GET /api/repos` | GitHub repozitoriyalari |
| `GET /api/cities` | Ob-havo bo‘limidagi shaharlar |
| `GET /api/weather?city=tashkent` | Tanlangan shahar ob-havosi |

## Papkalar tuzilishi

```text
jahongir_a_r/
├── jahongir_a_r BackEnd/   # Spring Boot API va testlar
├── jahongir_a_r FrontEnd/  # HTML, CSS, JavaScript sayt
└── README.md
```

Biografiya ma’lumotlari backend’dagi `src/main/resources/data/` JSON fayllarida saqlanadi. Backend sozlamalari, muhit o‘zgaruvchilari va batafsil API javoblari uchun `jahongir_a_r BackEnd/README.md` fayliga qarang.

## Eslatma

Backend faqat o‘qish API’dir; ma’lumotlar bazasi, autentifikatsiya yoki admin panel yo‘q. Ayrim shaxsiy ma’lumotlar hali `TODO` bilan belgilangan.
