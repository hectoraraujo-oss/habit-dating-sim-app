// Guion del tutorial. Aprobado por Hector como animatic el 2026-12-22.
// Cupido conduce el principio y luego se quita: el que se gana tu cariño es el personaje.

export const SKIP_LABEL = 'Ya sé, ábrele';

export const SCRIPT = {
  knock: { telop: '¡TOC TOC!' },
  hush: { caption: '¡Shhh! Alguien te está buscando.' },
  // Detrás de cámaras: por qué existe esto y cómo funciona.
  cut: { telop: '¡Corte!', caption: 'Antes de abrir, te cuento de qué se trata esto.' },
  list: { caption: 'En una lista, tus hobbies se te olvidan.' },
  someone: { telop: 'Aquí es alguien', caption: 'Te escribe, te espera y te extraña. Así cuesta más dejarlo.' },
  step1: { telop: '1. Quedan', says: '¿Corremos 20 minutos el jueves?', caption: 'Le propones una cita con tu hobby.' },
  step2: { telop: '2. Lo haces', caption: 'De verdad, allá afuera y sin el celular.' },
  step3: { telop: '3. Le cuentas', caption: 'Ganan corazones y su historia avanza.' },
  why: { caption: 'Lo que quieres, lo cuidas. La meta es que vuelvas a hacer lo que te gusta.' },
  action: { telop: '¡Acción!' },
  // El encuentro.
  reveal: { telop: '¡Es tu hobby!' },
  naming: { says: '¿Cómo me llamo?', placeholder: 'Ej: Pintar, Correr, Leer', cta: 'Así te llamas' },
  named: { says: (name: string) => `¿${name}? ¿Ese soy yo?`, cta: 'Ese eres tú', back: 'Corregir el nombre' },
  clothes: { telop: '¡Ropa!' },
  hair: { telop: '¡Pelo!' },
  accessories: { telop: '¡Detalles!' },
  dressed: { telop: '¡Miren eso!', cta: 'Así se queda', back: 'Cambiarle algo' },
  // Lo que está en juego.
  win: { telop: 'Si cumples', caption: 'Cada cita los acerca un poco más.' },
  lose: { caption: 'Si pasan semanas sin verlo, se enfría y se va.' },
  moved: { telop: '¡Se mudó!' },
  firstDate: { says: 'Empecemos fácil. ¿Cuándo?', cta: 'Es una cita' },
  bye: { telop: '¡Corte y queda!', caption: 'El domingo hay cierre de show: a quién quisiste más y a quién olvidaste. ¡Ve y cumple!', cta: 'Entrar a la casa' },
} as const;

// La lista de pendientes que se borra.
export const FORGOTTEN = [
  ['Leer', 'desde marzo'],
  ['Correr', 'desde enero'],
  ['Cocinar', 'desde siempre'],
] as const;
