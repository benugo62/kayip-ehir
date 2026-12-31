extends SceneTree
## 4K kaplamaları sinema.pck dosyasına koyar: godot --headless --path godot -s araclar/paket/sinema.gd -- hedef.pck
func _init() -> void:
	var p := PCKPacker.new(); var h: String = OS.get_cmdline_user_args()[0]; p.pck_start(h); var n := 0
	for f in DirAccess.get_files_at("res://doku4"):
		if not f.ends_with(".import"): continue
		var c := ConfigFile.new(); c.load("res://doku4/" + f); p.add_file("res://doku4/" + f, "res://doku4/" + f)
		for d in c.get_value("deps", "dest_files", []): p.add_file(d, ProjectSettings.globalize_path(d)); n += 1
	print("paket ", p.flush(), " dosya ", n); quit()
