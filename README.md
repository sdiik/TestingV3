# SDET UI Automation Test

## Framework

This project uses Playwright with TypeScript.

## Cara Menjalankan Test di Windows

Install dependencies:

```powershell
npm.cmd install
```

Install Playwright browser:

```powershell
npx.cmd playwright install chromium
```

Set credential untuk session PowerShell saat ini:

```powershell
$env:ORANGE_USERNAME="Admin"
$env:ORANGE_PASSWORD="admin123"
```

Run test dengan browser tampil:

```powershell
npm.cmd run test:employee:headed
```

Run test headless:

```powershell
npm.cmd run test:employee
```

Buka HTML report:

```powershell
npm.cmd run report
```

## Struktur Project

```text
Testing/
├── data/
│   └── employee.data.ts
├── pages/
│   ├── login.page.ts
│   └── pim.page.ts
├── tests/
│   └── employee.e2e.spec.ts
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Strategi Locator

Locator menggunakan role, text, placeholder, dan struktur row tabel. Script tidak memakai `nth-child`, tidak memakai hard wait, dan tidak menggunakan Employee ID sebagai identifier utama saat mencari atau menghapus employee.

## Handling Data dengan Nama Sama

Script membuat 5 employee dengan first name `Mardi` dan last name `SDET`. Employee ID dibuat unik hanya untuk mencegah error validasi form saat proses create. Setelah data dibuat, pencarian dan deletion dilakukan berdasarkan nama di UI table, yaitu row yang mengandung `Mardi SDET`.

## Assertion

Assertion utama:

- Dashboard visible setelah login.
- Halaman PIM visible setelah navigasi.
- Halaman Add Employee visible sebelum input data.
- Halaman Personal Details visible setelah save employee.
- Minimal 5 row `Mardi SDET` ditemukan sebelum delete.
- Tepat 1 row `Mardi SDET` tersisa setelah delete.

## Penggunaan AI

AI digunakan untuk membantu refactor locator strategy, menghapus hard wait, memperbaiki handling duplicate data, dan membuat struktur code lebih reusable. Output AI divalidasi manual melalui Playwright report dan error context. Bagian yang tidak digunakan adalah pendekatan yang bergantung pada hard wait, selector rapuh, atau Employee ID sebagai identifier utama.
