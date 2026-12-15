"""Generate an original, idealized adult teaching heart. Coordinates are millimetres.
Anterior is +Z, superior +Y, anatomical left +X. Model and lumen share datums.
Regeneration uses numpy, scipy, vtk. It is not required to run the web application.
"""
import numpy as np, vtk, json, pathlib, os
from scipy.interpolate import PchipInterpolator, CubicSpline
from vtk.util.numpy_support import numpy_to_vtk, vtk_to_numpy
root=pathlib.Path(__file__).resolve().parent
routes=json.loads((root/'routes.json').read_text())
h=float(os.environ.get('CELL','0.68'))
xs,ys,zs=[np.arange(a,b,h,dtype=np.float32) for a,b in [(-62,65),(-79,90),(-56,49)]]
z,y,x=np.ix_(zs,ys,xs)
shape=(len(zs),len(ys),len(xs))
def sm(a,b,k):
    t=np.maximum(k-np.abs(a-b),0)
    return np.minimum(a,b)-t*t*(.25/k)
def mx(a,b,k):return -sm(-a,-b,k)
def oval(px,py,pz,rx,ry,rz,t=0,w=0):
    return (np.sqrt(((x-px-(y-py)*t)/rx)**2+((y-py)/ry)**2+((z-pz-(y-py)*w)/rz)**2)-1)*min(rx,ry,rz)
def loft(data,tilt=0):
    a=np.array(data)
    c=PchipInterpolator(a[:,0],a[:,1:],axis=0)
    mid=np.clip(y,a[0,0],a[-1,0])
    cx,cz,rx,rz=np.moveaxis(c(mid).astype(np.float32),-1,0)
    return (np.sqrt(((x-cx-tilt*(z-cz))/rx)**2+((z-cz)/rz)**2)-1)*np.minimum(rx,rz)+np.abs(y-mid)
# Ventricular envelope. A long axis that leans left, a broad base, a rounded apex.
out=loft([[-73,32,-5,1,1],[-71,32,-5,9,8],[-66,28,-4,17,15],[-55,19,-2,30,25],[-37,7,0,42,33],[-20,1,0,49,38],[-7,0,1,50,39],[5,-1,1,47,36],[14,-1,1,39,29],[24,1,2,26,20],[30,0,3,1,1]])
gLine=y-4-.225*x
out=mx(out,gLine-4.5-15*np.exp(-((x+1)/18)**2),4.4)
ridge=x-(6-.37*y+.37*z)
out+=1.65*np.exp(-(ridge/3.6)**2)*np.clip((z-10)/14,0,1)
out+=.36*np.sin(x*.23+y*.12)*np.sin(y*.27+z*.18)
wall=out.copy()
# LV and RV. Protect the interventricular septum and retain a crescent RV shell.
lv=loft([[-62,29,-5,1,1],[-58,27,-5,9,8],[-49,23,-5,14,14],[-28,18,-4,19.5,22.9],[-14,16,-4,20,23.4],[-2,15,-4,18.8,21],[7,16,-4,14.1,14.8],[15,16,-4,13,13]],.18)
lv=mx(lv,wall+10,2)
rv=loft([[-51,3,7,1,1],[-44,-2,7,11,12],[-31,-12,6,20.2,21],[-16,-17,6,23,24],[-7,-19,5,21,21],[0,-22,3,15,15],[5,-23,3,14,14]],.48)
rv=mx(mx(rv,wall+4.4,1.8),-lv+7.4,2.3)
# Atrial walls and auricles
ra=oval(-33,17,3,19.6,23,24,.04,-.05)
ra=sm(ra,oval(-19,23,18,12.3,13,10,.35,.05),4)
ra=sm(ra,oval(-13,28,17,7,7,7,.29),3)
ra+=.34*np.sin(.6*y+.28*x)*np.sin(.35*z+.22*x)
la=oval(12,25,-12,24.8,16.5,18.5,.04,-.13)
la=sm(la,oval(31,24,2,10,11,15,-.25,-.02),4)
la=sm(la,oval(29,22,14,9.5,7.8,9.3,-.52),3)
la+=.26*np.sin(.6*y+.21*x)*np.sin(.31*z+.22*x)
# Atrioventricular annuli
def tube(field,path,extra,blend,openend=False):
    control=np.array(path)
    sample=CubicSpline(np.arange(len(path)),control)(np.linspace(0,len(path)-1,(len(path)-1)*5+1))
    lo=np.min(sample[:,:3],axis=0)-np.max(sample[:,3])-11
    hi=np.max(sample[:,:3],axis=0)+np.max(sample[:,3])+11
    ax=(zs,ys,xs)
    sub=tuple(slice(np.searchsorted(v,lo[2-j]),np.searchsorted(v,hi[2-j])) for j,v in enumerate(ax))
    Z,Y,X=np.ix_(*[v[s] for v,s in zip(ax,sub)])
    r=np.full(field[sub].shape,100,dtype='float32')
    for a,b in zip(sample,sample[1:]):
        dx,dy,dz,dr=(b-a).astype('float32')
        xx=X-np.float32(a[0]); yy=Y-np.float32(a[1]); zz=Z-np.float32(a[2])
        u=np.clip((xx*dx+yy*dy+zz*dz)/(dx*dx+dy*dy+dz*dz),0,1)
        d=np.sqrt((xx-u*dx)**2+(yy-u*dy)**2+(zz-u*dz)**2)-(np.float32(a[3]+extra)+u*dr)
        r=np.minimum(r,d)
    if openend:
        a,b=sample[-2,:3],sample[-1,:3]
        d=((b-a)/np.linalg.norm(b-a)).astype('float32')
        dot=(X-b[0])*d[0]+(Y-b[1])*d[1]+(Z-b[2])*d[2]
        r=mx(r,dot-(0 if extra==0 else 3.5),.55).astype('float32')
    field[sub]=sm(field[sub],r,blend)
tr=[[-20,-9,3,15],[-22,0,2,14],[-25,9,1,14.8]]
mi=[[16,-4,-4,14.1],[16,8,-3,13.2],[16,21,-6,13.6]]
out=sm(sm(out,ra,2.8),la,2.8)
for path in (tr,mi): tube(out,path,3,4)
inRA=ra+2.9
inLA=la+3.2
leftBlood=sm(lv,inLA,1.8)
rightBlood=sm(rv,inRA,1.8)
tube(rightBlood,tr,0,3)
tube(leftBlood,mi,0,3)
fields=[]
for id,keys,gauge in [(8,['aorta','brachio','carotid','subclavian'],2.25),(6,['pulmonary','rightPA','leftPA'],1.95),(5,['cavaTop','cavaBottom'],1.5),(7,['rightPV1','rightPV2','leftPV1','leftPV2'],1.28)]:
    f=np.full(shape,100,dtype='float32')
    v=np.full(shape,100,dtype='float32')
    for name in keys:
        tube(f,routes[name],0,2.6,name!='pulmonary')
        tube(v,routes[name],-gauge,2.4,name!='pulmonary')
    fields.append((id,f,v))
    out=sm(out,f,2.8)
    if id in (8,7): leftBlood=sm(leftBlood,v,1.45)
    else: rightBlood=sm(rightBlood,v,1.45)
# Preserve a continuous tissue boundary where the two casts approach one another.
septal=(leftBlood-rightBlood)*.5
lb=mx(leftBlood,septal+.82,.54)
rb=mx(rightBlood,-septal+.82,.54)
inside=np.minimum(lb,rb)
from scipy.ndimage import label
markers,n=label(inside<0)
def sampleId(p):
    i,j,k=np.rint((np.array(p)-[xs[0],ys[0],zs[0]])/h).astype(int)
    return markers[k,j,i]
signatures=[sampleId(c) for c in [(-33,17,3),(-18,-20,5),(8,34,12),(-40,52,-4),(12,25,-12),(18,-29,-5),(-10,43,-6),(42,30,-13)]]
print('Cavity cast IDs (right then left)',signatures,'cast volumes',np.bincount(markers.ravel())[:15]*h**3/1000,flush=True)
for name,ctl in routes.items():
    track=CubicSpline(np.arange(len(ctl)),np.array(ctl))(np.linspace(0,len(ctl)-1,80))[:,:3]
    print(name,set(sampleId(p) for p in track),flush=True)
del markers

solid=mx(out,-inside,.85)
print('Sculpting',shape,flush=True)
img=vtk.vtkImageData()
img.SetDimensions(*shape[::-1])
img.SetOrigin(xs[0],ys[0],zs[0]);img.SetSpacing(h,h,h)
img.GetPointData().SetScalars(numpy_to_vtk(np.ascontiguousarray(solid,dtype='float32').ravel()))
iso=vtk.vtkFlyingEdges3D();iso.SetInputData(img);iso.SetValue(0,0.);iso.ComputeNormalsOff();iso.Update()
s=vtk.vtkWindowedSincPolyDataFilter();s.SetInputConnection(iso.GetOutputPort());s.SetNumberOfIterations(13);s.SetPassBand(.15);s.NormalizeCoordinatesOn();s.Update()
d=vtk.vtkQuadricDecimation();d.SetInputConnection(s.GetOutputPort());d.SetTargetReduction(max(0.,1-68000/s.GetOutput().GetNumberOfCells()));d.VolumePreservationOn();d.Update()
n=vtk.vtkPolyDataNormals();n.SetInputConnection(d.GetOutputPort());n.SplittingOff();n.ConsistencyOn();n.AutoOrientNormalsOn();n.ComputePointNormalsOn();n.Update()
base=n.GetOutput()
print('Final mesh',base.GetNumberOfPoints(),base.GetNumberOfCells(),flush=True)
def lookup(a,points):
    ix,iy,iz=np.rint((points-[xs[0],ys[0],zs[0]])/h).astype(int).T
    return a[iz,iy,ix]
def getId(points):
    X,Y,Z=points.T
    ar=lookup(ra,points);al=lookup(la,points);wl=lookup(wall,points)
    left=lookup(lv,points);right=lookup(rv,points)
    wallSide=(X>5-.37*Y+.37*Z)
    inner=lookup(inside,points)
    isIn=lookup(out,points)<-inner
    who=np.where(np.where(isIn,left<right,wallSide),3,1)
    who=np.where((left<10)&(right<10)&(Y<2)&(Y>-53)&(Z<19)&(Z>-18)&(X>-16),4,who)
    who=np.where((ar<wl+1.3)&(Y>-.5+.23*X),0,who)
    who=np.where((al<wl+1.7)&(Y>5+.19*X),2,who)
    for id,f,v in fields[::-1]:
        sel=np.where(isIn,lookup(v,points)<inner+.96,lookup(f,points)<lookup(out,points)+1.1)
        if id==8: sel &= (Y>10)|(Z<-29)
        if id==6: sel &= (Y>12)
        if id==5: sel &= (Y>31)|(Y<1)
        if id==7: sel &= ((X<-3)|(X>29))
        who=np.where(sel,id,who)
    return who.astype('uint8')
# A stepped, curved dissection leaves the posterior wall of the anterior
# outflow tract visible. Flatten only for clipping and then invert the warp.
def window(p):
    X,Y=p[:,0],p[:,1]
    return 14.1*np.exp(-((X-8.0)/10.0)**4-((Y-23.)/14.0)**4)
pp=vtk_to_numpy(base.GetPoints().GetData())
pp[:,2]-=window(pp);base.GetPoints().Modified();base.Modified()
plane=vtk.vtkPlane();plane.SetOrigin(0,0,0);plane.SetNormal(0,0,1)
clip=vtk.vtkClipPolyData();clip.SetInputData(base);clip.SetClipFunction(plane);clip.GenerateClippedOutputOn();clip.Update()
cutter=vtk.vtkCutter();cutter.SetCutFunction(plane);cutter.SetInputData(base);cutter.Update()
tri=vtk.vtkContourTriangulator();tri.SetInputConnection(cutter.GetOutputPort());tri.Update()
ad=vtk.vtkAdaptiveSubdivisionFilter();ad.SetInputConnection(tri.GetOutputPort());ad.SetMaximumEdgeLength(3.4);ad.SetMaximumNumberOfPasses(8);ad.Update()
# Quantized, indexed mesh. Points, normals, wall tint, faces and component ID per face.
with open(root.parent/'src/heart.bin','wb') as fp:
    for i,surf in enumerate([clip.GetOutput(),clip.GetClippedOutput(),ad.GetOutput()]):
        p=vtk_to_numpy(surf.GetPoints().GetData())
        idx=vtk_to_numpy(surf.GetPolys().GetConnectivityArray()).reshape(-1,3)
        if i<2:nor=vtk_to_numpy(surf.GetPointData().GetNormals())
        else:
            nor=np.zeros_like(p);nor[:,2]=1
        used,idx=np.unique(idx,return_inverse=True)
        idx=idx.reshape(-1,3);p=p[used];nor=nor[used]
        p[:,2]+=window(p)
        if i==2:
            for j in (0,1):
                step=np.zeros_like(p);step[:,j]=.05
                nor[:,j]=(window(p-step)-window(p+step))/.10
            nor/=np.linalg.norm(nor,axis=1,keepdims=True)
        pts=p[idx].mean(axis=1)
        ids=getId(pts)
        depth=lookup(out,p)
        internal=np.clip((-depth-.28)/2.5,0,1)
        print(i,len(p),len(idx),np.bincount(ids),flush=True)
        assert len(p)<65535 and len(idx)
        fp.write(np.array([len(p),len(idx)],'<u4').tobytes())
        fp.write(np.rint(p*200).astype('<i2').tobytes())
        fp.write(np.rint(nor*126).astype('i1').tobytes())
        fp.write(np.rint(internal*255).astype('u1').tobytes())
        fp.write(idx.astype('<u2').tobytes());fp.write(ids.tobytes())
        while fp.tell()%4:fp.write(b'\0')
assert signatures[0]!=signatures[-1] and len(set(signatures[:4]))==len(set(signatures[4:]))==1 and 0 not in signatures
# Height samples for epicardial vessels, excluding the great vessels and atria.
from scipy.ndimage import map_coordinates,gaussian_filter
with open(root.parent/'src/surface.bin','wb') as fp:
    for border in [wall]:
        for sign in [1,-1]:
            occupied=border<=0
            zz=zs[np.argmax(occupied[::-1],axis=0)*-1-1] if sign>0 else zs[np.argmax(occupied,axis=0)]
            zz[~np.any(occupied,axis=0)]=0
            yq,xq=np.mgrid[-74:26,-55:56]
            depth=map_coordinates(gaussian_filter(zz,.4),[(yq-ys[0])/h,(xq-xs[0])/h],order=1)
            valid=map_coordinates(np.any(occupied,axis=0).astype('float32'),[(yq-ys[0])/h,(xq-xs[0])/h],order=1)
            depth[valid<.99]=0
            fp.write(np.round(depth*200).astype('<i2').tobytes())
