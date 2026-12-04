# Merge the hall per material, unwrap, bake the lighting into textures and export web_export/hall.glb.
# Run inside manor_hall.blend. Works in steps on a timer (Blender stays responsive between steps);
# progress is written to web_bake_hall/progress.json. The result is saved as manor_hall_web.blend.
import bpy, bmesh, json, math, os, time, traceback
D=bpy.data; sc=bpy.context.scene
ROOT=os.path.dirname(D.filepath) if "web" not in os.path.basename(D.filepath) else os.path.dirname(D.filepath)
OUT=os.path.join(ROOT,"web_bake_hall"); os.makedirs(OUT,exist_ok=True)
SAMPLES=int(globals().get("SAMPLES",192))
# material -> texture size. Everything not listed here keeps its own (unbaked) material.
SIZE={"Wall_Sage":4096,"Oak_Floor":4096,"Moulding_White":4096,"Ceiling_Plaster":2048,"Panel_Field":2048,"Door_Cream":512,"Pearl_Grey":1024,
      "Cabinet_Green":2048,"Cabinet_Wood":2048,"Curtain_Gold":2048,"Frieze_Blue":512,"Fir_Green":2048,"Fir_Green_Light":1024,"Marble_Top":1024,
      "Santa_Red_Lacquer":1024,"Walnut":1024,"Velvet_Cream":512,"Cream_Lacquer":1024,"Candle_Wax":256,"Check_Blue":512,"Ornament_Pearl":256,"Snow_White":256,"Inlay_Burgundy":256}
NOSHADOW=("Glass","Crystal","Mirror_Glass")
def log(**k):
    k["t"]=time.strftime("%H:%M:%S"); json.dump(k,open(os.path.join(OUT,"progress.json"),"w"))
def win(): return bpy.context.window_manager.windows[0]
def merge():
    # bevels are far smaller than a texel of the baked light: they only add faces and bake into dark dashes
    for o in sc.objects:
        for m in o.modifiers:
            if m.type=='BEVEL': m.show_viewport=False; m.show_render=False
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get(); doors=set(D.collections["Doors"].objects)
    per={}; src=[]
    for o in sc.objects:
        if o.type not in("MESH","FONT") or o in doors or o.hide_render or o.name.startswith("WEB_"): continue
        ev=o.evaluated_get(dg); me=ev.to_mesh()
        if not me or not me.materials or not me.materials[0]: ev.to_mesh_clear(); continue
        name=me.materials[0].name
        bm=per.setdefault(name,bmesh.new()); n0=len(bm.verts); bm.from_mesh(me); bm.verts.ensure_lookup_table()
        bmesh.ops.transform(bm,matrix=o.matrix_world,verts=bm.verts[n0:]); ev.to_mesh_clear(); src.append(o)
    drop_hidden(per)
    c=D.collections.get("WEB") or D.collections.new("WEB")
    if c.name not in sc.collection.children: sc.collection.children.link(c)
    for name,bm in per.items():
        me=D.meshes.new("WEB_"+name); bm.to_mesh(me); bm.free(); me.materials.append(D.materials[name])
        o=D.objects.new("WEB_"+name,me); c.objects.link(o)
        if name in NOSHADOW: o.visible_shadow=False
        if "LED" in name: o.visible_glossy=False
    for o in src: o.hide_render=True; o.hide_viewport=True
    return sorted(per)
def drop_hidden(per):
    """delete faces that lie flat against another surface (backs of mouldings, undersides of skirtings...):
    they bake black, waste texture space and bleed dark dots into their neighbours"""
    from mathutils.bvhtree import BVHTree
    verts=[]; polys=[]; start={}
    for name,bm in per.items():
        if name.startswith(("Fir_","Fairy")): continue
        bm.verts.index_update(); bm.faces.index_update(); bm.normal_update(); base=len(verts); start[name]=len(polys)
        verts+=[v.co.copy() for v in bm.verts]; polys+=[[base+v.index for v in f.verts] for f in bm.faces]
    tree=BVHTree.FromPolygons(verts,polys); gone=0
    for name,bm in per.items():
        if name not in SIZE or name.startswith(("Fir_","Curtain")): continue
        dead=[]
        for f in bm.faces:
            gi=start[name]+f.index; n=f.normal; c=f.calc_center_median(); hidden=True
            for p in [c]+[c+(v.co-c)*k for v in f.verts for k in(0.5,0.95)]:
                o=p-n*0.0004; hit=False        # start on the face itself: something lying behind it does not count
                for _ in range(4):
                    loc,nor,idx,dist=tree.ray_cast(o,n,0.0104)
                    if loc is None: break
                    if idx==gi: o=loc+n*0.0002; continue
                    hit=True; break
                if not hit: hidden=False; break
            if hidden: dead.append(f)
        gone+=len(dead); bmesh.ops.delete(bm,geom=dead,context='FACES')
    ST["hidden_faces_removed"]=gone
def unwrap(o,size):
    with bpy.context.temp_override(window=win(),active_object=o,object=o,selected_objects=[o],selected_editable_objects=[o]):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=max(0.002,8.0/size),area_weight=0.0,correct_aspect=True,scale_to_bounds=False)
        bpy.ops.object.mode_set(mode='OBJECT')
def heal(img,passes=24):
    """Cycles leaves the odd texel unshaded (pure black) inside a lit surface; grow the neighbouring colour into such holes"""
    import numpy as np
    W,H=img.size; a=np.empty(W*H*4,dtype=np.float32); img.pixels.foreach_get(a); a=a.reshape(H,W,4)
    rgb=np.nan_to_num(a[:,:,:3],nan=0.0,posinf=1.0,neginf=0.0); valid=rgb.max(axis=2)>1e-4
    for p in range(passes):
        if valid.all(): break
        acc=np.zeros_like(rgb); cnt=np.zeros((H,W),dtype=np.float32)
        for ax,sh in((0,1),(0,-1),(1,1),(1,-1)):
            v=np.roll(valid,sh,axis=ax); acc+=np.roll(rgb,sh,axis=ax)*v[:,:,None]; cnt+=v
        new=(~valid)&(cnt>0); rgb[new]=acc[new]/cnt[new][:,None]; valid|=new
    a[:,:,:3]=rgb; img.pixels.foreach_set(a.ravel()); img.update()
def bake(o,name,size):
    img=D.images.get("BAKE_"+name)
    if img: D.images.remove(img)
    img=D.images.new("BAKE_"+name,size,size,alpha=False); img.colorspace_settings.name='sRGB'
    nt=D.materials[name].node_tree; n=nt.nodes.get("BAKE") or nt.nodes.new("ShaderNodeTexImage"); n.name="BAKE"; n.image=img
    for x in nt.nodes: x.select=False
    n.select=True; nt.nodes.active=n
    with bpy.context.temp_override(window=win(),active_object=o,object=o,selected_objects=[o]):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=max(4,size//256),margin_type='EXTEND',use_clear=True)
    heal(img)
    img.filepath_raw=os.path.join(OUT,name+".png"); img.file_format='PNG'; img.save()
def finish(names):
    for name in names:
        o=D.objects["WEB_"+name]
        if name in SIZE:
            m=D.materials.new(name+"__web"); m.use_nodes=True; nt=m.node_tree; t=nt.nodes.new("ShaderNodeTexImage"); t.image=D.images["BAKE_"+name]
            p=nt.nodes["Principled BSDF"]; nt.links.new(t.outputs["Color"],p.inputs["Base Color"]); p.inputs["Roughness"].default_value=0.6
            o.data.materials[0]=m
        else:
            while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    for m in D.materials:
        if m.name.endswith("__web"): pass
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,"manor_hall_web.blend"))
    # export: the glTF material names must be the plain names the web page maps on
    for name in names:
        if name in SIZE: D.materials[name].name=name+"__src"; D.materials[name+"__web"].name=name
    os.makedirs(os.path.join(ROOT,"web_export"),exist_ok=True)
    with bpy.context.temp_override(window=win()):
        bpy.ops.object.select_all(action='DESELECT')
        for name in names: D.objects["WEB_"+name].hide_viewport=False; D.objects["WEB_"+name].select_set(True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,"web_export","hall.glb"),export_format='GLB',use_selection=True,export_apply=True,
            export_image_format='JPEG',export_image_quality=96,export_cameras=False,export_lights=False,export_yup=True,export_materials='EXPORT')
    bpy.ops.wm.save_mainfile()
ST={"phase":"merge","i":0,"names":[],"todo":[]}
def step():
    try:
        if ST["phase"]=="merge":
            sc.render.engine='CYCLES'; sc.cycles.device='GPU'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
            sc.cycles.sample_clamp_indirect=6.0;
            bg=sc.world.node_tree.nodes.get('Background'); bg.inputs[0].default_value=(0.6,0.58,0.52,1); bg.inputs[1].default_value=0.06
            sc.render.bake.use_selected_to_active=False
            ST["names"]=merge(); ST["todo"]=[n for n in ST["names"] if n in SIZE]; ST["phase"]="uv"; log(phase="merged",hidden=ST.get("hidden_faces_removed"),materials=ST["names"],unbaked=[n for n in ST["names"] if n not in SIZE]); return 0.3
        if ST["phase"]=="uv":
            if ST["i"]>=len(ST["todo"]): ST["phase"]="bake"; ST["i"]=0; return 0.3
            n=ST["todo"][ST["i"]]; unwrap(D.objects["WEB_"+n],SIZE[n]); ST["i"]+=1; log(phase="uv",done=ST["i"],of=len(ST["todo"]),last=n); return 0.3
        if ST["phase"]=="bake":
            if ST["i"]>=len(ST["todo"]): ST["phase"]="finish"; return 0.3
            n=ST["todo"][ST["i"]]; t=time.time(); bake(D.objects["WEB_"+n],n,SIZE[n]); ST["i"]+=1; log(phase="bake",done=ST["i"],of=len(ST["todo"]),last=n,secs=round(time.time()-t)); return 0.3
        if ST["phase"]=="finish":
            finish(ST["names"]); log(phase="done",glb=os.path.getsize(os.path.join(ROOT,"web_export","hall.glb"))); return None
    except Exception:
        log(phase="error",err=traceback.format_exc()[-1500:]); return None
bpy.app.timers.register(step,first_interval=0.5)
result={"started":True,"samples":SAMPLES}
