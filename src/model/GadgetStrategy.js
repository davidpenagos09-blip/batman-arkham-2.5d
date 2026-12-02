export class GadgetStrategy {
  constructor(nombre = "Gancho") {
    this.nombre = nombre;
  }

  ejecutar(batman, plataformas = [], enemigos = []) {
    if (this.nombre === "Gancho") {
      if (batman.usandoGancho) return { exito: false, gadget: "Gancho" };
      let mejorPlat = null;
      let menorDist = Infinity;

      for (let plat of plataformas) {
        if (plat.y > batman.posY - 0.2) {
          const distX = Math.abs(batman.posX - plat.x);
          if (distX <= plat.ancho / 2 + 1.8 && distX < menorDist) {
            menorDist = distX;
            mejorPlat = plat;
          }
        }
      }

      if (mejorPlat) {
        let targetX = batman.posX;
        if (Math.abs(batman.posX - mejorPlat.x) > mejorPlat.ancho / 2 - 0.35) {
          targetX = mejorPlat.x + (batman.posX > mejorPlat.x ? (mejorPlat.ancho / 2 - 0.45) : -(mejorPlat.ancho / 2 - 0.45));
        }
        batman.usandoGancho = true;
        batman.faseGancho = "DISPARANDO";
        batman.progresoCable = 0;
        batman.destinoGanchoX = targetX;
        batman.destinoGanchoY = mejorPlat.y + 1.0;
        batman.velY = 0;
        batman.enSuelo = false;
        return { exito: true, gadget: "Gancho" };
      }
      return { exito: false, gadget: "Gancho" };
    }

    if (this.nombre === "Batarang") {
      let objetivo = null;
      let menorDist = Infinity;
      for (let enemigo of enemigos) {
        if (enemigo.saludActual <= 0) continue;
        const dist = Math.abs(batman.posX - enemigo.posX);
        if (dist <= 11.0 && Math.abs(batman.posY - enemigo.posY) < 2.5 && dist < menorDist) {
          menorDist = dist;
          objetivo = enemigo;
        }
      }
      if (objetivo) {
        batman.direccion = objetivo.posX >= batman.posX ? 1 : -1;
        return { exito: true, gadget: "Batarang", objetivo };
      }
      return { exito: false, gadget: "Batarang" };
    }
  }
}
