# Kayıp Şehir

Üç boyutlu hikâye oyunu. Amari, çölün ortasındaki kayıp şehir Zerzura'da annesini ve babasını arıyor. Türkçe ve İngilizce.

| Klasör | İçinde ne var |
|---|---|
| `web/` | Oyunun tarayıcı sürümü ve asıl oyun mantığı |
| `godot/` | Windows sürümü (Godot 4.8): görüntü, ses ve menü `kod/` içinde |
| `godot/beyin/` | Web mantığını Godot'a bağlayan bölüm; yeni parçalar `ek/` içinde |
| `araclar/` | Model yapma, görüntü alma, sınama ve paketleme betikleri |

## Çalıştırma
1. `cd godot/beyin && npm install`
2. `python3 hazirla.py` (`web/` kaynağından `js/`, `vendor/`, `index.html` ve `veri/` dosyalarını üretir)
3. `godot/` klasörünü Godot 4.8 ile aç. Godot ilk açılışta görselleri ve sesleri kendisi içe aktarır.

4K kaplamalar (`godot/doku4/`) depoda yok; `araclar/kaplama/` betikleri Poly Haven asıllarından yeniden üretir. Ayrı `sinema.pck` dosyasına `araclar/paket/sinema.gd` ile konur, oyunun exe'sinin yanında durunca açılır. Yoksa oyun 2K kaplamalarla çalışır.

`araclar/` içindeki betikler hazırlandıkları bilgisayarın geçici klasör yollarını kullanır; başka yerde çalıştırmadan önce baştaki `S=` yolunu değiştir.

Kullanılan açık kaynaklar ve lisansları: `LISANSLAR.txt`.
