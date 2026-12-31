extends CanvasLayer
# Menü, ayarlar, defter, harita ve oyun üstü yazılar
signal olay(e: Array)
signal cik
var altYk := 100.0
var dil := 0; var gorS := {}
func ce(a: String, b: String) -> String: return b if dil else a
const KUM := Color(1, .93, .80); const SOL := Color(.86, .77, .64); const ALTIN := Color(1, .78, .36); const KOYU := Color(.055, .032, .018)
var yazi: SystemFont; var kalin: SystemFont; var son: ShaderMaterial; var ekran: Control; var ekAd := ""; var T := {}; var hud: Control; var perde: ColorRect; var logo: TextureRect; var resimler := {}; var olc := 1.0; var satir := ""; var kart_t := 0.0; var sonHud := {}; var yuk: Control; var sohG: LineEdit; var kayma := 0; var odakN := -1; var onc: ImageTexture; var mix := 0.0; var gecis := 0.0
func _ready() -> void:
	yazi = SystemFont.new(); yazi.font_names = PackedStringArray(["Georgia", "Palatino Linotype", "Book Antiqua", "DejaVu Serif", "serif"]); kalin = yazi
	var th := Theme.new(); th.default_font = yazi; th.default_font_size = 21; var kut := func(bg: Color, br: Color, w: int) -> StyleBoxFlat: var s := StyleBoxFlat.new(); s.bg_color = bg; s.border_color = br; s.set_border_width_all(w); s.set_corner_radius_all(4); s.content_margin_left = 18; s.content_margin_right = 18; s.content_margin_top = 8; s.content_margin_bottom = 8; return s
	th.set_stylebox("normal", "Button", kut.call(Color(.10, .06, .03, .62), Color(1, .8, .5, .22), 1)); th.set_stylebox("hover", "Button", kut.call(Color(.34, .18, .07, .85), Color(1, .8, .45, .8), 1)); th.set_stylebox("pressed", "Button", kut.call(Color(.55, .30, .10, .95), ALTIN, 1)); th.set_stylebox("focus", "Button", kut.call(Color(0, 0, 0, 0), ALTIN, 2)); th.set_stylebox("disabled", "Button", kut.call(Color(.1, .06, .03, .3), Color(1, .8, .5, .08), 1))
	for q in ["font_color", "font_focus_color"]: th.set_color(q, "Button", KUM)
	th.set_color("font_hover_color", "Button", Color(1, .97, .9)); th.set_color("font_color", "Label", KUM); th.set_stylebox("normal", "LineEdit", kut.call(Color(.05, .03, .02, .8), Color(1, .8, .5, .35), 1)); th.set_stylebox("focus", "LineEdit", kut.call(Color(0, 0, 0, 0), ALTIN, 2)); th.set_color("font_color", "LineEdit", KUM)
	for q in ["normal", "hover", "pressed", "focus"]: th.set_stylebox(q, "OptionButton", th.get_stylebox(q, "Button"))
	var ray := StyleBoxFlat.new(); ray.bg_color = Color(1, .85, .6, .22); ray.content_margin_top = 3; ray.content_margin_bottom = 3; ray.set_corner_radius_all(3); var dolu := ray.duplicate(); dolu.bg_color = ALTIN; th.set_stylebox("slider", "HSlider", ray); th.set_stylebox("grabber_area", "HSlider", dolu); th.set_stylebox("grabber_area_highlight", "HSlider", dolu)
	perde = ColorRect.new(); perde.set_anchors_preset(Control.PRESET_FULL_RECT); perde.mouse_filter = Control.MOUSE_FILTER_IGNORE; son = ShaderMaterial.new(); son.shader = load("res://kod/son.gdshader"); perde.material = son; add_child(perde)
	logo = TextureRect.new(); logo.set_anchors_preset(Control.PRESET_FULL_RECT); logo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; logo.mouse_filter = Control.MOUSE_FILTER_IGNORE; logo.visible = false; add_child(logo)
	hud = Control.new(); hud.theme = th; hud.set_anchors_preset(Control.PRESET_FULL_RECT); hud.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(hud); hudKur(); ekran = Control.new(); ekran.theme = th; ekran.set_anchors_preset(Control.PRESET_FULL_RECT); ekran.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(ekran); yukEkr({"v": 0.0, "t": "", "p": ""})
func et(ad: String, boy: int, renk := KUM, golge := true) -> Label:
	var l := Label.new(); l.add_theme_font_size_override("font_size", boy); l.add_theme_color_override("font_color", renk)
	if golge: l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .85)); l.add_theme_constant_override("shadow_offset_x", 1); l.add_theme_constant_override("shadow_offset_y", 2); l.add_theme_constant_override("shadow_outline_size", 6)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE; if ad != "": T[ad] = l
	return l
func yer(c: Control, ax: float, ay: float, x: float, y: float, g: float, h: float) -> Control:
	c.anchor_left = ax; c.anchor_right = ax; c.anchor_top = ay; c.anchor_bottom = ay; c.offset_left = x; c.offset_right = x + g; c.offset_top = y; c.offset_bottom = y + h; return c
var zemin: ColorRect
func hudKur() -> void:
	zemin = ColorRect.new(); zemin.color = Color(.02, .01, 0, 0); zemin.visible = false; zemin.mouse_filter = Control.MOUSE_FILTER_IGNORE; hud.add_child(zemin)
	var o := et("obj", 23); o.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; hud.add_child(yer(o, 0, 0, 34, 24, 620, 70)); var s := et("say", 18, ALTIN); hud.add_child(yer(s, 0, 0, 34, 92, 700, 30))
	var ab := et("act", 25); ab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(ab, .5, 1, -400, -170, 800, 44))
	var kim := et("kim", 19, ALTIN); kim.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(kim, .5, 1, -600, -146, 1200, 28)); var su := et("sub", 27); su.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; su.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; hud.add_child(yer(su, .5, 1, -560, -118, 1120, 90))
	var t1 := et("t1", 27, ALTIN); t1.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(t1, .5, 0, -500, 120, 1000, 40)); var t2 := et("t2", 20); t2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; t2.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; hud.add_child(yer(t2, .5, 0, -420, 160, 840, 70))
	var c1 := et("c1", 92); c1.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(c1, .5, .5, -900, -110, 1800, 120)); var c2 := et("c2", 30, SOL); c2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(c2, .5, .5, -900, 14, 1800, 50))
	var sk := et("skip", 18, SOL); sk.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; hud.add_child(yer(sk, 1, 0, -560, 26, 526, 30)); var gc := et("gec", 18, SOL); gc.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; hud.add_child(yer(gc, 1, 0, -430, 26, 396, 30))
	var cb := et("combo", 42, ALTIN); cb.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(cb, .5, .27, -400, 0, 800, 60)); var kr := et("kart", 54); kr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(kr, .5, .74, -900, 0, 1800, 80)); var gr := et("geri", 170); gr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(gr, .5, .5, -500, -120, 1000, 240))
	var w := et("way", 16, ALTIN); w.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(w, 0, 0, 0, 0, 160, 60)); var wr := et("war", 23, Color(1, .42, .25)); wr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(wr, .5, 1, -400, -44, 800, 34)); var bo := et("boss", 21, Color(1, .6, .4)); bo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(bo, .5, 0, -400, 22, 800, 60)); var ey := et("eye", 30); ey.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(yer(ey, .5, 0, -100, 16, 200, 44)); var so := et("soh", 18); so.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM; so.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; hud.add_child(yer(so, 0, 1, 34, -330, 460, 230)); var fp := et("fps", 15, SOL); hud.add_child(yer(fp, 1, 0, -1010, 4, 1000, 24)); fp.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	sohG = LineEdit.new(); sohG.max_length = 120; sohG.visible = false; hud.add_child(yer(sohG, 0, 1, 34, -92, 460, 42)); sohG.text_submitted.connect(func(t): olay.emit(["soh", t]); sohG.text = "")
func hudK(h: Dictionary) -> void:
	var ac := bool(h.hud); T.obj.text = h.obj if ac else ""; var s := PackedStringArray()
	for z in [["●", h.bon], ["◆", h.muh], ["✉", h.mek], ["▤", h.say]]:
		if z[1] != "": s.append(z[0] + " " + z[1])
	T.say.text = "     ".join(s) if ac else ""; T.act.text = ("[E]  " + h.act) if h.act != "" and ac else ""; T.kim.text = h.sub[0] if h.sub else ""; T.sub.text = h.sub[1] if h.sub else ""; T.t1.text = h.toast[0] if h.toast else ""; T.t2.text = h.toast[1] if h.toast else ""; T.c1.text = h.ct[0] if h.ct else ""; T.c2.text = h.ct[1] if h.ct else ""
	var kal := 36.0 if T.war.text != "" else 0.0; T.sub.offset_top = -altYk - 18 - kal; T.sub.offset_bottom = -18 - kal; T.kim.offset_top = -altYk - 46 - kal; T.kim.offset_bottom = -altYk - 18 - kal
	T.sub.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM; if T.sub.text != "": var sy: float = yazi.get_multiline_string_size(T.sub.text, HORIZONTAL_ALIGNMENT_CENTER, 1120, T.sub.get_theme_font_size("font_size")).y; T.kim.offset_top = -sy - 54 - kal; T.kim.offset_bottom = -sy - 24 - kal
	zemin.color.a = altZ * .85; zemin.visible = T.sub.text != "" and altZ > .01
	if zemin.visible: var g: Vector2 = yazi.get_multiline_string_size(T.sub.text, HORIZONTAL_ALIGNMENT_CENTER, 1120, T.sub.get_theme_font_size("font_size")); zemin.size = g + Vector2(36, 14); zemin.position = Vector2(T.sub.position.x + T.sub.size.x * .5 - zemin.size.x * .5, T.sub.position.y + T.sub.size.y - g.y - 8)
	T.skip.text = (ce("Geçmek için Boşluk’a basılı tut  ", "Hold Space to skip  ") + "▰".repeat(int((h.skip - 1) * 10)) + "▱".repeat(10 - int((h.skip - 1) * 10))) if h.skip > 0 else ""; T.gec.text = "%s  [%s]" % h.gec if h.gec and ac else ""; T.combo.text = h.combo; T.geri.text = h.geri
	if h.kart != sonHud.get("kart", ""): T.kart.text = h.kart; kart_t = 0.0
	T.way.visible = h.way != null and ac
	if T.way.visible: T.way.position = Vector2(h.way[0] - 80, h.way[1] - 24); T.way.text = ("▲" if absf(h.way[2]) < 1 else ("▼" if absf(absf(h.way[2]) - 180) < 60 else ("▶" if fposmod(h.way[2], 360) < 180 else "◀"))) + "\n" + h.way[3]
	T.war.text = ("◆".repeat(int(h.war[0])) + "◇".repeat(int(h.war[1] - h.war[0])) + "     " + h.war[2] + " " + "▰".repeat(int(h.war[3] * 8)) + "▱".repeat(8 - int(h.war[3] * 8))) if h.war and ac else ""; T.boss.text = "" if h.boss < 0 else (h.ba if h.get("ba", "") != "" else ce("B E K Ç İ", "T H E   W A T C H E R")) + "\n" + "█".repeat(int(ceilf(h.boss * 30))) + "░".repeat(30 - int(ceilf(h.boss * 30))); T.eye.text = "" if not h.eye or not ac else "◉"
	if h.eye: T.eye.add_theme_color_override("font_color", Color(1, .3, .15) if h.eye[0] else Color(1, .85, .6, .3 + h.eye[1] * .7))
	T.soh.text = "\n".join(PackedStringArray(h.soh)) + (ce("\ndüşünüyor…", "\nthinking…") if h.dus else "") + (ce("\nT yaz · X emirler", "\nT write · X orders") if h.adu and not h.sohf else ""); var a := bool(h.sohf)
	if a != sohG.visible:
		sohG.visible = a
		if a: sohG.grab_focus()
	sonHud = h
func yukEkr(y: Dictionary) -> void:
	if ekAd != "load" or not is_instance_valid(yuk):
		temizle(); ekAd = "load"; yuk = Control.new(); yuk.set_anchors_preset(Control.PRESET_FULL_RECT); ekran.add_child(yuk); var b := ColorRect.new(); b.color = KOYU; b.set_anchors_preset(Control.PRESET_FULL_RECT); yuk.add_child(b); var l := et("", 86); l.text = ce("Kayıp Şehir", "The Lost City"); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; yuk.add_child(yer(l, .5, .5, -700, -130, 1400, 120)); var r := ColorRect.new(); r.color = Color(1, .85, .6, .15); yuk.add_child(yer(r, .5, .5, -230, 30, 460, 3)); var d := ColorRect.new(); d.color = ALTIN; T.yb = d; yuk.add_child(yer(d, .5, .5, -230, 30, 0, 3)); var t := et("yt", 20, SOL); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; yuk.add_child(yer(t, .5, .5, -400, 48, 800, 40))
	T.yb.offset_right = -230 + 460 * clampf(y.v, 0, 1); T.yt.text = y.t
var ort_: Control
## ilk açılışta ekran kartı malzemeleri hazırlarken görünür, sonra oyun takılmadan akar
func ortu(v: float) -> void:
	if v < 0:
		if ort_: ort_.queue_free(); ort_ = null
		return
	if ort_ == null:
		ort_ = Control.new(); ort_.theme = hud.theme; ort_.set_anchors_preset(Control.PRESET_FULL_RECT); add_child(ort_); var b := ColorRect.new(); b.color = KOYU; b.set_anchors_preset(Control.PRESET_FULL_RECT); ort_.add_child(b); var l := et("", 86); l.text = ce("Kayıp Şehir", "The Lost City"); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; ort_.add_child(yer(l, .5, .5, -700, -130, 1400, 120)); var r := ColorRect.new(); r.color = Color(1, .85, .6, .15); ort_.add_child(yer(r, .5, .5, -230, 30, 460, 3)); var d := ColorRect.new(); d.color = ALTIN; T.ob = d; ort_.add_child(yer(d, .5, .5, -230, 30, 0, 3)); var t := et("", 20, SOL); t.text = ce("Işıklar yakılıyor. İlk açılışta biraz uzun sürer", "Lighting the lamps. The first start takes a little longer"); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; ort_.add_child(yer(t, .5, .5, -500, 48, 1000, 40))
	T.ob.offset_right = -230 + 460 * v
func temizle() -> void:
	for c in ekran.get_children(): ekran.remove_child(c); c.queue_free()
func ekranK(d: Array) -> void:
	var ad: String = d[0]
	if ad == "load":
		var y: Dictionary = d[1][0]; y.v = .15 + .55 * y.v; yukEkr(y); return
	if ad == ekAd and surN >= 0 and d[1] != null: surL = d; surYaz(d[1]); return
	surN = -1; var ayni := ad == ekAd; kayma = 0; odakN = -1
	if ayni:
		var sc0 = ekran.find_child("Kay", true, false); var f := get_viewport().gui_get_focus_owner()
		if sc0: kayma = sc0.scroll_vertical
		if f and f.has_meta("n"): odakN = f.get_meta("n")
	temizle(); ekAd = ad; if ad == "" or d[1] == null: return
	var L: Array = d[1]; var kok: Control
	if ad == "menu": kok = menuK(L)
	elif ad == "yzk": var p := panel(560); yer(p, 1, .5, -600, -300, 560, 600); ekran.add_child(p); kok = p.get_child(0); dolk(L, kok)
	else:
		var b := ColorRect.new(); b.color = Color(.04, .022, .012, .93 if ad in ["ayar", "credits", "net", "yz"] else .70); b.set_anchors_preset(Control.PRESET_FULL_RECT); ekran.add_child(b); var g := 1080 if ad in ["ayar", "net", "yz", "book"] else 760; var sc := ScrollContainer.new(); sc.name = "Kay"; sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; sc.anchor_left = .5; sc.anchor_right = .5; sc.anchor_bottom = 1; sc.offset_left = -g / 2.0; sc.offset_right = g / 2.0; sc.offset_top = 40; sc.offset_bottom = -30; ekran.add_child(sc); var v := VBoxContainer.new(); v.size_flags_horizontal = Control.SIZE_EXPAND_FILL; v.size_flags_vertical = Control.SIZE_EXPAND_FILL; v.add_theme_constant_override("separation", 12); if ad in ["pause", "over"]: v.alignment = BoxContainer.ALIGNMENT_CENTER
		var m := MarginContainer.new(); m.size_flags_horizontal = Control.SIZE_EXPAND_FILL; m.size_flags_vertical = Control.SIZE_EXPAND_FILL; for q in ["margin_left", "margin_right"]: m.add_theme_constant_override(q, 24)
		m.add_child(v); sc.add_child(m); kok = v; dolk(L, v); if ad == "pause": cikB(v)
		if kayma: (func(): if is_instance_valid(sc): sc.scroll_vertical = kayma).call_deferred()
	var ilk: Control = null
	for c in ekran.find_children("*", "Control", true, false):
		if c.focus_mode != Control.FOCUS_ALL or not c.has_meta("n"): continue
		if odakN >= 0 and c.get_meta("n") == odakN: ilk = c
		elif ilk == null and odakN < 0: ilk = c
	if ilk: ilk.grab_focus()
var surN := -1; var surL = null; var surE: Label
func surYaz(L: Array) -> void:
	for q in L:
		if q.k != "g": continue
		for x in q.l:
			if x.k == "r" and int(x.n) == surN and is_instance_valid(surE): surE.text = metin(q.l); return
		surYaz(q.l)
func surBit() -> void:
	surN = -1
	if surL: var d = surL; surL = null; ekranK.call_deferred(d)
func panel(g: int) -> PanelContainer:
	var p := PanelContainer.new(); var s := StyleBoxFlat.new(); s.bg_color = Color(.05, .03, .018, .90); s.border_color = Color(1, .8, .5, .3); s.set_border_width_all(1); s.set_corner_radius_all(6); s.set_content_margin_all(22); p.add_theme_stylebox_override("panel", s); p.custom_minimum_size.x = g; var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 8); p.add_child(v); return p
func menuK(L: Array) -> Control:
	var g := TextureRect.new(); var gt := GradientTexture2D.new(); var gr := Gradient.new(); gr.set_color(0, Color(.03, .015, .008, .86)); gr.set_color(1, Color(.03, .015, .008, 0)); gt.gradient = gr; g.texture = gt; g.set_anchors_preset(Control.PRESET_FULL_RECT); g.anchor_right = .62; g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; g.mouse_filter = Control.MOUSE_FILTER_IGNORE; ekran.add_child(g)
	var v := VBoxContainer.new(); v.anchor_bottom = 1; v.offset_left = 84; v.offset_right = 640; v.offset_top = 20; v.offset_bottom = -20; v.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_theme_constant_override("separation", 9); ekran.add_child(v); var ust := HBoxContainer.new(); ust.anchor_left = 1; ust.anchor_right = 1; ust.offset_left = -560; ust.offset_right = -34; ust.offset_top = 26; ust.alignment = BoxContainer.ALIGNMENT_END; ust.add_theme_constant_override("separation", 10); ekran.add_child(ust)
	for q in L:
		if q.k == "g" and q.id in ["kodk", "dilk"]: var y := HBoxContainer.new() if q.id == "dilk" else VBoxContainer.new(); ust.add_child(y); dolk(q.l, y)
		elif q.k == "g": dolk(q.l, v)
	for b in v.find_children("*", "Button", true, false):
		if b.has_meta("id") and b.get_meta("id") == "cevb": b.visible = false
	cikB(v); return v
func cikB(v: Container) -> void:
	var b := Button.new(); b.text = ce("Oyundan çık", "Quit game"); b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.custom_minimum_size.y = 46; b.add_theme_font_size_override("font_size", 23); b.pressed.connect(func(): cik.emit()); v.add_child(b)
func metin(L: Array) -> String:
	var s := ""
	for q in L:
		if q.k == "t": s += q.t
		elif q.k == "br": s += "\n"
		elif q.k == "g": s += metin(q.l)
	return s.strip_edges()
func dugmeMi(q: Dictionary) -> bool: return q.k in ["r", "s", "c", "i", "b"]
func dolk(L: Array, k: Container) -> void:
	for q in L:
		match q.k:
			"t": var l := et("", 20, SOL); l.text = q.t.strip_edges(); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if k is VBoxContainer else TextServer.AUTOWRAP_OFF; l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; k.add_child(l)
			"cv": var t := TextureRect.new(); t.set_meta("cv", q.id); t.expand_mode = TextureRect.EXPAND_FIT_WIDTH_PROPORTIONAL; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; t.custom_minimum_size = Vector2(1000, 578) if q.id == "mapc" else Vector2(720, 440); t.texture = resimler.get(q.id); k.add_child(t)
			"b", "r", "s", "c", "i": k.add_child(dug(q))
			"x": var r := ColorRect.new(); r.color = Color(q.r); r.custom_minimum_size = Vector2(16, 16); r.size_flags_vertical = Control.SIZE_SHRINK_CENTER; k.add_child(r)
			"g": grup(q, k)
func grup(q: Dictionary, k: Container) -> void:
	var L: Array = q.l; var d := 0; var y := 0; var g := 0
	for x in L:
		if dugmeMi(x): d += 1
		elif x.k == "t" or (x.k == "g" and x.e in ["span", "label", "b"]): y += 1
		else: g += 1
	if q.e in ["h1", "h2", "h3"]: var l := et("", {"h1": 82, "h2": 44, "h3": 24}[q.e], KUM if q.e != "h3" else ALTIN); l.text = metin(L); l.add_theme_constant_override("line_spacing", -14 if q.e == "h1" else 0); k.add_child(l); return
	if q.cl == "leg":
		var w := HBoxContainer.new(); w.add_theme_constant_override("separation", 10); w.alignment = BoxContainer.ALIGNMENT_CENTER; k.add_child(w)
		for x in L:
			if x.k == "t": var l := et("", 20, SOL); l.text = x.t.strip_edges() + "    "; w.add_child(l)
			else: dolk([x], w)
		return
	if q.e in ["p", "li", "span", "label", "kbd", "b", "u", "strong", "div"] and d == 0 and g == 0:
		var t := metin(L); if t == "": return
		var l := et("", 21 if q.e != "span" else 20, KUM if q.e != "li" else SOL); l.text = ("•  " if q.e == "li" else "") + t
		if k is HBoxContainer: l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		else: l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		k.add_child(l); return
	var c: Container; var sek: bool = q.id in ["sekler", "yzrenk", "nrenk", "trv"] or "btns" in String(q.cl) and ekAd != "menu" and ekAd != "pause"
	var hep := L.size() > 1 and ekAd != "menu" and ekAd != "pause"
	for x in L: if x.k != "b": hep = false
	sek = sek or hep
	if String(q.cl) == "sat": c = HBoxContainer.new(); c.add_theme_constant_override("separation", 20); c.custom_minimum_size.y = 44
	elif sek: c = HFlowContainer.new(); c.add_theme_constant_override("h_separation", 8); c.add_theme_constant_override("v_separation", 8)
	elif "ust" in String(q.cl) or (d > 0 and y > 0 and d < 4 and g == 0) or "alt" == q.cl: c = HBoxContainer.new(); c.add_theme_constant_override("separation", 14)
	elif d == 1 and g == 1 and ekAd == "ayar" and q.id == "": c = HBoxContainer.new(); c.add_theme_constant_override("separation", 14)
	else: c = VBoxContainer.new(); c.add_theme_constant_override("separation", 8)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL; k.add_child(c); dolk(L, c)
	if String(q.cl) == "sat" and c.get_child_count() > 1:
		var a: Control = c.get_child(0); a.custom_minimum_size.x = 390; a.size_flags_horizontal = Control.SIZE_FILL; a.size_flags_vertical = Control.SIZE_SHRINK_CENTER; if a is Label: a.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		c.get_child(1).size_flags_vertical = Control.SIZE_SHRINK_CENTER
	for x in c.get_children():
		if x is HSlider: x.drag_started.connect(func(): surN = x.get_meta("n"); surE = null; for z in c.get_children(): if z is Label: surE = z); x.drag_ended.connect(func(_v): surBit())
func dug(q: Dictionary) -> Control:
	var n := int(q.n); var c: Control
	match q.k:
		"b":
			var b := Button.new(); b.text = q.t; b.disabled = bool(q.ds)
			if q.bg != "" and String(q.bg).begins_with("#"): var s := StyleBoxFlat.new(); s.bg_color = Color(String(q.bg).substr(0, 7)); s.set_corner_radius_all(20); s.border_color = KUM; s.set_border_width_all(3 if q.on else 0); b.add_theme_stylebox_override("normal", s); b.add_theme_stylebox_override("hover", s); b.add_theme_stylebox_override("pressed", s)
			if String(q.bg).begins_with("#"): b.custom_minimum_size = Vector2(42, 42); b.text = ""
			if q.on: b.add_theme_color_override("font_color", ALTIN); b.add_theme_color_override("font_focus_color", ALTIN)
			if ekAd in ["menu", "pause", "over"] and not q.id in ["kodb"] : b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.custom_minimum_size.y = 46; b.add_theme_font_size_override("font_size", 23)
			b.pressed.connect(func(): olay.emit(["tik", n])); c = b
		"r": var h := HSlider.new(); h.min_value = q.a; h.max_value = q.z; h.step = q.s; h.value = float(q.v); h.custom_minimum_size = Vector2(300, 30); h.size_flags_vertical = Control.SIZE_SHRINK_CENTER; h.value_changed.connect(func(v): olay.emit(["deg", n, str(snappedf(v, .0001))])); c = h
		"c": var h := CheckButton.new(); h.button_pressed = bool(q.v); h.toggled.connect(func(v): olay.emit(["deg", n, 1 if v else 0])); c = h
		"s":
			var o := OptionButton.new()
			for i in q.o.size():
				o.add_item(q.o[i][1], i)
				if str(q.o[i][0]) == str(q.v): o.select(i)
			o.custom_minimum_size.x = 260; o.item_selected.connect(func(i): olay.emit(["deg", n, q.o[i][0]])); c = o
		"i": var e := LineEdit.new(); e.text = str(q.v); e.placeholder_text = q.ph; e.custom_minimum_size.x = 260; e.text_changed.connect(func(t): olay.emit(["deg", n, t])); e.text_submitted.connect(func(_t): olay.emit(["gir", n])); c = e
	c.set_meta("n", n); c.set_meta("id", q.id); return c
func resimK(h: Dictionary, b: PackedByteArray, o: int) -> void:
	if int(h.g) == 0: logo.visible = false; return
	var im := Image.create_from_data(int(h.g), int(h.y), false, Image.FORMAT_RGBA8, b.slice(o + int(h.p.d[0]), o + int(h.p.d[0]) + int(h.p.d[1]))); var t: ImageTexture = resimler.get(h.id); if t and t.get_width() == int(h.g) and t.get_height() == int(h.y): t.update(im)
	else: t = ImageTexture.create_from_image(im); resimler[h.id] = t
	if h.id == "ust": logo.texture = t; logo.visible = true
	else:
		for c in ekran.find_children("*", "TextureRect", true, false):
			if c.has_meta("cv") and c.get_meta("cv") == h.id: c.texture = t
func kare(h: Dictionary) -> void:
	var f: Dictionary = h.fx
	if f.grab:
		var im := get_viewport().get_texture().get_image()
		if im: onc = ImageTexture.create_from_image(im); son.set_shader_parameter("onc", onc)
	var e: float = f.mix; son.set_shader_parameter("gec", e * e * (3 - 2 * e) if onc else 0.0); son.set_shader_parameter("kar", clampf(f.fade, 0, 1)); son.set_shader_parameter("karR", Vector3(f.fc[0], f.fc[1], f.fc[2])); son.set_shader_parameter("bant", f.bars); var O: Dictionary = h.o; ayarla(O); son.set_shader_parameter("vig", f.vig * O.vin); son.set_shader_parameter("ca", O.ca * .0011); son.set_shader_parameter("tane", .02 * O.gren); son.set_shader_parameter("korluk", int(O.renk)); son.set_shader_parameter("ak", clampf(f.white, 0, 1)); son.set_shader_parameter("aci", clampf(f.hurt, 0, 1) * O.has); son.set_shader_parameter("kork", clampf(f.fear, 0, 1)); son.set_shader_parameter("ton", Vector3(f.tint[0] * (1 + .10 * O.sic), f.tint[1], f.tint[2] * (1 - .12 * O.sic))); son.set_shader_parameter("gece", f.night); var s := get_viewport().get_visible_rect().size; son.set_shader_parameter("en", s.x / maxf(1, s.y))
func _process(dt: float) -> void:
	if T.has("kart"): kart_t += dt; T.kart.modulate.a = clampf(kart_t * 3, 0, 1) * clampf((3.1 - kart_t) * 1.6, 0, 1)

var ayS := ""
func ayarla(O: Dictionary) -> void:
	var y := JSON.stringify([O.hud, O.altB, O.altZ, O.duz, O.gor]); if y == ayS: return
	ayS = y; for k in ["obj", "say", "act", "way", "war", "boss", "eye", "combo", "gec"]: T[k].modulate.a = O.hud
	T.obj.visible = bool(O.gor); T.sub.add_theme_font_size_override("font_size", [22, 27, 35, 45][int(O.altB)]); T.kim.add_theme_font_size_override("font_size", [16, 19, 23, 28][int(O.altB)]); altYk = [84, 100, 134, 172][int(O.altB)]
	altZ = O.altZ; yazi.font_names = PackedStringArray(["Segoe UI", "Arial", "DejaVu Sans", "sans-serif"]) if O.duz else PackedStringArray(["Georgia", "Palatino Linotype", "Book Antiqua", "DejaVu Serif", "serif"])
var altZ := 0.0
## fotoğraf çekilince kısa beyaz ışık ve dosya yeri
func bildir(a: String, b: String) -> void:
	var r := ColorRect.new(); r.color = Color(1, 1, 1, .75); r.set_anchors_preset(Control.PRESET_FULL_RECT); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(r); var t := create_tween(); t.tween_property(r, "color:a", 0.0, .35); t.tween_callback(r.queue_free)
	var l := et("", 22, ALTIN); l.text = a + ("\n" + b if b != "" else ""); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.theme = hud.theme; add_child(yer(l, .5, 1, -700, -150, 1400, 70)); var t2 := create_tween(); t2.tween_interval(3.5); t2.tween_property(l, "modulate:a", 0.0, .6); t2.tween_callback(l.queue_free)
