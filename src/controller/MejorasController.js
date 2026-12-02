export class MejorasController {
  constructor(nucleo) {
    this.nucleo = nucleo;
  }

  mejorarHabilidad(tipo) {
    const costos = { armadura: 3, combate: 3, planeo: 2, curar: 2 };
    const costo = costos[tipo] || 2;
    if (this.nucleo.puntosWayneTech < costo) {
      return { exito: false, mensaje: `Puntos WayneTech insuficientes (requiere ${costo} pts)` };
    }

    this.nucleo.puntosWayneTech -= costo;
    const b = this.nucleo.batman;

    if (tipo === "armadura") {
      b.nivelArmadura++;
      b.saludMaxima += 25;
      b.curar(35);
    } else if (tipo === "combate") {
      b.danioBase += 8;
    } else if (tipo === "planeo") {
      b.energiaPlaneo += 25;
    } else if (tipo === "curar") {
      b.curar(60);
    }

    const checkpoint = this.nucleo.guardarProgreso();
    return { exito: true, mensaje: `Mejora '${tipo.toUpperCase()}' aplicada y Checkpoint guardado`, checkpoint };
  }
}
