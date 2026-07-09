# Audio Output Switcher (GNOME Shell Eklentisi)

🌍 [English README](README.md)

Klavye kısayoluyla (varsayılan **`Super + Alt + O`**) ekranın ortasında,
**Super+Space klavye değiştirici gibi** bir seçici açar. Kısayoldaki değiştirici
tuşları (`Super+Alt`) basılı tutulurken kısayola tekrar basmak (veya ok tuşları)
cihazlar arasında gezinir; **tuşları bırakınca** seçili cihaz varsayılan ses
çıkışı yapılır. **Panelde ikon yoktur.**

GNOME Shell **42 / 43 / 44** (Ubuntu 22.04 dâhil) için.

## Ekran görüntüleri

Switcher, kısayolla açıldığında:

![Audio Output Switcher — switcher](screenshot/screenshot.png)

Ayarlar (kısayolu değiştir):

![Audio Output Switcher — ayarlar](screenshot/screenshot-2.png)

## Kullanım

- `Super + Alt + O` → seçici açılır, otomatik olarak **bir sonraki** cihaz seçili gelir.
- Tuşları hemen bırak → o cihaza geçer (iki cihaz arasında hızlı geçiş).
- Basılı tutup tekrar bas / ok tuşları → cihazlar arasında gez.
- **Esc** → hiçbir şey değiştirmeden iptal. Dışarı tıklama da kapatır.

## Neden güvenli / kilitlenmez

GNOME'un **Alt+Tab / Super+Space ile aynı** `SwitcherPopup` mekanizmasını kullanır.
Kendi tam ekran modal penceresini oluşturmaz. Esc iptal eder, değiştirici bırakılınca
seçer, girdi kilidi (grab) alınamazsa güvenle geri döner — ekranı kilitleyemez.

Cihaz listesi GNOME **Ses Ayarları ile birebir aynı**: `output-added` /
`output-removed` ile takip edilen *kullanılabilir* çıkış cihazları
(`Gvc.MixerUIDevice`). Kablosu takılı olmayan HDMI/DP çıkışları listede görünmez.

## Diller

Arayüz gettext ile çevrilebilir. Gömülü diller: **İngilizce** (kaynak),
**Türkçe** (`tr`). Yeni dil eklemek için `po/audio-output-switcher.pot` dosyasını
`po/<dil>.po` olarak çevirip
`locale/<dil>/LC_MESSAGES/audio-output-switcher.mo` olarak derleyin.

## Kurulum

```bash
cd /YOL/audio-output-switcher
chmod +x install.sh uninstall.sh
sh install.sh        # veya ./install.sh
```

`install.sh` önce JS söz dizimini, JSON'u ve şemayı doğrular, sonra kopyalar.

### Yeni kodu yükleme (önemli)

Çalışan GNOME Shell, disk üzerindeki güncel JS'i belleğe otomatik yeniden yüklemez.
`gnome-extensions disable/enable` de modülü yeniden **import etmez** — sadece
`enable()`'ı tekrar çalıştırır. Kod değişikliğini yüklemek için:

- **X11 / Xorg:** `Alt + F2` → `r` → `Enter` (pencereler korunur).
- **Wayland:** oturumu kapatıp açın.

Oturum türü: `echo $XDG_SESSION_TYPE`

## Kurtarma (hard reboot GEREKMEZ)

X11'de shell kilitlenirse:
1. `Ctrl + Alt + F3` (TTY'ye geç)
2. `killall -3 gnome-shell` (shell yeniden başlar, oturum korunur)
3. `Ctrl + Alt + F2` (masaüstüne dön)

## Ayarlar

```bash
gnome-extensions prefs audio-output-switcher@mehmetnuri.github.io
```

Butona basıp yeni kombinasyona basın. İptal `Esc`, kaldırma `Backspace`.

## Kaldırma

```bash
sh uninstall.sh
```

## Test (opsiyonel, güvenli)

Ana oturuma dokunmadan iç içe (nested) shell'de:

```bash
dbus-run-session -- gnome-shell --nested --wayland
```

## Hata ayıklama

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

## Teknik notlar

- Arayüz: `SwitcherPopup` (Alt+Tab / Super+Space ile aynı sınıf) — kilitlenmez.
- Cihaz değiştirme: `Gvc.MixerControl.change_output(uiDevice)` (Ayarlar'ın yöntemi).
  Harici araç (pactl) veya subprocess yok; tamamen native Gvc API.
- GNOME 45+ (ES module) için değildir.

## Lisans

[GPL-3.0-or-later](LICENSE).
