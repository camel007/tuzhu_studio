"""Prepare a binary STL preview, omitting zero-area triangles just as the TUZHU previewer does."""
from pathlib import Path
import struct,sys
buf=Path(sys.argv[1]).read_bytes()
out=bytearray(buf[:84])
for j in range(84,len(buf),50):
    f=struct.unpack_from('<12fH',buf,j)
    u,v,w=[f[i+6]-f[i+3] for i in range(3)]
    x,y,z=[f[i+9]-f[i+3] for i in range(3)]
    if any((v*z-w*y,w*x-u*z,u*y-v*x)):out+=buf[j:j+50]
n=(len(out)-84)//50
assert 0<n<200000
struct.pack_into('<I',out,80,n)
dst=Path(__file__).resolve().parents[1]/'STL/P1S-preview.stl'
dst.write_bytes(out)
print(dst,n)
