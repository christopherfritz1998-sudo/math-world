// Adornos sin colisión. El motor conserva el terreno, los disparadores y la partida.
window.Travesia = (() => {
  'use strict';
  const paletas = {
    base:[0x457334,0xffef95,0x95c455],u1:[0x245c43,0xfbd170,0x65ad4c],
    u2:[0xb16330,0xffefb3,0xeea751],u3:[0x201736,0x6afcfe,0xab75ec],
    u4:[0x5784b5,0xffffff,0x8ad9ef],altar:[0x221039,0xffbd55,0x974be1]
  };
  const huellas = {
    arbusto:'hojas',niebla:'garra',bicho:'polvo',arana:'hilo',raiz:'grieta',
    escorpion:'gancho',remolino:'aire',esqueleto:'escudo',escarabajo:'bandas',momia:'vendas',
    murcielago:'alas',golem:'roca',minero:'haz',salamandra:'llama',golem_cristal:'gema',
    lobo_nieve:'pisadas',espiritu:'aire',muneco:'ramas',halcon:'alas',golem_hielo:'hielo',dorado:'estrella'
  };
  const linea=(g,c,w,a,...p)=>{
    g.lineStyle(w,c,a).beginPath().moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.strokePath();
  };
  const rotulo=(sc,x,y,t,color='#fff3c2')=>sc.add.text(x,y,t,{fontFamily:'Nunito, sans-serif', fontStyle:'bold',fontSize:'12px',color,stroke:'#122231',strokeThickness:4,resolution:2}).setOrigin(.5).setDepth(9510);
  function paisaje(sc,S,camino,semilla) {
    const z=sc.zona, P=paletas[z];if(!P)return;
    const [sombra,luz,medio]=P, rnd=semilla(876);
    const g=sc.add.graphics().setDepth(-7.7);
    const rect=(x,y,w,h,c,a=1)=>g.fillStyle(c,a).fillRect(Math.round(x),Math.round(y),w,h);
    // Una sola textura de detalle se repite en el terreno, incluso con el modo liviano.
    const key='detalle-'+z;
    if(!sc.textures.exists(key)){
      const t=sc.textures.createCanvas(key,320,320),c=t.context;
      const trazo=(x,y,w,h,color,a)=>{c.globalAlpha=a;c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(x,y,w,h);};
      for(let i=0;i<75;i++){
        const x=Math.floor(rnd()*153)*2,y=Math.floor(rnd()*153)*2;
        trazo(x,y,4,2,sombra,.22);
        if(i%3===0) trazo(x+2,y-2,2,2,luz,.46);
        if(i%8)continue;
        if(z==='base'||z==='u1'){
          trazo(x-2,y-4,2,4,sombra,.42);trazo(x+2,y-6,2,6,sombra,.45);
          trazo(x+4,y-4,2,2,luz,.62);
        }else if(z==='u2'){
          for(let j=0;j<5;j++){trazo(x+j*8,y-Math.min(j,4-j)*2,8,2,sombra,.15);trazo(x+4+j*8,y+4-Math.min(j,4-j)*2,8,2,luz,.32);}
        }else if(z==='u4'){
          trazo(x-2,y-2,12,2,sombra,.23);trazo(x+4,y-4,10,2,luz,.8);
          trazo(x+14,y-6,8,2,sombra,.15);
        }else{
          for(let j=0;j<4;j++)trazo(x+4*j,y-(j%3)*2,4,2,j===2?luz:medio,.37);
        }
      }
      t.refresh();
    }
    sc.add.tileSprite(0,0,sc.ancho*32,sc.alto*32,key).setOrigin(0).setDepth(-7.9);
    if(z==='base'||z==='u1'){
      sc.terreno.forEach((fila,j)=>fila.forEach((tile,i)=>{
        if(tile!==camino || rnd()>.45)return;
        const x=i*32+3+rnd()*18,y=j*32+4+rnd()*20;
        rect(x,y,8,4,0x643a28,.22);rect(x,y,6,2,0xffdd99,.35);
      }));
    }
    for(const o of sc.objetos){
      const {x,y,tipo}=o;
      if(tipo==='portal'){
        for(const r of [26,32])g.lineStyle(2,r===26?0xfff8be:0x164049,.74).strokeEllipse(x,y+14,2*r,r);
        for(const d of [-1,1]){
          rect(x+34*d-5,y-11,10,28,sombra,.9);rect(x+34*d-7,y-13,14,6,luz);rect(x+34*d-3,y-18,6,5,0x96fff8);
          rect(x+34*d-3,y,6,7,medio);
        }
      }
      if(tipo==='comun'||tipo==='cofre_base'||tipo==='fogata')g.fillStyle(0x332321,.24).fillEllipse(x,y+4,tipo==='comun'?112:40,15);
      if(tipo==='cofre_base')rotulo(sc,x,y-35,'Cofre');
      if(tipo==='fogata')for(let i=0;i<12;i++){
        const a=i*Math.PI/6,px=x+Math.cos(a)*20-4,py=y+Math.sin(a)*9+3;
        rect(px,py,8,5,0x514038);rect(px,py-2,6,4,i%2?0xc3aa82:0xffd981);
      }
      if(tipo==='arbol' && !o.req){
        g.fillStyle(sombra,.22).fillEllipse(x,y+5,30,10);
        if(z==='u2')rect(x-7,y+7,14,3,0x106e63);
      }
      if(tipo==='mj'){
        g.lineStyle(2,luz,.8).strokeEllipse(x,y+3,37,13);
        if(z==='u3'){
          for(let i=-1;i<=1;i++)g.fillStyle(i===0?luz:medio,.9).fillTriangle(x+25+6*i,y-13+i*4,x+20+i*6,y+4,x+30+i*6,y+4);
        }
        if(z==='u2' && ['oasis','caravana'].includes(o.mj)){
          for(let j=0;j<3;j++)linea(g,[0xaa642b,0x106770,0x80ebee][j],12-j*4,.9,x-50,y+22,x-36,y+22,x-18,y+40,x+40,y+40);
          rotulo(sc,x,y+56,o.mj==='oasis'?(S.curso==='7basico'?'y = kx':'y = mx + n'):'⇌  x  ⇌');
        }
        if(z==='u4')for(let i=0;i<4;i++)rect(x+22+i*6,y+4-(i+1)*5,4,(i+1)*5,sombra);
      }
      if(tipo==='dios'){
        g.lineStyle(2,luz,.68).strokeEllipse(x,y-12,88,28);
        o.selloRuta=rotulo(sc,x,y+6,'');
      }
      if(tipo==='torre')linea(g,0xcca0fd,3,.86,x-32,y+42,x-32,y+14,x+32,y+14,x+32,y+42);
    }
    if(sc.rio){
      const {RX,by}=sc.rio,x=(RX+1.5)*32,y=by*32+80;
      const valores=S.curso==='8basico'?['1','2','4','8','16']:['−2','−1','0','1','2'];
      g.fillStyle(0x1b3337,.9).fillRoundedRect(x-100,y-9,200,36,8);
      linea(g,0xffce69,2,1,x-90,y,x+90,y);
      valores.forEach((v,i)=>{const px=x+40*(i-2);rect(px-1,y-5,3,10,luz);rotulo(sc,px,y+16,v);});
    }
    if(z==='u3'){
      for(let i=4;i<sc.alto-3;i+=4)for(const d of [-1,1]){
        const x=sc.ancho*16+d*26,y=i*32;
        rect(x,y,6,12,0x39273c);rect(x-2,y-4,10,8,luz);rect(x,y-3,6,3,0xffffff);
      }
    }
    if(z==='altar'){
      const h=sc.objetos.find(o=>o.tipo==='dios'&&o.i===5);
      if(h)for(let i=0;i<10;i++){
        const x=h.x+Math.cos(i*Math.PI/5)*68,y=h.y-16+Math.sin(i*Math.PI/5)*40;
        rect(x-3,y-3,6,6,i%2?luz:medio);
      }
    }
  }
  const cerca=(j,o)=>Math.hypot(j.x-o.x,j.y-o.y);
  function preparar(sc,S,camino,semilla,estado) {
    paisaje(sc,S,camino,semilla);
    const j=sc.jugador,marca=sc.add.graphics().setDepth(9499), señales=sc.add.graphics().setDepth(9502);
    const guia=rotulo(sc,0,0,'','#ffeb95');
    const hero=sc.add.graphics();
    let id='',sello,ultima=0, anterior='';
    const arboles=sc.objetos.filter(o=>o.tipo==='arbol');
    function destino(){
      const tut=S.tutorial, paso=tut&&!tut.fin&&!tut.saltado?tut.paso:-1;
      const buscar=t=>sc.objetos.find(o=>o.tipo===t);
      if(sc.zona==='altar'){
        const v=estado().v;
        for(const o of sc.objetos.filter(o=>o.selloRuta)){
          const txt=(o.i===5?'Hades':o.i+1)+' · '+(o.i<v?'✓':o.i===v?'Activo':'Dormido');
          if(o.selloRuta.text!==txt)o.selloRuta.setText(txt);
        }
        return sc.objetos.find(o=>o.tipo==='dios'&&o.i===Math.min(v,5));
      }
      if(paso===0 && sc.zona==='u1'){
        const utiles=arboles.filter(o=>o.activo&&!o.req&&o.estado==='arbol' && (!sc.rio||o.x<sc.rio.RX*32));
        return utiles.sort((a,b)=>cerca(j,a)-cerca(j,b))[0];
      }
      if(paso===1 && sc.zona==='base')return buscar('fogata');
      if(paso>=0 && paso<=2 && !(paso===2&&sc.zona==='u1'))return buscar('portal');
    }
    function dibujar(t){
      const quieto=document.body.classList.contains('sin-sacudidas');
      if(id!==S.pj) {
        id=S.pj; const ins=Insignias.marcas[id];
        if(!ins)return;
        if(!sc.textures.exists('ins-'+id))sc.textures.addCanvas('ins-'+id,ins.cv);
        sello?.destroy();sello=sc.add.image(0,0,'ins-'+id);
      }
      if(!sello)return;
      const color=Insignias.marcas[id].color, dir=sc.dir==='left'?-1:1;
      const ondula=quieto?0:Math.round(Math.sin(t/200)*1.5);
      hero.clear().setPosition(Math.round(j.x),Math.round(j.y)).setDepth(j.depth-.03).setVisible(j.visible);
      sello.setPosition(Math.round(j.x)-dir*14,Math.round(j.y)-20+ondula).setDepth(j.depth+.04).setVisible(j.visible);
      hero.fillStyle(0x141c27,.28).fillEllipse(0,-1,31,9);
      if(['zorro','ninja','luna','esqueleto'].includes(id)) {
        for(let i=0;i<2;i++)linea(hero,color,3,.95,-dir*6,-22,-dir*14,-16+i*5,-dir*(20+i*4),-17+i*7+ondula);
      } else if(['condor','fenix','bosque','trueno','sombra'].includes(id)){
        for(const d of [-1,1])for(let i=0;i<3;i++){
          hero.fillStyle(i===1?0xffedad:color,.85).fillTriangle(7*d,-14,15*d,-10,(21+i)*d,-13-7*i+ondula);
        }
      }
      if(id==='archimago'||id==='fenix'||id==='bosque'||id==='trueno'){
        for(let i=0;i<Math.min(5,S.habCarga||0);i++)hero.fillStyle(color,1).fillRect(-13+i*6,-49+Math.abs(i-2)*2,3,3);
      }
      if(t-ultima<110)return;
      ultima=t; marca.clear(); señales.clear();
      const v=sc.cameras.main.worldView, obj=destino();
      sc.rutaMW=obj;
      if(obj){
        const dx=obj.x-j.x,dy=obj.y-j.y,dist=Math.hypot(dx,dy);
        const factor=Math.min(1,(v.width*.35)/Math.max(1,Math.abs(dx)),(v.height*.32)/Math.max(1,Math.abs(dy)));
        const x=j.x+dx*factor,y=j.y+dy*factor;
        const nombre={portal:'Portal',arbol:'Talar',fogata:'Fabricar',dios:'Altar'}[obj.tipo];
        const flecha=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
        const texto=(dist>52?flecha+' ':'')+nombre;
        guia.setPosition(x,y-54).setText(texto).setVisible(true);
        if(dist>64)for(let n=36;n<dist*factor-16;n+=18){
          const xx=j.x+dx*n/dist,yy=j.y+dy*n/dist;
          marca.fillStyle(0x303628,.8).fillCircle(xx,yy,3).fillStyle(0xffe28a).fillCircle(xx,yy,2);
        }
        marca.lineStyle(2,0xffdf72,.95).strokeEllipse(obj.x,obj.y,40,16);
        if(anterior!==texto){document.getElementById('guia-mapa').textContent=texto+'. Camina con las flechas. Pulsa E o Acción al llegar.';anterior=texto;}
      }else{
        guia.setVisible(false);
        if(anterior!=='libre'){document.getElementById('guia-mapa').textContent='Camina con las flechas. Usa E o Acción para interactuar. M abre Colecciones y P muestra el progreso.';anterior='libre';}
      }
      for(const o of arboles){
        if(!o.s?.active || !o.activo || o.estado!=='arbol')continue;
        const tapa=Math.abs(o.x-j.x)<19 && o.y>j.y && o.y-j.y<50;
        if(tapa||o.velado){o.s.setAlpha(tapa?.45:1);o.velado=tapa;}
      }
      for(const e of sc.enemigos){
        const p=e.s;
        if(!e.activo||!p?.visible||!v.contains(p.x,p.y))continue;
        const x=Math.floor(p.x),y=Math.floor(p.y),h=huellas[e.clase], oculta=!e.despierto;
        const col=e.dorada?0xffe155:sc.zona==='u4'?0x183963:0xffc487;
        marca.fillStyle(0x271c28,.3).fillEllipse(x,y,30,9);
        if(['garra','pisadas','polvo','estrella'].includes(h)){
          for(let i=0;i<3;i++)marca.fillStyle(col,.9).fillRect(x-10+i*7,y+6+(i%2)*3,4,3);
        }else if(h==='hilo')linea(marca,0xf2eee1,1,.9,x,y-9,x,y-51);
        else if(h==='aire'||h==='alas')marca.lineStyle(2,col,.75).strokeEllipse(x,y+2,42,13);
        else if(h==='hojas'||h==='ramas')for(const lado of [-1,1])marca.fillStyle(col,.9).fillTriangle(x+5*lado,y+2,x+11*lado,y+3,x+17*lado,y-5);
        else if(h==='gancho')linea(marca,col,3,.92,x+5,y,x+15,y-9,x+15,y-18,x+10,y-18);
        else if(h==='haz')marca.fillStyle(0xffe28a,.42).fillTriangle(x,y-23,x+32,y-8,x+14,y+5);
        else if(h==='vendas'||h==='bandas'||h==='escudo')for(const n of [0,4])linea(marca,0xfff0b5,2,.9,x-13,y+n,x+11,y-6+n);
        else if(h==='grieta'||h==='roca')linea(marca,0x38213c,2,.9,x-20,y+5,x-12,y-3,x,y,x+11,y-4,x+19,y+6);
        else for(let n=-1;n<=1;n++)marca.fillStyle(h==='llama'?0xff9949:0x8bf6ff,.86).fillTriangle(x+7*n-4,y+4,x+7*n,y-9+4*Math.abs(n),x+7*n+4,y+4);
        if(!oculta && cerca(j,p)<150)señales.fillStyle(0x481f32).fillTriangle(x-6,y-53,x+6,y-53,x,y-43).fillStyle(0xff9d73).fillTriangle(x-4,y-52,x+4,y-52,x,y-46);
      }
    }
    sc.events.on('postupdate',dibujar);
    sc.events.once('shutdown',()=>{sc.events.off('postupdate',dibujar);sc.rutaMW=null;});
  }
  return {preparar};
})();
