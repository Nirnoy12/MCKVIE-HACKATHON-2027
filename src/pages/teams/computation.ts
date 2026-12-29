// One sample has XYZ, signed diameter (negative = continuous trace),
// distance along the signal path and signal strength. All poses have the
// same 110 paths of 40 samples, so the GPU can interpolate by vertex ID.
export const COUNT = 4400;
export const STRIDE = 6;
const N = 40;
type Point = [number, number, number];
const tau = Math.PI * 2;
const { cos, sin } = Math;

export function buildForms() {
  // Pad the last record for the tangent lookup in the vertex shader.
  const data = new Float32Array((COUNT * 6 + 1) * STRIDE);
  let cursor = 0;
  const dot = (p: Point, size: number, at: number, power: number) => {
    data[cursor++] = p[0];
    data[cursor++] = p[1];
    data[cursor++] = p[2];
    data[cursor++] = size;
    data[cursor++] = at;
    data[cursor++] = power;
  };
  const check = (stage: number) => {
    if (cursor !== stage * COUNT * STRIDE) throw new Error('Unbalanced particle paths');
  };
  const line = (points: Point[], size: number, start = 0, end = 1, power = 0.5) => {
    const lengths = [0];
    for (let i = 1; i < points.length; i++) {
      const [x,y,z] = points[i], a = points[i-1];
      lengths.push(lengths[i-1] + Math.hypot(x-a[0], y-a[1], z-a[2]));
    }
    let j = 1;
    for (let i = 0; i < N; i++) {
      const t = i / (N-1);
      const d = t * lengths[lengths.length-1];
      while (j < points.length-1 && lengths[j] < d) j++;
      const a = points[j-1], b = points[j];
      const f = (d - lengths[j-1]) / (lengths[j] - lengths[j-1] || 1);
      dot([a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f],
        size, start + (end-start)*t, power);
    }
  };
  const ring = ([x,y,z]: Point, r: number, size: number, at: number, power: number, ratio = 1) => {
    for (let i = 0; i < N; i++) {
      const a = i * tau / (N-1);
      dot([x+cos(a)*r,y+sin(a)*r*ratio,z],size,at,power);
    }
  };

  // A glyph splits into a column of punched pieces. Its five pieces
  // share a channel but carry different bit patterns and depths.
  for (let i = 0; i < 20; i++) {
    const c = Math.floor(i/5), row = i%5;
    const x = (c-1.5)*213 + 23*sin(row*1.5+c);
    const y = (row-2)*89 + (c%2 ? 21 : -21);
    const z = 85*sin(i*1.65);
    const at = c/4+row*0.022;
    const w = 58 + ((i*13)%27);
    line([[x-w,y+27,z],[x-w,y-15,z],[x-w+12,y-27,z],[x+w,y-27,z]],-2.4,at,at+.09);
    line([[x+w,y-27,z],[x+w,y+15,z],[x+w-12,y+27,z],[x-w,y+27,z]],-2.4,at+.09,at+.18);
    for (let r = 0; r < 3; r++) {
      for (let j=0;j<N;j++) {
        const bit = j%10, n = Math.floor(j/10);
        const on = ((bit*13 + i*7 + r*3) % 11) < 6;
        dot([x+(bit-4.5)*(w-14)/5+(n%2)*3, y+(r-1)*10+Math.floor(n/2)*3-1, z+4],
          on ? 2.8 : 0.75, at+bit*.012, on ? 1 : 0);
      }
    }
  }
  for (let i=0;i<10;i++) {
    const y = (i%5-2)*89 + (i<5 ? -6 : 6);
    line([[-434,y,-120],[434,y,-120]],1.8,0,1,.75);
  }
  check(1);

  // Five neighbourhoods with four local centroids each. Each point retains
  // the same neighbourhood when it contracts into a neuron in the next pose.
  const clouds: Point[] = [[-307,-103,-90],[-199,130,72],[0,-40,98],[192,-145,-60],[290,109,15]];
  const centres: Point[] = [];
  for (let i=0;i<20;i++) {
    const [x,y,z] = clouds[Math.floor(i/4)];
    const a = i*tau/4 + 0.4*i;
    centres.push([x+cos(a)*44,y+sin(a)*42,z+sin(i*3)*69]);
  }
  for (const [i, p] of centres.entries()) {
    ring(p,8,-2,i/20,.9);
    for (let j=0;j<N;j++) {
      const a = j*2.39996+i;
      const r = 14+48*Math.sqrt(j/N);
      dot([p[0]+cos(a)*r,p[1]+sin(a)*r*.76,p[2]+sin(j*13)*r], 2.5+3*(1-j/N), i/20,.65);
    }
  }
  for (let i=0;i<70;i++) {
    const k = i%20, group = Math.floor(k/4);
    const p = centres[k];
    if (i < 20) line([p,centres[group*4+(k+1)%4]],-1,k/20,k/20+.15,.7);
    else if (i < 30) line([p,centres[k+8]],-.8,group/5,(group+2)/5,.75);
    else for (let j=0;j<N;j++) {
      const a = (i*N+j)*2.39996, r = 22+68*Math.sqrt(j/N);
      dot([p[0]+cos(a)*r,p[1]+sin(a)*r*.72,p[2]+cos(i+j)*r],1.6+2.7*(j%7)/7,k/20,.45);
    }
  }
  check(2);

  // Use the same 20 nodes and 70 edges for the layered and branching graphs.
  const graph = (decision: boolean) => {
    const widths = decision ? [1,2,4,8,4,1] : [4,6,6,4];
    const chosen = [0,1,2,5,2,0];
    const layers = widths.map((n,l) => Array.from({length:n}, (_,i): Point =>
      [(l/(widths.length-1)-.5)*806, (i-(n-1)/2)*Math.min(225,445/Math.max(1,n-1)),
        decision ? 0 : 45*cos(i*1.3+l)]));
    const steps = layers.length-1;
    layers.forEach((layer,l) => layer.forEach((p,i) => {
      const hot = !decision || i === chosen[l];
      const r = decision ? hot ? 17 : 10 : 16;
      ring(p,r,hot ? -2.6 : -1.5,l/steps,hot ? 1 : 0);
      for (let j=0;j<N;j++) {
        const a = j*2.39996;
        const d = .55*r*Math.sqrt(j/N);
        dot([p[0]+cos(a)*d,p[1]+sin(a)*d,p[2]],hot ? 3.7 : 1.4,l/steps,hot ? 1 : .15);
      }
    }));
    const edges: [number,number,number][] = [];
    for (let l=0;l<steps;l++) {
      const left = widths[l], right = widths[l+1];
      for (let a=0;a<left;a++) for (let b=0;b<right;b++) {
        if (decision) {
          if (Math.floor(a*Math.min(left,right)/left) !== Math.floor(b*Math.min(left,right)/right)) continue;
        } else if (l===1 && (a+b)%3===0 || l===0 && a===3 && b===0 || l===2 && a===0 && b===3) continue;
        edges.push([l,a,b]);
      }
    }
    for(let i=0;i<70;i++) {
      const [l,a,b] = edges[i%edges.length];
      const p = layers[l][a], q = layers[l+1][b];
      const hot = a===chosen[l] && b===chosen[l+1];
      const k = Math.floor(i/edges.length);
      const lane = k===0 ? 0 : k===1 ? -1 : k===2 ? 1 : 2;
      const weight = ((i*17)%23)/23;
      const strength = decision ? hot ? 1 : .06 : .25+.75*weight;
      if (decision) {
        const x = (p[0]+q[0])/2;
        const shift = lane*(hot?6:3);
        line([p,[x-18,p[1]+shift,0],[x+18,q[1]+shift,0],q],
          hot ? -2.9 : k ? .8 : -1.1, l/steps,(l+1)/steps,strength);
      } else line([p,q],-.75-1.2*weight,l/steps,(l+1)/steps,strength);
    }
  };
  graph(false);
  check(3);
  graph(true);
  check(4);

  // Exploded silicon package, with traces fanning out to four sensor pads.
  const iso = (u:number,v:number,z:number): Point => [u-v,(u+v)*.45-z,(u+v)*.36+z*.5];
  for (const z of [-56,-40,-15,9,60]) {
    const d = z===60 ? 70 : 106;
    for(const side of [-1,1]) {
      line([iso(-d,side*d,z),iso(d,side*d,z)],-2.5,0,1,.6);
      line([iso(side*d,-d,z),iso(side*d,d,z)],-2.5,0,1,.6);
    }
  }
  for (const axis of [-1,1]) for(const flip of [false,true]) {
    const pin = (u:number,v:number,z=0) => flip ? iso(v,u*axis,z) : iso(u*axis,v,z);
    for(let j=0;j<12;j++) {
      const v = (j-5.5)*15;
      line([pin(106,v),pin(140,v),pin(178,v*.42),pin(239,v*.42),
        pin(264,v*.19),pin(281,v*.19)],j%3 ? -1.25 : -2.5, .36,.94,1);
    }
    for(const r of [12,28,36]) ring(pin(310,0),r,-2.5,.96,1,.54);
    for(const v of [-66,0,66]) line([pin(106,v,9),pin(106,v,-56)],-2.8,.3,.5,.8);
  }
  for(let j=0;j<18;j++) {
    if(j<14) line([iso(-55,j*8-52,60),iso(55,j*8-52,60)],2.6,0,.38,.92);
    else {
      const a = j%2 ? 70 : -70, b = j<16 ? 70 : -70;
      line([iso(a,b,60),iso(a,b,9)],-2.1,.22,.42,.95);
    }
  }
  check(5);

  // Each interface is 27 strokes. Its local coordinates become the
  // coordinates of one physical card in the final projection.
  for(let pane=0;pane<4;pane++) {
    const offset = pane/4;
    const point = (x:number,y:number,z=0): Point => [(pane-1.5)*230+x,y+(pane%2?44:-44),z+(pane%2?55:-55)];
    const stroke = (a:number,b:number,c:number,d:number,s=-2,z=0) =>
      line([point(a,b,z),point(c,d,z)],s,offset,offset+.25,.8);
    for(const sign of [-1,1]) {
      stroke(-91,sign*123,91,sign*123,-2.8);
      stroke(sign*91,-123,sign*91,123,-2.8);
    }
    stroke(-91,-93,91,-93);
    for (let j=0;j<3;j++) ring(point(-75+13*j,-108),3,-2,offset,.9);
    // The signal enters the side of each module, joining its neighbour.
    const direction = pane===3 ? -1 : 1;
    const next = pane===3 ? 2 : pane+1;
    const from = point(91*direction,0);
    const to: Point = [(next-1.5)*230-91*direction,next%2?44:-44,next%2?55:-55];
    for(const v of [-6,0,6]) {
      const x = (from[0]+to[0])/2+v;
      line([from,[x,from[1],from[2]],[x,to[1],to[2]],to],-1.4,offset,offset+.25,1);
    }
    if(pane===0) {
      for(let j=0;j<8;j++) {
        stroke(-70,-67+j*22,-47,-67+j*22,-5);
        stroke(-31,-67+j*22,24+((j*31)%48),-67+j*22,-2.6,10);
      }
    } else if(pane===1) {
      for(let j=0;j<8;j++) {
        const x=-68+j*19;
        stroke(x,66,x,33-(j*37%84)-j*4,-8,12);
        stroke(x,88,x+5,88,-3);
      }
    } else if(pane===2) {
      for(let j=0;j<4;j++) {
        const x=j%2?38:-38, y=j<2?-37:51;
        for(const sign of [-1,1]) {
          stroke(x-30,y+sign*35,x+30,y+sign*35,-2.2,j*6);
          stroke(x+sign*30,y-35,x+sign*30,y+35,-2.2,j*6);
        }
      }
    } else {
      for(let j=0;j<8;j++) ring(point(0,-15,j*2),46+j*1.6,2.2,offset+j*.02,1);
      for(let j=0;j<8;j++) stroke(-55+j*14,80,-48+j*14,80,-5,5);
    }
  }
  for(const x of [-345,345]) line([[x-30,0,0],[x+30,0,0]],1.2,0,1,.5);
  check(6);
  const tokens = pairPaths(data, 0, 0);
  pairPaths(data, 4, 4);
  const order = pairPaths(data, 0, 3).map(i => tokens[i]);
  return { data, order };
}

// Match whole strokes by their spatial centres once, before upload. A pair
// swap shortens the two paths iff their direction vectors have negative
// dot product. Preserve the neuron identities across both graph poses.
function pairPaths(data: Float32Array, first: number, last: number) {
  const path = N * STRIDE;
  const pose = COUNT * STRIDE;
  const indices = Array.from({length: COUNT / N}, (_, i) => i);
  const centres = (stage: number) => indices.map(i => {
    let x = 0, y = 0;
    for (let k = 0; k < path; k += STRIDE) {
      const j = stage * pose + i * path + k;
      x += data[j];
      y += data[j + 1];
    }
    return {x, y};
  });
  const from = centres(last);
  const to = centres(last + 1);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < indices.length; i++) {
      for (let j = i + 1; j < indices.length; j++) {
        const a = from[indices[i]], b = from[indices[j]];
        if ((a.x-b.x)*(to[i].x-to[j].x) + (a.y-b.y)*(to[i].y-to[j].y) < 0) {
          const prev = indices[i];
          indices[i] = indices[j];
          indices[j] = prev;
        }
      }
    }
  }
  for (let stage = first; stage <= last; stage++) {
    const offset = stage * pose;
    const source = data.slice(offset, offset + pose);
    indices.forEach((id, i) => data.set(source.subarray(id * path, (id+1) * path), offset + i * path));
  }
  return indices;
}
