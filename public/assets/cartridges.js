const { Cam, facing, fit, proj, rings, prism, rrect, poly, seg, clamp,
  disposer, mk, pointer, register, tween, tset, tval, tdone } = HL;

function mount({ stage, svg, read, onPick, reduced }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.63);
  fit(C, [[0,0,102],[110,120,0],[110,0,0],[0,120,0]], 200, 160);
  const P = proj(C), front = facing(C);
  const path = (g, d, cls) => mk("path", {d, class:cls}, g);
  function block(g, x, y, w, h, z, depth, radius, crease = "lo") {
    const [ring, inner] = rings(x, y, x+w, y+h, radius, 1);
    const shape = prism(P, front, ring, inner, z, z+depth);
    path(g, shape.sil, "sil");
    path(g, shape.crease, "nf " + crease);
  }
  const casework = mk("g", {}, svg);
  block(casework, 2, 2, 106, 64, 0, 6, 3);
  block(casework, 0, 0, 110, 68, 5, 96, 5);
  const face = (x,y,z,w,h,r) => poly(rrect(x,z,x+w,z+h,r,5).map(q => P(q.u,y,q.v)));
  path(casework, face(4,68,7,102,92,3), "lo");
  const trays = [];
  for (let i=2;i>=0;i--) {
    const z = 70 - i*31, g=mk("g",{},svg);
    if(i!==0) block(svg,3,1,104,67,z+27,3,1.4);
    block(g, 7, 17, 96, 50, z, 5, 3);
    block(g, 7, 17, 4, 50, z+4, 13, 1.6);
    // A cartridge with shoulders, a recessed label and a row of contacts.
    // Stacked slices share one pivot. The contacts sit below the two shells.
    block(g, 24, 22, 62, 40, z+5, 3, 1.4);
    block(g, 21, 20, 68, 37, z+8, 4, 2);
    block(g, 21, 20, 68, 37, z+12, 5, 3);
    block(g, 17, 20, 76, 10, z+12, 6, 2);
    const top = (x,y,w,h) => poly(rrect(x,y,x+w,y+h,2,4).map(q=>P(q.u,q.v,z+17)));
    path(g, top(26,32,58,18), "nf");
    for (let j=0;j<9;j++) path(g,seg(P(35+j*5,57,z+8),P(35+j*5,62,z+8)), "nf");
    block(g, 99, 17, 4, 50, z+4, 13, 1.6);
    block(g, 5, 65, 100, 6, z, 23, 2);
    path(g, face(35,71,z+5,40,13,3),"nf lo");
    block(g, 40, 71, 30, 6, z+12, 5, 2);
    const handle = path(g,seg(P(44,77,z+12),P(66,77,z+12)), "nf");
    for(let n=0;n<=i;n++) path(g,face(15+n*5,71,z+11,2.6,6,1),"nf");
    trays[i]={g,handle,slide:tween(i===0 ? 22 : 0)};
  }
  // The side wall and lid hide the back of the runners.
  block(svg, 105, 0, 5, 68, 5, 96, 2);
  block(svg, -1, -1, 112, 70, 100, 5, 4);
  for(let i=0;i<3;i++) path(svg, seg(P(13,12+i*5,105),P(40,12+i*5,105)), "nf");
  // A rigid slide projects to a translation along one rail.
  const a=P(0,0,0), b=P(0,1,0);
  function draw({g},d) {
    g.setAttribute("transform","translate(" + ((b[0]-a[0])*d) + " " + ((b[1]-a[1])*d) + ")");
  }
  trays.forEach((tray,i)=>draw(tray,i===0?22:0));
  let active=-1, reach=value;
  const names=["나리키리 던전 2","나리키리 던전 3","디지몬 배틀 스피릿 1.5"];
  const loop=register(stage,(_dt,now)=>{
    let busy=false;
    trays.forEach(tray=>{
      draw(tray,tval(tray.slide,now));
      if(!tdone(tray.slide,now)) busy=true;
    });
    return busy;
  });
  bag.add(loop.unregister);
  function move(i) {
    active=i;
    const now=performance.now();
    trays.forEach((tray,j)=>{
      const d=j===i ? reach : i<0 && j===0 ? 22 : 0;
      tray.handle.classList.toggle("hi",i===j);
      if (reduced?.matches) tray.slide=tween(d);
      else tset(tray.slide,d,now,0);
    });
    read.textContent=i<0 ? "카트리지 서랍" : names[i];
    if(onPick && i>=0) onPick(i);
    loop.wake();
  }
  const origin=P(5,71,99), right=P(105,71,99), low=P(5,71,68);
  function hit([x,y]) {
    const side=clamp((x-origin[0])/(right[0]-origin[0]),0,1);
    const height=y-origin[1]-side*(right[1]-origin[1]);
    if(x<origin[0]-54 || x>right[0]+18 || height < -30 || height>(low[1]-origin[1])*3+14) return -1;
    return clamp(Math.floor(height/(low[1]-origin[1])),0,2);
  }
  function point(p) {
    const i=hit(p);
    if(i!==active && (i>=0 || !onPick)) move(i);
  }
  bag.add(pointer(stage,{move:point, down:point,leave:()=>{if(!onPick) move(-1);}}));
  bag.add(()=>svg.replaceChildren());
  return { set(v){reach=v;move(active);}, choose:move, destroy:bag.dispose };
}

hairline({
  name: "cartridges",
  means: "Point at a drawer to pull out a cartridge and see its project name.",
  rules: [1,4,5,7,8,9,10],
  range: [32, 43, 51],
  tour: [[187,122],[187,209],[187,165],null],
  mount,
});