extends Node
# Ses: beyinden gelen komutları çalar
var dongu := {}; var tek := {}; var akis := {}; var kanal := {"mus": 1.0, "ort": 1.0, "kon": 1.0, "efk": 1.0}; var ana := .9; var bas := 1.0; var basH := 1.0; var basT := .4; var dondu := false
func _ready() -> void:
	for q in [["Efekt", "Master"], ["Muzik", "Master"], ["Ortam", "Master"], ["Konusma", "Master"], ["Yanki", "Master"], ["Sol", "Efekt"], ["Sag", "Efekt"], ["Sol2", "Efekt"], ["Sag2", "Efekt"]]: AudioServer.add_bus(); var i := AudioServer.bus_count - 1; AudioServer.set_bus_name(i, q[0]); AudioServer.set_bus_send(i, q[1])
	for q in [["Sol", -.8], ["Sag", .8], ["Sol2", -.4], ["Sag2", .4]]: var e := AudioEffectPanner.new(); e.pan = q[1]; AudioServer.add_bus_effect(AudioServer.get_bus_index(q[0]), e)
	var r := AudioEffectReverb.new(); r.room_size = .82; r.damping = .45; r.wet = .75; r.dry = 0.0; r.hipass = .1; AudioServer.add_bus_effect(AudioServer.get_bus_index("Yanki"), r); var c := AudioEffectCompressor.new(); c.threshold = -14; c.ratio = 3; AudioServer.add_bus_effect(0, c); AudioServer.add_bus_effect(0, AudioEffectHardLimiter.new())
func ak(n: String) -> AudioStream:
	if not akis.has(n): var y := "res://ses/%s.ogg" % n; akis[n] = load(y) if ResourceLoader.exists(y) else null
	return akis[n]
func onYukle() -> void:
	for f in ResourceLoader.list_directory("res://ses"): var n := f.get_basename(); if not n.begins_with("k_") and f.ends_with(".ogg"): ak(n)
func db(v: float) -> float: return linear_to_db(maxf(v, .00001))
func cal(n: String, g: float, rate: float, at: float, bus: String, bek := 0.0) -> AudioStreamPlayer:
	var s := ak(n); if s == null: return null
	var p := AudioStreamPlayer.new(); p.stream = s; p.volume_db = db(g); p.pitch_scale = clampf(rate, .05, 4); p.bus = bus; add_child(p); p.finished.connect(p.queue_free)
	if bek > .01: get_tree().create_timer(bek).timeout.connect(func(): if is_instance_valid(p): p.play(at))
	else: p.play(at)
	return p
func sustur(p, f: float) -> void:
	if p != null and is_instance_valid(p): var t := create_tween(); t.tween_property(p, "volume_db", -60.0, maxf(.03, f)); t.tween_callback(p.queue_free)
func komut(L: Array) -> void:
	for k in L:
		match k[0]:
			"efekt":
				var pan: float = k[5]; var bus := "Efekt" if absf(pan) < .2 else (("Sag" if pan > .6 else "Sag2") if pan > 0 else ("Sol" if pan < -.6 else "Sol2")); var P := [cal(k[2], k[3], k[4], k[6], bus, k[8])]; if k[9] > .05: P.append(cal(k[2], k[3] * k[9], k[4], k[6], "Yanki", k[8]))
				tek[int(k[1])] = P; if k[7] > 0: get_tree().create_timer(k[7] + k[8]).timeout.connect(func(): for p in P: sustur(p, .06))
			"soyle": var P := [cal("k_" + k[2], k[5], 1.0, k[3], "Konusma")]; if k[6] > .05: P.append(cal("k_" + k[2], k[5] * k[6], 1.0, k[3], "Yanki"))
			"kes": if tek.has(int(k[1])): for p in tek[int(k[1])]: sustur(p, k[2])
			"kis": if tek.has(int(k[1])) and is_instance_valid(tek[int(k[1])][0]): tek[int(k[1])][0].volume_db = db(k[2])
			"dongu": dur(k[1]); dongu[k[1]] = {"n": k[2], "v": 0.0, "P": [], "b": "Muzik" if k[3] else "Ortam"}; yeni(dongu[k[1]], true)
			"seviye": if dongu.has(k[1]): dongu[k[1]].v = k[2]
			"dur": dur(k[1])
			"bas": basH = k[1]; basT = maxf(.05, k[2])
			"kanal": kanal.mus = k[1]; kanal.ort = k[2]; kanal.kon = k[3]; kanal.efk = k[4]
			"ses": ana = k[1]
			"dondur": dondu = bool(k[1]); for p in get_children(): if p is AudioStreamPlayer: p.stream_paused = dondu
		if k[0] == "soyle": tek[int(k[1])] = konS(k)
var sonK: Array = []
func konS(k: Array) -> Array:
	var P := []; for p in get_children(): if p is AudioStreamPlayer and p.bus in ["Konusma", "Yanki"] and not p.has_meta("k"): p.set_meta("k", 1); P.append(p)
	basH = k[7]; basT = .12; get_tree().create_timer(k[4]).timeout.connect(func(): basH = 1.0; basT = .5; for p in P: sustur(p, .04)); return P
func yeni(d: Dictionary, ilk: bool) -> void:
	var p := cal(d.n, .00001, 1.0, 0.0, d.b); if p: d.P.append({"p": p, "t": 0.0, "u": p.stream.get_length(), "ilk": ilk}); p.stream_paused = dondu
func dur(n: String) -> void:
	if dongu.has(n): for q in dongu[n].P: if is_instance_valid(q.p): q.p.queue_free()
	dongu.erase(n)
func _process(dt: float) -> void:
	AudioServer.set_bus_volume_db(0, db(ana)); bas = lerpf(bas, basH, 1.0 - exp(-dt / basT)); AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Muzik"), db(kanal.mus * bas)); AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Ortam"), db(kanal.ort)); AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Konusma"), db(kanal.kon)); AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Efekt"), db(kanal.efk)); AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Yanki"), db(kanal.efk)); if dondu: return
	for n in dongu:
		var d: Dictionary = dongu[n]; var ek := false
		for q in d.P:
			if not is_instance_valid(q.p): q.u = 0; continue
			q.t += dt; var x := minf(2.0, q.u * .2); var g := 1.0; if not q.ilk: g = clampf(q.t / x, 0, 1)
			g *= clampf((q.u - q.t) / x, 0, 1); q.p.volume_db = db(d.v * g); if q.t > q.u - x and not q.has("s"): q.s = 1; ek = true
		d.P = d.P.filter(func(q): return q.u > 0); if ek: yeni(d, false)
