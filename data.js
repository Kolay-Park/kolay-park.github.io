// Kolay Park: araç ölçüleri, hareket hesabı ve dört park türünün adımları.
// Koordinatlar metre; x sağa, y aşağı. Aracın konumu arka aks ortasıdır (x, y, th).
// th: aracın baktığı yön (radyan), yön vektörü (cos th, sin th). th = -90° yukarı bakar.
// steer: +1 tam sağa, -1 tam sola, 0 düz. d: + ileri, - geri (metre).
(function (root) {
  const CAR = { WB: 2.65, RO: 0.9, FO: 3.5, HW: 0.9, R: 4.6 };
  const D = Math.PI / 180, UP = -90 * D, LEFT = 180 * D, RIGHT = 0;

  function move(p, s, d) {
    if (Math.abs(s) < 1e-9 || d === 0) return { x: p.x + d * Math.cos(p.th), y: p.y + d * Math.sin(p.th), th: p.th };
    const k = s / CAR.R, th2 = p.th + k * d;
    return { x: p.x + (Math.sin(th2) - Math.sin(p.th)) / k, y: p.y - (Math.cos(th2) - Math.cos(p.th)) / k, th: th2 };
  }
  const arc = (s, deg, dir) => ({ s, d: dir * CAR.R / Math.abs(s) * deg * D });
  const center = p => ({ x: p.x + 1.3 * Math.cos(p.th), y: p.y + 1.3 * Math.sin(p.th) });

  // ---------- 1) Paralel park ----------
  // kaldırım x=9; araç kaldırımdan 25 cm içeride, öndeki araçla yan aralık 80 cm.
  const PX = 7.85, PA = 40, PL = 0.70;
  const parallel = {
    id: 'paralel', name: 'Paralel park', short: 'Yol kenarına, iki aracın arasına geri geri', level: 'Zor', icon: 'paralel',
    view: [-1, -6, 13, 19.5],
    scene: { type: 'street', curb: 9, lane: 1.6 },
    parked: [
      { x: PX, y: -0.25, th: UP, c: 1 },               // öndeki araç (arka tamponu y=0.65)
      { x: PX, y: 11.45, th: UP, c: 2 }                // arkadaki araç (ön tamponu y=7.95)
    ],
    start: { x: 5.25, y: 5.0, th: UP },
    steps: [
      { title: 'Yer seç ve yanaş', gear: 'D', steer: 0, segs: [{ s: 0, d: 5.25 }],
        text: 'Yerin, aracının boyundan en az 1,5–2 metre uzun olmalı. Sağa sinyal ver. Öndeki aracın yanına, arada yaklaşık 80 cm (yarım kapı açıklığı) kalacak şekilde paralel gel. İki aracın arka tamponları aynı hizadayken dur.',
        mirror: 'İç dikiz aynasıyla arkayı kontrol et. Arkandan gelen araç varsa önce onun geçmesini bekle.',
        warn: 'Öndeki araca çok yakın durursan dönüş için yer kalmaz; çok uzak durursan araç park yerine sığmaz.',
        marks: [{ t: 'line', a: [4.2, 0.65], b: [8.9, 0.65], label: 'tamponlar aynı hizada' }] },
      { title: 'Biraz geri gel, tam sağa kır', gear: 'R', steer: 1, segs: [{ s: 0, d: -0.25 }, { s: 1, d: 0 }],
        text: 'Frene basılıyken vitesi R\'ye al. Freni yavaşça gevşet, araç kendiliğinden kayar; gaza basma. Arka tamponun öndeki aracın arka tamponunu 20–30 cm geçince dur ve direksiyonu sonuna kadar sağa çevir.',
        mirror: 'Omzunun üstünden ve sağ aynadan arkayı kontrol et. Sağ aynayı biraz aşağı eğersen kaldırımı daha rahat görürsün.',
        warn: 'Geri manevrada hız hep yürüme hızının altında olmalı. Otomatik vitesli araçta gaza basmana gerek yok.',
        marks: [{ t: 'line', a: [4.2, 0.65], b: [8.9, 0.65], label: '20–30 cm geç' }] },
      { title: 'Tam sağa kırılı geri git', gear: 'R', steer: 1, segs: [arc(1, PA, -1)],
        text: 'Direksiyon tam sağdayken yavaşça geri kay. Aracın arkası park yerine girer. Araç kaldırımla yaklaşık 40–45 derece açı yapınca dur.',
        mirror: 'Sol dış aynada arkadaki aracın ön tamponunun tamamı görünmeye başlayınca açı doğru demektir.',
        warn: 'Bu sırada aracın önü sola, yola doğru açılır. Sol taraftan gelen araç olup olmadığına bak.',
        marks: [{ t: 'dot', p: [6.95, 7.95], label: 'arkadaki aracın köşesi' }] },
      { title: 'Direksiyonu düzelt, düz geri gel', gear: 'R', steer: 0, segs: [{ s: 0, d: 0 }, { s: 0, d: -PL }],
        text: 'Durunca direksiyonu düz konuma getir (genelde 1,5 tur sola). Düz olarak yarım metre kadar geri gel. Sağ arka köşen kaldırıma yaklaşık 1 metre kalınca dur.',
        mirror: 'Sağ aynada kaldırımı takip et. Aracının arka köşesi ile kaldırım arasında yaklaşık 1 metre kalınca sonraki adıma geç.',
        warn: 'Düz geri gelirken açını koru. Direksiyonu tam düzeltmezsen araç ya kaldırıma ya da yola doğru kayar.',
        marks: [{ t: 'line', a: [9, 2.6], b: [9, 5.2], label: 'kaldırım' }] },
      { title: 'Tam sola kır, geri git', gear: 'R', steer: -1, segs: [{ s: -1, d: 0 }, arc(-1, PA, -1)],
        text: 'Direksiyonu sonuna kadar sola çevir ve yavaşça geri kay. Aracın önü park yerine girer, araç kaldırıma paralel hale gelir. Arkadaki araca yaklaşınca dur.',
        mirror: 'Sağ aynada kaldırım aracına paralel görününce dur. İç aynadan ve geri kameradan arkadaki aracın tamponunu kontrol et.',
        warn: 'Sağ ön köşen öndeki aracın arka köşesine çok yaklaşır. Sola kırmayı erken yaparsan sürtersin; geç yaparsan sağ arka tekerlek kaldırıma çarpar.',
        marks: [{ t: 'dot', p: [6.95, 0.65], label: 'dikkat: köşe' }] },
      { title: 'Öne çık, ortala', gear: 'D', steer: 0, segs: [{ s: 0, d: 0 }, { s: 0, d: 0.9 }],
        text: 'Frene basıp vitesi D\'ye al. Direksiyonu düz konuma getir. Freni gevşetip yavaşça öne kay. Önde ve arkada eşit boşluk kalınca dur.',
        mirror: 'Kaldırımla arandaki mesafe 20–30 cm olmalı. Sağ aynadan kontrol et.',
        warn: 'Ön ve arka araçların çıkabilmesi için iki tarafta da en az yarım metre boşluk bırak.',
        marks: [] },
      { title: 'Park et', gear: 'P', steer: 0, segs: [],
        text: 'Frene basılıyken vitesi P\'ye al, el frenini çek, motoru durdur. Kapıyı açmadan önce sol aynadan arkadan gelen araç ya da bisiklet olup olmadığına bak.',
        mirror: 'Kapıyı sağ elinle açarsan vücudun döner ve arkayı daha kolay görürsün.',
        warn: 'Tekerlekleri düz bırak. Yokuşta park ediyorsan tekerlekleri kaldırıma doğru çevir.',
        marks: [] }
    ],
    mistakes: [
      ['Yer yeterli değilken denemek', 'Yerin, aracının boyundan en az 1,5–2 metre uzun olmalı. Yeni başlıyorsan daha geniş yerlerle başla.'],
      ['Öndeki araca çok uzak ya da çok yakın durmak', 'Arada yaklaşık 80 cm olmalı. Fazlası aracını yolda bırakır, azı köşeleri sürtmene yol açar.'],
      ['Direksiyonu erken ya da geç kırmak', 'Erken kırarsan arka tekerlek kaldırıma çıkar. Geç kırarsan araç park yerine uzak kalır. Arka tamponunun, öndeki aracın tamponunu 20–30 cm geçtiği anı bekle.'],
      ['Sola kırmayı erken yapmak', 'Sağ ön köşen öndeki araca sürtünür. Önce ön tamponun öndeki aracın arka tamponunu geçmeli.'],
      ['Hızlı geri gitmek', 'Otomatik vitesli araçta gaza basmadan, freni hafifçe gevşeterek kaymak yeterlidir. Yavaş gidersen düzeltecek zamanın olur.'],
      ['Sadece kameraya ya da sensöre güvenmek', 'Kamera köşeleri ve kaldırımı her zaman göstermez. Aynalara ve omzunun üstünden arkaya da bak.'],
      ['Olmayınca panik yapmak', 'Olmadıysa öne çık, yeniden başla. Deneyimli sürücüler de ikinci denemeye ihtiyaç duyar.']
    ]
  };

  // ---------- 2) Geri geri dik park ----------
  // park yerleri x 6..11 (2,5 m genişlik), hedef yer y=-1.25..1.25, araç sola bakar.
  const RX = 3.2;
  const lot = { type: 'lot', aisle: [0, 6], depth: 5, width: 2.5, wall: 11, rows: [-3, 3] };
  const reversePerp = {
    id: 'geri-dik', name: 'Geri geri dik park', short: 'Otopark çizgileri arasına geri girerek', level: 'Orta', icon: 'geri',
    view: [-1.5, -9.5, 13, 19.5],
    scene: lot,
    parked: [
      { x: 9.8, y: -2.5, th: LEFT, c: 1 }, { x: 9.8, y: 2.5, th: LEFT, c: 2 }, { x: 9.8, y: 7.5, th: LEFT, c: 3 },
      { x: 9.8, y: -7.5, th: LEFT, c: 2 },
      { x: -3.8, y: -5, th: RIGHT, c: 3 }, { x: -3.8, y: 0, th: RIGHT, c: 1 }, { x: -3.8, y: 5, th: RIGHT, c: 2 }
    ],
    target: { y0: -1.25, y1: 1.25 },
    start: { x: RX, y: 2.0, th: UP },
    steps: [
      { title: 'Yaklaş ve hedefi geç', gear: 'D', steer: 0, segs: [{ s: 0, d: 6.6 }],
        text: 'Sağa sinyal ver. Park yerlerinin başından yaklaşık 1,5–2 metre uzakta, yavaşça ilerle. Hedef yerini geç. Arka tamponun, hedeften sonraki ikinci çizgi hizasına (bir park yeri kadar ileriye) gelince dur.',
        mirror: 'Sağ aynada hedef yerin çizgilerini say: önce yakın çizgi, sonra uzak çizgi, sonra bir sonraki çizgi.',
        warn: 'Park yerlerine çok yakın ilerlersen dönmek için yer kalmaz. Arkandan gelen araç varsa sinyalle niyetini göster.',
        marks: [{ t: 'line', a: [6, -3.75], b: [11, -3.75], label: 'arka tampon bu hizada' }, { t: 'zone' }] },
      { title: 'R\'ye al, tam sağa kır', gear: 'R', steer: 1, segs: [{ s: 1, d: 0 }],
        text: 'Frene basılıyken vitesi R\'ye al. Direksiyonu sonuna kadar sağa çevir. Başlamadan önce etrafına bak: arkadan ya da yandan yaya veya araç gelmesin.',
        mirror: 'Önce sol omzunun üstünden, sonra sağ omzunun üstünden arkaya bak. Sonra aynalara geç.',
        warn: 'Otoparkta yayalar araçların arasından aniden çıkabilir. Çok yavaş başla.',
        marks: [] },
      { title: 'Tam sağa kırılı geri git', gear: 'R', steer: 1, segs: [arc(1, 90, -1)],
        text: 'Freni yavaşça gevşet. Araç geriye kayarken arkası park yerine döner. Araç park yerine paralel olunca dur.',
        mirror: 'Sağ aynada yandaki aracın köşesini izle, arada en az 30 cm kalsın. Sol aynada hedef yerin sol çizgisi görününce, iki aynada da çizgiler aracına paralel olunca dur.',
        warn: 'Aracın önü sola, koridora doğru geniş savrulur. Karşı sıradaki araçlara dikkat et.',
        marks: [{ t: 'dot', p: [6.3, -1.6], label: 'yandaki aracın köşesi' }] },
      { title: 'Düzelt, düz geri gel', gear: 'R', steer: 0, segs: [{ s: 0, d: 0 }, { s: 0, d: -2.0 }],
        text: 'Direksiyonu düz konuma getir. Düz olarak geri gel. Arka tekerlekler stopere değince ya da arka tampon duvara yaklaşık 30 cm kalınca dur.',
        mirror: 'İki aynada da çizgiler aracına eşit uzaklıkta görünmeli. Bir taraf yakınsa, biraz öne çıkıp direksiyonu o tarafa az çevirerek düzelt.',
        warn: 'Geri kamera ve park sensörü yardımcıdır, ama duvarı ve direği son anda gösterebilir. Çok yavaş git.',
        marks: [{ t: 'line', a: [11, -1.25], b: [11, 1.25], label: 'duvar / stoper' }] },
      { title: 'Park et', gear: 'P', steer: 0, segs: [],
        text: 'Vitesi P\'ye al, el frenini çek. Aracının çizgilerin tam ortasında olup olmadığına bak. Yanındaki araçların kapılarını açabilmesi gerekir.',
        mirror: 'Geri park etmenin avantajı: çıkarken koridoru önden görerek rahatça çıkarsın.',
        warn: 'Kapını açarken yandaki araca çarpmamak için kapıyı tutarak yavaşça aç.',
        marks: [] }
    ],
    mistakes: [
      ['Hedefi yeterince geçmeden kırmak', 'Sağ arka köşen yandaki araca sürtünür. Arka tamponun hedeften sonraki ikinci çizgiye gelene kadar ilerle.'],
      ['Park yerlerine çok yakın ilerlemek', 'Dönüş açısı yetmez, araç yere giremez. Park yerlerinin başından 1,5–2 m uzakta ilerle.'],
      ['Düzeltmeyi geç yapmak', 'Araç fazla döner ve yamuk kalır. Aynalarda çizgiler paralel görününce direksiyonu hemen düzelt.'],
      ['Önün savrulduğunu unutmak', 'Geri dönerken aracın önü koridora doğru açılır. Karşı taraftaki araçlara ve yayalara dikkat et.'],
      ['Eğri kalınca zorlamak', 'Eğri kaldıysan biraz öne çık, direksiyonu az çevirerek tekrar geri gel. Birkaç küçük düzeltme normaldir.'],
      ['Sadece geri kameraya bakmak', 'Kamera yanları göstermez. Aynaları ve omzunun üstünü de kullan.']
    ]
  };

  // ---------- 3) İleri dik park ----------
  const FX = 1.8, FYS = 2.18;
  const forwardPerp = {
    id: 'ileri-dik', name: 'İleri dik park', short: 'Otopark çizgileri arasına önden girerek', level: 'Kolay', icon: 'ileri',
    view: [-1.5, -9.5, 13, 19.5],
    scene: lot,
    parked: [
      { x: 7.2, y: -2.5, th: RIGHT, c: 2 }, { x: 7.2, y: 2.5, th: RIGHT, c: 1 }, { x: 7.2, y: -7.5, th: RIGHT, c: 3 },
      { x: 7.2, y: 7.5, th: RIGHT, c: 1 },
      { x: -3.8, y: -5, th: RIGHT, c: 1 }, { x: -3.8, y: 0, th: RIGHT, c: 2 }, { x: -3.8, y: 5, th: RIGHT, c: 3 }
    ],
    target: { y0: -1.25, y1: 1.25 },
    start: { x: FX, y: 8.0, th: UP },
    steps: [
      { title: 'Geniş açıdan yaklaş', gear: 'D', steer: 0, segs: [{ s: 0, d: 8.0 - FYS }],
        text: 'Sağa sinyal ver. Koridorun karşı tarafına (sola) yakın, yavaşça ilerle. Böylece dönmek için geniş yerin olur. Ön tamponun hedef yerin uzak çizgisi hizasına gelince direksiyonu çevirmeye hazırlan.',
        mirror: 'Bu anda sağ aynan hedef park yerinin ortası hizasındadır. Sağ aynada hedef yerin iki çizgisini de görebilmelisin.',
        warn: 'Park yerlerine yakın ilerleyip erken dönersen sağ arka çamurluğun yandaki araca sürtünür.',
        marks: [{ t: 'line', a: [6, -1.25], b: [11, -1.25], label: 'ön tampon bu hizada' }, { t: 'zone' }] },
      { title: 'Tam sağa kır, yavaşça gir', gear: 'D', steer: 1, segs: [{ s: 1, d: 0 }, arc(1, 40, 1)],
        text: 'Direksiyonu sonuna kadar sağa çevir ve yavaşça ilerle. Aracın önü park yerine yönelir.',
        mirror: 'Sağ aynada yandaki aracın (sağ alttaki) köşesini izle. Arka tekerlekler ön tekerleklerden daha içeriden döner.',
        warn: 'Sağ arka köşen yandaki araca 30 cm\'den fazla yaklaşırsa dur. Sonraki adımda geri gelip düzelteceksin.',
        marks: [{ t: 'dot', p: [6.3, 1.6], label: 'yandaki aracın köşesi' }] },
      { title: 'Gerekirse geri gelip düzelt', gear: 'R', steer: -1, segs: [{ s: -1, d: 0 }, arc(-1, 25, -1)],
        text: 'Dar bir koridorda tek seferde girmek çoğu zaman mümkün değildir. Frene basıp R\'ye al. Direksiyonu tam sola çevir ve 1–2 metre geri gel. Araç park yerine daha da döner, yandaki araçtan uzaklaşır.',
        mirror: 'Geri gelirken arkadan koridordan araç ya da yaya gelmediğinden emin ol.',
        warn: 'Bu küçük düzeltme hata değildir; deneyimli sürücüler de yapar. Zorlayıp sürtmekten çok daha iyidir.',
        marks: [] },
      { title: 'Tekrar sağa kır, ilerle', gear: 'D', steer: 1, segs: [{ s: 1, d: 0 }, arc(1, 25, 1)],
        text: 'Vitesi D\'ye al. Direksiyonu yine tam sağa çevir ve yavaşça ilerle. Araç park yerine dümdüz bakana kadar devam et.',
        mirror: 'İki aynada da çizgiler aracına eşit uzaklıkta görününce araç düzelmiş demektir.',
        warn: 'Sol ön köşen hedef yerin üstteki aracına yaklaşabilir. Gerekirse dur ve kontrol et.',
        marks: [] },
      { title: 'Düzelt, düz ilerle', gear: 'D', steer: 0, segs: [{ s: 0, d: 0 }, { s: 0, d: 3.96 }],
        text: 'Direksiyonu düz konuma getir. Düz olarak ilerle. Ön tekerlekler stopere değince ya da ön tampon duvara yaklaşık 30 cm kalınca dur.',
        mirror: 'Ön tamponun önünü göremezsin. Duvar ya da kaldırım kaputun altında kaybolunca biraz daha yer kalmıştır; çok yavaş git.',
        warn: 'Önde başka araç ya da yürüyüş yolu varsa tampon dışarı taşmasın.',
        marks: [{ t: 'line', a: [11, -1.25], b: [11, 1.25], label: 'duvar / stoper' }] },
      { title: 'Park et', gear: 'P', steer: 0, segs: [],
        text: 'Vitesi P\'ye al, el frenini çek. Çizgilerin ortasında olup olmadığına bak. Çıkarken geri geri çıkacağını unutma; çıkarken koridoru çok dikkatli kontrol et.',
        mirror: 'Geri çıkarken önce iki omzunun üstünden bak, sonra yavaşça çık.',
        warn: 'Yanındaki araçların kapılarını açabilecekleri kadar boşluk bırak.',
        marks: [] }
    ],
    mistakes: [
      ['Park yerlerine yakın ilerleyip erken dönmek', 'Arka tekerlekler ön tekerleklerden daha içeriden döner. Sağ arka köşen yandaki araca sürtünür.'],
      ['Düzeltme yapmaktan çekinmek', 'Sığmıyorsan dur, biraz geri gel ve yeniden gir. Zorlamak sürtmeye yol açar.'],
      ['Çok ileri gitmek', 'Ön tamponunu göremezsin. Stopere ya da kaldırıma çarpmamak için son metrede çok yavaş git.'],
      ['Eğri kalmak', 'Aynalarda çizgilere bak. Eğriysen biraz geri gelip düzelt.'],
      ['Geri çıkarken acele etmek', 'Önden girdiysen geri çıkarken koridoru tam göremezsin. Çok yavaş çık, gerekirse kornayla haber ver.']
    ]
  };

  // ---------- 4) Açılı (verev) park ----------
  const AP = { x: 7.68, y: 0, th: -45 * D }, pitch = 2.5 / Math.sin(45 * D);
  const AXS = 3.0, AYS = 6.59;
  const angled = {
    id: 'acili', name: 'Açılı (verev) park', short: '45 derece eğik park yerlerine önden', level: 'Kolay', icon: 'acili',
    view: [-1.5, -9, 13, 19.5],
    scene: { type: 'angled', aisle: [0, 6], back: 11, pitch, center: { x: 8.6, y: -0.92 } },
    parked: [
      { x: AP.x, y: -pitch, th: AP.th, c: 1 }, { x: AP.x, y: pitch, th: AP.th, c: 3 }, { x: AP.x, y: -2 * pitch, th: AP.th, c: 2 }
    ],
    start: { x: AXS, y: 10.0, th: UP },
    steps: [
      { title: 'Doğru yönden yaklaş', gear: 'D', steer: 0, segs: [{ s: 0, d: 10.0 - AYS }],
        text: 'Açılı park yerleri genellikle tek yönlü koridorlardadır; çizgilerin eğimi gidiş yönünü gösterir. Sağa sinyal ver. Park yerlerinin başından yaklaşık 2 metre uzakta yavaşça ilerle.',
        mirror: 'Sağ aynada hedef yerin yakın çizgisini izle. Ön tamponun bu çizginin başlangıcını geçince dönmeye başla.',
        warn: 'Ters yönden açılı park yerine girmeye çalışma; araç sığmaz ve koridoru kapatırsın.',
        marks: [{ t: 'dot', p: [6, 3.45], label: 'yakın çizginin başı' }, { t: 'zone' }] },
      { title: 'Tam sağa kır, yönel', gear: 'D', steer: 1, segs: [{ s: 1, d: 0 }, arc(1, 45, 1)],
        text: 'Direksiyonu sonuna kadar sağa çevir ve yavaşça ilerle. Araç çizgilerle aynı açıya gelince direksiyonu düzeltmeye başla.',
        mirror: 'Sağ aynada yandaki aracın köşesini izle. Arka tekerlekler içeriden döner.',
        warn: 'Erken dönersen sağ arka çamurluğun yandaki araca sürtünür. Geç dönersen çizgiye basarsın.',
        marks: [{ t: 'dot', p: [6.4, 3.54], label: 'yandaki aracın köşesi' }] },
      { title: 'Düzelt, düz ilerle', gear: 'D', steer: 0, segs: [{ s: 0, d: 0 }, { s: 0, d: 4.71 }],
        text: 'Direksiyonu düz konuma getir ve düz olarak ilerle. Ön tekerlekler stopere değince ya da ön tampon sona yaklaşık 30 cm kalınca dur.',
        mirror: 'İki aynada da çizgiler aracına eşit uzaklıkta görünmeli.',
        warn: 'Ön tamponun önünü göremezsin; son metrede çok yavaş git.',
        marks: [] },
      { title: 'Park et', gear: 'P', steer: 0, segs: [],
        text: 'Vitesi P\'ye al, el frenini çek. Çıkarken geri geri çıkacaksın: arka taraf koridora açılı olduğu için koridoru görmek daha kolaydır, yine de çok yavaş çık.',
        mirror: 'Geri çıkarken direksiyonu sola çevirerek aracın arkasını gidiş yönünün tersine değil, koridora doğru çıkar.',
        warn: 'Yanındaki araçların kapılarını açabilecekleri kadar boşluk bırak.',
        marks: [] }
    ],
    mistakes: [
      ['Ters yönden girmeye çalışmak', 'Açılı yerlere yalnızca çizgilerin eğimine uygun yönden girilir.'],
      ['Erken dönmek', 'Sağ arka çamurluk yandaki araca sürtünür. Ön tampon yakın çizginin başını geçmeden dönme.'],
      ['Geç dönmek', 'Araç çizgiye basar ya da üstteki park yerine taşar. Gerekirse biraz geri gelip düzelt.'],
      ['Eğri kalmak', 'Aynalarda çizgilerin aracına paralel görünmesi gerekir.'],
      ['Geri çıkarken acele etmek', 'Koridordaki araçlara yol ver, çok yavaş çık.']
    ]
  };

  const PARKS = [parallel, reversePerp, forwardPerp, angled];

  // Her adımın başlangıç konumu ve direksiyonu.
  for (const m of PARKS) {
    let p = { ...m.start }, s = 0;
    m.steps.forEach(st => {
      st.p0 = { ...p }; st.s0 = s;
      for (const g of st.segs) { s = g.s; p = move(p, g.s, g.d); }
      if (st.segs.length === 0) s = st.steer;
      st.p1 = { ...p }; st.s1 = s;
    });
    m.final = { ...p };
  }

  const API = { CAR, D, move, center, PARKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.KP = API;
})(this);
