// The 2022 M6 carries the original Leitz signature. Keep the face and the
// enlarged detail on the same vector master, independent of installed fonts.
export function redDot(g,w,h){
 g.save()
 g.scale(w/184,h/184)
 const base=g.createLinearGradient(45,5,125,178)
 base.addColorStop(0,'#e42d28');base.addColorStop(.55,'#d7181c');base.addColorStop(1,'#b30810')
 g.fillStyle=base;g.fillRect(0,0,184,184)
 g.strokeStyle='#ffc7ad70';g.lineWidth=1.7
 g.beginPath();g.arc(92,92,90.5,0,Math.PI*2);g.stroke()
 const word=new Path2D(`
  M 42 78 C 45 65 52 51 65 51 C 74 51 79 57 75 67
  C 72 77 64 82 54 84 C 52 93 49 100 46 105
  C 76 114 112 120 165 109 L 166.5 114
  C 117 126 79 122 41 111 C 31 120 13 119 13 109
  C 13 101 22 99 34 102 C 37 97 38 91 40 84
  Q 34 84 30 81 L 32 77 Q 37 79 42 78 Z
  M 55 78 C 64 77 73 56 66 56 C 61 56 58 65 55 78 Z
  M 31 108 C 27 106 18 105 18 109 C 18 113 27 113 31 108 Z
  M 69 97 C 67 105 80 102 89 96 L 93 83 L 105 83 L 101 96
  C 98 104 107 101 111 97 L 114 87 H 109 L 110.5 82.5 H 115 L 119 70
  H 131 L 127 82.5 H 134 L 132.5 87 H 125.5 L 122.5 97
  C 121 103 130 102 135 97 L 144 87 H 135 L 136 82.5 H 158 L 157 86
  L 145 100 Q 152 104 162 97 L 164 101
  Q 154 111 134 105 C 124 110 113 109 110 103
  Q 93 113 88 102 C 76 109 56 112 56 99
  C 56 89 66 82 78 82 C 96 82 85 100 69 97 Z
  M 70 93 C 75 94 82 86 77 86 C 74 86 71 90 70 93 Z
  M 95 74 C 96 67 108 67 107 74 C 106 80 94 80 95 74 Z`)
 g.shadowColor='#540007c7';g.shadowOffsetY=w*.013;g.shadowBlur=w*.016
 g.fillStyle='#aeb0b3';g.fill(word,'evenodd')
 g.shadowColor='transparent';g.translate(0,-1.6)
 g.fillStyle='#fffaf7';g.fill(word,'evenodd')
 g.restore()
}

// Geometric lettering, aligned on the right as on the front of the top plate.
export function nameplate(g,w,h){
 g.scale(w/345,h/148)
 g.fillStyle='#efeeeb'
 g.fill(new Path2D(`
 M 2 1 H 15 V 50 H 62 V 63 H 2 Z
 M 76 1 H 137 V 13 H 89 V 26 H 129 V 38 H 89 V 51 H 137 V 63 H 76 Z
 M 161 1 H 175 V 63 H 161 Z
 M 260 14 L 251 23 C 230 3 208 18 208 32 C 208 50 233 60 252 44 L 261 53 C 235 77 194 63 194 32 C 194 5 230 -12 260 14 Z
 M 271 63 L 301 2 H 312 L 344 63 H 329 L 323 52 H 291 L 286 63 Z
 M 297 41 H 318 L 307 18 Z
 M 195 144 V 93 H 207 L 230 131 L 254 93 H 266 V 144 H 255 V 111 L 235 144 H 225 L 206 111 V 144 Z
 M 344 102 L 338 110 C 322 99 297 100 292 115 C 308 105 342 108 342 128 C 342 150 279 156 279 120 C 279 93 314 84 344 102 Z
 M 292 126 C 297 139 331 139 331 128 C 331 118 305 117 292 126 Z`),'evenodd')
}
