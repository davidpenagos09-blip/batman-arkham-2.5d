export class CombateController {
  constructor(nucleo) {
    this.nucleo = nucleo;
  }

  ejecutarGolpe() {
    return this.nucleo.batman.atacar(this.nucleo.escenario.enemigos);
  }

  ejecutarContraataque() {
    return this.nucleo.batman.contraatacar(this.nucleo.escenario.enemigos);
  }

  alternarGadget() {
    const b = this.nucleo.batman;
    const nuevo = b.gadgetActivo === "Gancho" ? "Batarang" : "Gancho";
    return b.equiparGadget(nuevo);
  }

  usarGadget() {
    return this.nucleo.batman.usarGadget(this.nucleo.escenario.plataformas, this.nucleo.escenario.enemigos);
  }
}
