import type { CSSProperties } from 'react';
import {
  EPISODE_MIN_MS,
  LIT_FLAT_MAX_SHARE,
  LUX_LIT_FLAT,
  MAX_SLEEP_UNLOCKS,
  QUIET_FLAT_SHARE,
  SUSTAINED_UNLOCKS,
  SUSTAINED_USE_MS,
  USE_CLUSTER_GAP_MS,
} from '../lib/rawEvents';
import { MINUTE } from '../lib/time';
import type { SensorId } from '../lib/types';
import './infographic.css';

/**
 * Infografía animada de cómo la detección separa «dormido» de «despierto».
 *
 * Las cifras salen de las mismas constantes que usa el motor (`rawEvents.ts`),
 * así que lo que se ve es siempre lo que se aplica: si cambia un umbral, cambia
 * aquí sin tocar nada. Una escena alterna entre la noche y el despertar, y en
 * cada fila se ilumina la columna del estado que muestra la escena.
 */

interface Rule {
  id: string;
  icon: string;
  label: string;
  sleep: string;
  awake: string;
  /** Sensor del que depende la fila; sin él la regla no se aplica. */
  sensors?: SensorId[];
  /** Fila informativa: el parámetro no decide nada. */
  neutral?: boolean;
}

const pct = (share: number) => `${Math.round(share * 100)} %`;
const min = (ms: number) => `${Math.round(ms / MINUTE)} min`;

export const DETECTION_RULES: Rule[] = [
  {
    id: 'posture',
    icon: '📱',
    label: 'Postura del móvil',
    sleep: `Apoyado en horizontal sobre una superficie plana, boca arriba o boca abajo (${pct(QUIET_FLAT_SHARE)} de las lecturas o más)`,
    awake: 'Inclinado, en el bolsillo o en la mano',
    sensors: ['posture'],
  },
  {
    id: 'light',
    icon: '💡',
    label: 'Luz ambiente (se mide cuando está boca arriba)',
    sleep: '0 lux: a oscuras',
    awake: `${LUX_LIT_FLAT} lux o más en más del ${pct(LIT_FLAT_MAX_SHARE)} de las lecturas`,
    sensors: ['light', 'posture'],
  },
  {
    id: 'unlocks',
    icon: '🔓',
    label: 'Desbloqueos dentro del sueño',
    sleep: `Hasta ${MAX_SLEEP_UNLOCKS} (mirar la hora, parar la alarma)`,
    awake: `El ${MAX_SLEEP_UNLOCKS + 1}.º corta el sueño`,
  },
  {
    id: 'screen',
    icon: '🖥️',
    label: 'Uso de la pantalla',
    sleep: 'Vistazos breves o avisos sin desbloquear',
    awake: `${min(SUSTAINED_USE_MS)} de uso o ${SUSTAINED_UNLOCKS} desbloqueos en ${min(USE_CLUSTER_GAP_MS)}`,
  },
  {
    id: 'steps',
    icon: '👣',
    label: 'Pasos',
    sleep: 'Ninguno sostenido (ir al baño no cuenta)',
    awake: `Andar ${min(EPISODE_MIN_MS)} seguidos o más`,
    sensors: ['steps'],
  },
  {
    id: 'charge',
    icon: '🔌',
    label: 'Carga',
    sleep: 'No se tiene en cuenta',
    awake: 'No se tiene en cuenta',
    neutral: true,
  },
  {
    id: 'still',
    icon: '🧭',
    label: 'Acelerómetro, giroscopio, brújula y proximidad',
    sleep: 'Iguales con el móvil quieto',
    awake: 'Sólo delatan el móvil en la mano',
    neutral: true,
  },
];

export function DetectionInfographic({ sensors }: { sensors: SensorId[] }) {
  return (
    <div className="dinfo">
      <div className="dinfo__scene" aria-hidden="true">
        <div className="dinfo__sky dinfo__sky--night" />
        <div className="dinfo__sky dinfo__sky--day" />
        <span className="dinfo__orb dinfo__orb--moon">🌙</span>
        <span className="dinfo__orb dinfo__orb--sun">☀️</span>
        <span className="dinfo__zzz">z<span>z</span><span>z</span></span>
        <div className="dinfo__phone">
          <span className="dinfo__screen" />
        </div>
        <div className="dinfo__bed" />
        <span className="dinfo__state dinfo__state--sleep">Dormido</span>
        <span className="dinfo__state dinfo__state--awake">Despierto</span>
      </div>

      <div className="dinfo__legend">
        <span className="dinfo__key dinfo__key--sleep">Dormido</span>
        <span className="dinfo__key dinfo__key--awake">Despierto</span>
      </div>

      <ul className="dinfo__rules">
        {DETECTION_RULES.map((rule, i) => {
          const off = rule.sensors?.some((id) => !sensors.includes(id)) ?? false;
          return (
            <li
              key={rule.id}
              className={`dinfo__rule ${rule.neutral ? 'is-neutral' : ''} ${off ? 'is-off' : ''}`}
              style={{ '--i': i } as CSSProperties}
            >
              <div className="dinfo__head">
                <span className="dinfo__icon" aria-hidden="true">
                  {rule.icon}
                </span>
                <span className="dinfo__label">{rule.label}</span>
                {off && <span className="dinfo__off">Sensor apagado</span>}
              </div>
              <div className="dinfo__chips">
                <span className="dinfo__chip dinfo__chip--sleep">
                  <span className="dinfo__sr">Dormido: </span>
                  {rule.sleep}
                </span>
                {rule.awake !== rule.sleep && (
                  <span className="dinfo__chip dinfo__chip--awake">
                    <span className="dinfo__sr">Despierto: </span>
                    {rule.awake}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="dinfo__note">
        Calibrado con 33 noches reales: ninguna noche bien detectada tuvo luz ni desbloqueos dentro.
      </p>
    </div>
  );
}
