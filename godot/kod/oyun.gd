extends Node3D
# Kayıp Şehir: oyun beynini başlatır, tuşları iletir, gelen kareyi çizer
var sah: Node3D; var ses: Node; var ara: CanvasLayer; var srv: TCPServer; var s: StreamPeerTCP; var pid := -1; var hazir := false; var bekl := false; var E: Array = []; var t0 := 0; var yakN := 0; var gN := 0; var topN := 2723; var mod := ""; var kilit := false; var sin := {}; var ft := .016; var yv := 0.0; var otoK := 2; var olcek := 1.0; var qA := -1; var iyi := 0.0; var bs := [0.0, 0.0]; var ANAHTAR := ""; var kap := 0; var sonB := Vector2(-1, -1); var kareNo := 0; var basm := {}
func _ready() -> void:
	var ek4 := OS.get_executable_path().get_base_dir().path_join("sinema.pck")
	for q in OS.get_cmdline_user_args():
		if q.begins_with("--ek4="): ek4 = q.substr(6)
	if FileAccess.file_exists(ek4): print("sinema paketi ", ProjectSettings.load_resource_pack(ek4, false))
	t0 = Time.get_ticks_msec(); Input.use_accumulated_input = false; process_mode = Node.PROCESS_MODE_ALWAYS; sah = Node3D.new(); sah.set_script(load("res://kod/sahne.gd")); add_child(sah); ses = Node.new(); ses.set_script(load("res://kod/ses.gd")); add_child(ses); ara = CanvasLayer.new(); ara.set_script(load("res://kod/arayuz.gd")); add_child(ara); ara.olay.connect(func(e): E.append(e)); ara.cik.connect(func(): get_tree().quit())
	for a in OS.get_cmdline_user_args(): if a.begins_with("--"): sin[a.get_slice("=", 0)] = a.substr(a.find("=") + 1) if "=" in a else "1"
	var ay := ConfigFile.new(); if ay.load("user://goruntu.cfg") == OK and ay.has_section_key("g", "k3"): sev = clampi(ay.get_value("g", "k3", 5), 0, 7)
	else:
		var ad := RenderingServer.get_video_adapter_name().to_lower(); sev = 2 if RenderingServer.get_video_adapter_type() == RenderingDevice.DEVICE_TYPE_INTEGRATED_GPU else (6 if "rtx" in ad or "rx 6" in ad or "rx 7" in ad or "rx 9" in ad else 5)
	if sin.has("--kalite"): qA = int(sin["--kalite"]); olS = 0; olcB = float(sin.get("--olcek", "1"))
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true); DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_ADAPTIVE); kur(); srv = TCPServer.new(); srv.listen(0, "127.0.0.1"); ANAHTAR = "%x%x" % [randi(), Time.get_ticks_usec()]; var kok: String = sin["--kok"] if sin.has("--kok") else ProjectSettings.globalize_path("res://beyin") if OS.has_feature("editor") else OS.get_executable_path().get_base_dir().path_join("beyin"); var dl: String = ay.get_value("g", "dil", "tr" if OS.get_locale_language() == "tr" else "en"); if sin.has("--dil"): dl = sin["--dil"]
	ara.dil = 0 if dl == "tr" else 1; OS.set_environment("KS_YEREL", dl); OS.set_environment("KS_PORT", str(srv.get_local_port())); OS.set_environment("KS_ANAHTAR", ANAHTAR); OS.set_environment("KS_KOK", kok); OS.set_environment("KS_KAYIT", sin.get("--kayit", OS.get_user_data_dir().path_join("kayit"))); if sin.has("--dil"): OS.set_environment("KS_DIL", sin["--dil"])
	var ex := "node"; for q in ["KayipSehirBeyin.exe", "KayipSehirBeyin"]: if FileAccess.file_exists(kok.path_join(q)): ex = kok.path_join(q)
	pid = OS.create_process(ex, ["--max-old-space-size=3000", kok.path_join("basla.mjs")], false); if pid < 0: ara.yukEkr({"v": 0.0, "t": ara.ce("Oyun dosyaları eksik. Zip dosyasının tamamını ayıkladığından emin ol.", "Game files are missing. Make sure you extracted the whole zip.")})
func _exit_tree() -> void:
	if s: s.disconnect_from_host()
	var b := Time.get_ticks_msec(); while pid > 0 and s and OS.is_process_running(pid) and Time.get_ticks_msec() - b < 1200: OS.delay_msec(15)
	if pid > 0 and OS.is_process_running(pid): OS.kill(pid)
func yolla(m: Dictionary) -> void:
	var b := JSON.stringify(m).to_utf8_buffer(); var h := PackedByteArray(); h.resize(4); h.encode_u32(0, b.size()); s.put_data(h); s.put_data(b)
func paket() -> int:
	s.poll(); if s.get_available_bytes() < 8: return 0
	var h: PackedByteArray = s.get_data(8)[1]; var n := h.decode_u32(0) - 4; var t := h.decode_u32(4); var b: PackedByteArray = s.get_data(n)[1] if n > 0 else PackedByteArray(); var z := Time.get_ticks_usec(); isle(t, b); z = Time.get_ticks_usec() - z; if sin.has("--foto"): var q: Array = PR.get(t, [0, 0, 0]); q[0] += 1; q[1] += z; q[2] += n; PR[t] = q
	return t
func basl(b: PackedByteArray) -> Array:
	var n := b.decode_u32(0); return [JSON.parse_string(b.slice(4, 4 + n).get_string_from_utf8()), 4 + n]
func isle(t: int, b: PackedByteArray) -> void:
	if t == 20 or t == 21 or t == 23 or t == 31 or t == 1 or t == 2 or t == 12 or t == 41:
		var j = JSON.parse_string(b.get_string_from_utf8())
		match t:
			1: if j.s != ANAHTAR: s.disconnect_from_host()
			2: hazir = true; var lz := Time.get_ticks_msec(); sah.lodBit(true); ses.onYukle(); print("lod ", Time.get_ticks_msec() - lz, " ms"); ara.yukEkr({"v": 1.0, "t": "Hazır"}); print("shader ", sah.kodO.size(), " malzeme ", sah.malz.size(), " boru ", boru()); print("hazir ", Time.get_ticks_msec() - t0, " ms")
			12: sah.kureler(j)
			20: ara.ekranK(j)
			21: ara.hudK(j)
			23: ses.komut(j)
			31: bekl = false; bs = j
			41: print("js ", j); jsS = j; jsV = true
		return
	var q := basl(b); var h: Dictionary = q[0]; var o: int = q[1]
	match t:
		3: sah.dokuKoy(h, b, o)
		4: sah.dokuYeni(h, b, o)
		5: sah.malzemeKoy(h)
		6: sah.geoKoy(h, b, o); gN += 1
		7: sah.iskK(h)
		8: sah.nesneKoy(h); yakN += 1
		9: sah.geoSil(int(h.g))
		10: sah.ornekK(h, b, o)
		11: sah.nesneD(h)
		22: ara.resimK(h, b, o)
		30: mod = h.mod; kap = h.kap; sah.kareK(h, b, o, get_process_delta_time()); ara.kare(h); kalA(int(h.o.q)); ayarla(h.o); kareNo += 1; ara.T.fps.text = (sayac() if kareNo % 15 == 0 else ara.T.fps.text) if h.o.say else ""
var isG := -1; var isin := 0; var isT := 0; var isB := 0; var isN := 0
var jsS; var jsV := false
var fotN := 0; var ayO := ""; var tamN := -1; var uyar := true; var arka := true; var hedef := 60.0; var olcB := 1.0; var dilS := -1
func ayarla(o: Dictionary) -> void:
	var y := JSON.stringify([o.olc, o.golge, o.yan, o.ao, o.hac, o.hale, o.dof, o.fps, o.uy, o.arka, o.ara, o.blo])
	if y != ayO:
		ayO = y; sah.O = o; olcB = o.olc; uyar = bool(o.uy); arka = bool(o.arka); Engine.max_fps = int(o.fps); hedef = minf(60.0, float(o.fps)) if o.fps > 0 else 60.0
		if not uyar: olcek = 1.0
		get_window().content_scale_factor = float(o.ara); sonB = Vector2(-1, -1)
		if not sin.has("--foto"): kur()
	if int(o.dil) != dilS: dilS = int(o.dil); ara.dil = dilS; kaydetA("dil", "en" if dilS else "tr")
	if tamN < 0: tamN = int(o.tam)
	elif fotN != int(o.foto): fotN = int(o.foto); fotoCek()
	elif tamN != int(o.tam): tamN = int(o.tam); tamEkran()
## kademeler: [kalite, iç çözünürlük]. Önce efekt azalır, çözünürlük en son düşer
const KAD := [[0, .5], [0, .59], [1, .59], [1, .67], [1, .77], [2, .77], [2, 1.0], [3, 1.0]]
## elle seçilen kalitede önce çözünürlük biraz iner, yetmezse efektler de iner
func merd(q: int) -> Array:
	if q > 3: return [[4, 1.0], [4, .77], [4, .67], [4, .59], [3, .67], [2, .67], [1, .67], [0, .5]]
	var L := [[q, 1.0], [q, .77], [q, .67]]; for i in range(q - 1, -1, -1): L.append([i, .67])
	L.append([0, .5]); return L
var sev := 5; var olS := 0; var gms := 0.0; var cms := 0.0; var bekS := 3.0; var yukT := 0; var kq := [2, 1.0]
func kur() -> void:
	kq = [KAD[sev][0], KAD[sev][1]] if qA < 0 else merd(qA)[mini(olS, merd(qA).size() - 1)].duplicate(); kq[1] = clampf(kq[1] * olcB, .5, 1.5); sah.kaliteKoy(kq[0], kq[1])
func kaydetA(k: String, v: Variant) -> void:
	if sin.has("--foto"): return
	var c := ConfigFile.new(); c.load("user://goruntu.cfg"); c.set_value("g", k, v); c.save("user://goruntu.cfg")
func tamEkran() -> void:
	var w := get_window(); w.mode = Window.MODE_WINDOWED if w.mode >= Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
func kalA(q: int) -> void:
	if q == qA or sin.has("--foto"): return
	qA = q; olS = 0; bekS = 2.0; kur()
func _process(dt: float) -> void:
	if s == null:
		if srv.is_connection_available(): s = srv.take_connection(); s.set_no_delay(true)
		elif pid > 0 and Time.get_ticks_msec() - t0 > 4000 and not OS.is_process_running(pid): ara.yukEkr({"v": 0.0, "t": ara.ce("Oyun başlatılamadı. Virüs programı KayipSehirBeyin.exe dosyasını engelliyor olabilir.", "The game could not start. Your antivirus may be blocking KayipSehirBeyin.exe.")}); pid = -1
		return
	if s.get_status() != StreamPeerTCP.STATUS_CONNECTED: s.poll(); return
	var a := Time.get_ticks_usec(); while Time.get_ticks_usec() - a < (24000 if not hazir else 9000):
		if paket() == 0:
			if hazir and bekl and Time.get_ticks_usec() - a < 3500 and dt < .012: OS.delay_usec(150); continue
			break
		if hazir and not bekl: break
	if not hazir: sah.lodBit(); ara.yukEkr({"v": .25 + .72 * clampf(yakN / float(topN), 0, 1) if yakN else .02 + .2 * clampf((Time.get_ticks_msec() - t0) / 6000.0, 0, 1), "t": ara.ce("Şehir kumdan çıkarılıyor", "Digging the city out of the sand") if yakN else ara.ce("Yolcular uyanıyor", "The travellers are waking")}); return
	if sinK: return
	if isin >= 0 and not sin.has("--foto"):
		sah.isit = isin < 5
		if not bekl and isin < 5: kareIste(Time.get_ticks_msec() + 0.0); isin += 1; isT = Time.get_ticks_msec(); isB = isT
		var bn: int = RenderingServer.get_rendering_info(8) + RenderingServer.get_rendering_info(7) + RenderingServer.get_rendering_info(10); if bn != isN: isN = bn; isT = Time.get_ticks_msec()
		var ge := Time.get_ticks_msec() - isB; ara.ortu(1.0 - .95 * exp(-ge / 14000.0)); E.clear(); if isin >= 5 and isG < 0 and Time.get_ticks_msec() - isT > 600: isG = WorkerThreadPool.add_task(func(): pass, false)
		if isG < 0: return
		if isin >= 5 and (isG >= 0 and WorkerThreadPool.is_task_completed(isG) or ge > 150000): isin = -1; ara.ortu(-1.0); print("isinma ", ge, " ms boru ", isN)
		return
	if not bekl: kareIste(Time.get_ticks_msec() + 0.0)
	if sin.has("--canli"): canli()
	ft = lerpf(ft, dt, .05); if kareNo > 200: akis(dt)
	var oyna: bool = (mod == "play" or mod == "foto") and kap == 0 and not ara.sohG.visible; if oyna != kilit and get_window().has_focus(): kilit = oyna; Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if oyna else (Input.MOUSE_MODE_HIDDEN if mod == "cine" else Input.MOUSE_MODE_VISIBLE); if oyna: E.append(["kilit", 1])
	elif not oyna: Input.mouse_mode = Input.MOUSE_MODE_HIDDEN if mod == "cine" and kap == 0 and ara.ekAd == "" else Input.MOUSE_MODE_VISIBLE
func kareIste(t: float) -> void:
	var w: Vector2 = get_viewport().get_visible_rect().size; var m := {"t": t, "e": E}; if w != sonB: sonB = w; m.w = int(w.x); m.h = int(w.y); m.kart = RenderingServer.get_video_adapter_name()
	if Input.get_connected_joypads().size():
		var j: int = Input.get_connected_joypads()[0]; var B := []; var ES := [0, 1, 2, 3, 9, 10, -4, -5, 4, 6, 7, 8, 11, 12, 13, 14]
		for i in ES:
			var v: float = Input.get_joy_axis(j, (-i) as JoyAxis) if i < 0 else (1.0 if Input.is_joy_button_pressed(j, i as JoyButton) else 0.0); B.append({"pressed": v > .5, "value": v})
		m.kol = {"axes": [Input.get_joy_axis(j, 0), Input.get_joy_axis(j, 1), Input.get_joy_axis(j, 2), Input.get_joy_axis(j, 3)], "buttons": B}
	yolla(m); E = []; bekl = true
func akis(dt: float) -> void:
	var v := get_viewport().get_viewport_rid(); var g := RenderingServer.viewport_get_measured_render_time_gpu(v); gms = lerpf(gms, g, .08); cms = lerpf(cms, RenderingServer.viewport_get_measured_render_time_cpu(v), .08)
	if not uyar or sin.has("--foto") or not get_window().has_focus(): yv = 0.0; return
	if bekS > 0: bekS -= dt; yv = 0.0; iyi = 0.0; return
	var but := 1000.0 / hedef * .90; var olcu := gms if gms > .05 else ft * 900.0
	if olcu > but: yv += dt; iyi = 0
	else: yv = 0.0; iyi = iyi + dt if olcu < but * .52 else 0.0
	if yv > .8:
		var a := 2 if olcu > but * 1.9 else 1; if qA < 0 and sev > 0: sev = maxi(0, sev - a); yukT += 1; kaydetA("k3", sev)
		elif qA >= 0 and olS < merd(qA).size() - 1: olS = mini(merd(qA).size() - 1, olS + a)
		else: yv = 0.0; return
		yv = 0.0; bekS = 1.2; kur()
	elif iyi > 5.0 + yukT * 12.0:
		iyi = 0.0; bekS = 1.2
		if qA < 0 and sev < 7: sev += 1; kaydetA("k3", sev); kur()
		elif qA >= 0 and olS > 0: olS -= 1; kur()
func sayac() -> String:
	var w := Vector2(get_window().size) * float(kq[1]); return "%d FPS  |  %s  |  %s  |  %d×%d → %d×%d  |  GPU %.1f ms  CPU %.1f ms  %s %.1f ms" % [Engine.get_frames_per_second(), RenderingServer.get_video_adapter_name(), [ara.ce("Hızlı", "Fast"), ara.ce("Orta", "Medium"), ara.ce("Yüksek", "High"), "Ultra", ara.ce("Sinema", "Cinema")][kq[0]], int(w.x), int(w.y), get_window().size.x, get_window().size.y, gms, cms, ara.ce("Oyun", "Game"), float(bs[0]) + float(bs[1])]
const KOD := {KEY_SPACE: "Space", KEY_ENTER: "Enter", KEY_KP_ENTER: "Enter", KEY_ESCAPE: "Escape", KEY_TAB: "Tab", KEY_UP: "ArrowUp", KEY_DOWN: "ArrowDown", KEY_LEFT: "ArrowLeft", KEY_RIGHT: "ArrowRight", KEY_BACKSPACE: "Backspace", KEY_COMMA: "Comma", KEY_PERIOD: "Period", KEY_MINUS: "Minus", KEY_EQUAL: "Equal", KEY_SEMICOLON: "Semicolon", KEY_SLASH: "Slash", KEY_BACKSLASH: "Backslash", KEY_BRACKETLEFT: "BracketLeft", KEY_BRACKETRIGHT: "BracketRight", KEY_APOSTROPHE: "Quote", KEY_QUOTELEFT: "Backquote"}
func kod(e: InputEventKey) -> String:
	var k := e.physical_keycode; if k == 0: k = e.keycode
	if k >= KEY_A and k <= KEY_Z: return "Key" + char(k)
	if k >= KEY_0 and k <= KEY_9: return "Digit" + char(k)
	if k >= KEY_F1 and k <= KEY_F12: return "F%d" % (k - KEY_F1 + 1)
	var y := "Right" if e.location == KEY_LOCATION_RIGHT else "Left"; if k == KEY_SHIFT: return "Shift" + y
	if k == KEY_CTRL: return "Control" + y
	if k == KEY_ALT: return "Alt" + y
	return KOD.get(k, "")
func _input(e: InputEvent) -> void:
	if e is InputEventKey and not e.echo:
		if e.pressed and e.physical_keycode == KEY_F11: tamEkran(); return
		var f := get_viewport().gui_get_focus_owner()
		if f is LineEdit and f.is_visible_in_tree():
			if e.pressed and e.physical_keycode == KEY_ESCAPE: E.append(["soh", ""] if f == ara.sohG else ["k", "Escape"])
			return
		var c := kod(e); if c == "": return
		if e.pressed: E.append(["k", c, char(e.unicode) if e.unicode else c]); basm[c] = 1
		else: E.append(["K", c]); basm.erase(c)
	elif e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED: fareE(e.relative)
	elif e is InputEventMouseButton and (mod == "play" or mod == "foto") and kap == 0 and e.pressed:
		var c: String = {MOUSE_BUTTON_LEFT: "Space" if mod == "foto" else "KeyF", MOUSE_BUTTON_RIGHT: "Space" if mod == "play" else "", MOUSE_BUTTON_WHEEL_UP: "TekerY", MOUSE_BUTTON_WHEEL_DOWN: "TekerA"}.get(e.button_index, "")
		if c != "": E.append(["k", c, c]); E.append(["K", c])
func _notification(n: int) -> void:
	if n == NOTIFICATION_APPLICATION_FOCUS_OUT and hazir and not sin.has("--foto"): E.append(["blur"]); if kilit: kilit = false; E.append(["kilit", 0]); Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if n == NOTIFICATION_WM_CLOSE_REQUEST: get_tree().quit()
## yalnız sınama: --foto=klasör --adim="js@saniye@ad;..."
var sinK := false
func _physics_process(_d: float) -> void:
	if hazir and sin.has("--foto") and not sinK: sinK = true; sina()
func bir(t: float) -> void:
	kareIste(t)
	while bekl:
		if paket() == 0: OS.delay_usec(200)
func sina() -> void:
	isin = -1; sah.isit = false; ara.ortu(-1.0)
	if sin.has("--kalite"): qA = int(sin["--kalite"]); olcek = float(sin.get("--olcek", "1")); sah.kaliteKoy(qA, olcek)
	var tm := Time.get_ticks_msec() + 200.0
	for i in 3: tm += 33; bir(tm)
	if sin.has("--kalite"): sah.kaliteKoy(qA, olcek)
	var dos := FileAccess.get_file_as_string(sin["--adim"]); for sa in dos.split("\n"):
		if sa.strip_edges() == "": continue
		var p := sa.split("@"); if p[0].begins_with("!"): tusla(p[0].substr(1))
		elif p[0].strip_edges() != "": E.append(["js", p[0]])
		var n := maxi(1, int(float(p[1]) * 30))
		for i in n:
			tm += 33.34; bir(tm)
			if i % 6 == 0 or (p.size() > 3 and not p[3].is_valid_int()): await get_tree().process_frame
		if p.size() > 2 and p[2].strip_edges() != "":
			for i in (int(p[3]) if p.size() > 3 and p[3].is_valid_int() else (1 if p.size() > 3 else 6)): await RenderingServer.frame_post_draw
		if p.size() > 2 and p[2].strip_edges() != "": await profil()
		if p.size() > 2 and p[2].strip_edges() != "": get_viewport().get_texture().get_image().save_png(sin["--foto"] + "/" + p[2].strip_edges() + ".png"); print("foto ", p[2], " ses ", snappedf(AudioServer.get_bus_peak_volume_left_db(0, 0), .1), " ", mod, " cizim ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " ucgenM ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000000.0, " beyin ", bs, " bellekMB ", OS.get_static_memory_usage() / 1000000, " kartMB ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1000000)
	if sin.has("--abl"): await abl()
	get_tree().quit()
func tusla(a: String) -> void:
	for q in a.split(" "):
		var e := InputEventKey.new(); var bir_ := q.substr(0, 1); e.physical_keycode = OS.find_keycode_from_string(q.substr(1)); e.keycode = e.physical_keycode; e.pressed = bir_ == "+"; Input.parse_input_event(e)
	Input.flush_buffered_events()
func kalite3() -> bool: return qA > 2 or olcek < 1

var cT := -1; var cN := 0
func canli() -> void:
	if cT < 0: cT = Time.get_ticks_msec(); cN = kareNo
	var g := (Time.get_ticks_msec() - cT) / 1000.0
	if g > 12.0 and not sin.has("a"): sin["a"] = "1"; tusla("+Enter")
	if g > 13.0 and not sin.has("b"): sin["b"] = "1"; tusla("-Enter")
	if g > float(sin["--canli"]): get_viewport().get_texture().get_image().save_png(sin["--resim"]); print("canli mod ", mod, " kare ", kareNo - cN, " cizilen ", Engine.get_frames_drawn(), " fare ", Input.mouse_mode, " beyin ", bs); get_tree().quit()

var PR := {}
func profil() -> void:
	var v := get_viewport().get_viewport_rid(); RenderingServer.viewport_set_measure_render_time(v, true)
	for i in 3: await RenderingServer.frame_post_draw
	var za := Time.get_ticks_usec(); var gp := 0.0; var cp := 0.0
	for i in 6: await RenderingServer.frame_post_draw; gp += RenderingServer.viewport_get_measured_render_time_gpu(v); cp += RenderingServer.viewport_get_measured_render_time_cpu(v)
	print("BORU ", boru()); print("SURE kare ", (Time.get_ticks_usec() - za) / 6000.0, " ms, gpu ", gp / 6, " cpu ", cp / 6)
	var l := []
	for q in PR: l.append("%d: %dx %.2fms %dB" % [q, PR[q][0], PR[q][1] / 1000.0 / PR[q][0], PR[q][2] / PR[q][0]])
	print("PROFIL ", l); PR = {}
	for t in [[0, "goz"], [1, "golge"]]: print("  ", t[1], " nesne ", RenderingServer.viewport_get_render_info(v, t[0], 0), " ucgenM ", RenderingServer.viewport_get_render_info(v, t[0], 1) / 1e6, " cizim ", RenderingServer.viewport_get_render_info(v, t[0], 2))
	var L := []; var top_ := 0
	for i in sah.nes:
		var n = sah.nes[i]; if not n.get("v", false) or not sah.geo.has(n.g): continue
		var g = sah.geo[n.g]; var u: int = g.get("uc", 0) * (n.get("c", 1) if n.k == 2 else 1); top_ += u; L.append([u, n.k, n.get("c", 1), g.get("uc", 0), g.get("ix", 0), sah.malzB[n.m].key, n.h.ad, n.get("gl", 0)])
	L.sort_custom(func(a, b): return a[0] > b[0]); print("TOPLAM ", top_ / 1e6, " nesne ", L.size()); for q in L.slice(0, 45): print("  U ", q)

func olcS(ad: String) -> void:
	var v := get_viewport().get_viewport_rid(); for i in 4: await RenderingServer.frame_post_draw
	var g := 0.0; for i in 4: await RenderingServer.frame_post_draw; g += RenderingServer.viewport_get_measured_render_time_gpu(v)
	print("ABL ", ad, " ", snappedf(g / 4, 1.0))
func abl() -> void:
	var o: Environment = sah.ort; var g: DirectionalLight3D = sah.gunes; var v := get_viewport(); var z := Time.get_ticks_msec()
	while Time.get_ticks_msec() - z < 50000: await RenderingServer.frame_post_draw
	await olcS("temel"); await olcS("temel"); o.volumetric_fog_enabled = false; await olcS("-hacim"); o.volumetric_fog_enabled = true; await olcS("+hacim"); await olcS("+hacim"); o.volumetric_fog_enabled = false; await olcS("-hacim"); v.scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR; await olcS("-fsr"); v.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR2; v.scaling_3d_scale = .77; await olcS("fsr .77")
func boru() -> Array:
	var l := []; for i in [6, 7, 8, 9, 10]: l.append(RenderingServer.get_rendering_info(i))
	return l
func fareE(r: Vector2) -> void:
	if E.size() and E[-1][0] == "f": E[-1][1] += r.x; E[-1][2] += r.y
	else: E.append(["f", r.x, r.y])
## fotoğraf modu: yazıları gizler, kareyi Resimler klasörüne yazar
func fotoCek() -> void:
	ara.hud.visible = false; for i in 2: await RenderingServer.frame_post_draw
	var im := get_viewport().get_texture().get_image(); ara.hud.visible = true; var k := OS.get_system_dir(OS.SYSTEM_DIR_PICTURES); if k == "" or not DirAccess.dir_exists_absolute(k): k = OS.get_user_data_dir()
	k = k.path_join(ara.ce("Kayıp Şehir", "The Lost City")); DirAccess.make_dir_recursive_absolute(k); var z := Time.get_datetime_string_from_system().replace(":", "-").replace("T", "_"); var y := k.path_join(z + ".png"); var h := im.save_png(y) if im else ERR_CANT_CREATE; ara.bildir(ara.ce("Fotoğraf kaydedildi", "Photo saved") if h == OK else ara.ce("Fotoğraf kaydedilemedi", "Could not save the photo"), y if h == OK else "")
