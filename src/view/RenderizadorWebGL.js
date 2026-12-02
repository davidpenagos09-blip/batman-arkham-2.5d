export class RenderizadorWebGL {
  constructor(nucleo) {
    this.nucleo = nucleo;
    this.escena = new THREE.Scene();
    this.escena.background = new THREE.Color(0x060b16);
    this.escena.fog = new THREE.FogExp2(0x060b16, 0.016);

    this.camara = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);
    this.camara.position.set(nucleo.batman.posX, 4, 13.5);

    this.renderizador = new THREE.WebGLRenderer({ antialias: true });
    this.renderizador.setSize(window.innerWidth, window.innerHeight);
    this.renderizador.outputEncoding = THREE.sRGBEncoding;
    document.body.appendChild(this.renderizador.domElement);

    this.fbxLoader = new THREE.FBXLoader();
    this.textureLoader = new THREE.TextureLoader();
    this.reloj = new THREE.Clock();

    this.batmanContainer = new THREE.Group();
    this.escena.add(this.batmanContainer);
    this.mixerBatman = null;
    this.accionesBatman = {};
    this.accionActualBatman = null;
    this.bloqueadoPorAccion = false;
    this.timerDesbloqueo = null;
    this.materialesBatman = [];

    this.clipsEnemigoCompartidos = { Walk: null, Punch: null };
    this.meshesTokens = new Map();
    this.meshesEnemigos = new Map();
    this.batarangVuelo = null;
    this.salaAnterior = nucleo.salaActual;
    this.estabaEnAire = false;

    this._configurarLucesYEntorno();
    this._configurarGadgets3D();
    this.reconstruirNivel3D();
    this._cargarModelosFBX();
  }

  mostrarAviso(texto) {
    const toast = document.getElementById("toast-aviso");
    toast.innerText = texto;
    toast.style.display = "block";
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { toast.style.display = "none"; }, 2500);
  }

  activarBloqueoAccion(msMaximos = 850) {
    this.bloqueadoPorAccion = true;
    clearTimeout(this.timerDesbloqueo);
    this.timerDesbloqueo = setTimeout(() => { this.bloqueadoPorAccion = false; }, msMaximos);
  }

  cambiarAnimacionBatman(nombre, duracion = 0.1, velocidad = 1.0) {
    const nueva = this.accionesBatman[nombre];
    if (!nueva || this.accionActualBatman === nueva) return;
    if (this.accionActualBatman) this.accionActualBatman.fadeOut(duracion);
    nueva.reset();
    nueva.timeScale = velocidad;
    nueva.fadeIn(duracion).play();
    this.accionActualBatman = nueva;
  }

  lanzarBatarangVisual(objetivo) {
    const b = this.nucleo.batman;
    this.activarBloqueoAccion(420);
    this.cambiarAnimacionBatman("Punch", 0.04, 2.2);
    this.batarangVuelo = {
      objetivo,
      posX: b.posX + b.direccion * 0.6,
      posY: b.posY + 0.55
    };
    this.batarangMesh.position.set(this.batarangVuelo.posX, this.batarangVuelo.posY, 0);
    this.batarangMesh.visible = true;
  }

  _convertirClipInPlace(clip) {
    clip.tracks = clip.tracks.filter(t => !t.name.endsWith("Hips.position"));
    return clip;
  }

  _crearTexturaSuelo() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1c2430";
    ctx.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.25)";
      ctx.fillRect(Math.random() * 512, Math.random() * 128, 3, 3);
    }
    ctx.fillStyle = "#d4ac0d";
    ctx.fillRect(0, 0, 512, 14);
    ctx.fillStyle = "#11161d";
    for (let x = -20; x < 540; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 14, 0);
      ctx.lineTo(x + 4, 14);
      ctx.lineTo(x - 10, 14);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 1);
    return tex;
  }

  _crearTexturaPlataforma() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#2c3a4a";
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = "#4d647d";
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 64);
      ctx.stroke();
    }
    ctx.strokeStyle = "#00ffcc";
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, 254, 62);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  _crearTexturaEdificios() {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0b111e";
    ctx.fillRect(0, 0, 128, 512);
    for (let y = 16; y < 490; y += 22) {
      for (let x = 14; x < 110; x += 24) {
        const encendida = Math.random() > 0.58;
        ctx.fillStyle = encendida ? (Math.random() > 0.2 ? "#f9e79f" : "#5dade2") : "#131d31";
        ctx.fillRect(x, y, 12, 14);
      }
    }
    return new THREE.CanvasTexture(canvas);
  }

  _crearTexturaPenumbra() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(128, 64, 15, 128, 64, 120);
    grad.addColorStop(0, "rgba(2, 5, 12, 0.92)");
    grad.addColorStop(0.65, "rgba(4, 10, 22, 0.65)");
    grad.addColorStop(1, "rgba(4, 10, 22, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    return new THREE.CanvasTexture(canvas);
  }

  _configurarLucesYEntorno() {
    this.escena.add(new THREE.HemisphereLight(0x99bbff, 0x223344, 1.25));
    this.escena.add(new THREE.AmbientLight(0xffffff, 0.65));

    const luzDir = new THREE.DirectionalLight(0xddeeff, 1.6);
    luzDir.position.set(5, 16, 12);
    this.escena.add(luzDir);

    const luna = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xd6eaf8, fog: false })
    );
    luna.position.set(8, 12, -28);
    this.escena.add(luna);

    const texEdificio = this._crearTexturaEdificios();
    for (let x = -34; x <= 34; x += 7.5) {
      const alto = 18 + (Math.abs(x * 3) % 14);
      const ed = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, alto, 3),
        new THREE.MeshStandardMaterial({ map: texEdificio, roughness: 0.8 })
      );
      ed.position.set(x, alto / 2 - 4, -14 - (Math.abs(x) % 5));
      this.escena.add(ed);
    }

    const suelo = new THREE.Mesh(
      new THREE.BoxGeometry(42, 1.2, 5),
      new THREE.MeshStandardMaterial({ map: this._crearTexturaSuelo(), roughness: 0.75 })
    );
    suelo.position.set(0, -0.6, 0);
    this.escena.add(suelo);

    // Terminal WayneTech (Mini-Tienda)
    const terminal = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.8, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1c2833, metalness: 0.7, roughness: 0.3 })
    );
    base.position.y = 0.9;
    const pantalla = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.65),
      new THREE.MeshBasicMaterial({ color: 0xf1c40f })
    );
    pantalla.position.set(0, 1.25, 0.42);
    terminal.add(base, pantalla);
    terminal.position.set(this.nucleo.escenario.posTerminalTiendaX, 0, -0.8);
    this.escena.add(terminal);

    // Puerta de salida
    this.puertaSalidaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 4.6, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xe74c3c, emissive: 0x440000 })
    );
    this.puertaSalidaMesh.position.set(17.5, 2.3, 0);
    this.escena.add(this.puertaSalidaMesh);

    this.grupoNivel = new THREE.Group();
    this.escena.add(this.grupoNivel);
    this.matPlataformaTex = new THREE.MeshStandardMaterial({
      map: this._crearTexturaPlataforma(),
      metalness: 0.45,
      roughness: 0.45
    });
    this.texPenumbra = this._crearTexturaPenumbra();
  }

  _configurarGadgets3D() {
    this.lineaGanchoGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.lineaGanchoMesh = new THREE.Line(this.lineaGanchoGeo, new THREE.LineBasicMaterial({ color: 0x00ffcc }));
    this.lineaGanchoMesh.visible = false;
    this.escena.add(this.lineaGanchoMesh);

    this.puntaGanchoMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.35, 6),
      new THREE.MeshStandardMaterial({ color: 0xd0d3d4, metalness: 0.9, roughness: 0.2, emissive: 0x004433 })
    );
    this.puntaGanchoMesh.visible = false;
    this.escena.add(this.puntaGanchoMesh);

    const grupoBat = new THREE.Group();
    const matBat = new THREE.MeshStandardMaterial({ color: 0x1c2833, emissive: 0x005544, metalness: 0.9, roughness: 0.2 });
    const alaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.18), matBat);
    alaIzq.position.x = -0.18;
    alaIzq.rotation.z = 0.25;
    const alaDer = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.18), matBat);
    alaDer.position.x = 0.18;
    alaDer.rotation.z = -0.25;
    const filo = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.34, 16),
      new THREE.MeshBasicMaterial({ color: 0x00ffcc, side: THREE.DoubleSide })
    );
    filo.rotation.x = Math.PI / 2;
    grupoBat.add(alaIzq, alaDer, filo);

    this.batarangMesh = grupoBat;
    this.batarangMesh.visible = false;
    this.escena.add(this.batarangMesh);
  }

  reconstruirNivel3D() {
    while (this.grupoNivel.children.length > 0) {
      this.grupoNivel.remove(this.grupoNivel.children[0]);
    }
    this.meshesTokens.clear();

    this.nucleo.escenario.plataformas.forEach(plat => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(plat.ancho, plat.alto, 2.6), this.matPlataformaTex);
      m.position.set(plat.x, plat.y, 0);
      this.grupoNivel.add(m);
    });

    const matPenumbra = new THREE.MeshBasicMaterial({ map: this.texPenumbra, transparent: true, depthWrite: false });
    const matPoste = new THREE.MeshStandardMaterial({ color: 0x151c26, metalness: 0.7, roughness: 0.4 });

    this.nucleo.escenario.zonasSombra.forEach(zs => {
      const mancha = new THREE.Mesh(new THREE.PlaneGeometry(zs.ancho * 1.25, 3.6), matPenumbra);
      mancha.rotation.x = -Math.PI / 2;
      mancha.position.set(zs.x, 0.02, 0.1);
      this.grupoNivel.add(mancha);

      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 8), matPoste);
      poste.position.set(zs.x, 2.3, -1.85);
      const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), matPoste);
      brazo.position.set(zs.x, 4.55, -1.6);
      this.grupoNivel.add(poste, brazo);
    });
  }

  _cargarModelosFBX() {
    const mapaColor = this.textureLoader.load("./textures/INJ-2_iOS_HERO_Bruce_Wayne_Batman_Arkham_Knight_Body_D.png");
    mapaColor.encoding = THREE.sRGBEncoding;
    const mapaNormal = this.textureLoader.load("./textures/INJ-2_iOS_HERO_Bruce_Wayne_Batman_Arkham_Knight_Body_N.png");

    this.fbxLoader.load("./batman_base.fbx", (modeloBatman) => {
      const caja = new THREE.Box3().setFromObject(modeloBatman);
      const centro = caja.getCenter(new THREE.Vector3());
      const altura = caja.max.y - caja.min.y;
      const escala = altura > 0 ? (2.1 / altura) : 0.012;

      modeloBatman.scale.set(escala, escala, escala);
      modeloBatman.position.set(-centro.x * escala, -caja.min.y * escala - 1.0, -centro.z * escala);
      modeloBatman.rotation.y = Math.PI / 2;

      modeloBatman.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.computeVertexNormals();
          const mat = new THREE.MeshPhongMaterial({
            map: mapaColor,
            normalMap: mapaNormal,
            color: 0xffffff,
            emissive: 0x11151c,
            specular: 0x333b48,
            shininess: 25,
            skinning: true,
            side: THREE.DoubleSide
          });
          child.material = mat;
          this.materialesBatman.push(mat);
        }
      });

      this.batmanContainer.add(modeloBatman);
      this.mixerBatman = new THREE.AnimationMixer(modeloBatman);
      this.mixerBatman.addEventListener("finished", () => { this.bloqueadoPorAccion = false; });

      if (modeloBatman.animations.length > 0) {
        this.accionesBatman["Idle"] = this.mixerBatman.clipAction(this._convertirClipInPlace(modeloBatman.animations[0]));
        this.cambiarAnimacionBatman("Idle");
      }

      [
        { clave: "Running", archivo: "./batman_run.fbx", unaVez: false },
        { clave: "Jump", archivo: "./batman_jump.fbx", unaVez: true },
        { clave: "Punch", archivo: "./batman_punch.fbx", unaVez: true }
      ].forEach(item => {
        this.fbxLoader.load(item.archivo, (animFbx) => {
          if (animFbx.animations.length > 0) {
            const accion = this.mixerBatman.clipAction(this._convertirClipInPlace(animFbx.animations[0]));
            if (item.unaVez) {
              accion.clampWhenFinished = true;
              accion.loop = THREE.LoopOnce;
            }
            this.accionesBatman[item.clave] = accion;
          }
        });
      });

      document.getElementById("pantalla-carga").style.display = "none";
    });

    this.fbxLoader.load("./enemigo_walk.fbx", (fbx) => {
      if (fbx.animations && fbx.animations.length > 0) {
        this.clipsEnemigoCompartidos.Walk = this._convertirClipInPlace(fbx.animations[0]);
      }
    }, undefined, () => {});

    this.fbxLoader.load("./enemigo_punch.fbx", (fbx) => {
      if (fbx.animations && fbx.animations.length > 0) {
        this.clipsEnemigoCompartidos.Punch = this._convertirClipInPlace(fbx.animations[0]);
      }
    }, undefined, () => {});
  }

  _crearVisualEnemigo(enemigo) {
    const grupo = new THREE.Group();
    const arq = enemigo.arquetipo;
    const alturaObj = arq === "BANE" ? 2.55 : (arq === "CROC" ? 2.4 : (enemigo.esJefe ? 2.2 : 2.0));

    const barra = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.13),
      new THREE.MeshBasicMaterial({ color: enemigo.esJefe ? 0xf1c40f : 0xe74c3c })
    );
    barra.position.set(0, alturaObj * 0.62, 0);
    grupo.add(barra);

    const iconoContra = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshBasicMaterial({ color: 0x00d2ff })
    );
    iconoContra.position.set(0, alturaObj * 0.82, 0);
    iconoContra.visible = false;
    grupo.add(iconoContra);

    const estadoVisual = { grupo, barra, iconoContraataque: iconoContra, mixer: null, acciones: {}, accionActual: null };
    const rutas = {
      MATON: "./maton.fbx",
      GUARDIA_JEFE: "./guardia_jefe.fbx",
      DEADSHOT: "./deadshot.fbx",
      CROC: "./croc.fbx",
      DEATHSTROKE: "./deathstroke.fbx",
      BANE: "./bane.fbx"
    };

    this.fbxLoader.load(
      rutas[arq] || "./maton.fbx",
      (modeloFbx) => {
        const caja = new THREE.Box3().setFromObject(modeloFbx);
        const centro = caja.getCenter(new THREE.Vector3());
        const hOrig = caja.max.y - caja.min.y;
        const escala = hOrig > 0 ? (alturaObj / hOrig) : 0.012;

        modeloFbx.scale.set(escala, escala, escala);
        modeloFbx.position.set(-centro.x * escala, -caja.min.y * escala - 1.0, -centro.z * escala);

        modeloFbx.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.computeVertexNormals();
            const matOrig = Array.isArray(child.material) ? child.material[0] : child.material;
            child.material = new THREE.MeshPhongMaterial({
              map: (matOrig && matOrig.map) ? matOrig.map : null,
              color: (matOrig && matOrig.map) ? 0xffffff : (arq === "BANE" ? 0x3b4d3b : 0x4b5563),
              emissive: 0x11151c,
              specular: 0x2c3540,
              shininess: 22,
              skinning: true,
              side: THREE.DoubleSide
            });
          }
        });

        grupo.add(modeloFbx);
        const mixer = new THREE.AnimationMixer(modeloFbx);
        estadoVisual.mixer = mixer;

        if (modeloFbx.animations && modeloFbx.animations.length > 0) {
          estadoVisual.acciones.Idle = mixer.clipAction(this._convertirClipInPlace(modeloFbx.animations[0]));
          estadoVisual.acciones.Idle.play();
          estadoVisual.accionActual = estadoVisual.acciones.Idle;
        }
        if (this.clipsEnemigoCompartidos.Walk) estadoVisual.acciones.Walk = mixer.clipAction(this.clipsEnemigoCompartidos.Walk);
        if (this.clipsEnemigoCompartidos.Punch) estadoVisual.acciones.Punch = mixer.clipAction(this.clipsEnemigoCompartidos.Punch);
      },
      undefined,
      () => {
        const color = arq === "BANE" ? 0x1e8449 : (enemigo.esJefe ? 0xd35400 : 0x7b241c);
        const silueta = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.35, alturaObj * 0.85, 12),
          new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
        );
        grupo.add(silueta);
      }
    );

    return estadoVisual;
  }

  _cambiarAnimEnemigo(v, nombre) {
    if (!v.mixer || !v.acciones[nombre] || v.accionActual === v.acciones[nombre]) return;
    if (v.accionActual) v.accionActual.fadeOut(0.15);
    v.acciones[nombre].reset().fadeIn(0.15).play();
    v.accionActual = v.acciones[nombre];
  }

  actualizarFrame(teclas, exploracionCtrl, tiendaAbierta, modoDebug) {
    const delta = this.reloj.getDelta();
    const b = this.nucleo.batman;
    const esc = this.nucleo.escenario;

    if (!this.nucleo.juegoPausado && this.mixerBatman) {
      this.mixerBatman.update(delta);
    }

    if (this.nucleo.estadoPartida === "EN_CURSO" && !this.nucleo.juegoPausado) {
      let moviendose = false;
      if (!b.usandoGancho) {
        if (teclas["a"]) { exploracionCtrl.moverJugador(-1); moviendose = true; }
        if (teclas["d"]) { exploracionCtrl.moverJugador(1); moviendose = true; }
      }

      if (b.usandoGancho) {
        const manoX = b.posX + b.direccion * 0.35;
        const manoY = b.posY + 0.65;
        const anclaX = b.destinoGanchoX;
        const anclaY = b.destinoGanchoY - 0.9;
        const p = b.faseGancho === "DISPARANDO" ? b.progresoCable : 1.0;
        const puntaX = manoX + (anclaX - manoX) * p;
        const puntaY = manoY + (anclaY - manoY) * p;

        this.lineaGanchoGeo.setFromPoints([new THREE.Vector3(manoX, manoY, 0), new THREE.Vector3(puntaX, puntaY, 0)]);
        this.lineaGanchoMesh.visible = true;
        this.puntaGanchoMesh.position.set(puntaX, puntaY, 0);
        this.puntaGanchoMesh.visible = true;
      } else {
        this.lineaGanchoMesh.visible = false;
        this.puntaGanchoMesh.visible = false;
      }

      if (this.batarangVuelo) {
        const obj = this.batarangVuelo.objetivo;
        const dx = obj.posX - this.batarangVuelo.posX;
        const dy = (obj.posY + 0.4) - this.batarangVuelo.posY;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.55 || obj.saludActual <= 0) {
          if (obj.saludActual > 0) {
            obj.recibirDanio(14);
            obj.preparandoAtaque = 0;
            obj.tiempoAturdimiento = obj.esJefe ? 24 : 58;
            obj.estadoAlerta = "ATURDIDO";
            this.mostrarAviso("¡Batarang impactó y aturdió al enemigo!");
          }
          this.batarangMesh.visible = false;
          this.batarangVuelo = null;
        } else {
          this.batarangVuelo.posX += (dx / dist) * 0.42;
          this.batarangVuelo.posY += (dy / dist) * 0.42;
          this.batarangMesh.position.set(this.batarangVuelo.posX, this.batarangVuelo.posY, 0);
          this.batarangMesh.rotation.y += 0.45;
        }
      }

      if (this.estabaEnAire && b.enSuelo && !b.usandoGancho) {
        this.bloqueadoPorAccion = false;
      }
      this.estabaEnAire = !b.enSuelo || b.usandoGancho;

      if (!this.bloqueadoPorAccion && b.enSuelo) {
        this.cambiarAnimacionBatman(moviendose ? "Running" : "Idle", 0.12, 1.15);
      }

      if (this.salaAnterior !== this.nucleo.salaActual) {
        this.salaAnterior = this.nucleo.salaActual;
        this.reconstruirNivel3D();
        this.mostrarAviso(`¡Avanzaste a ${esc.idSala}: ${esc.nombreZona}!`);
      }
    } else if (this.nucleo.estadoPartida !== "EN_CURSO") {
      const modal = document.getElementById("pantalla-fin");
      const titulo = document.getElementById("titulo-fin");
      const sub = document.getElementById("subtitulo-fin");
      modal.style.display = "flex";
      if (this.nucleo.estadoPartida === "VICTORIA") {
        titulo.innerText = "¡GOTHAM SALVADA! HAS DERROTADO A BANE";
        titulo.style.color = "#00ffcc";
        sub.innerText = `Completaste los 5 niveles de Arkham con ${this.nucleo.puntosWayneTech} Puntos WayneTech.`;
      } else {
        titulo.innerText = "HAS CAÍDO EN COMBATE";
        titulo.style.color = "#e74c3c";
        sub.innerText = "Inténtalo de nuevo o mejora tu equipo en la Mini-Tienda WayneTech.";
      }
    }

    this.materialesBatman.forEach(mat => {
      mat.color.setHex(b.enSombras ? 0x6b7c93 : 0xffffff);
    });

    this.batmanContainer.position.set(b.posX, b.posY, 0);
    this.batmanContainer.rotation.y = b.direccion === 1 ? 0 : Math.PI;

    this.puertaSalidaMesh.material.color.setHex(esc.estaBloqueada ? 0xe74c3c : 0x2ecc71);
    this.puertaSalidaMesh.material.emissive.setHex(esc.estaBloqueada ? 0x440000 : 0x004411);

    this._sincronizarTokens(esc);
    this._sincronizarEnemigos(esc, delta);
    this._actualizarHUD(b, esc, tiendaAbierta, modoDebug);

    this.camara.position.x = b.posX;
    this.camara.position.y = Math.max(3.5, b.posY + 2.0);
    this.camara.lookAt(b.posX, b.posY + 0.5, 0);

    this.renderizador.render(this.escena, this.camara);
  }

  _sincronizarTokens(esc) {
    esc.tokens.forEach(t => {
      if (!t.recolectado && !this.meshesTokens.has(t.id)) {
        const g = new THREE.Group();
        const disco = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.3, 0.08, 20),
          new THREE.MeshStandardMaterial({ color: 0xf1c40f, emissive: 0x7d6608, metalness: 0.85, roughness: 0.2 })
        );
        disco.rotation.x = Math.PI / 2;
        const anillo = new THREE.Mesh(
          new THREE.RingGeometry(0.36, 0.43, 24),
          new THREE.MeshBasicMaterial({ color: 0x00ffcc, side: THREE.DoubleSide })
        );
        g.add(disco, anillo);
        g.position.set(t.x, t.y, 0);
        this.escena.add(g);
        this.meshesTokens.set(t.id, g);
      }
    });

    for (let [id, mesh] of this.meshesTokens.entries()) {
      const tokenLogico = esc.tokens.find(t => t.id === id);
      if (!tokenLogico || tokenLogico.recolectado) {
        this.escena.remove(mesh);
        this.meshesTokens.delete(id);
      } else {
        mesh.rotation.y += 0.045;
        mesh.position.y = tokenLogico.y + Math.sin(Date.now() * 0.005 + id) * 0.12;
      }
    }
  }

  _sincronizarEnemigos(esc, delta) {
    const idsActivos = new Set(esc.enemigos.map(e => e.id));
    for (let [id, obj] of this.meshesEnemigos.entries()) {
      if (!idsActivos.has(id)) {
        this.escena.remove(obj.grupo);
        this.meshesEnemigos.delete(id);
      }
    }

    let jefeActual = null;
    let alguienPreparando = false;

    esc.enemigos.forEach(enemigo => {
      if (enemigo.esJefe) jefeActual = enemigo;
      if (!this.meshesEnemigos.has(enemigo.id)) {
        const m = this._crearVisualEnemigo(enemigo);
        this.escena.add(m.grupo);
        this.meshesEnemigos.set(enemigo.id, m);
      }

      const v = this.meshesEnemigos.get(enemigo.id);
      if (v.mixer && !this.nucleo.juegoPausado) v.mixer.update(delta);

      if (enemigo.saludActual <= 0) {
        v.grupo.rotation.z = Math.PI / 2;
        v.grupo.position.set(enemigo.posX, 0.45, 0);
        v.barra.visible = false;
        v.iconoContraataque.visible = false;
      } else {
        v.grupo.rotation.z = 0;
        v.grupo.position.set(enemigo.posX, enemigo.posY, 0);
        v.grupo.rotation.y = enemigo.direccion === 1 ? Math.PI / 2 : -Math.PI / 2;
        v.barra.visible = true;
        v.barra.rotation.y = -v.grupo.rotation.y;
        v.barra.scale.x = Math.max(0.01, enemigo.saludActual / enemigo.saludMaxima);

        if (enemigo.estadoAlerta === "PREPARANDO_ATAQUE") {
          alguienPreparando = true;
          v.iconoContraataque.visible = true;
          v.iconoContraataque.rotation.y += 0.18;
          const pulso = 1.0 + Math.sin(Date.now() * 0.025) * 0.35;
          v.iconoContraataque.scale.set(pulso, pulso, pulso);
          this._cambiarAnimEnemigo(v, "Punch");
        } else {
          v.iconoContraataque.visible = false;
          if (enemigo.estadoAlerta === "PATRULLANDO" || enemigo.estadoAlerta === "PERSIGUIENDO") {
            this._cambiarAnimEnemigo(v, "Walk");
          } else if (enemigo.estadoAlerta === "ATACANDO") {
            this._cambiarAnimEnemigo(v, "Punch");
          } else {
            this._cambiarAnimEnemigo(v, "Idle");
          }
        }
      }
    });

    document.getElementById("aviso-contraataque").style.display = alguienPreparando ? "block" : "none";
    const hudJefe = document.getElementById("hud-jefe");
    if (jefeActual && jefeActual.saludActual > 0) {
      hudJefe.style.display = "block";
      document.getElementById("nombre-jefe-hud").innerText = jefeActual.tipoEnemigo.toUpperCase();
      document.getElementById("barra-jefe-relleno").style.width = `${Math.max(0, (jefeActual.saludActual / jefeActual.saludMaxima) * 100)}%`;
    } else {
      hudJefe.style.display = "none";
    }
  }

  _actualizarHUD(b, esc, tiendaAbierta, modoDebug) {
    const bannerTut = document.getElementById("banner-tutorial");
    if (this.nucleo.salaActual === 1 && this.nucleo.estadoPartida === "EN_CURSO" && !this.nucleo.juegoPausado) {
      bannerTut.style.display = "block";
      const txtTut = document.getElementById("texto-tutorial");
      if (b.posX < -6) {
        txtTut.innerText = "1) Pasa por la penumbra bajo la farola apagada (Sigilo) o usa el Gancho [F] debajo de la plataforma para recoger Fichas WayneTech.";
      } else if (b.posX < 4) {
        txtTut.innerText = "2) Combate: Usa [J] para golpear (o Derribo Silencioso en penumbra) y [C] cuando veas el icono azul [⚡] sobre el enemigo.";
      } else {
        txtTut.innerText = "3) Derrota al Mini-Jefe, acércate a la Terminal WayneTech dorada [T] para mejorar tus habilidades y cruza la puerta verde.";
      }
    } else {
      bannerTut.style.display = "none";
    }

    const cercaTerminal = Math.abs(b.posX - esc.posTerminalTiendaX) < 2.2 && b.posY <= 1.5;
    document.getElementById("aviso-terminal").style.display = (cercaTerminal && !this.nucleo.juegoPausado) ? "block" : "none";

    document.getElementById("sala-txt").innerText = `${esc.idSala} / 05`;
    document.getElementById("salud-batman").innerText = b.saludActual;
    document.getElementById("salud-max").innerText = b.saludMaxima;
    document.getElementById("tokens-txt").innerText = this.nucleo.puntosWayneTech;
    document.getElementById("combo-txt").innerText = `x${b.puntosCombo}`;
    document.getElementById("armadura-txt").innerText = b.nivelArmadura;
    document.getElementById("gadget-txt").innerText = b.gadgetActivo;
    document.getElementById("detective-txt").innerText = b.modoDetective ? "ON" : "OFF";

    const sigiloEl = document.getElementById("sigilo-txt");
    sigiloEl.innerText = b.enSombras ? "EN PENUMBRA (Derribo)" : "VISIBLE";
    sigiloEl.style.background = b.enSombras ? "#1f618d" : "#1c2833";

    const puertaEl = document.getElementById("puerta-txt");
    puertaEl.innerText = esc.estaBloqueada ? "BLOQUEADA" : "ABIERTA (->)";
    puertaEl.style.color = esc.estaBloqueada ? "#e74c3c" : "#2ecc71";

    if (modoDebug) {
      document.getElementById("debug-read").innerText = JSON.stringify({
        sala: `${esc.idSala} (${esc.nombreZona})`,
        juegoPausado: this.nucleo.juegoPausado,
        puntosWayneTech: this.nucleo.puntosWayneTech,
        batman: { hp: `${b.saludActual}/${b.saludMaxima}`, armadura: b.nivelArmadura, danio: b.danioBase, gadget: b.gadgetActivo },
        enemigosVivos: esc.enemigos.filter(e => e.saludActual > 0).map(e => `${e.tipoEnemigo} (${e.saludActual}HP)`)
      }, null, 2);
    }
  }

  redimensionar() {
    this.camara.aspect = window.innerWidth / window.innerHeight;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(window.innerWidth, window.innerHeight);
  }
}