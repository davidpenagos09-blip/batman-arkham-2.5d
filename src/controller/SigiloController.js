export class SigiloController {
  constructor(nucleo) {
    this.nucleo = nucleo;
  }

  verificarSigilo() {
    return this.nucleo.batman.enSombras;
  }

  intentarDerriboSilencioso() {
    if (!this.nucleo.batman.enSombras) return { exito: false };
    return this.nucleo.batman.atacar(this.nucleo.escenario.enemigos);
  }
}
