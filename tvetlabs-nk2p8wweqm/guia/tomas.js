/* Guion por persona. Cada toma: n nombre · s segundos de grabación · f frase · v expresión · g gesto · d dibujo de T-bit · r sonrisa pedida (0 no, 1 leve, 2 amplia) · e 1 si pide voz fuerte · q palabra en la que se apartan las pantallas (desde 0) */
const QUIEN={andres:'Andrés',cristian:'Cristian',j:'J'};
/* Indicaciones según el celular de cada persona */
const CEL={
 cristian:{n:'Motorola One',t:'Grabe con la cámara de adelante, la que abre esta guía. El lente está en la franja negra de arriba: mire ahí, no a su imagen. Antes de empezar, actualice Chrome, cierre las demás aplicaciones y busque buena luz. La guía puede demorarse unos segundos en arrancar.'},
 j:{n:'Moto G41',t:'Grabe con la cámara de adelante, la que abre esta guía. El lente es el puntico negro de arriba: mire ahí, no a su imagen. Antes de empezar, actualice Chrome, cierre las demás aplicaciones y busque buena luz.'}};
const JUNTOS=()=>({n:'La invitación de los tres',s:8,f:'Sumérgete en la nueva forma de aprender. ¡Ve por tu plaza!',e:1,v:'Con toda la emoción. Empiece con una sonrisa pequeña y termine a voz plena, como quien anima a un amigo antes de un partido.',g:'Abra los brazos en «sumérgete». En «¡ve por tu plaza!» señale al lente con el dedo y sostenga la mirada hasta que termine.',d:'presenta',r:1});
const FIN=()=>({n:'La celebración',s:5,f:'',v:'Alegría de verdad, como cuando algo por fin se logra. Sonría con los ojos, no solo con la boca.',g:'Mire al lente, levante un puño a la altura del pecho y sostenga la sonrisa hasta que termine.',d:'salto',r:2});
const TOMAS={
 andres:[
  {n:'El reto que abre',s:9,f:'Más de 30.000 plazas. ¿Vas a dejar que otro se quede con la tuya?',e:1,v:'Serio y retador, sin sonrisa. Mire fijo al lente, sin parpadear mucho. Haga una pausa corta después de «plazas».',g:'Quieto en «más de 30.000 plazas». En la pregunta, eche el cuerpo un poco hacia adelante, hacia el celular, y suba la fuerza en «la tuya».',d:'idea',r:0},
  {n:'Esto es contigo',s:9,f:'Seas profe o no: si cumples los requisitos, esto es contigo.',v:'Empiece en voz baja, casi en secreto, y suba la fuerza en «esto es contigo». En el video, la ciudad está apagada en ese momento.',g:'Manos quietas al comienzo. En «contigo», señale al lente con el dedo y no quite la mirada.',d:'presenta',r:0},JUNTOS(),FIN()],
 cristian:[
  {n:'Este es el año',s:8,f:'Este ES el año. Concurso docente, 2027.',e:1,v:'Firme, como quien da una orden. Cargue la fuerza en «ES». No sonría.',g:'Un puño cerrado a la altura del pecho en «ES». Al terminar, quédese quieto mirando al lente dos segundos: ahí se apaga la ciudad.',d:'salto',r:0},
  {n:'Lo que se vive adentro',s:13,f:'Aquí entras a un colegio, decides, te equivocas y te levantas. ¡Desde tu celular, tu tablet o tu compu!',e:1,v:'Rápido y con emoción, como quien cuenta una jugada. Cada palabra más fuerte que la anterior.',g:'Lleve las manos hacia el lente en «aquí entras». En «te levantas» suba una mano abierta. En «desde tu celular» señale con el dedo el celular que lo graba.',d:'presenta',r:1},JUNTOS(),FIN()],
 j:[
  {n:'La pregunta que duele',s:8,f:'¿Cuántas veces has dicho “el próximo año sí”?',e:1,v:'Una ceja arriba, retando. Diga «el próximo año sí» con cansancio, como imitando a quien siempre lo aplaza.',g:'Manos quietas y cabeza un poco inclinada. Al terminar, sostenga la mirada: no llene el silencio.',d:'idea',r:0},
  {n:'El manotazo',s:7,f:'¿Cursos aburridos? ¡Fuera!',q:2,e:1,v:'Aburrimiento en la pregunta y fuerza total en «¡fuera!». Que se oiga al otro lado de la calle.',g:'Lleve la mano derecha al hombro izquierdo. En «¡fuera!», barra el aire hacia afuera, rápido y a la altura del pecho. En la pantalla verá salir volando las páginas grises.',d:'salto',r:0},JUNTOS(),FIN()]
};
