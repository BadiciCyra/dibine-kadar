# Dibine Kadar

Türkçe nadir cevap bilgi yarışması. Derleme adımı yok: `index.html` dosyasını aç, oyna. Çevrimiçi parti, eşleştirme için PeerJS'in ücretsiz genel sunucusunu kullanır.

- `motor.js`: sorular, cevap eşleştirme, puanlama, tohumlu soru seçimi
- `sahne.js`: animasyonlu deniz sahnesi · `oyun.js`: ekranlar ve modlar · `stil.css`
- `cevrimici.js`, `yaris.js`: çevrimiçi parti (PeerJS ile WebRTC, oda sahibi hakem) ve yan yana yarış görünümü
- `veri.js`: üretilen veri · `test.js`: `node test.js`
- `veri-araclari/`: `wd1.py`, `wd2.py`, `wd3.py` (Wikidata), `pv.py` (Vikipedi okunma sayıları), `elle/` (elle yazılan konular), `derle.py` (hepsini birleştirir)

Yeni konu eklemek için `elle/elle3.txt` dosyasına iki satır yaz (konu, cevaplar) ve `derle.py` çalıştır.

Kaynaklar: Wikidata (CC0), Türkçe Vikipedi okunma istatistikleri, CanNuhlar/Turkce-Kelime-Listesi (TDK yazım kılavuzu), mertemin/turkish-word-list (Vikisözlük), hermitdave/FrequencyWords (CC BY-SA 4.0). İki kelime listesinin deposunda lisans dosyası yok; ticari yayından önce izin durumuna bak.
