// Guion de Cupido para el tutorial, contado como el episodio 1 de un reality: conductor
// excéntrico de programa japonés con la intensidad de un terapeuta de pareja.

import type { CupidoPose } from '../components/Cupido';

export interface PresenterFrame {
  pose: CupidoPose;
  telop: string;
  text: string;
}

export const TUTORIAL_BADGE = 'Episodio 1';

export const INTRO_FRAMES: readonly PresenterFrame[] = [
  {
    pose: 'saludo',
    telop: '¡En vivo!',
    text: '¡Damas, caballeros y procrastinadores! ¡Bienvenidos al único reality donde el amor SÍ se cumple! Soy Cupido, su anfitrión. ¿Y el concursante de esta temporada? ¡Tú!',
  },
  {
    pose: 'explicar',
    telop: '¡Corten!',
    text: '¿Una lista de pendientes? ¡Saquen eso de mi foro! Aquí cada hobby es alguien. Alguien que respira, se arregla para ti y te espera.',
  },
  {
    pose: 'explicar',
    telop: 'La casa',
    text: 'Tres pisos. Tres romances. Tú armas el elenco: le pones nombre, lo vistes y se muda contigo. Cuando te extrañe, te va a escribir al celular.',
  },
  {
    pose: 'corazon',
    telop: 'Las reglas',
    text: 'Cada cita que cumples… ¡PUM! ¡Corazones! El público enloquece. ¿No llegas? Puedes mover la cita una sola vez. Y si la dejas ir, hay corazones que se pierden.',
  },
  {
    pose: 'celebrar',
    telop: '¡Boooda!',
    text: 'Si llegan juntos hasta el final, ¡se casan! ¡Sugoi! Ese hobby ya es tuyo para siempre. Perdón, se me metió un confeti en el ojo.',
  },
  {
    pose: 'serena',
    telop: 'Ahora, en serio',
    text: 'Si dejas plantado a tu amor demasiado tiempo, se enfría. Y un día se va. Te lo digo porque esto importa.',
  },
  {
    pose: 'saludo',
    telop: 'Cada domingo',
    text: '¡Cierre de show! Veremos a quién le diste más atención, a quién olvidaste… y la tabla. ¡LA TABLA! Pero primero, el casting.',
  },
];

export const HANDOFF_FRAME: PresenterFrame = {
  pose: 'despedida',
  telop: '¡Comerciales!',
  text: '¡Eso es todo por hoy! Nos vemos el domingo en el cierre de show. Mientras tanto te estaré viendo. Siempre. Desde muy cerca. ¡Ve, concursante! Y… ¡CUMPLE!',
};
