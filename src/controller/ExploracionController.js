export class ExploracionController {
  constructor(nucleo) {
    this.nucleo = nucleo;
  }

  moverJugador(direccion) {
    this.nucleo.batman.mover(direccion * 0.11, 0);
  }

  saltar() {
    this.nucleo.batman.saltar();
  }

  alternarModoDetective() {
    this.nucleo.batman.modoDetective = !this.nucleo.batman.modoDetective;
    return this.nucleo.batman.modoDetective;
  }
}
