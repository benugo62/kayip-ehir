extends Node3D
# Beyinden gelen sahneyi ekran kartına kurar ve her kare günceller
var RS := RenderingServer; var dokular := {}; var malz := {}; var malzB := {}; var geo := {}; var ark := {}; var nes := {}; var isk := {}; var isik := {}; var bos: Texture2D; var gur: Texture2D; var kodO := {}; var G := {}; var SK := {}
var kam: Camera3D; var ort: Environment; var gunes: DirectionalLight3D; var gokM: ShaderMaterial; var kat: CameraAttributesPractical; var gokAd := ["", ""]; var kalite := 2; var golgeAc := []; var yaklas := 1.0
const AYNA := {"plaster": 1, "worn": 1, "stone": 1, "rubble": 1, "block": 1, "sand": 1, "pave": 1, "wood": 1, "planks": 1, "gate": 1, "rock": 1, "floor": 1, "palm": 1, "sur": 1, "reed": 1}

func _ready() -> void:
	var im := Image.create(4, 4, false, Image.FORMAT_RGBA8); im.fill(Color.WHITE); bos = ImageTexture.create_from_image(im); gur = load("res://doku/gurultu.png"); hacimKur()
	kam = Camera3D.new(); kam.near = .05; kam.far = 1400.0; add_child(kam); kam.make_current(); kat = CameraAttributesPractical.new(); kam.attributes = kat
	gunes = DirectionalLight3D.new(); add_child(gunes); gunes.shadow_enabled = true; gunes.directional_shadow_max_distance = 130.0; gunes.directional_shadow_split_1 = .05; gunes.directional_shadow_split_2 = .15; gunes.directional_shadow_split_3 = .42; gunes.directional_shadow_blend_splits = true; gunes.shadow_normal_bias = 1.1; gunes.shadow_bias = .035; gunes.light_angular_distance = .55; gunes.directional_shadow_fade_start = .9
	ort = Environment.new(); gokM = ShaderMaterial.new(); gokM.shader = load("res://kod/gok.gdshader"); var s := Sky.new(); s.sky_material = gokM; s.radiance_size = Sky.RADIANCE_SIZE_128; s.process_mode = Sky.PROCESS_MODE_INCREMENTAL; ort.sky = s; ort.background_mode = Environment.BG_SKY; ort.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; ort.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	ort.tonemap_mode = Environment.TONE_MAPPER_AGX; ort.ssao_radius = 1.0; ort.ssao_intensity = 2.0; ort.ssao_power = 1.4; ort.glow_enabled = true; ort.glow_intensity = .55; ort.glow_bloom = .03; ort.glow_hdr_threshold = 1.15; ort.fog_enabled = true; ort.fog_sky_affect = 0.0; ort.volumetric_fog_length = 64.0; ort.volumetric_fog_sky_affect = 0.0; ort.volumetric_fog_anisotropy = .6; ort.volumetric_fog_ambient_inject = .2; ort.ssr_max_steps = 56; ort.ssr_fade_in = .12; ort.ssr_fade_out = 2.0; ort.adjustment_enabled = true
	var w := WorldEnvironment.new(); w.environment = ort; add_child(w)

## ışık haritası: 174 x 98 x 32 hücre
func hacimKur() -> void:
	var im: Image = load("res://isik/hacim.png").get_image(); if im.is_compressed(): im.decompress()
	im.convert(Image.FORMAT_RGBA8); var L: Array[Image] = []; for i in 32: L.append(im.get_region(Rect2i(0, i * 98, 174, 98)))
	hac = ImageTexture3D.new(); hac.create(Image.FORMAT_RGBA8, 174, 98, 32, false, L); RS.global_shader_parameter_add("uHac", RenderingServer.GLOBAL_VAR_TYPE_SAMPLER3D, hac)
var hac: ImageTexture3D
func kureler(d: Dictionary) -> void:
	for k in d:
		var t = d[k]; if t == null: continue
		var tip: int = {"float": RenderingServer.GLOBAL_VAR_TYPE_FLOAT, "vec2": RenderingServer.GLOBAL_VAR_TYPE_VEC2, "vec3": RenderingServer.GLOBAL_VAR_TYPE_VEC3, "vec4": RenderingServer.GLOBAL_VAR_TYPE_VEC4}[t]; if G.has(k): continue
		G[k] = t; if ProjectSettings.has_setting("shader_globals/" + k): continue
		RS.global_shader_parameter_add(k, tip, {"float": 0.0, "vec2": Vector2.ZERO, "vec3": Vector3.ZERO, "vec4": Vector4.ZERO}[t])
func vek(v: Array) -> Variant:
	match v.size():
		2: return Vector2(v[0], v[1])
		3: return Vector3(v[0], v[1], v[2])
		4: return Vector4(v[0], v[1], v[2], v[3])
	return v[0] if v.size() else 0.0

func dokuKoy(h: Dictionary, b: PackedByteArray, o: int) -> void:
	var t := {"h": h}
	if h.p.has("d"): t.t = resim(h, b, o)
	else:
		var s: String = h.get("src", ""); var y := ""
		if s == "gurultu.png": y = s
		elif s.ends_with("_n") and AYNA.has(s.trim_suffix("_n")): y = s.trim_suffix("_n") + "_y.png"; t.pk = 1
		elif AYNA.has(s): y = s + "_c.png"; t.pk = 1
		elif s in ["c.webp", "n.webp", "r.webp"]: y = "esya_" + s
		elif s == "ripple_n": y = "ripple_n.webp"
		else: y = s
		if y != "" and ResourceLoader.exists("res://doku/" + y): t.t = load("res://doku/" + y); t.ad = y if y.begins_with("esya_") else ""
		else: t.t = bos; if s != "": print("DOKU YOK ", s)
	dokular[int(h.i)] = t
func resim(h: Dictionary, b: PackedByteArray, o: int) -> ImageTexture:
	var im := Image.create_from_data(int(h.g), int(h.y), false, Image.FORMAT_RGBA8, b.slice(o + int(h.p.d[0]), o + int(h.p.d[0]) + int(h.p.d[1]))); if im.get_width() <= 2048 and im.get_width() > 8: im.generate_mipmaps()
	return ImageTexture.create_from_image(im)
func dokuYeni(h: Dictionary, b: PackedByteArray, o: int) -> void:
	var t = dokular.get(int(h.i)); if t == null: return
	var im := Image.create_from_data(int(h.g), int(h.y), false, Image.FORMAT_RGBA8, b.slice(o + int(h.p.d[0]), o + int(h.p.d[0]) + int(h.p.d[1]))); im.generate_mipmaps(); t.t.set_image(im)
func dk(i) -> Texture2D:
	var t = dokular.get(int(i)); return t.t if t else bos
func paketMi(i) -> bool:
	var t = dokular.get(int(i)); return t != null and t.has("pk")
func dosya(i) -> String: return String(dokular[int(i)].h.get("src", "")).trim_suffix("_n") if dokular.has(int(i)) else ""

func shader(kod: String) -> Shader:
	if not kodO.has(kod): var s := Shader.new(); s.code = kod; kodO[kod] = s
	return kodO[kod]
func uygula(m: ShaderMaterial, u: Dictionary) -> void:
	for k in u:
		var v = u[k]
		if v is Dictionary:
			if v.has("ortak"): continue
			if v.has("t"): m.set_shader_parameter(k, dk(v.t))
			elif v.has("v"): m.set_shader_parameter(k, vek(v.v))
			elif v.has("m"): m.set_shader_parameter(k, matris(v.m))
			elif v.has("d"):
				var a: Array = v.d
				if a.size() and a[0] is Array:
					var L := PackedVector3Array(); var L4 := PackedVector4Array()
					for q in a:
						if q.size() == 3: L.append(vek(q))
						elif q.size() == 4: L4.append(vek(q))
					m.set_shader_parameter(k, L if L.size() else L4)
				else: m.set_shader_parameter(k, PackedFloat32Array(a))
		else: m.set_shader_parameter(k, float(v))
func matris(e: Array) -> Projection: return Projection(Vector4(e[0], e[1], e[2], e[3]), Vector4(e[4], e[5], e[6], e[7]), Vector4(e[8], e[9], e[10], e[11]), Vector4(e[12], e[13], e[14], e[15]))
func malzemeKoy(h: Dictionary) -> void:
	malzB[int(h.i)] = h
## malzeme, onu kullanan nesnenin türüne göre kurulur (deri, örnek, tek)
func mat(i: int, tur: int, g: Dictionary) -> ShaderMaterial:
	var h: Dictionary = malzB[i]; var d := bool(g.get("sk", 0)); var on := tur == 2; var ekl: Array = g.get("ek", []); var it: bool = ekl.size() > 0 and ekl[0][0] == "aIt"; var ha: bool = ekl.size() > 1 and ekl[1][0] == "aIu"; var ren := bool(g.get("renk", 0))
	var anah := "%d|%d%d%d%d%d" % [i, int(d), int(on), int(it), int(ha), int(ren)]; if malz.has(anah): return malz[anah].m
	var m := ShaderMaterial.new(); malz[anah] = {"m": m, "i": i}; if not malzB[i].has("L"): h.L = []
	h.L.append(m); m.render_priority = 0
	if h.has("kod"): m.shader = shader(h.kod); uygula(m, h.u); return m
	var k: String = h.key; var u: Dictionary = h.u
	if k.begins_with("wall"): m.shader = load("res://kod/duvar.gdshader"); ikili(m, "ca", "ya", dosya(h.map)); ikili(m, "cb", "yb", dosya(u.tS.t)); m.set_shader_parameter("gn", gur); m.set_shader_parameter("peel", u.uPeel); m.set_shader_parameter("sa", u.uSa); m.set_shader_parameter("sb", u.uSb); m.set_shader_parameter("tozlu", u.uDusty); m.set_shader_parameter("ns", h.ns[0]); return m
	if k.begins_with("simple"): m.shader = load("res://kod/basit.gdshader"); var a := dosya(h.map); ikili(m, "c", "y", a); m.set_shader_parameter("gn", gur); m.set_shader_parameter("olcu", Vector2.ONE * float(u.uSc)); m.set_shader_parameter("puruz", h.r); m.set_shader_parameter("ns", h.ns[0]); m.set_shader_parameter("paket", a != "reed"); return m
	if k.begins_with("ground"): m.shader = load("res://kod/zemin.gdshader"); ikili(m, "kc", "ky", "sand"); ikili(m, "tc", "ty", "pave"); m.set_shader_parameter("gn", gur); return m
	if k.begins_with("sac"): m.shader = load("res://kod/sac.gdshader"); m.set_shader_parameter("c", dk(h.map)); for q in ["uSc", "uSk", "uKr"]: m.set_shader_parameter(q, u[q])
	if k.begins_with("sac"): return m
	if k.begins_with("atki"): m.shader = load("res://kod/atki.gdshader"); m.set_shader_parameter("gn", gur); uygula(m, u); return m
	if k.begins_with("lule"): m.shader = load("res://kod/lule%s.gdshader" % k.substr(4, 1)); uygula(m, u); return m
	var D: Array = []; var ek := ""; var mod: Array = ["diffuse_burley"]; var say := bool(h.tr) or float(h.op) < .999
	if d: D.append("DERI")
	if on: D.append("ORNEK")
	if ren and h.vc: D.append("RENKLI")
	elif ren and on: D.append("RENKLI")
	if h.map: D.append("MAP"); if paketMi(h.map): D.append("PAKET")
	if h.nm: D.append("NOR")
	if h.rm: D.append("RUZ")
	if h.am: D.append("ALFA")
	if h.emm: D.append("EMI")
	if float(h.at) > 0: D.append("KESIK")
	if it and d and k.begins_with("kumas"): D.append("HALKA" if ha else "IT"); ek += "uniform float itK=0.0; uniform vec4 itA[4]; uniform vec4 itE[4]; uniform vec3 itY=vec3(0.0,-1.0,0.0); uniform float itM=0.05; uniform mat4 haM; uniform float haY=0.0;\n"
	elif it and d: D.append("IT"); ek += "uniform float itK=0.0; uniform vec4 itA[4]; uniform vec4 itE[4]; uniform vec3 itY=vec3(0.0,-1.0,0.0); uniform float itM=0.05;\n"
	if ha and not "HALKA" in D: D.append("HALKA"); D.erase("IT"); ek += "uniform mat4 haM; uniform float haY=0.0;\n"
	if k.begins_with("kumas") and k.ends_with("renk"): D.append("BOYALI")
	if k.begins_with("kumas"): D.append("KUMAS"); ek += "uniform sampler2D tKu:repeat_enable,filter_linear_mipmap_anisotropic; uniform vec3 uKc=vec3(1.0,0.0,0.0); uniform float uKt=10.0; uniform float uKs=0.5; uniform vec3 uKr=vec3(1.0); uniform float uKk=0.0; uniform vec3 uSavG; uniform vec4 uEt=vec4(0.0);\n"
	elif k.begins_with("ten"): D.append("TEN"); ek += "uniform vec3 uYc; uniform float uYs=0.06; uniform float uKz=0.0; uniform float uTer=0.0;\n"
	elif k.begins_with("goz"): D.append("GOZ"); ek += "uniform vec3 uEy;\n"
	elif k.begins_with("ruh"): D.append("RUH"); ek += "uniform float uK=1.0; uniform vec3 uC;\n"; say = true
	elif k.begins_with("kum"): D.append("KUM"); ek += "uniform float uD=0.0; uniform float uGl=0.0; uniform float uK=1.0;\n"
	elif k.begins_with("su"): D.append("SU")
	elif k.begins_with("derinsu"): D.append("DERINSU")
	elif k.begins_with("magara"): D.append("MAGARA")
	elif k.begins_with("kristal"): D.append("KRISTAL")
	elif k.begins_with("engel"): D.append("ENGEL")
	elif k.begins_with("balina"): D.append("BALINA"); ek += "uniform float uW=0.0;\n"
	elif k.begins_with("kürk"): D.append("KURK"); ek += "uniform float uL=0.0; uniform float uOlc=0.01; uniform float uKs=1.0;\n"
	elif k.begins_with("bone") and on: D.append("KEMIK")
	elif k.begins_with("cloth"): D.append("BEZ"); ek += "uniform float uAmp=0.05; uniform float uHang=0.0; uniform float uTr=0.2;\n"
	elif k.begins_with("ta") or k.begins_with("ot"): D.append("YAPRAK"); if k.begins_with("ot"): D.append("OT")
	if say: D.append("SAYDAM")
	if h.tip == "MeshBasicMaterial" or h.tip == "PointsMaterial" or h.tip == "SpriteMaterial" or h.tip == "LineBasicMaterial": D.append("DUZISIK"); mod = ["unshaded"]; if int(h.bl) == 2 or not h.sis: mod.append("fog_disabled")
	mod.append(["cull_back", "cull_front", "cull_disabled"][int(h.sd)] if not k.begins_with("kumas") else ("cull_disabled" if int(h.sd) == 2 else "cull_back")); if int(h.bl) == 2: mod.append("blend_add"); if not "SAYDAM" in D: D.append("SAYDAM")
	if not h.dt: mod.append("depth_test_disabled")
	if not h.dw: mod.append("depth_draw_never")
	if tur == 3: D.append("SPR")
	var kod := "shader_type spatial;\nrender_mode %s;\n" % ",".join(mod)
	for q in D: kod += "#define %s\n" % q
	kod += "#include \"res://kod/uber.gdshaderinc\"\n" + ek + "void vertex(){\n#include \"res://kod/uber_v.gdshaderinc\"\n" + ("{ float s1=length(MODEL_MATRIX[0].xyz),s2=length(MODEL_MATRIX[1].xyz); MODELVIEW_MATRIX=VIEW_MATRIX*mat4(INV_VIEW_MATRIX[0]*s1,INV_VIEW_MATRIX[1]*s2,INV_VIEW_MATRIX[2],MODEL_MATRIX[3]); }\n" if tur == 3 else "") + ("POINT_SIZE=%s;\n" % ("clamp(float(%f)*900.0/max(0.1,-(MODELVIEW_MATRIX*vec4(VERTEX,1.0)).z),1.0,64.0)" % h.sz if h.sa else "%f" % h.sz) if tur == 4 else "") + "}\nvoid fragment(){\n#include \"res://kod/uber_f.gdshaderinc\"\n}\n" + ("void light(){\n#include \"res://kod/ten_isik.gdshaderinc\"\n}\n" if "TEN" in D else ("void light(){\n#include \"res://kod/kumas_isik.gdshaderinc\"\n}\n" if "KUMAS" in D else ""))
	m.shader = shader(kod); m.set_shader_parameter("gn", gur); m.set_shader_parameter("boya", vek(h.c) if h.c else Vector3.ONE); m.set_shader_parameter("op", h.op); m.set_shader_parameter("emis", vek(h.em)); m.set_shader_parameter("puruz", h.r); m.set_shader_parameter("metal", h.m); m.set_shader_parameter("kes", h.at); m.set_shader_parameter("nsc", Vector2(h.ns[0], h.ns[1]) if h.ns is Array else Vector2.ONE)
	for q in [["tMap", h.map, "RO", "FL"], ["tNor", h.nm, "RN", "FN"], ["tRuz", h.rm, "", ""], ["tAlfa", h.am, "", ""], ["tEm", h.emm, "", ""]]:
		if q[1]: var t: Dictionary = dokular[int(q[1])]; if t.get("ad", "") != "": bagla(m, q[0], t.ad)
		if q[1]: var t: Dictionary = dokular[int(q[1])]; if t.get("ad", "") == "": m.set_shader_parameter(q[0], t.t)
		if q[1]: var t: Dictionary = dokular[int(q[1])]; if q[2] != "": m.set_shader_parameter(q[2], Vector4(t.h.r[0], t.h.r[1], t.h.o[0], t.h.o[1])); m.set_shader_parameter(q[3], 1.0 if t.h.f else 0.0)
	if h.am and not h.map: var t: Dictionary = dokular[int(h.am)]; m.set_shader_parameter("RO", Vector4(t.h.r[0], t.h.r[1], t.h.o[0], t.h.o[1])); m.set_shader_parameter("FL", 1.0 if t.h.f else 0.0)
	uygula(m, u); return m
func ikili(m: ShaderMaterial, a: String, b: String, n: String) -> void:
	bagla(m, a, "%s_c.png" % n); bagla(m, b, "%s_y.png" % n)
## Sinema kademesi 4K kaplamaları kullanır; arka planda yüklenir, hazır olunca yerine geçer
var SN := OS.get_cmdline_user_args(); var TB := {}; var T4 := {}; var bek4 := []; var dort4 := false
func bagla(m: ShaderMaterial, p: String, ad: String) -> void:
	if not TB.has(ad): TB[ad] = []
	TB[ad].append([m, p]); m.set_shader_parameter(p, T4[ad] if T4.has(ad) else load("res://doku/" + ad))
func ad4(ad: String) -> String: return "res://doku4/" + (ad.trim_suffix(".webp") + ".png" if ad.begins_with("esya_") else ad)
func dortK(ac: bool) -> void:
	if ac == dort4: return
	dort4 = ac; bek4.clear()
	if ac:
		for ad in TB: if ResourceLoader.exists(ad4(ad)) and ResourceLoader.load_threaded_request(ad4(ad)) == OK: bek4.append(ad)
	else:
		T4.clear(); for ad in TB: for q in TB[ad]: q[0].set_shader_parameter(q[1], load("res://doku/" + ad))
func bak4() -> void:
	for ad in bek4.duplicate():
		var d := ResourceLoader.load_threaded_get_status(ad4(ad)); if d == ResourceLoader.THREAD_LOAD_IN_PROGRESS: continue
		bek4.erase(ad); if d != ResourceLoader.THREAD_LOAD_LOADED: continue
		T4[ad] = ResourceLoader.load_threaded_get(ad4(ad)); for q in TB[ad]: q[0].set_shader_parameter(q[1], T4[ad])
		if not isit: return

func geoKoy(h: Dictionary, b: PackedByteArray, o: int) -> void:
	var i := int(h.i); var A: Array = []; A.resize(Mesh.ARRAY_MAX); var p: Dictionary = h.p; var al := func(k: String) -> PackedByteArray: return b.slice(o + int(p[k][0]), o + int(p[k][0]) + int(p[k][1]))
	A[Mesh.ARRAY_VERTEX] = al.call("p").to_vector3_array(); var bic := 0
	if p.has("n"): A[Mesh.ARRAY_NORMAL] = al.call("n").to_vector3_array()
	if p.has("u"): A[Mesh.ARRAY_TEX_UV] = al.call("u").to_vector2_array()
	if p.has("t"): A[Mesh.ARRAY_TANGENT] = al.call("t").to_float32_array()
	if p.has("c"): A[Mesh.ARRAY_CUSTOM0] = al.call("c"); h.renk = 1; bic |= Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT
	if p.has("e0"): A[Mesh.ARRAY_CUSTOM1] = al.call("e0").to_float32_array(); bic |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT
	if p.has("e1"): A[Mesh.ARRAY_CUSTOM2] = al.call("e1").to_float32_array(); bic |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT
	if p.has("j"): A[Mesh.ARRAY_BONES] = al.call("j").to_int32_array(); A[Mesh.ARRAY_WEIGHTS] = al.call("w").to_float32_array()
	if p.has("i"): A[Mesh.ARRAY_INDEX] = al.call("i").to_int32_array()
	var e = geo.get(i); var r: RID
	if e: r = e.r; RS.mesh_clear(r); RS.mesh_set_custom_aabb(r, AABB())
	else: r = RS.mesh_create()
	h.erase("p"); geo[i] = {"r": r, "h": h}; if A[Mesh.ARRAY_VERTEX].size() == 0 or (p.has("i") and p.i[1] == 0): return
	geo[i].uc = (p.i[1] / 12) if p.has("i") else A[Mesh.ARRAY_VERTEX].size() / 3; geo[i].ix = int(p.has("i"))
	var BS := []
	var am: ArrayMesh = null
	if h.has("mo"):
		am = ArrayMesh.new(); am.blend_shape_mode = Mesh.BLEND_SHAPE_MODE_NORMALIZED
		for k in int(h.mo): am.add_blend_shape("m%d" % k)
		for k in int(h.mo):
			var Q: Array = []; Q.resize(Mesh.ARRAY_MAX); Q[Mesh.ARRAY_VERTEX] = al.call("mp%d" % k).to_vector3_array(); var n0 := PackedVector3Array(); 
			if p.has("mn%d" % k): n0 = al.call("mn%d" % k).to_vector3_array()
			else: n0.resize(A[Mesh.ARRAY_VERTEX].size())
			Q[Mesh.ARRAY_NORMAL] = n0; if A[Mesh.ARRAY_TANGENT] != null: Q[Mesh.ARRAY_TANGENT] = A[Mesh.ARRAY_TANGENT]
			BS.append(Q)
	if not yukB and not am and int(h.z) == 0 and geo[i].uc > 1200 and not p.has("j") and not h.has("duz"):
		var z := {"i": i, "A": A, "bic": bic, "lod": {}}; z.is = WorkerThreadPool.add_task(lodla.bind(z)); LB.append(z); return
	if am: am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, BS, {}, bic); geo[i].am = am; geo[i].r = am.get_rid(); return
	RS.mesh_add_surface_from_arrays(r, [RenderingServer.PRIMITIVE_TRIANGLES, RenderingServer.PRIMITIVE_LINES, RenderingServer.PRIMITIVE_LINE_STRIP, RenderingServer.PRIMITIVE_POINTS][int(h.z)], A, BS, {}, bic)
var LB := []; var yukB := false
## uzaktaki büyük parçalar için kendiliğinden sadeleşen kopyalar
static func lodla(z: Dictionary) -> void:
	var a := []; a.resize(Mesh.ARRAY_MAX); for q in [Mesh.ARRAY_VERTEX, Mesh.ARRAY_NORMAL, Mesh.ARRAY_TEX_UV, Mesh.ARRAY_INDEX]: a[q] = z.A[q]
	if a[Mesh.ARRAY_INDEX] == null or a[Mesh.ARRAY_NORMAL] == null: return
	var im := ImporterMesh.new(); im.add_surface(Mesh.PRIMITIVE_TRIANGLES, a); im.generate_lods(25.0, 60.0, [])
	for q in im.get_surface_lod_count(0): z.lod[im.get_surface_lod_size(0, q)] = im.get_surface_lod_indices(0, q)
func lodBit(hepsi := false) -> void:
	var K := []
	for z in LB:
		if not hepsi and not WorkerThreadPool.is_task_completed(z.is): K.append(z); continue
		WorkerThreadPool.wait_for_task_completion(z.is); RS.mesh_add_surface_from_arrays(geo[z.i].r, RenderingServer.PRIMITIVE_TRIANGLES, z.A, [], z.lod, z.bic); geo[z.i].lod = z.lod.size()
	LB = K; if hepsi: yukB = true
func dort() -> RID:
	if not geo.has(-1): var q := QuadMesh.new(); geo[-1] = {"r": q.get_rid(), "h": {"q": q}}
	return geo[-1].r

func geoVar(i: int) -> void:
	if not geo.has(i): geo[i] = {"r": RS.mesh_create(), "h": {}}
## hiç elenmeyen nesnelerin kutusu kamerayla birlikte taşınır: uzak bölgede de çizilir
var HEPG := []; var kamK := Vector3.ZERO
func kutuTasi() -> void:
	if kam.global_position.distance_squared_to(kamK) < 3600: return
	kamK = kam.global_position; for r in HEPG: RS.instance_set_custom_aabb(r, AABB(kamK - Vector3(220, 160, 220), Vector3(440, 420, 440)))
func nesneKoy(h: Dictionary) -> void:
	if int(h.k) != 3: geoVar(int(h.g))
	var n := {"h": h, "g": int(h.g), "m": int(h.m), "k": int(h.k), "mm": RID()}; var r := RS.instance_create(); n.r = r; nes[int(h.i)] = n; RS.instance_set_scenario(r, get_world_3d().scenario); RS.instance_set_visible(r, false)
	if n.k == 2: n.mm = RS.multimesh_create(); RS.multimesh_set_mesh(n.mm, geo[n.g].r); RS.instance_set_base(r, n.mm)
	elif n.k == 3: RS.instance_set_base(r, dort())
	else: RS.instance_set_base(r, geo[n.g].r)
	if n.k == 1: RS.instance_attach_skeleton(r, isk[int(h.sk)].r); RS.instance_set_custom_aabb(r, AABB(Vector3(-900, -200, -900), Vector3(1800, 500, 1800))); n.sk = int(h.sk); if not isk[n.sk].has("N"): isk[n.sk].N = []
	if n.k == 1: isk[n.sk].N.append(r)
	if n.k != 1 and h.bs and (h.bs[3] == null or not h.fc):
		if n.k == 2: HEPG.append(r); RS.instance_set_custom_aabb(r, AABB(kamK - Vector3(220, 160, 220), Vector3(440, 420, 440)))
		else: RS.instance_set_custom_aabb(r, AABB(Vector3(-900, -200, -900), Vector3(1800, 500, 1800)))
	if String(malzB[n.m].key).begins_with("ground"): h.go = 0
	var sab: bool = n.k != 1 and n.k != 3 and n.k != 4 and not malzB[n.m].tr; RS.instance_geometry_set_flag(r, RenderingServer.INSTANCE_FLAG_USE_BAKED_LIGHT, sab); RS.instance_geometry_set_flag(r, RenderingServer.INSTANCE_FLAG_USE_DYNAMIC_GI, true)
	golgeK(n); matK(n)
func golgeK(n: Dictionary) -> void:
	var m: Dictionary = malzB[n.m]; var g: bool = bool(n.h.go) or (n.k == 0 and not String(m.key).begins_with("ground") and m.tip == "MeshStandardMaterial" and not m.tr and (String(m.key) != "" and n.h.fc)); if m.tr or m.has("kod") or String(m.key).begins_with("sac") or n.k > 2: g = false
	n.gl = int(g); RS.instance_geometry_set_cast_shadows_setting(n.r, RenderingServer.SHADOW_CASTING_SETTING_ON if g else RenderingServer.SHADOW_CASTING_SETTING_OFF)
func matK(n: Dictionary) -> void:
	var m := mat(n.m, n.k, geo[n.g].h if n.k != 3 else {}); RS.instance_geometry_set_material_override(n.r, m.get_rid()); n.mt = m
	if int(n.h.ro) != 0: m.render_priority = clampi(int(n.h.ro), -100, 100)
func nesneD(h: Dictionary) -> void:
	var n = nes.get(int(h.i)); if n == null: return
	if h.has("g"): geoVar(int(h.g)); n.g = int(h.g); (RS.multimesh_set_mesh(n.mm, geo[n.g].r) if n.k == 2 else RS.instance_set_base(n.r, geo[n.g].r)); if n.k == 1: RS.instance_attach_skeleton(n.r, isk[n.sk].r)
	if h.has("m"): n.m = int(h.m); golgeK(n)
	matK(n)
func ornekK(h: Dictionary, b: PackedByteArray, o: int) -> void:
	var n = nes.get(int(h.i)); if n == null: return
	var c := int(h.n); if n.get("c", -1) != c: n.c = c; RS.multimesh_allocate_data(n.mm, c, RenderingServer.MULTIMESH_TRANSFORM_3D, true, true)
	if c: RS.multimesh_set_buffer(n.mm, b.slice(o + int(h.p.f[0]), o + int(h.p.f[0]) + int(h.p.f[1])).to_float32_array())
func iskK(h: Dictionary) -> void:
	var r := RS.skeleton_create(); RS.skeleton_allocate_data(r, int(h.n)); isk[int(h.i)] = {"r": r, "n": int(h.n)}
func geoSil(i: int) -> void:
	if geo.has(i): var r: RID = geo[i].r; geo.erase(i); RS.free_rid(r)

func kareK(h: Dictionary, b: PackedByteArray, o: int, dt: float) -> void:
	var p: Dictionary = h.p; var ID := b.slice(o + int(p.id[0]), o + int(p.id[0]) + int(p.id[1])).to_int32_array(); var F := b.slice(o + int(p.fl[0]), o + int(p.fl[0]) + int(p.fl[1])).to_float32_array(); var q := 0
	for i in h.GZ: var n = nes.get(int(i)); if n: RS.instance_set_visible(n.r, false); n.v = false
	for i in ID:
		if i & 0x40000000: var n0 = nes.get(i & 0x3fffffff); if n0: RS.instance_set_visible(n0.r, true)
		if i & 0x40000000: continue
		var n = nes.get(i)
		if n: RS.instance_set_transform(n.r, Transform3D(Vector3(F[q], F[q + 4], F[q + 8]), Vector3(F[q + 1], F[q + 5], F[q + 9]), Vector3(F[q + 2], F[q + 6], F[q + 10]), Vector3(F[q + 3], F[q + 7], F[q + 11]))); if not n.get("v", false): n.v = true; RS.instance_set_visible(n.r, true)
		q += 12
	var SI := b.slice(o + int(p.si[0]), o + int(p.si[0]) + int(p.si[1])).to_int32_array(); var S := b.slice(o + int(p.sf[0]), o + int(p.sf[0]) + int(p.sf[1])).to_float32_array(); q = 0
	var B := b.slice(o + int(p.sb[0]), o + int(p.sb[0]) + int(p.sb[1])).to_float32_array()
	for a in range(0, SI.size(), 2):
		var r: RID = isk[SI[a]].r; var kt := AABB(Vector3(B[a * 3], B[a * 3 + 1], B[a * 3 + 2]), Vector3(B[a * 3 + 3], B[a * 3 + 4], B[a * 3 + 5])); for z in isk[SI[a]].get("N", []): RS.instance_set_custom_aabb(z, kt)
		for j in SI[a + 1]: RS.skeleton_bone_set_transform(r, j, Transform3D(Vector3(S[q], S[q + 4], S[q + 8]), Vector3(S[q + 1], S[q + 5], S[q + 9]), Vector3(S[q + 2], S[q + 6], S[q + 10]), Vector3(S[q + 3], S[q + 7], S[q + 11]))); q += 12
	for m in h.MO:
		var n = nes.get(int(m[0]))
		if n: for j in m[1].size(): RS.instance_set_blend_shape_weight(n.r, j, float(m[1][j]) if m[1][j] != null else 0.0)
	for m in h.MU:
		var e: Dictionary = malzB[int(m.i)]
		for x in e.get("L", []):
			if m.s and not e.has("kod"): x.set_shader_parameter("boya", Vector3(m.s[0], m.s[1], m.s[2])); x.set_shader_parameter("op", m.s[3]); x.set_shader_parameter("emis", Vector3(m.s[4], m.s[5], m.s[6]))
			if m.u: uygula(x, m.u)
	for t in h.ITL:
		for x in malzB[int(t[0])].get("L", []):
			var A := PackedVector4Array(); var E := PackedVector4Array()
			for j in 4: A.append(Vector4(t[1][j * 4], t[1][j * 4 + 1], t[1][j * 4 + 2], t[1][j * 4 + 3])); E.append(Vector4(t[2][j * 4], t[2][j * 4 + 1], t[2][j * 4 + 2], t[2][j * 4 + 3]))
			x.set_shader_parameter("itK", 1.0); x.set_shader_parameter("itA", A); x.set_shader_parameter("itE", E); x.set_shader_parameter("itY", vek(t[3])); x.set_shader_parameter("itM", t[5]); x.set_shader_parameter("haY", t[6]); if t[4]: x.set_shader_parameter("haM", matris(t[4]))
	for k in h.u:
		if G.get(k) != null: RS.global_shader_parameter_set(k, h.u[k] if h.u[k] is float else vek(h.u[k]))
	var K: Array = h.k; kam.global_transform = Transform3D(Vector3(K[0], K[4], K[8]), Vector3(K[1], K[5], K[9]), Vector3(K[2], K[6], K[10]), Vector3(K[3], K[7], K[11])); kam.fov = clampf(h.fov, 2, 150); kutuTasi(); bak4(); RS.global_shader_parameter_set("uKam", kam.global_position); ortam(h, dt); isiklar(h.IS)

var gkS := {}
func gk(k: String, v: Variant) -> void:
	if gkS.has(k) and (gkS[k] == v or not (v is Texture2D) and v != null and typeof(v) != TYPE_BOOL and yakin(gkS[k], v)): return
	gkS[k] = v; gokM.set_shader_parameter(k, v)
func yakin(a: Variant, b: Variant) -> bool:
	if a is float and (b is float or b is int): return absf(a - b) < .002
	if a is Vector3 and b is Vector3: return a.distance_to(b) < .002
	if a is Vector4 and b is Vector4: return a.distance_to(b) < .01
	return false
func ortam(h: Dictionary, _dt: float) -> void:
	var g: Dictionary = h.g; var f: Dictionary = h.fx; var u: float = h.u.get("uUnder", 0.0); var d: Vector3 = vek(g.dir); if absf(d.y) > .999: d.x += .01
	gunes.look_at_from_position(d, Vector3.ZERO); gunes.light_color = Color(g.sun[0], g.sun[1], g.sun[2]).linear_to_srgb(); gunes.light_energy = float(g.sunI) / 3.0; gunes.visible = g.sunI > .02; gunes.light_volumetric_fog_energy = clampf(float(f.vol) * 14.0, 0.0, 2.2) * (1.0 - u)
	for i in 2:
		var a = g.a if i == 0 else g.b; if a == null: continue
		if gokAd[i] != a[0]: gokAd[i] = a[0]; gk("g%d" % i, load("res://gok/gok_%s.jpg" % a[0]))
		var y: float = {"gun": 214.56, "safak": 220.32, "ay": 215.77, "yildiz": 215.62, "aksam": 216.45}[a[0]]; var el0: float = {"gun": 13.5, "safak": 6.5, "ay": 38.2, "yildiz": 17.0, "aksam": 5.0}[a[0]]; var az := rad_to_deg(atan2(d.x, -d.z)); var el := maxf(1.0, rad_to_deg(asin(d.y))); gk("a%d" % i, Vector4(a[1], y - az, 0, clampf(el0 / el, .35, 2.2))); gk("t%d" % i, Vector3(a[2], a[3], a[4]))
	gk("gec", g.e if g.b else 0.0); gk("ufuk", vek(g.hor)); gk("disk", vek(g.disc)); gk("gd", d.normalized()); gk("ay", g.moon); gk("simsek", clampf(g.fl, 0, 2)); gk("yer", u)
	var hc := Color((g.h1[0] * .65 + g.h2[0] * .35), (g.h1[1] * .65 + g.h2[1] * .35), (g.h1[2] * .65 + g.h2[2] * .35)); ort.ambient_light_color = hc.linear_to_srgb(); ort.ambient_light_sky_contribution = lerpf(.62, 0.0, u); ort.ambient_light_energy = lerpf((.40 * float(g.env) + .34 * float(g.hI)) * lerpf(1.0, 1.12, clampf(g.moon, 0, 1)), float(g.hI) * .30, u); ort.background_energy_multiplier = 1.0
	var sf: float = f.storm; var sc: Array = f.sc; var fr := Color(g.sis[0], g.sis[1], g.sis[2]).lerp(Color(sc[0], sc[1], sc[2]) * .8, clampf(sf, 0, 1)); ort.fog_light_color = fr.linear_to_srgb(); ort.fog_light_energy = 1.0; ort.fog_density = float(g.sisD) * .62 + pow(sf, 1.5) * .22; ort.fog_sun_scatter = .22 * (1.0 - u); ort.fog_sky_affect = clampf(sf * 1.2, 0, 1)
	ort.volumetric_fog_enabled = kalite > 1 and bool(h.o.hac); ort.volumetric_fog_density = (.002 + float(f.vol) * .018) * (1.0 - sf) if u < .5 else .012; ort.volumetric_fog_albedo = fr.linear_to_srgb().lerp(Color.WHITE, .4)
	ort.tonemap_exposure = clampf(float(g.exp) * float(f.expo) * float(h.o.par) * 1.09 * (1.0 + .25 * u), 0.02, 6.0); ort.adjustment_contrast = clampf(float(f.con) + .05 * (1.0 - clampf(g.moon, 0, 1)) - .02 + float(h.o.kon) - 1.0, .6, 1.6); ort.adjustment_saturation = clampf(float(f.sat) * float(h.o.doy) * 1.18, 0, 2.2); ort.glow_intensity = float(f.bloom) * float(h.o.blo)
	ort.ssr_enabled = (kalite > 1 and int(h.o.yan) > 0 or int(h.o.yan) == 2 and kalite == 1) and (float(h.u.get("uWet", 0.0)) > .05 or isit); var dof: float = f.dof; var ac := kalite > 0 and dof > .24 and bool(h.o.dof); kat.dof_blur_far_enabled = ac; kat.dof_blur_near_enabled = ac and f.odak > .7
	if ac: kat.dof_blur_amount = clampf(dof * .085, .01, .16); kat.dof_blur_far_distance = f.odak * 1.12 + .10; kat.dof_blur_far_transition = maxf(.4, f.odak * 1.5); kat.dof_blur_near_distance = f.odak * .72; kat.dof_blur_near_transition = f.odak * .5
func isiklar(L: Array) -> void:
	var var_ := {}
	for a in L:
		var i := int(a[0]); var_[i] = 1; var l: Light3D = isik.get(i)
		if l == null:
			if a[7]: var s := SpotLight3D.new(); s.spot_attenuation = float(a[5]); s.spot_angle_attenuation = .7; l = s
			else: var o := OmniLight3D.new(); o.omni_attenuation = 1.0; o.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID; l = o
			add_child(l); isik[i] = l; l.light_size = pcss; l.shadow_bias = .06; l.shadow_normal_bias = 1.0
		l.visible = true; l.position = vek(a[1]); l.light_color = Color(a[2][0], a[2][1], a[2][2]).linear_to_srgb(); var r: float = a[4] if a[4] > 0 else 60.0; l.light_energy = float(a[3]) / PI; l.shadow_enabled = kalite > 0 and (bool(a[6]) or (kalite > 2 and a[3] > 3.0))
		if l is SpotLight3D: l.spot_range = r; l.spot_angle = rad_to_deg(a[8]); var y: Vector3 = vek(a[7]); l.look_at(l.position + y, Vector3.RIGHT if absf(y.y) > .99 else Vector3.UP); l.light_volumetric_fog_energy = 2.0
		else: l.omni_range = r; l.omni_attenuation = float(a[5]); l.light_volumetric_fog_energy = 1.0 * hale
	for i in isik: if not var_.has(i): isik[i].visible = false
var O := {}; var hale := 1.0
var isit := false; var pcss := 0.0; var fsr := false
## k: 0 hızlı, 1 orta, 2 yüksek, 3 ultra. olc: iç çözünürlük oranı, 1 ve üstü tam keskin
func kaliteKoy(k: int, olc := 1.0) -> void:
	var sin4 := k > 3; kalite = clampi(k, 0, 3); dortK(sin4 and not SN.has("--dokusuz")); var v := get_viewport(); var gk_: int = kalite if int(O.get("golge", -1)) < 0 else int(O.golge); hale = O.get("hale", 1.0); var ao := bool(O.get("ao", 1))
	ort.ssao_enabled = kalite > 0 and ao; ort.ssil_enabled = kalite > 2 and ao; RS.environment_set_ssao_quality(RenderingServer.ENV_SSAO_QUALITY_MEDIUM if kalite > 2 else (RenderingServer.ENV_SSAO_QUALITY_LOW if kalite > 1 else RenderingServer.ENV_SSAO_QUALITY_VERY_LOW), true, .5, 2, 25, 70)
	RS.environment_set_ssil_quality(RenderingServer.ENV_SSIL_QUALITY_LOW, true, .5, 3, 30, 80)
	fsr = true; v.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR2; v.scaling_3d_scale = clampf(olc, .5, 1.0); v.fsr_sharpness = .1; v.msaa_3d = Viewport.MSAA_DISABLED; v.screen_space_aa = Viewport.SCREEN_SPACE_AA_DISABLED; v.use_debanding = true
	RS.directional_shadow_atlas_set_size([2048, 2048, 4096, 4096][gk_], true); v.positional_shadow_atlas_size = [1024, 1024, 2048, 4096][gk_]; gunes.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS if gk_ < 1 else (DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS); gunes.directional_shadow_max_distance = [45.0, 70.0, 100.0, 150.0][gk_]; gunes.directional_shadow_blend_splits = gk_ > 2
	pcss = .06 if gk_ > 2 else 0.0; gunes.light_angular_distance = .55 if gk_ > 2 else 0.0; for i in isik: isik[i].light_size = pcss
	var f: int = [RenderingServer.SHADOW_QUALITY_SOFT_VERY_LOW, RenderingServer.SHADOW_QUALITY_SOFT_LOW, RenderingServer.SHADOW_QUALITY_SOFT_LOW, RenderingServer.SHADOW_QUALITY_SOFT_MEDIUM][gk_]; RS.directional_soft_shadow_filter_set_quality(f); RS.positional_soft_shadow_filter_set_quality(f)
	RS.sub_surface_scattering_set_quality([RenderingServer.SUB_SURFACE_SCATTERING_QUALITY_DISABLED, RenderingServer.SUB_SURFACE_SCATTERING_QUALITY_LOW, RenderingServer.SUB_SURFACE_SCATTERING_QUALITY_LOW, RenderingServer.SUB_SURFACE_SCATTERING_QUALITY_MEDIUM][kalite]); v.mesh_lod_threshold = [3.0, 2.0, 1.0, 1.0][kalite]
	if sin4:
		RS.directional_shadow_atlas_set_size(4096 if SN.has("--dokusuz") else 8192, true); RS.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_HIGH); RS.sub_surface_scattering_set_quality(RenderingServer.SUB_SURFACE_SCATTERING_QUALITY_HIGH); v.mesh_lod_threshold = .5; RS.environment_set_ssao_quality(RenderingServer.ENV_SSAO_QUALITY_HIGH, true, .5, 2, 25, 70)
	RS.environment_set_volumetric_fog_volume_size(96 if sin4 else 64, 96 if sin4 else 64); RS.camera_attributes_set_dof_blur_quality(RenderingServer.DOF_BLUR_QUALITY_HIGH if sin4 else RenderingServer.DOF_BLUR_QUALITY_MEDIUM, true)
