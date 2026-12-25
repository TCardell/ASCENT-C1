# Plan de ASCENT C1

## Entregas

- [x] 0.0.1 · Base Camp. Ronda mixta de ocho preguntas con corrección, persistencia local y recuperación de errores.
- [x] 0.0.2 · La primera cresta. Ruta piloto de cinco paradas con tres minilecciones y un reto estratificado. Adaptación de shuffle y selectTopic de la Ruta de Serigrafía.
- [x] 0.0.3 · Mapa ascendente con paisaje alpino, posición automática y vista compacta.
- [x] 0.0.4 · Bosque de niebla y El glaciar. Ocho lecciones nuevas, dos retos, transformaciones, práctica mixta encadenada, favoritos, repaso global y copias JSON.
- [x] 0.0.5 · Un único ascenso continuo con tres tramos, progreso global y acceso directo desde el índice.
- [x] 0.1.0 · 12 fases en un único mapa, 47 lecciones, 12 retos, 12 lecturas, prueba A, estudio, práctica libre, memoria y migración de copias.

## Qué cambió desde 0.0.5

Antes había 11 lecciones, tres retos y 101 preguntas. Se podía terminar una lección sin acertar y bastaba acertar una vez tras ver la solución para retirar un fallo. La versión 0.1.0 añade 377 actividades, conserva el historial y distingue el resultado de la ronda de la retención posterior.

| Fase | Entorno | Qué se practica |
| --- | --- | --- |
| 1 | La primera cresta | Calentamiento, inversión, condicionales y modales |
| 2 | Bosque de niebla | Deseos, preferencias, patrones verbales y condiciones implícitas |
| 3 | El desfiladero | Pasiva, causativos, concesión y relativas |
| 4 | Puente de madera | Aspecto, perspectiva temporal y planes |
| 5 | Valle del eco | Preguntas indirectas y verbos de comunicación |
| 6 | Ladera de ámbar | Formación de palabras y cambios de categoría |
| 7 | Garganta del viento | Preposiciones y complementos |
| 8 | Praderas altas | Colocaciones y precisión léxica |
| 9 | Mar de nubes | Verbos con partículas en contexto |
| 10 | Arista de piedra | Cohesión, finalidad, contraste y sustitución |
| 11 | El glaciar | Foco, participios e inversión enfática |
| 12 | Cumbre dorada | Transformaciones combinadas con palabra clave |

Cada lección empieza con regla, modelo y dos ejemplos contrastados. La primera ronda coloca las tareas de reconocimiento antes de las de producción cuando están disponibles. Los retos no ofrecen pistas. La prueba A usa material independiente. Su corrección se aplaza hasta la entrega. Las variantes de respuesta se mantienen explícitamente en los datos.

## Siguientes prioridades

1. Revisar las preguntas marcadas como dudosas y probar la corrección con estudiantes. Ampliar variantes en vez de aceptar automáticamente paráfrasis sin validar.
2. Añadir tandas paralelas para repetir una lección con enunciados diferentes. Priorizar los temas con peor precisión inicial. Separar un diagnóstico voluntario de las preguntas entrenadas.
3. Ampliar las lecturas a tareas de inferencia, cohesión, comparación y emparejamiento. Preparar más pruebas originales y estudiar puntuación parcial de transformaciones.
4. Validar accesibilidad con lector de pantalla y teclado, Android e iOS reales, y añadir instalación y uso sin conexión con actualización segura de contenidos.
5. Valorar escritura breve con modelos y seguimiento por concepto tras varias semanas de uso.

El objetivo a largo plazo sigue siendo 120 lecciones y unas 3.000 preguntas revisadas. Listening, Speaking y sincronización automática quedan fuera de esta entrega.

## Verificación de cada ampliación

Ejecutar `npm test` y `npm run build`. En navegador, empezar desde una sesión antigua, reanudar una respuesta, probar pistas y fallos, superar un reto, comprobar la fase siguiente y recuperar una exportación. Revisar la lectura y la prueba A después de recargar. Mantener identificadores estables y evitar publicar copias personales o resultados de compilación.
