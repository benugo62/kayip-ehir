# bash oy.sh etiket kalite adimdosyasi WxH sure
S=/tmp/claude-0/s/255383401355/scratchpad; cd /home/user/kayip-ehir/godot; export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json; mkdir -p $S/gd/$1; rm -rf $S/gd/$1/kayit $S/gd/$1/*.png
for f in oyun arayuz sahne ses; do Y=$(timeout 30 $S/godot/gd --headless --path . --check-only -s res://kod/$f.gd 2>&1 | grep -A1 "Parse Error"); [ -n "$Y" ] && { echo "$Y" | tee $S/gd/$1/log; exit 1; }; done
timeout ${5:-170} xvfb-run -a -s "-screen 0 ${4:-960x540}x24" $S/godot/gd --path . --audio-driver Dummy --windowed --resolution ${4:-960x540} -- --foto=$S/gd/$1 --kalite=$2 --adim=$3 --kayit=$S/gd/$1/kayit $6 > $S/gd/$1/log 2>&1; grep -vE "^$|^Godot Engine|^Vulkan" $S/gd/$1/log | cut -c1-300 | uniq -c | head -${N:-40}
