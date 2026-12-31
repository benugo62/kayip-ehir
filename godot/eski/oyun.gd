extends Node3D
# Kayıp Şehir — meydan denemesi
const DUV := {"adobe":["plaster","stone",.50,.42,.40,1.0,1.1],"white":["worn","rubble",.52,.30,.52,1.0,1.3],"ruin":["stone","rubble",.44,.40,.5,1.0,1.1],"block":["block","stone",.40,.36,.4,1.0,1.4],"sur":["sur","rubble",.37,.333,.5,1.0,1.35],"crypt":["rock","stone",.43,.42,.42,0.0,1.25]}
const BAS := {"cryptF":["floor",.42,.78],"wood":["wood",.7,.82],"planks":["planks",.7,.85],"gate":["gate",1.0,.7],"palm":["palm",1.0,.95],"reed":["reed",.8,1.0],"clay":["plaster",1.3,.72]}
const TEK := {"doorI":["gate",Vector2(1,1),.72],"rubbleI":["stone",Vector2(1,1),.95],"woodI":["palm",Vector2(1,2),.95],"woodP":["palm",Vector2(1,2),.95],"clayP":["plaster",Vector2(2,1.5),.75],"sackP":["reed",Vector2(2,1),1.0],"kasaM":["planks",Vector2(1,1),.86]}
var veri: Dictionary; var kol: Array = []; var yakin: Array = []; var yakinT := 0.0
var amari: Node3D; var anim: AnimationPlayer; var kam: Camera3D; var ort: Environment; var gunes: DirectionalLight3D; var yazi: Label; var adim_ses: AudioStreamPlayer
var pos := Vector3(1.2, 0, 1.4); var yon := PI; var hiz := 0.0; var ky := 0.0; var kp := .10; var kt := Vector3(); var kd := 2.75; var ks := .3; var fov := 52.0
var kalite := 2; var ft := .016; var yavas := 0.0; var duraklat := false; var onbellek := {}; var mat_say := 0; var faz := 0.0

func _ready() -> void:
	veri = JSON.parse_string(FileAccess.get_file_as_string("res://model/sehir_veri.json")); kol = veri.cols
	var s: Node = (load("res://model/sehir.glb") as PackedScene).instantiate(); add_child(s); var M: Array = []
	for m in veri.mats: M.append(malzeme(m))
	for n in s.find_children("*", "MeshInstance3D", true, false):
		var i := int(String(n.name).get_slice("_m", 1)); n.material_override = M[i]; var ad: String = veri.mats[i].k
		n.gi_mode = GeometryInstance3D.GI_MODE_STATIC
		if ad in ["ironI", "iron", "bone2", "bone", "lattice"]: n.visibility_range_end = 60.0; n.visibility_range_end_margin = 4.0
		elif String(veri.mats[i].ck).begins_with("ot"): n.visibility_range_end = 45.0; n.visibility_range_end_margin = 6.0; n.cast_shadow = 0
	amari = (load("res://model/amari.glb") as PackedScene).instantiate(); add_child(amari); giydir(); anim = amari.find_children("*", "AnimationPlayer", true, false)[0]
	for a in anim.get_animation_list(): anim.get_animation(a).loop_mode = Animation.LOOP_LINEAR
	anim.play("dur"); kam = Camera3D.new(); kam.near = .06; kam.far = 900.0; add_child(kam); kam.make_current(); isik(); arayuz(); sesler(); pos.y = zemin(pos.x, pos.z); kt = pos + Vector3(0, 1.16, 0); kaliteKoy(2); guncelle(.016)
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--foto="): foto(a.get_slice("=", 1))

func dk(n: String) -> Texture2D:
	return load("res://doku/" + n) as Texture2D
func sh(n: String, p: Dictionary) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://kod/%s.gdshader" % n)
	for k in p: m.set_shader_parameter(k, p[k])
	return m
func v3(a) -> Vector3: return Vector3(a[0], a[1], a[2])
func malzeme(m: Dictionary) -> Material:
	var k: String = m.k; var ck: String = m.ck; var gn := dk("gurultu.png")
	if ck.begins_with("ground"): return sh("zemin", {"kc": dk("sand_c.png"), "ky": dk("sand_y.png"), "tc": dk("pave_c.png"), "ty": dk("pave_y.png"), "gn": gn})
	if DUV.has(k): var d: Array = DUV[k]; return sh("duvar", {"ca": dk(d[0] + "_c.png"), "ya": dk(d[0] + "_y.png"), "cb": dk(d[1] + "_c.png"), "yb": dk(d[1] + "_y.png"), "gn": gn, "peel": d[2], "sa": d[3], "sb": d[4], "tozlu": d[5], "ns": d[6]})
	if BAS.has(k): var d: Array = BAS[k]; return sh("basit", {"c": dk(d[0] + "_c.png"), "y": dk(d[0] + "_y.png"), "gn": gn, "olcu": Vector2.ONE * d[1], "puruz": d[2], "paket": d[0] != "reed"})
	if TEK.has(k): var d: Array = TEK[k]; return sh("basit", {"c": dk(d[0] + "_c.png"), "y": dk(d[0] + "_y.png"), "gn": gn, "olcu": d[1], "puruz": d[2], "boya": v3(m.col), "paket": d[0] != "reed"})
	if k == "esya" or k == "esyab": return sh("esya", {"c": dk("esya_c.webp"), "n": dk("esya_n.webp"), "r": dk("esya_r.webp"), "metal": 1.0 if k == "esya" else 0.0})
	if ck.begins_with("ot"): return sh("yaprak", {"ot": 1.0})
	if ck.begins_with("ta"): return sh("yaprak", {"ot": 0.0})
	var p := {"boya": v3(m.col), "puruz": m.r, "metal": m.m, "isik": v3(m.em)}; var t = m.get("tex"); var im = m.get("img")
	if t: return sh("basit", {"c": dk(t + "_c.png"), "y": dk(t + "_y.png"), "gn": gn, "puruz": m.r, "boya": v3(m.col)})
	if im and String(im).ends_with(".png"): p.c = dk(im)
	if m.tr: return sh("saydam", p)
	if ck.begins_with("cloth"): p.dalga = .05; p.gecir = .5
	return sh("genel", p)

func giydir() -> void:
	var T := {"skin_skin": ["boy_0.jpg", "boy_1.jpg", .5], "eyes_eyes": ["boy_2.jpg", "", .12], "eyebrows_eyebrow001": ["boy_3.webp", "", .8], "eyelashes_eyelashes01": ["boy_4.webp", "", .8], "teeth_teeth_base": ["boy_5.webp", "", .6], "outfits_male_casualsuit06": ["boy_8.jpg", "boy_9.jpg", .9], "shoes_shoes01": ["boy_6.jpg", "boy_7.jpg", .55], "taki_boncuk": ["boy_12.png", "", .26]}
	for n in amari.find_children("*", "MeshInstance3D", true, false):
		n.gi_mode = GeometryInstance3D.GI_MODE_DYNAMIC; n.extra_cull_margin = 1.0; var ad := String(n.name)
		if ad == "hair_sac": n.material_override = sh("sac", {"c": dk("boy_11.webp")}); n.cast_shadow = 0; continue
		if not T.has(ad): continue
		var q: Array = T[ad]; var m := StandardMaterial3D.new(); m.albedo_texture = dk(q[0]); m.roughness = q[2]
		if q[1] != "": m.normal_enabled = true; m.normal_texture = dk(q[1]); m.normal_scale = .8
		if ad == "skin_skin": m.subsurf_scatter_enabled = true; m.subsurf_scatter_strength = .12; m.subsurf_scatter_skin_mode = true; m.metallic_specular = .4
		if ad.begins_with("outfits"): m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.metallic_specular = .25
		if ad.begins_with("eyeb") or ad.begins_with("eyel"): m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.cull_mode = BaseMaterial3D.CULL_DISABLED; n.cast_shadow = 0; m.albedo_color = Color(.42, .32, .28) if ad.begins_with("eyeb") else Color(.16, .13, .12)
		n.material_override = m

func isik() -> void:
	gunes = DirectionalLight3D.new(); add_child(gunes); gunes.look_at_from_position(Vector3(-.70, .40, -.66), Vector3.ZERO); gunes.light_color = Color("#ffb06a"); gunes.light_energy = 2.5; gunes.shadow_enabled = true; gunes.directional_shadow_max_distance = 110.0; gunes.directional_shadow_split_1 = .06; gunes.directional_shadow_split_2 = .18; gunes.directional_shadow_split_3 = .45; gunes.directional_shadow_blend_splits = true; gunes.shadow_normal_bias = 1.2; gunes.shadow_bias = .04; gunes.light_angular_distance = .6; gunes.light_volumetric_fog_energy = 1.1
	ort = Environment.new(); var g := Sky.new(); g.sky_material = sh("gok", {"g": load("res://gok/gok_gun.jpg")}); g.radiance_size = Sky.RADIANCE_SIZE_256; ort.sky = g; ort.background_mode = Environment.BG_SKY; ort.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; ort.ambient_light_sky_contribution = 1.0; ort.ambient_light_energy = 1.0; ort.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	ort.tonemap_mode = Environment.TONE_MAPPER_AGX; ort.tonemap_exposure = 1.05; ort.ssao_enabled = true; ort.ssao_radius = 1.1; ort.ssao_intensity = 2.2; ort.ssil_enabled = false; ort.glow_enabled = true; ort.glow_intensity = .5; ort.glow_bloom = .04; ort.glow_hdr_threshold = 1.2
	ort.fog_enabled = true; ort.fog_light_color = Color("#c08a62"); ort.fog_density = .0022; ort.fog_sun_scatter = .25; ort.fog_sky_affect = .0; ort.volumetric_fog_density = .0055; ort.volumetric_fog_albedo = Color("#e0b890"); ort.volumetric_fog_anisotropy = .65; ort.volumetric_fog_length = 60.0; ort.volumetric_fog_ambient_inject = .25; ort.volumetric_fog_sky_affect = 0.0
	ort.sdfgi_use_occlusion = true; ort.sdfgi_bounce_feedback = .45; ort.sdfgi_cascades = 4; ort.sdfgi_min_cell_size = .2; ort.sdfgi_energy = 1.0; ort.adjustment_enabled = true; ort.adjustment_contrast = 1.08; ort.adjustment_saturation = 1.10
	var w := WorldEnvironment.new(); w.environment = ort; add_child(w); toz()

func toz() -> void:
	var p := GPUParticles3D.new(); p.amount = 260; p.lifetime = 9.0; p.preprocess = 9.0; p.visibility_aabb = AABB(Vector3(-14, -4, -14), Vector3(28, 10, 28)); var m := ParticleProcessMaterial.new(); m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX; m.emission_box_extents = Vector3(11, 3, 11); m.gravity = Vector3.ZERO; m.initial_velocity_min = .1; m.initial_velocity_max = .35; m.direction = Vector3(1, .1, .3); m.spread = 40.0; m.turbulence_enabled = true; m.turbulence_noise_strength = .3; p.process_material = m; var q := QuadMesh.new(); q.size = Vector2(.006, .006); var s := StandardMaterial3D.new(); s.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED; s.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; s.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; s.albedo_color = Color(1, .85, .6, .35); q.material = s; p.draw_pass_1 = q; p.name = "Toz"; add_child(p)

func arayuz() -> void:
	var c := CanvasLayer.new(); add_child(c); yazi = Label.new(); yazi.position = Vector2(18, 14); yazi.add_theme_font_size_override("font_size", 16); yazi.add_theme_color_override("font_color", Color(1, .95, .85, .9)); yazi.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .7)); c.add_child(yazi)
	var y := Label.new(); y.text = "WASD yürü  ·  Shift koş  ·  Fare bak  ·  1 Hızlı  2 Yüksek  3 Ultra  ·  F11 tam ekran  ·  Esc fareyi bırak / çık"; y.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT); y.offset_left = 18; y.offset_top = -38; y.add_theme_font_size_override("font_size", 15); y.add_theme_color_override("font_color", Color(1, .95, .85, .75)); y.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .7)); c.add_child(y)
func sesler() -> void:
	for q in [["wind", -16.0], ["explore", -10.0]]: var a := AudioStreamPlayer.new(); var s: AudioStreamMP3 = load("res://ses/%s.mp3" % q[0]); s.loop = true; a.stream = s; a.volume_db = q[1]; add_child(a); a.play()

func kaliteKoy(k: int) -> void:
	kalite = clampi(k, 0, 3); var v := get_viewport(); ort.ssil_enabled = kalite > 2; ort.volumetric_fog_enabled = kalite > 1; ort.ssao_enabled = kalite > 0; ort.ambient_light_energy = 1.3; v.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR; v.scaling_3d_scale = [.6, .77, 1.0, 1.0][kalite]; v.use_taa = false; v.msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X][kalite]; RenderingServer.directional_shadow_atlas_set_size([2048, 2048, 4096, 8192][kalite], true); gunes.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS if kalite < 1 else DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS; v.mesh_lod_threshold = [3.0, 2.0, 1.0, .7][kalite]

func zemin(x: float, z: float) -> float:
	var h: Dictionary = veri.yer; var a := clampf(x - h.x0, 0, h.nx - 1.001); var b := clampf(z - h.z0, 0, h.nz - 1.001); var i := int(a); var j := int(b); var u := a - i; var w := b - j; var n := int(h.nx); var H: Array = h.h
	return lerpf(lerpf(H[j * n + i], H[j * n + i + 1], u), lerpf(H[(j + 1) * n + i], H[(j + 1) * n + i + 1], u), w)
func carp(p: Vector3, r: float) -> Vector3:
	for it in 2:
		for b in yakin:
			if p.y + 1.1 < b[6] or p.y + .35 > b[7]: continue
			var dx: float = p.x - b[0]; var dz: float = p.z - b[1]; if absf(dx) > b[8] + r or absf(dz) > b[8] + r: continue
			var lx: float = dx * b[4] - dz * b[5]; var lz: float = dx * b[5] + dz * b[4]; var ex: float = lx - clampf(lx, -b[2], b[2]); var ez: float = lz - clampf(lz, -b[3], b[3]); var d := sqrt(ex * ex + ez * ez); if d >= r: continue
			var ox := 0.0; var oz := 0.0
			if d > 1e-5: ox = ex / d * (r - d); oz = ez / d * (r - d)
			else:
				var px: float = b[2] - absf(lx); var pz: float = b[3] - absf(lz)
				if px < pz: ox = signf(lx) * (px + r)
				else: oz = signf(lz) * (pz + r)
			p.x += ox * b[4] + oz * b[5]; p.z += -ox * b[5] + oz * b[4]
	return p
func dolu(p: Vector3, r: float) -> bool:
	for b in yakin:
		if b[9] > 0 or p.y < b[6] - r or p.y > b[7] + r: continue
		var dx: float = p.x - b[0]; var dz: float = p.z - b[1]
		if absf(dx * b[4] - dz * b[5]) < b[2] + r and absf(dx * b[5] + dz * b[4]) < b[3] + r: return true
	return false
func yum(a: float, b: float, k: float, dt: float) -> float: return lerpf(a, b, 1.0 - exp(-k * dt))

func guncelle(dt: float) -> void:
	yakinT -= dt
	if yakinT <= 0: yakinT = .25; yakin = kol.filter(func(b): return absf(pos.x - b[0]) < b[8] + 7.0 and absf(pos.z - b[1]) < b[8] + 7.0)
	var g := Vector2(float(Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT)) - float(Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT)), float(Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN)) - float(Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP)))
	var jv := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y)); if jv.length() > .18: g = jv
	ky -= Input.get_joy_axis(0, JOY_AXIS_RIGHT_X) * 2.6 * dt if absf(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X)) > .15 else 0.0
	if test_g != Vector2.ZERO: g = test_g
	var m := minf(1.0, g.length()); var kos := Input.is_physical_key_pressed(KEY_SHIFT) or Input.is_joy_button_pressed(0, JOY_BUTTON_B) or test_kos; var hedef := 0.0
	if m > .05: g = g.normalized(); var sx := g.x * cos(ky) + g.y * sin(ky); var sz := -g.x * sin(ky) + g.y * cos(ky); yon += angle_difference(yon, atan2(sx, sz)) * (1.0 - exp(-9.0 * dt)); hedef = 4.3 if kos else 1.42 * maxf(.55, m)
	hiz = yum(hiz, hedef, 7.0 if hedef > hiz else 9.0, dt); var o := pos; pos.x += sin(yon) * hiz * dt; pos.z += cos(yon) * hiz * dt; pos = carp(pos, .27); var ger := Vector2(pos.x - o.x, pos.z - o.z).length() / maxf(dt, .001); if ger < hiz: hiz = yum(hiz, ger, 10.0, dt)
	pos.y = yum(pos.y, zemin(pos.x, pos.z), 14.0, dt); amari.position = pos; amari.rotation.y = yon
	var ad := "dur" if hiz < .16 else ("yuru" if hiz < 2.6 else "kos"); var ts := 1.0 if ad == "dur" else clampf(hiz / (1.42 if ad == "yuru" else 4.3), .55, 1.35)
	if anim.current_animation != ad:
		var f := anim.current_animation_position / anim.current_animation_length if anim.current_animation != "" and anim.current_animation != "dur" else 0.0; anim.play(ad, .28)
		if ad != "dur" and f > 0: anim.seek(f * anim.current_animation_length, false)
	anim.speed_scale = ts
	kt.x = yum(kt.x, pos.x, 14, dt); kt.z = yum(kt.z, pos.z, 14, dt); kt.y = yum(kt.y, pos.y + 1.16, 8, dt); var D := Vector3(sin(ky) * cos(kp), sin(kp), cos(ky) * cos(kp)); var R := Vector3(cos(ky), 0, -sin(ky)); var want := 2.75 + (.35 if hiz > 2.2 else 0.0) - maxf(0, -kp) * 1.6; var s2 := .3
	for i in range(1, 4): if dolu(kt + R * .3 * i / 3.0, .14): s2 = .3 * (i - 1) / 3.0; break
	ks = yum(ks, s2, 8, dt); var ok := want
	for i in range(1, 13):
		var p := kt + R * ks + D * want * i / 12.0
		if dolu(p, .16) or p.y < zemin(p.x, p.z) + .16: ok = maxf(.55, want * (i - 1) / 12.0); break
	kd = yum(kd, ok, 22.0 if ok < kd else 2.4, dt); kam.position = kt + R * ks + D * kd; kam.look_at(kt + R * ks - D); fov = yum(fov, 52.0 + (7.0 if hiz > 2.2 else 0.0), 3, dt); kam.fov = fov; amari.visible = kd > .62
	var t := get_node_or_null("Toz"); if t: t.position = pos + Vector3(0, 1.5, 0)

func _process(dt: float) -> void:
	if foto_on: return
	guncelle(minf(dt, .05)); ft = lerpf(ft, dt, .05)
	if Engine.get_process_frames() % 20 == 0: yazi.text = "Kayıp Şehir — meydan denemesi\n%d FPS  ·  %s  ·  %s" % [roundi(1.0 / maxf(ft, .0001)), ["En hafif", "Hızlı", "Yüksek", "Ultra"][kalite], RenderingServer.get_video_adapter_name()]
	if ft > 1.0 / 42.0 and kalite > 0 and Time.get_ticks_msec() > 6000: yavas += dt
	else: yavas = maxf(0, yavas - dt)
	if yavas > 4.0: yavas = -6.0; kaliteKoy(kalite - 1)
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED: ky -= e.relative.x * .0024; kp = clampf(kp + e.relative.y * .0020, -.45, 1.1)
	elif e is InputEventMouseButton and e.pressed and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	elif e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_1: kaliteKoy(1); yavas = 0
			KEY_2: kaliteKoy(2); yavas = 0
			KEY_3: kaliteKoy(3); yavas = -20
			KEY_F11: var w := get_window(); w.mode = Window.MODE_WINDOWED if w.mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_ESCAPE:
				if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED: Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
				else: get_tree().quit()

var test_g := Vector2.ZERO; var test_kos := false; var foto_on := false
## yalnız sınama: --foto=klasör|kalite|x,z,yon,kam,sure,hareket;...
func foto(a: String) -> void:
	foto_on = true; var P := a.split("|"); kaliteKoy(int(P[1])); var no := 0
	for q in P[2].split(";"):
		var s := q.split(","); pos = Vector3(float(s[0]), 0, float(s[1])); yon = float(s[2]); ky = float(s[3]); if s.size() > 6: kp = float(s[6])
		pos.y = zemin(pos.x, pos.z); yakinT = 0; hiz = 0; kt = pos + Vector3(0, 1.16, 0); kd = 2.75; test_g = Vector2(0, -1) if s[5] != "0" else Vector2.ZERO; test_kos = s[5] == "2"
		for i in int(float(s[4]) * 30): guncelle(1.0 / 30.0); anim.advance(1.0 / 30.0)
		for i in (24 if kalite > 2 else 4): await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png("%s/g%d.png" % [P[0], no]); no += 1; print("foto ", no, " pos ", pos, " cizim ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " ucgen ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
	get_tree().quit()
