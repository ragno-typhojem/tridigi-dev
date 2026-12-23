> Archived 0.4.0 notes. See [current release](../README.md) for updated rules.

# Macrodemy 0.4.0 • Ekip kontrol raporu

## Uygulanan kararlar

- Çalışan prototipte I, III ve IV bağımsız açılır. Çeyrekler birbirini etkiler. Altı bölümlük ilerleme tam sürüme aittir.
- Arayüzde başlatma ve bölüm seçimi birlikte. Prolog ve görev mektubu ayrı. Diagnostic ve Council Hearing yok. Chapter Review korunuyor.
- Son Chapter I senaryosuna göre Jean ikinci çeyrekten itibaren karar masasında konuşur. İkinci çeyrekte harcama tavsiyesi isteğe bağlıdır. Üçüncü çeyrekte destek önerisi Jean’e verilen cevapla belirlenir. Onay 40 altındaysa fiyat tavanı seçilir.
- III. bölümde üçüncü çeyrek bütçe kararı var. IV. bölümde swap hattı ikinci çeyrekte koordinasyon gerektirir. Ayrı bir ilişki puanı yoktur.
- Tahminde üç yön önce kaydedilir. Sayısal Q4 tahmin sürgüsü kaldırıldı. Karar ve basın açıklamasının ardından gerçekleşen çeyrek açıklanır. Ek rapor tahmini karar ile basın arasına konmadı.
- Soru bankası 1.1 ve güncel bölüm JSON’ları kullanılır. Bölüm sonu 18, 13 ve 10 soru vardır. Beş soruluk eski taslak kullanılmaz. Yeniden denemede aynı bankanın sırası değişir. Yazılı açıklamaları otomatik puanlamıyoruz. 38 alıştırmanın bir kısmı koşula bağlıdır. E6 için raporda alternatif Q4 karşılaştırması vardır. Tam öğretmen rubriğinin yerine geçmez.
- Ses efektleri ve fon müziği ayrı ayarlanır. Hareket azaltma ayarı cihazdan okunur. Müzik kullanıcı etkileşimiyle başlar.

## Motor ve sayılar

Diğer harcamalar referans girdilerine göre 2,4 / 1,5 / 3,5. Sonraki dört çeyrekte faiz sabit tutulur. Reel kur gecikmesi Python v0.2 ile aynı üç çeyrek olarak alındı. Yabancı faiz, risk, arz ve talep şokları dışarıdan verilebilir. Parasal işlem ve zorunlu karşılık katsayıları belgede kesinleşmediği için geçici olarak 0,125 ve 0,15 kullanılıyor. Fonlama farkı en fazla bir puan.

Bölüm puanı ana hedefte Q4 ve Q8 ilerlemesini 35/25 ağırlığıyla birleştirir. MSI ve öğrenme göstergesi ayrı. Geçme koşulu puan ≥60 ve değerlendirme ≥%70. Görev sonucu ve puan ayrı gösterilir. Karara bağlanmamış 59 puan tavanı, %6,6 işsizlik ve negatif tahmini enflasyon yasağı varsayılan oyunda kapalı. Kaynakta balanceProposal deneme anahtarı var. Varsayılan III. bölüm enflasyon tavanı %7, IV. bölüm rezerv hedefi dört ay ve işlem tabanı üç ay.

## Doğrulama

npm run check komutu çıktı üretir, üç bölümün 12 çeyreğini çalıştırır, soru tiplerini, eski kayıt dönüşümünü, rol sınırlarını, faiz ve likidite araçlarını, ses zamanlamasını ve Python karşılaştırmasını sınar. Arayüz testleri Node üzerinde tarayıcı taklidiyle çalışır.

- 11 laboratuvar koşusunda 1.691 / 1.691 değer 0,01 toleransı içinde.
- Eşit ekonomik girdilerle 21 stratejinin 20’si tam eşleşiyor. 3.192 değerin 3.092’si tolerans içinde. Tek ayrışma ilk adımda harcamayı 4 puan artıran Python örneği. Oyunun 2 puan sınırı bunu engeller. Bu karşılaştırmada senaryo diyalogları devre dışı, referansın politika mesajları kullanılır.
- Ekibin eski web testini de ayrı koştuk. tests/reference/adapted.cjs yalnızca güncel bölüm verileri için uyarlanmıştır. web_results.json ham çıktıdır. 102 adlandırılmış sonuçtan 60 geçer, 14 kalır, 2 kısmidir, 9 çalıştırılamaz, 11 uygulanamaz, 6 bekler. Bu sonuçları güncel testlerin yerine kullanmayın. Eski test puanı kendi formülüyle hesaplıyor ve yeni senaryo girdilerini kullanmıyor.
- F01 ve S01 nötr senaryoda %5 dış faiz kullanıyor. Güncel test %3,5 nötr girdiyi 40 çeyrek doğruluyor. V05 eski ithalat varsayımını kullanıyor. Güncel test gerçek alt sınırı ve FX_FLOOR kodunu sınar. L01 için iki büyüme oranı sonuç ekranında gösterilir.
- C13 ve C35 strateji hedefleri, R01 ve L02–L05 ekonomi modeli beklentileri ekip incelemesinde kalıyor. S06 eski puan formülü. TS01 ve TS02 eski senaryo eşlemesinin sonuçlarıdır. Ham oyun senaryolarının referansla tümüyle aynı olduğu iddia edilmez.
- Gerçek öğrenci denemeleri, farklı tarayıcılar, fiziksel ses düzeyi, ekran okuyucu ve canlı Firebase hesabı doğrulanmadı. functional-review.md elle kontrol listesi içerir.

Eski testi yeniden üretmek için proje kökünde şu komutu çalıştırın.

    node tests/reference/adapted.cjs . tests/reference tests/reference/ref_lab.json
