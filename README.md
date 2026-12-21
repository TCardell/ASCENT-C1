# ASCENT C1

Entrenamiento personal para Cambridge C1 Advanced desde un B2 alto. La ruta de montaña combina gramática, vocabulario y comprensión lectora en sesiones cortas para móvil. Proyecto independiente con ejercicios originales.

## Estado · 0.0.5

Una única ruta conecta las 15 paradas desde el campamento hasta la cima. Bosque de niebla y El glaciar añaden 72 ejercicios, incluidos 15 de transformación con corrección por variantes previstas. El banco total contiene 101 ejercicios. Desde Práctica se pueden encadenar rondas de diez preguntas, repasar errores y abrir favoritos.

El mapa comienza abajo en el campamento. Sube hacia la cima o pulsa Plegar para ver el índice compacto.

**La primera cresta** incorpora tres minilecciones de cuatro ejercicios con teoría y un reto de seis preguntas extraídas de nueve, dos por tema. La ruta conserva la sesión de cada parada y el mejor resultado de cada ronda completa.

**Base Camp** permite probar ocho ejercicios, recibir explicaciones en castellano y repetir los fallos. Guarda cada respuesta y el punto de reanudación en IndexedDB, en el navegador actual. La interfaz alpina es provisional. Esta práctica no estima el nivel del alumno.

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
