import { Personaje } from "./Personaje.js";
import { GadgetStrategy } from "./GadgetStrategy.js";

export class Batman extends Personaje {
  constructor(posX, posY, identidad = "Bruce Wayne / Batman") {
    super(identidad, 100, posX, posY);
    this.nivelArmadura = 1;
    this.puntosCombo = 0;
    this.modoDetective = false;
    this.gadgetActivo = "Gancho";
    this.estrategiaGadget = new GadgetStrategy("Gancho");
    this.energiaPlaneo = 100;

    this.danioBase = 24;
    this.enSombras = false;
    this.usandoGancho = false;
    this.faseGancho = "INACTIVO";
    this.progresoCable = 0;
    this.destinoGanchoX = posX;
    this.destinoGanchoY = posY;
    this.animacionGolpe = 0;
  }

  saltar() {
    if (this.enSuelo && !this.usandoGancho) {
      this.velY = 0.26;
      this.enSuelo = false;
    }
  }

  equiparGadget(nombreGadget) {
    this.gadgetActivo = nombreGadget;
    this.estrategiaGadget = new GadgetStrategy(nombreGadget);
    return this.gadgetActivo;
  }

  usarGadget(plataformas = [], enemigos = []) {
    return this.estrategiaGadget.ejecutar(this, plataformas, enemigos);
  }

  atacar(enemigos = []) {
    this.animacionGolpe = 18;
    let impacto = false;

    for (let enemigo of enemigos) {
      if (enemigo.saludActual <= 0) continue;
      const dist = Math.abs(this.posX - enemigo.posX);
      const alturaCercana = Math.abs(this.posY - enemigo.posY) < 1.9;

      if (dist <= 2.4 && alturaCercana) {
        if (this.enSombras && enemigo.estadoAlerta !== "ATACANDO" && !enemigo.esJefe) {
          enemigo.recibirDanio(enemigo.saludMaxima);
          this.puntosCombo += 3;
          return { impacto: true, tipo: "DERRIBO SILENCIOSO", combo: this.puntosCombo };
        }
        const danioTotal = this.danioBase + this.puntosCombo * 3;
        enemigo.recibirDanio(danioTotal);
        enemigo.tiempoAturdimiento = enemigo.esJefe ? 18 : 40;
        enemigo.preparandoAtaque = 0;
        enemigo.estadoAlerta = "ATURDIDO";
        this.puntosCombo++;
        impacto = true;
      }
    }

    if (!impacto) this.puntosCombo = 0;
    return { impacto, tipo: "GOLPE", combo: this.puntosCombo };
  }

  contraatacar(enemigos = []) {
    let objetivoCercano = null;
    let menorDist = Infinity;

    for (let enemigo of enemigos) {
      if (enemigo.saludActual <= 0) continue;
      const dist = Math.abs(this.posX - enemigo.posX);
      const enVentana = enemigo.estadoAlerta === "PREPARANDO_ATAQUE" || enemigo.estadoAlerta === "ATACANDO" || enemigo.preparandoAtaque > 0;
      if (enVentana && dist <= 3.6 && Math.abs(this.posY - enemigo.posY) < 2.0 && dist < menorDist) {
        menorDist = dist;
        objetivoCercano = enemigo;
      }
    }

    if (objetivoCercano) {
      this.direccion = objetivoCercano.posX >= this.posX ? 1 : -1;
      if (menorDist > 1.5) this.posX = objetivoCercano.posX - this.direccion * 1.4;
      objetivoCercano.recibirDanio(Math.round(this.danioBase * 1.6));
      objetivoCercano.preparandoAtaque = 0;
      objetivoCercano.cooldownAtaque = 65;
      objetivoCercano.tiempoAturdimiento = objetivoCercano.esJefe ? 32 : 65;
      objetivoCercano.estadoAlerta = "ATURDIDO";
      this.puntosCombo += 2;
      this.animacionGolpe = 20;
      return { exito: true, objetivo: objetivoCercano };
    }
    return { exito: false };
  }

  recibirDanio(cantidad) {
    const reduccion = Math.max(0.4, 1 - (this.nivelArmadura - 1) * 0.14);
    return super.recibirDanio(Math.max(1, Math.round(cantidad * reduccion)));
  }
}
