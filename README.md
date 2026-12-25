# ASCENT C1

Entrenamiento personal para Cambridge C1 Advanced desde un B2 alto. La ruta de montaña combina gramática, vocabulario y comprensión lectora en sesiones cortas para móvil. Proyecto independiente con ejercicios originales.

## Versión 0.1.0 · Una sola ascensión

[Estudiar en GitHub Pages](https://tcardell.github.io/ASCENT-C1/)

Desde Base Camp, desplázate hacia arriba. Hay 12 fases y 60 paradas en una sola ruta. El índice despliega cada fase y «Mi parada» devuelve el mapa al siguiente objetivo. Todas las paradas son accesibles desde el principio.

- 259 preguntas de entrenamiento, incluidas las ocho del calentamiento y 47 para ordenar fragmentos.
- 141 preguntas reservadas para los 12 retos. Cada ronda toma dos por tema y en el siguiente intento da prioridad a las que faltan.
- 48 huecos en una historia de 12 capítulos. Puedes leerlos desde los retos o desde Práctica.
- 30 preguntas independientes en la prueba A. Se completan tres textos y seis transformaciones y se revisa el conjunto antes de entregar.

El total es de 478 actividades. Repetir una prueba no crea material nuevo. La prueba A se inspira en las partes 1 a 4 del [formato de C1 Advanced](https://www.cambridgeenglish.org/exams-and-tests/qualifications/advanced/format/). Cuenta respuestas completas y no asigna crédito parcial ni estima una nota oficial.

### Cómo se mide el progreso

Se supera una lección con al menos el 70 % sin pistas, redondeando hacia arriba. Los retos exigen 5 de 6 en la primera fase y 7 de 8 en las restantes. Los repasos de fallos no sustituyen la mejor ronda completa. Se conservan las puntuaciones antiguas con su denominador original. Una lección que se daba por terminada solo por haberla intentado puede aparecer como pendiente de refuerzo.

«He acertado de casualidad» conserva el punto y excluye la respuesta de los aciertos seguros. Las ayudas, los fallos y los aciertos al azar vuelven al repaso a los 10 minutos. Un acierto seguro programa el siguiente para dentro de 1, 3, 7, 14, 30 o 60 días. Repetir antes de tiempo no adelanta el intervalo. Dos aciertos espaciados retiran la pregunta de Mis fallos.

Desde Práctica puedes filtrar por fase, formato y tamaño de ronda. En Estudio hay teoría, pares de ejemplos, favoritas y preguntas dudosas. En Progreso verás la precisión inicial y una sugerencia de refuerzo cuando haya dificultades en una lección.

### Al cambiar de versión

La aplicación lee las sesiones anteriores del mismo navegador. Las copias v2 distinguen modos y paradas por nombre y pueden incluir una prueba en curso. También se aceptan copias v1. Tras una importación puedes descargar el perfil sustituido antes de hacer otra importación. Los datos se guardan en IndexedDB. Exporta una copia antes de cambiar de navegador o borrar los datos del sitio.

## Desarrollo

Con Node 24, ejecutar desde la raíz:

```sh
npm ci
npm test
npm run dev
```

Abrir la ruta /ASCENT-C1/ del servidor de desarrollo. Para verificar la versión de producción, ejecutar `npm run build` y luego `npm run preview`.

## Organización

- [Plan de desarrollo y temario](docs/ROADMAP.md)
- [Ejercicios piloto](content/base-camp.json)
- [Aplicación](src/main.tsx)
- [Pruebas del banco](tests/content.test.mjs)
- [Guía de contribución](AGENTS.md)

## Despliegue

El flujo de GitHub Actions comprueba los cambios de main y las solicitudes de integración. Al integrar cambios en main se publica la compilación validada en https://tcardell.github.io/ASCENT-C1/.

## Datos personales

 
La práctica funciona sin cuenta ni servidor de datos. Cada origen y navegador mantiene su propio historial. Borrar los datos del sitio elimina el progreso. En Práctica → Copias de seguridad puedes exportar e importar JSON. Importar sustituye los datos locales tras confirmación. Mantén las copias fuera del repositorio público.
