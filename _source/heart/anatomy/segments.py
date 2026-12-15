"""Build solid tissue regions for the close-up and focus views.
Uses the same myocardial and vascular walls as the assembled heart.
Run python3 anatomy/segments.py to regenerate both sets of meshes.
"""
import sculpt as heart
from sculpt import (np, vtk, vtk_to_numpy, numpy_to_vtk, gaussian_filter, label,
                  x,y,z,root,h,shape,xs,ys,zs,lookup,window,solid,fields,wall,
                  lv,rv,la,ra,out,mx,inside)

def segment():
    # Use distance to the ventricular cavities. Both sides of the septum
    # are bounded by the blood cast and taper towards the free wall.
    who=np.where(lv<rv,3,1).astype('uint8')
    who[(lv+rv<14)&(np.abs(lv-rv)<10)&(y<2)&(y>-54)&(x>-14)&(z>-23)&(z<23)]=4
    who[(y>0+.13*(x+22))&(x<-9)&(ra<wall+8)]=0
    who[(y>8+.14*(x-16))&(x>=-9)&(la<wall+8)]=2
    # Terminate atrial and arterial walls at distinct anatomical landmarks.
    voff=np.full(shape,20,dtype=np.float32)
    for i,f,v in fields[::-1]:
        if i==5:region=(y>31)|(y<-.8)
        if i==7:region=(x<-4)|(x>29)
        if i==8:region=(y>19.7+.446*(x+5.8))|(z<-30)
        if i==6:region=(y>23.5-.508*(x-6))|(y>34)
        allowed=(f<1.3)&(v<inside+1.55)&region&(f<voff)
        who[allowed]=i
        voff[allowed]=f[allowed]
    # Smooth the partition independently of the lumen, keeping the original
    # blood spaces and the thickness of thin vessels.
    partition=[]
    for i in range(9):
        partition.append(gaussian_filter((who==i).astype(np.float32),1.95,truncate=3))
    runnerUp=np.zeros(shape,dtype=np.float32)
    best=runnerUp.copy()
    for v in partition:
        runnerUp=np.maximum(runnerUp,np.minimum(v,best));best=np.maximum(best,v)
    for i,v in enumerate(partition):
        gap=np.where(v==best,runnerUp,best)-v
        field=mx(solid,2.3*gap,.4).astype('float32')
        regions,n=label(field<0)
        count=np.bincount(regions.ravel())
        keep=np.flatnonzero(count[1:]>200)+1
        keep=sorted(keep,key=lambda j:-count[j])[:{5:2,7:4}.get(i,1)]
        from scipy.ndimage import binary_dilation
        ok=binary_dilation(np.isin(regions,keep),iterations=2)
        field[~ok]=np.maximum(.15,field[~ok])
        print('Segment',i,'volumes',[(count[j]*h**3/1000).round(2) for j in keep],flush=True)
        yield i,field

def mesh(field,i):
    img=vtk.vtkImageData()
    img.SetDimensions(*shape[::-1])
    img.SetOrigin(xs[0],ys[0],zs[0]);img.SetSpacing(h,h,h)
    data=numpy_to_vtk(np.ascontiguousarray(field).ravel())
    img.GetPointData().SetScalars(data)
    iso=vtk.vtkFlyingEdges3D();iso.SetInputData(img);iso.SetValue(0,0.);iso.ComputeNormalsOff();iso.Update()
    s=vtk.vtkWindowedSincPolyDataFilter();s.SetInputConnection(iso.GetOutputPort());s.SetNumberOfIterations(16);s.SetPassBand(.09);s.NormalizeCoordinatesOn();s.Update()
    d=vtk.vtkQuadricDecimation();d.SetInputConnection(s.GetOutputPort());d.SetTargetReduction(max(0.,1-[6200,10200,7200,11200,4900,4700,7700,6400,9000][i]/s.GetOutput().GetNumberOfCells()));d.VolumePreservationOn();d.Update()
    n=vtk.vtkPolyDataNormals();n.SetInputConnection(d.GetOutputPort());n.SplittingOff();n.ConsistencyOn();n.AutoOrientNormalsOn();n.ComputePointNormalsOn();n.Update()
    base=n.GetOutput()
    pp=vtk_to_numpy(base.GetPoints().GetData())
    pp[:,2]-=window(pp);base.GetPoints().Modified();base.Modified()
    plane=vtk.vtkPlane();plane.SetOrigin(0,0,0);plane.SetNormal(0,0,1)
    clip=vtk.vtkClipPolyData();clip.SetInputData(base);clip.SetClipFunction(plane);clip.GenerateClippedOutputOn();clip.Update()
    cutter=vtk.vtkCutter();cutter.SetCutFunction(plane);cutter.SetInputData(base);cutter.Update()
    tri=vtk.vtkContourTriangulator();tri.SetInputConnection(cutter.GetOutputPort());tri.Update()
    ad=vtk.vtkAdaptiveSubdivisionFilter();ad.SetInputConnection(tri.GetOutputPort());ad.SetMaximumEdgeLength(4);ad.SetMaximumNumberOfPasses(7);ad.Update()
    return [clip.GetOutput(),clip.GetClippedOutput(),ad.GetOutput()]

def pack(fp,vol,region):
    for i,surf in enumerate(vol):
        if not surf.GetNumberOfPolys():
            fp.write(bytes(8));continue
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
        internal=np.clip((-lookup(out,p)-.28)/2.5,0,1)
        assert len(p)<65535 and len(idx)
        fp.write(np.array([len(p),len(idx)],'<u4').tobytes())
        fp.write(np.rint(p*200).astype('<i2').tobytes())
        fp.write(np.rint(nor*126).astype('i1').tobytes())
        fp.write(np.rint(internal*255).astype('u1').tobytes())
        fp.write(idx.astype('<u2').tobytes())
        while fp.tell()%4:fp.write(b'\0')
with open(root.parent/'src/regions.bin','wb') as fp:
    for idx,field in segment():pack(fp,mesh(field,idx),idx)

