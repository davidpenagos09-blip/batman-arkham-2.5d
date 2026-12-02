import { Escenario } from "./model/Escenario.js";
import { Batman } from "./model/Batman.js";
import { NucleoJuego } from "./model/NucleoJuego.js";
import { ExploracionController } from "./controller/ExploracionController.js";
import { CombateController } from "./controller/CombateController.js";
import { SigiloController } from "./controller/SigiloController.js";
import { MejorasController } from "./controller/MejorasController.js";
import { DebugCrudController } from "./controller/DebugCrudController.js";
import { RenderizadorWebGL } from "./view/RenderizadorWebGL.js";

export class Principal {
  constructor() {
    this.versionJuego = "5.0.0-MVC";
    this.motorIniciado = false;
    this.modoDebug = false;
    this.tiendaAbierta = false;
    this.teclas = {};
  }

  initializeCore() {
    const escenario = new Escenario("SALA-01", "Nivel 1 (Tutorial): Acceso a Arkham");
    escenario.cargarMapa(1);
    escenario.generarEntidades(1);

    const batman = new Batman(-14, 1, "Bruce Wayne / Batman");
    const nucleo = NucleoJuego.obtenerInstancia(escenario, batman, 3);

    const guardado = nucleo.cargarEstado();
    if (guardado) {
      nucleo.puntosWayneTech = guardado.puntosWayneTech ?? 3;
      batman.nivelArmadura = guardado.nivelArmadura || 1;
      batman.danioBase = guardado.danioBase || 24;
      batman.energiaPlaneo = guardado.energiaPlaneo || 100;
      batman.saludMaxima = guardado.saludMaxima || 100;
    }

    this.nucleo = nucleo;
    this.exploracionCtrl = new ExploracionController(nucleo);
    this.combateCtrl = new CombateController(nucleo);
    this.sigiloCtrl = new SigiloController(nucleo);
    this.mejorasCtrl = new MejorasController(nucleo);
    this.debugCtrl = new DebugCrudController(nucleo);
    this.vista = new RenderizadorWebGL(nucleo);

    this._registrarEventos();
    this.motorIniciado = true;

    nucleo.iniciarBucle(() => {
      this.vista.actualizarFrame(this.teclas, this.exploracionCtrl, this.tiendaAbierta, this.modoDebug);
    });
  }

  _registrarEventos() {
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      this.teclas[k] = true;

      if (e.key === "F9") {
        e.preventDefault();
        window.toggleDebug();
        return;
      }
      if (k === "p" || e.key === "Escape") {
        e.preventDefault();
        window.alternarPausa();
        return;
      }
      if (k === "t") {
        e.preventDefault();
        this.tiendaAbierta ? window.cerrarTienda() : window.abrirTienda();
        return;
      }

      if (this.nucleo.juegoPausado || this.tiendaAbierta || this.nucleo.estadoPartida !== "EN_CURSO") return;

      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (this.nucleo.batman.enSuelo && !this.nucleo.batman.usandoGancho) {
          this.exploracionCtrl.saltar();
          this.vista.activarBloqueoAccion(750);
          this.vista.cambiarAnimacionBatman("Jump", 0.05, 1.4);
        }
      }

      if (k === "e") {
        const gadget = this.combateCtrl.alternarGadget();
        this.vista.mostrarAviso(`Gadget equipado: ${gadget}`);
      }

      if (k === "f") {
        const res = this.combateCtrl.usarGadget();
        if (res.exito && res.gadget === "Gancho") {
          this.vista.activarBloqueoAccion(950);
          this.vista.cambiarAnimacionBatman("Jump", 0.05, 1.35);
        } else if (res.exito && res.gadget === "Batarang") {
          this.vista.lanzarBatarangVisual(res.objetivo);
        } else {
          this.vista.mostrarAviso(this.nucleo.batman.gadgetActivo === "Gancho" ? "No hay plataforma alcanzable encima" : "No hay enemigos en rango de Batarang");
        }
      }

      if (k === "j") {
        const esSigilo = this.sigiloCtrl.verificarSigilo();
        const res = esSigilo ? this.sigiloCtrl.intentarDerriboSilencioso() : this.combateCtrl.ejecutarGolpe();
        this.vista.activarBloqueoAccion(520);
        this.vista.cambiarAnimacionBatman("Punch", 0.04, 1.8);
        if (res.tipo === "DERRIBO SILENCIOSO") {
          this.vista.mostrarAviso("¡DERRIBO SILENCIOSO DESDE LAS SOMBRAS! (+3 Combo)");
        }
      }

      if (k === "c") {
        const res = this.combateCtrl.ejecutarContraataque();
        if (res.exito) {
          this.vista.activarBloqueoAccion(520);
          this.vista.cambiarAnimacionBatman("Punch", 0.03, 2.1);
          this.vista.mostrarAviso("⚡ ¡CONTRAATAQUE CRÍTICO ARKHAM! (+2 Combo)");
        } else {
          this.vista.mostrarAviso("Espera el icono azul [⚡] sobre el enemigo para contraatacar");
        }
      }

      if (k === "q") {
        const activo = this.exploracionCtrl.alternarModoDetective();
        this.vista.escena.background.setHex(activo ? 0x001b30 : 0x060b16);
        this.vista.escena.fog.color.setHex(activo ? 0x001b30 : 0x060b16);
        this.vista.mostrarAviso(activo ? "Modo Detective: ACTIVADO" : "Modo Detective: DESACTIVADO");
      }
    });

    window.addEventListener("keyup", (e) => { this.teclas[e.key.toLowerCase()] = false; });
    window.addEventListener("resize", () => this.vista.redimensionar());

    // Funciones globales conectadas a los botones del HTML
    window.alternarPausa = () => {
      if (this.tiendaAbierta) { window.cerrarTienda(); return; }
      if (this.nucleo.estadoPartida !== "EN_CURSO") return;
      this.nucleo.juegoPausado = !this.nucleo.juegoPausado;
      document.getElementById("modal-pausa").style.display = this.nucleo.juegoPausado ? "flex" : "none";
    };

    window.abrirTiendaDesdePausa = () => {
      document.getElementById("modal-pausa").style.display = "none";
      window.abrirTienda();
    };

    window.guardarCheckpointManual = () => {
      this.nucleo.guardarProgreso();
      this.vista.mostrarAviso("Checkpoint guardado correctamente");
    };

    window.abrirTienda = () => {
      this.tiendaAbierta = true;
      this.nucleo.juegoPausado = true;
      document.getElementById("tienda-puntos").innerText = this.nucleo.puntosWayneTech;
      document.getElementById("modal-tienda").style.display = "block";
    };

    window.cerrarTienda = () => {
      this.tiendaAbierta = false;
      this.nucleo.juegoPausado = false;
      document.getElementById("modal-tienda").style.display = "none";
    };

    window.comprarEnTienda = (tipo) => {
      const res = this.mejorasCtrl.mejorarHabilidad(tipo);
      document.getElementById("tienda-puntos").innerText = this.nucleo.puntosWayneTech;
      this.vista.mostrarAviso(res.mensaje);
    };

    window.toggleDebug = () => {
      this.modoDebug = !this.modoDebug;
      document.getElementById("panel-debug").style.display = this.modoDebug ? "block" : "none";
    };

    window.crudCrearEnemigo = () => { this.debugCtrl.crearEnemigo(); this.vista.mostrarAviso("CRUD [Create]: Enemigo añadido"); };
    window.crudCrearToken = () => { this.debugCtrl.crearFicha(); this.vista.mostrarAviso("CRUD [Create]: Ficha WayneTech añadida"); };
    window.crudActualizarTokens = () => { this.debugCtrl.actualizarPuntos(5); this.vista.mostrarAviso("CRUD [Update]: +5 Puntos añadidos"); };
    window.crudCurarBatman = () => { this.nucleo.batman.curar(this.nucleo.batman.saludMaxima); this.vista.mostrarAviso("CRUD [Update]: Salud restaurada"); };
    window.crudSiguienteNivel = () => {
      if (this.nucleo.salaActual < this.nucleo.escenario.totalSalas) {
        this.nucleo.cambiarSala();
        this.vista.mostrarAviso(`CRUD [Update]: Avanzado a ${this.nucleo.escenario.idSala}`);
      }
    };
    window.crudEliminarEnemigo = () => { this.debugCtrl.eliminarUltimoEnemigo(); this.vista.mostrarAviso("CRUD [Delete]: Enemigo eliminado"); };
    window.crudBorrarCheckpoint = () => { localStorage.removeItem("batman_arkham_checkpoint"); this.vista.mostrarAviso("CRUD [Delete]: Checkpoint eliminado"); };
    window.reiniciarTodo = () => { localStorage.removeItem("batman_arkham_checkpoint"); window.location.reload(); };
  }
}

const app = new Principal();
app.initializeCore();