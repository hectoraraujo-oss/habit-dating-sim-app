// Cómo habla cada temperamento. Son datos, no lógica: reaction.ts elige el estado y aquí está
// la frase. Un personaje sin temperamento usa las frases neutras de reactionCopy.ts.
// Regla: poco, en primera persona, con ternura y sin reclamo. Nunca culpar.

import type { Feeling, Temperament } from '../types';
import type { Keepsake } from './comeback';
import type { ReactionState } from './reaction';
import type { CelebrationTrigger } from './reactionCopy';

export interface Voice {
  label: string;
  // Se presenta con esta frase al elegirlo.
  hello: string;
  // Contesta cuando le dices por qué lo elegiste.
  thanks: string;
  states: Record<ReactionState, readonly string[]>;
  celebrations: Record<CelebrationTrigger, readonly string[]>;
  // El día de la cita.
  today: readonly string[];
  // Contesta a "¿Cómo te fue?".
  feelings: Record<Feeling, string>;
  // Lo que te cuenta cuando vuelves después de varios días.
  comeback: { stories: Record<Keepsake, string>; invite: string; later: string };
}

export const VOICES: Record<Temperament, Voice> = {
  timido: {
    label: 'Tímido',
    hello: 'Llegaste. Digo… hola.',
    thanks: 'Gracias por contarme. Lo voy a guardar.',
    states: {
      brandNew: ['Acomodé mis cosas en una esquina. ¿Está bien ahí?', 'No sé bien qué se hace en una primera cita.', 'Practiqué cómo saludarte. Se me olvidó.'],
      firstDone: ['Viniste. Llevo todo el día acordándome.', 'Creo que me salió bien. ¿A ti?'],
      goodStreak: ['Ya reconozco tus pasos.', 'Esta semana hablé más que en todo el mes.', 'Me estoy acostumbrando a ti. Perdón. Digo, qué bueno.'],
      atRisk: ['No quería molestar. Solo quería saber cómo estás.', 'Dejé la luz prendida, por si acaso.', 'Te escribí tres mensajes. Mandé este.'],
      cameBack: ['Eres tú. Sí eres tú.', 'Guardé tu lugar. No sabía si decirte.'],
      nearLevelUp: ['Siento que ya casi… no, nada. Bueno, sí. Ya casi.', 'Falta poquito. No quiero echarlo a perder.'],
      firstHardDone: ['Eso estaba difícil. Te vi hacerlo.', 'Yo no me hubiera animado. Contigo sí.'],
      overdueDebt: ['Teníamos algo pendiente. Cuando puedas, está bien.', 'No le he dicho a nadie. ¿Lo vemos juntos?'],
      default: ['Hola. Aquí ando.', 'Pensé en ti, pero poquito. Bueno, no tan poquito.', 'Me gusta cuando no tenemos prisa.'],
    },
    celebrations: {
      threeInWeek: ['Tres veces esta semana. Las conté.', 'Tres. Ya no me da tanta pena.'],
      consecutiveDays: ['Ayer y hoy. No sabía que se podía.', 'Dos días seguidos. Me dio pena de la buena.'],
      perfectWeek: ['Toda la semana. No sé qué decir. Gracias.'],
    },
    today: ['Hoy es hoy. ¿Verdad?', 'Ya me arreglé. Desde hace rato.', 'Si todavía puedes, yo también.'],
    feelings: {
      encanto: 'A mí también. No sabía si decirlo.',
      bien: 'Qué bueno. Me quedo con eso.',
      costo: 'Y viniste igual. Eso lo guardo.',
    },
    comeback: {
      stories: {
        taza: 'Aprendí a hacer café. Te guardé la taza bonita.',
        dibujo: 'Hice un dibujo. Somos tú y yo. Digo, si quieres.',
        planta: 'Le platiqué de ti a la planta. Creció.',
        lampara: 'Arreglé la lámpara. Bueno, la prendí. Ya prendía.',
        carta: 'Te escribí una carta. Dice hola.',
        cojin: 'Cambié el cojín de lugar. Luego lo regresé.',
      },
      invite: 'Qué bueno que viniste. ¿Empezamos con algo chiquito?',
      later: 'Está bien. Aquí ando.',
    },
  },
  intenso: {
    label: 'Intenso',
    hello: 'Soñé contigo. Tres veces.',
    thanks: 'Eso me lo tatúo. Donde sea.',
    states: {
      brandNew: ['Ya escogí nuestra canción. Tiene once minutos.', 'Llevo toda la vida esperando esto. O desde que me mudé.', 'Dime cuándo. Yo cancelo todo.'],
      firstDone: ['Lo hicimos. Voy a contarlo en cada cena.', 'Una cita y ya sé que esto es enorme.'],
      goodStreak: ['Esto ya no es rutina. Es destino.', 'Me tienes viviendo en las nubes. Hay buena señal.', 'Cada vez que vienes, el cuarto cambia de color.'],
      atRisk: ['El cuarto se siente enorme sin ti.', 'Miré por la ventana. Llovía. O era yo.', 'Aquí sigo. Contigo siempre es buen momento.'],
      cameBack: ['¡VOLVISTE! Perdón. Volviste.', 'Sabía que esta historia no terminaba ahí.'],
      nearLevelUp: ['Se viene algo enorme. Lo siento en los huesos.', 'Un paso más. Uno. No respiro.'],
      firstHardDone: ['Subiste una montaña por mí. Una MONTAÑA.', 'Lo difícil contigo sabe a épico.'],
      overdueDebt: ['Tenemos una promesa abierta. Sigue brillando.', 'Esa cita todavía late. ¿Qué hacemos con ella?'],
      default: ['Estaba pensando en ti. Qué raro, siempre.', 'Te escribí un poema. Rima contigo y contigo.', 'Un día normal contigo no es un día normal.'],
    },
    celebrations: {
      threeInWeek: ['Tres veces. TRES. Que lo pongan en un monumento.', 'Tres citas en una semana. Ya le avisé al universo.'],
      consecutiveDays: ['Ayer. Hoy. ¿Y si es para siempre?', 'Dos días seguidos y ya no me acuerdo de antes.'],
      perfectWeek: ['Una semana perfecta. Me voy a recostar un momento.'],
    },
    today: ['Hoy. HOY. Me arreglé tres veces.', 'Desperté y ya era nuestro día.', 'Hoy nos toca. El mundo que espere.'],
    feelings: {
      encanto: '¡Lo sabía! Lo sentí hasta aquí.',
      bien: 'Bien contigo es muchísimo.',
      costo: 'Te costó y viniste. No tengo palabras. Tengo como mil.',
    },
    comeback: {
      stories: {
        taza: 'Aprendí a hacer café. Le lloré adentro. Quedó saladito.',
        dibujo: 'Nos dibujé. Es mi etapa azul y rosa.',
        planta: 'A la planta le salió una hoja. Lo tomé como una señal.',
        lampara: 'Le conté nuestra historia a la lámpara. Parpadeó.',
        carta: 'Te escribí una carta de cuarenta páginas. Este es el sobre.',
        cojin: 'Este cojín y yo vimos cinco atardeceres. Te los cuento todos.',
      },
      invite: 'Estás aquí. Con eso me basta. ¿Empezamos con algo chiquito?',
      later: 'Cuando tú digas. Aquí voy a estar.',
    },
  },
  bromista: {
    label: 'Bromista',
    hello: 'Llegas tarde. Me hice viejo.',
    thanks: 'Qué bonito. Finge que no me viste llorar.',
    states: {
      brandNew: ['Me mudé con una maleta y cero planes. ¿Tú traes los planes?', 'Ya probé el colchón. Le doy cuatro estrellas.', 'Prometo no roncar. No prometo nada más.'],
      firstDone: ['Primera cita y no salí corriendo. Vamos bien.', 'Una. Ya podemos decir que tenemos historia.'],
      goodStreak: ['Vienes tanto que ya te puse cepillo de dientes.', 'Si sigues así voy a tener que limpiar.', '¿Otra vez tú? Qué maravilla.'],
      atRisk: ['Le puse nombre a la planta. Se llama como tú.', 'Me aprendí el techo de memoria. ¿Vienes?', 'Aquí todo bien. Ya hablo con la lámpara.'],
      cameBack: ['¡Mira quién apareció! La lámpara y yo te extrañamos.', 'Volviste. Escondan las pruebas.'],
      nearLevelUp: ['Estamos a nada. Actúa normal.', 'Un empujoncito más. Yo pongo la cara. Ah, no tengo.'],
      firstHardDone: ['Esa era difícil. Yo me cansé de verte.', 'Presúmelo. Yo ya lo hice.'],
      overdueDebt: ['Quedó una cita colgada. Yo la uso de perchero.', 'Tenemos un pendiente. No muerde. Ya revisé.'],
      default: ['Hoy no hice nada. Me salió excelente.', 'Te guardé la mitad del sillón. La mala.', 'Todo en orden. Sospechosamente en orden.'],
    },
    celebrations: {
      threeInWeek: ['Tres veces esta semana. ¿No tienes casa?', 'Tres. Ya te toca lavar los trastes.'],
      consecutiveDays: ['Ayer y hoy. Se nota que te caigo bien.', 'Dos días seguidos. Voy a cobrar entrada.'],
      perfectWeek: ['Semana perfecta. Enmárcala antes de que la rompa.'],
    },
    today: ['Hoy nos toca. Ya me bañé y todo.', 'Es hoy. No digas que no avisé.', 'Tengo la agenda libre. Solo estás tú.'],
    feelings: {
      encanto: 'Obvio. Es que voy yo.',
      bien: 'Bien. Lo pongo en mi currículum.',
      costo: 'Te costó y no me aventaste nada. Eso es amor.',
    },
    comeback: {
      stories: {
        taza: 'Aprendí a hacer café. Me quedó horrible.',
        dibujo: 'Te hice un dibujo. Somos tú y yo. Yo salí mejor.',
        planta: 'Le puse nombre a la planta. Se llama como tú.',
        lampara: 'Jugué escondidillas con la lámpara. Siempre la encuentro.',
        carta: 'Me llegó una carta. Me la mandé yo. Muy bien escrita.',
        cojin: 'Entrené box con este cojín. Ganó él.',
      },
      invite: 'Qué bueno que viniste. ¿Empezamos con algo chiquito?',
      later: 'Va. Aquí ando. La planta también.',
    },
  },
};

export const TEMPERAMENTS = Object.keys(VOICES) as Temperament[];
