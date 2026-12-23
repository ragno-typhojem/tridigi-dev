> Archived 0.4.0 notes. See [current release](../README.md) for updated rules.

# İşlevsel kontrol listesi

Drive’daki 114 testin izleme tablosu. Otomatik kapsam, ilgili davranışın en az bir yönünün kodla sınandığını gösterir. Satırın tamamının tarayıcıda geçtiği anlamına gelmez. “Sürüm farkı” olan maddeler için team-review.md içindeki kararları dikkate alın.

| Test | Özellik | Durum |
| --- | --- | --- |
| GIR-01 | Başlık ekranı açılıyor | Sürüm farkı |
| GIR-02 | Kayıtlı oyun yokken oynama | Sürüm farkı |
| GIR-03 | Devam eden oyuna dönme | Elle doğrulanmalı |
| GIR-04 | Chapters butonunun görünmesi | Sürüm farkı |
| GIR-05 | Orientation ekranı | Otomatik kapsam var |
| GIR-06 | Glossary | Elle doğrulanmalı |
| GIR-07 | Üst çubuk Menu butonu | Elle doğrulanmalı |
| GIR-08 | Kayıt durumu yazısı | Elle doğrulanmalı |
| GIR-09 | İlerlemeyi sıfırlama  / onayla | Elle doğrulanmalı |
| GIR-10 | İlerlemeyi sıfırlama / vazgeç | Elle doğrulanmalı |
| GIR-11 | Oynanmış chapterın sonucunu görüntüleme | Elle doğrulanmalı |
| GIR-12 | Oynanmış chapterı tekrar oynama | Elle doğrulanmalı |
| SEC-01 | Prototip bölümleri açılabiliyor | Otomatik kapsam var |
| SEC-02 | Kart üzerine gelme animasyonu | Elle doğrulanmalı |
| SEC-03 | Yeni bölüm açma | Elle doğrulanmalı |
| SEC-04 | Resume chapter butonu | Elle doğrulanmalı |
| HAR-01 | Görev mektubundan önce yıl haritası | Otomatik kapsam var |
| HAR-02 | Görev mektubunu okuma | Otomatik kapsam var |
| HAR-03 | Haritadan sonraki çeyreğe geçiş | Otomatik kapsam var |
| HAR-04 | Sol şeritten yıl haritası önizlemesi | Elle doğrulanmalı |
| DON-01 | Tam çeyrek döngüsünün sırası | Sürüm farkı |
| DON-02 | Dört çeyrek ve ardından bölüm değerlendirmesi | Otomatik kapsam var |
| DON-03 | Yolculuk şeridinde ilerleme | Elle doğrulanmalı |
| DON-04 | Karar durağının kilidi | Elle doğrulanmalı |
| DON-05 | Geri butonları girilen inputu korur | Elle doğrulanmalı |
| DON-06 | Brifing sekmeleri | Elle doğrulanmalı |
| DON-07 | Grafikte gösterge seçici | Elle doğrulanmalı |
| DON-08 | Yardım seviyesine göre Dr. Smith | Elle doğrulanmalı |
| DON-09 | Tahmin seçimi zorunlu | Otomatik kapsam var |
| DON-10 | Komite cevabı zorunlu | Elle doğrulanmalı |
| DON-11 | Bakan Jean'e cevap zorunlu | Sürüm farkı |
| DON-12 | Amaç / olay seçimi zorunlu | Elle doğrulanmalı |
| DON-13 | Basın açıklaması zorunlu | Otomatik kapsam var |
| DON-14 | Çeyrek raporu içeriği | Sürüm farkı |
| DON-15 | Gazete sonucu | Otomatik kapsam var |
| DON-16 | Tahmin geri bildiriminin doğruluğu | Elle doğrulanmalı |
| DON-17 | Görevin erken bitmesi | Elle doğrulanmalı |
| DON-18 | Kriz uyarısı (EXTRA baskı) | Otomatik kapsam var |
| DON-19 | Ledger'daki son baskı | Elle doğrulanmalı |
| DON-20 | Çeyrek olayları | Sürüm farkı |
| KOL-01 | Politika faizi kaydırıcısı aralığı | Elle doğrulanmalı |
| KOL-02 | Kaydırıcının canlı değeri | Elle doğrulanmalı |
| KOL-03 | Kaydırıcılarla tahmin güncellenir | Otomatik kapsam var |
| KOL-04 | Enflasyon tahmin kaydırıcısı | Sürüm farkı |
| KOL-05 | Politika duruşu göstergesi | Elle doğrulanmalı |
| KOL-06 | Bölüm 3'te faiz salt okunur | Otomatik kapsam var |
| KOL-07 | Maliye kaydırıcıları | Elle doğrulanmalı |
| KOL-08 | Bölüm 4 Para Politikası (Central Bank Governor) Masasında 3 kol | Otomatik kapsam var |
| KOL-09 | Açık piyasa işlemleri aralığı | Otomatik kapsam var |
| KOL-10 | Zorunlu karşılık oranı aralığı | Otomatik kapsam var |
| KOL-11 | OMO / zorunlu karşılık sonucu etkiler | Otomatik kapsam var |
| KOL-12 | Döviz müdahalesi bloğu | Elle doğrulanmalı |
| KOL-13 | Döviz satışı rezervle sınırlı | Otomatik kapsam var |
| KOL-14 | Maliye Bakanına devretme | Otomatik kapsam var |
| KOL-15 | Politika riski uyarısı | Elle doğrulanmalı |
| KOL-16 | ""Faiz indirmeyeceğiz"" sözü uyarısı | Elle doğrulanmalı |
| KOL-17 | Kol oynatmak risk onayını kaldırır | Elle doğrulanmalı |
| SCM-01 | Seçeneklerde tek seçim | Elle doğrulanmalı |
| SCM-02 | Klavyeyle seçim | Elle doğrulanmalı |
| SCM-03 | Komite cevabı geri bildirimi | Elle doğrulanmalı |
| SCM-04 | Basın açıklamaları manşet oluşturur | Otomatik kapsam var |
| SCM-05 | Politika amacı seçimi | Elle doğrulanmalı |
| ZOR-01 | Observatory: tahmin eksik | Elle doğrulanmalı |
| ZOR-02 | Council table: soru cevaplı, Jean cevabı eksik | Sürüm farkı |
| ZOR-03 | Council table: Jean cevabı seçili, soru eksik | Sürüm farkı |
| ZOR-04 | Council table: ikisi de seçili | Sürüm farkı |
| ZOR-05 | Council table: Bölüm III ve IV'te sadece soru | Elle doğrulanmalı |
| ZOR-06 | Vault (olaylı çeyrek): amaç seçili, olay eksik | Sürüm farkı |
| ZOR-07 | Vault (olaylı çeyrek): olay seçili, amaç eksik | Sürüm farkı |
| ZOR-08 | Vault (olaylı çeyrek): ikisi de seçili | Sürüm farkı |
| ZOR-09 | Vault (olaysız çeyrek): sadece amaç | Elle doğrulanmalı |
| ZOR-10 | Vault: hepsi seçili ama risk onaylanmamış | Elle doğrulanmalı |
| ZOR-11 | Bölüm IV Para Politikası Masası: ne zorunlu | Elle doğrulanmalı |
| ZOR-12 | Bölüm IV Maliye Masası: olay ve amaç zorunlu | Otomatik kapsam var |
| ZOR-13 | Bölüm IV Ç3 swap hattı kısıtlı | Sürüm farkı |
| ZOR-14 | Printing press: açıklama zorunlu | Otomatik kapsam var |
| ZOR-15 | Seçimler her çeyrek sıfırlanır | Elle doğrulanmalı |
| ZOR-16 | Geri ve ileri gitmek seçimleri korur | Elle doğrulanmalı |
| ZOR-17 | Zorunlu seçimi olmayan sayfalar | Elle doğrulanmalı |
| DEG-01 | Değerlendirme tüm cevapları ister | Sürüm farkı |
| DEG-02 | Değerlendirme soruları soru bankasından çoktan seçmeli | Sürüm farkı |
| DEG-03 | Geçme kuralı | Otomatik kapsam var |
| DEG-04 | Değerlendirme yüzdesi 0–100 arasında | Otomatik kapsam var |
| DEG-05 | Yıldız puanı | Otomatik kapsam var |
| DEG-06 | Yıllık rapor içeriği | Otomatik kapsam var |
| DEG-07 | Değerlendirmeyi yeniden alma | Elle doğrulanmalı |
| DEG-08 | Bölümü yeniden oynama | Elle doğrulanmalı |
| KAY-01 | Adımlar arasında otomatik kayıt | Otomatik kapsam var |
| KAY-02 | Depolama engelli | Elle doğrulanmalı |
| KAY-03 | Eski kayıt uyumluluğu | Otomatik kapsam var |
| KAY-04 | Bulut kayıtları (Firebase ayarlıysa) | Elle doğrulanmalı |
| ARY-01 | Yolculuk şeridi görselleri | Elle doğrulanmalı |
| ARY-02 | Portreli konuşma kartları | Elle doğrulanmalı |
| ARY-03 | Bölüm renk temaları | Elle doğrulanmalı |
| ARY-04 | Üst çubuk simgeleri | Elle doğrulanmalı |
| ARY-05 | Risk kutularında uyarı simgesi | Elle doğrulanmalı |
| ARY-06 | Ledger paneli değerleri | Elle doğrulanmalı |
| ARY-07 | Bozuk görsel veya taşan yazı yok | Elle doğrulanmalı |
| ARY-08 | Bölüm sahne çizimi | Elle doğrulanmalı |
| SES-01 | Ses aç/kapa | Otomatik kapsam var |
| SES-02 | Müzik aç/kapa | Otomatik kapsam var |
| SES-03 | Arayüz ses efektleri | Otomatik kapsam var |
| SES-04 | Gazetenin düşerek gelmesi | Elle doğrulanmalı |
| SES-05 | Sayıların artarak gelmesi | Elle doğrulanmalı |
| SES-06 | Hareketi azalt ayarına uyulur | Elle doğrulanmalı |
| RES-01 | Masaüstü 1920×1080 | Elle doğrulanmalı |
| RES-02 | Dizüstü 1366×768 | Elle doğrulanmalı |
| RES-03 | Dar pencere ≤1080 piksel | Elle doğrulanmalı |
| RES-04 | Tarayıcı yakınlaştırma %150 | Elle doğrulanmalı |
| RES-05 | Farklı tarayıcılar | Elle doğrulanmalı |
| RES-06 | Performans | Elle doğrulanmalı |
| ERS-01 | Sadece klavyeyle oynama | Elle doğrulanmalı |
| ERS-02 | Ekran okuyucu etiketleri | Elle doğrulanmalı |
| ERS-03 | Renk kontrastı | Elle doğrulanmalı |
