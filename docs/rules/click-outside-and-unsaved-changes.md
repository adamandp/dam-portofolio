# Aturan Click Outside dan Perubahan yang Belum Disimpan

Dokumen ini mengatur perilaku penutupan field atau komponen editing ketika pengguna mengeklik area di luarnya. Tujuannya adalah membuat interaksi terasa cepat tanpa menghilangkan perubahan pengguna secara tidak sengaja.

Aturan ini berlaku untuk inline editor, editable card, text field, form, popover yang memiliki proses editing, dan komponen lain yang dapat ditutup melalui click outside.

## 1. Perilaku Utama

### 1.1 Click Outside Tanpa Perubahan

Jika pengguna mengeklik area di luar field dan belum mengubah nilainya:

- Field langsung ditutup.
- Tidak menampilkan alert atau dialog konfirmasi.
- Tampilan kembali ke mode normal.
- Tidak ada data yang disimpan atau diubah.

Jangan meminta konfirmasi jika memang tidak ada perubahan.

### 1.2 Click Outside Dengan Perubahan

Jika pengguna sudah mengubah nilai field lalu mengeklik area di luar:

- Jangan langsung menutup field.
- Tampilkan dialog konfirmasi bawaan browser menggunakan `window.confirm()`.
- Minta persetujuan pengguna sebelum membuang perubahan.

Gunakan pesan konfirmasi berbahasa Inggris berikut:

```text
You have unsaved changes. Discard your changes and close?
```

Perilaku berdasarkan pilihan pengguna:

| Pilihan | Perilaku                                                               |
| ------- | ---------------------------------------------------------------------- |
| OK      | Buang perubahan yang belum disimpan, lalu tutup field.                 |
| Cancel  | Batalkan penutupan dan pertahankan field beserta seluruh perubahannya. |

Jangan reset nilai field sebelum pengguna memilih OK.

## 2. Pendeteksian Perubahan (Dirty State)

Field dianggap memiliki perubahan (_dirty_) jika nilai saat ini berbeda dari nilai awal ketika pengguna mulai mengedit.

Ketentuannya:

- Simpan snapshot nilai awal saat mode edit dimulai.
- Bandingkan nilai saat ini dengan snapshot tersebut.
- Jangan hanya mengandalkan apakah event `onChange` pernah dijalankan.
- Jika pengguna mengembalikan nilai seperti semula, status dirty harus kembali menjadi `false`.
- Untuk data berupa object atau array, bandingkan isi atau nilai relevannya, bukan hanya referensi object.
- Pastikan snapshot awal tidak ikut berubah ketika state editing diperbarui.

Contoh:

1. Nilai awal: `Adam`.
2. Pengguna mengubahnya menjadi `Adam Putra`.
3. Pengguna mengembalikan menjadi `Adam`.
4. Pengguna mengeklik area luar.
5. Field langsung ditutup tanpa konfirmasi karena tidak ada perubahan tersisa.

## 3. Perilaku Tombol Konfirmasi

### Jika pengguna memilih OK

- Buang seluruh perubahan lokal yang belum disimpan.
- Tutup field atau editor.
- Kembalikan tampilan ke nilai terakhir yang tersimpan.
- Jangan menyimpan perubahan secara otomatis.

### Jika pengguna memilih Cancel

- Batalkan proses penutupan.
- Biarkan field tetap terbuka.
- Pertahankan semua nilai yang sedang diedit.
- Pertahankan state dan posisi editing.
- Jangan melakukan reset atau remount komponen yang tidak diperlukan.

## 4. Batas Area Interaksi

Click outside harus bisa membedakan interaksi di dalam dan di luar area editing.

- Klik di dalam field tidak boleh menutup field.
- Klik pada tombol atau kontrol yang masih menjadi bagian dari proses editing tidak boleh dianggap sebagai click outside.
- Klik di luar area editing harus menjalankan aturan pada dokumen ini.
- Komponen yang dirender melalui portal tetap dianggap bagian dari area interaksi jika secara fungsi masih menjadi bagian dari editor.
- Perhatikan event propagation agar klik pada elemen di dalam editor tidak memicu penutupan secara tidak sengaja.
- Pastikan listener dan event handler tidak terpasang ganda.

## 5. Bahasa Pesan Aplikasi

Dokumentasi dan penjelasan aturan boleh menggunakan bahasa Indonesia. Namun, seluruh pesan error yang ditampilkan kepada pengguna di dalam aplikasi wajib menggunakan bahasa Inggris.

Ketentuan ini berlaku untuk:

- Validation error.
- API dan server error.
- Error toast dan error notification.
- Pesan kegagalan ketika menyimpan atau memproses data.
- Pesan konfirmasi yang berkaitan dengan pembuangan perubahan pada aturan ini.

Gunakan kalimat yang singkat, jelas, dan mudah dipahami. Jangan menerjemahkan pesan error menjadi bahasa Indonesia.

Contoh:

| Gunakan                                                     | Jangan gunakan                                            |
| ----------------------------------------------------------- | --------------------------------------------------------- |
| `This field is required.`                                   | `Field ini wajib diisi.`                                  |
| `Failed to save changes.`                                   | `Gagal menyimpan perubahan.`                              |
| `Something went wrong. Please try again.`                   | `Terjadi kesalahan. Silakan coba lagi.`                   |
| `You have unsaved changes. Discard your changes and close?` | `Ada perubahan yang belum disimpan. Yakin ingin menutup?` |

Jangan menampilkan detail teknis internal yang tidak perlu kepada pengguna. Ubah error teknis menjadi pesan bahasa Inggris yang aman dan mudah dipahami tanpa menyembunyikan informasi yang dibutuhkan untuk menyelesaikan masalah.

## 6. Dialog Konfirmasi

- Gunakan dialog konfirmasi bawaan browser melalui `window.confirm()`.
- Jangan menggunakan `window.alert()` sebagai pengganti karena hanya menyediakan pilihan untuk menutup dialog, bukan pilihan untuk membuang atau mempertahankan perubahan.
- Jangan membuat custom modal untuk menggantikan konfirmasi click outside ini.
- Tampilkan konfirmasi hanya jika dirty state bernilai `true`.
- Jangan menampilkan beberapa dialog untuk satu percobaan penutupan.
- Gunakan pesan konfirmasi berbahasa Inggris yang sudah ditetapkan pada bagian 1.2.

## 7. Aksi Penutupan Lain

Jika komponen menyediakan aksi lain yang dapat membuang perubahan yang belum disimpan, seperti tombol Cancel atau tombol tutup, terapkan perlindungan yang konsisten.

- Jangan membuang perubahan secara diam-diam.
- Jangan menampilkan konfirmasi jika tidak ada perubahan.
- Jika ada perubahan, minta persetujuan sebelum membuangnya.
- Setelah pengguna membatalkan penutupan, pertahankan state editing.

Jangan sampai satu komponen memiliki perlindungan pada click outside tetapi kehilangan perubahan secara diam-diam melalui tombol penutupan lainnya.

## 8. Panduan Implementasi

- Tempatkan pengelolaan dirty state di dekat komponen atau form yang memiliki data tersebut.
- Gunakan utility atau custom hook click outside yang dapat dipakai ulang jika beberapa komponen membutuhkan perilaku yang sama.
- Pastikan implementasi mendukung nested element dan portal.
- Hindari duplikasi logika konfirmasi di setiap komponen.
- Jangan membuat global state jika tidak diperlukan.
- Jangan mengubah desain, styling, layout, atau perilaku lain yang tidak terkait ketika menerapkan aturan ini.
- Jika proses penyimpanan berhasil, perbarui snapshot nilai awal agar state dirty mencerminkan data terbaru yang sudah tersimpan.
- Jika proses penyimpanan gagal, pertahankan input pengguna dan tampilkan error berbahasa Inggris.

## 9. Skenario Pengujian

| Skenario                                         | Hasil yang diharapkan                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| Klik luar tanpa mengubah nilai                   | Field langsung ditutup tanpa konfirmasi.                              |
| Ubah nilai lalu klik luar                        | Dialog konfirmasi bawaan browser muncul.                              |
| Pilih OK                                         | Perubahan dibuang dan field ditutup.                                  |
| Pilih Cancel                                     | Field tetap terbuka dan seluruh perubahan dipertahankan.              |
| Ubah nilai lalu kembalikan ke nilai awal         | Field langsung ditutup tanpa konfirmasi.                              |
| Klik di dalam field                              | Field tetap terbuka.                                                  |
| Klik tombol atau kontrol terkait                 | Tidak dianggap sebagai click outside.                                 |
| Klik elemen terkait yang dirender melalui portal | Tidak dianggap sebagai click outside.                                 |
| Melakukan percobaan penutupan berulang           | Tidak ada dialog duplikat.                                            |
| Penyimpanan berhasil                             | Snapshot nilai awal diperbarui.                                       |
| Penyimpanan gagal                                | Input tetap dipertahankan dan error ditampilkan dalam bahasa Inggris. |
| Error validasi atau API ditampilkan              | Pesan menggunakan bahasa Inggris.                                     |

## 10. Kriteria Selesai

- [ ] Field tanpa perubahan langsung tertutup ketika terjadi click outside.
- [ ] Field dengan perubahan menampilkan konfirmasi sebelum ditutup.
- [ ] Konfirmasi menggunakan `window.confirm()`, bukan `window.alert()` atau custom modal.
- [ ] Pesan konfirmasi menggunakan bahasa Inggris.
- [ ] OK membuang perubahan dan menutup field.
- [ ] Cancel mempertahankan seluruh perubahan dan membiarkan field tetap terbuka.
- [ ] Dirty state berdasarkan perbandingan nilai aktual dengan snapshot awal.
- [ ] Mengembalikan nilai ke kondisi awal menghapus status dirty.
- [ ] Nested element dan portal ditangani dengan benar.
- [ ] Tidak ada dialog duplikat.
- [ ] Aksi penutupan lain tidak membuang perubahan secara diam-diam.
- [ ] Seluruh pesan error yang ditampilkan kepada pengguna menggunakan bahasa Inggris.
- [ ] Tidak ada perubahan desain atau perilaku lain yang tidak terkait.
