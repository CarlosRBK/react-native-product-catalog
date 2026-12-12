# ProductCatalog

Catálogo de productos de [DummyJSON](https://dummyjson.com/docs/products) desarrollado con React Native CLI 0.89 y TypeScript.

| Productos | Detalle | Favoritos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/catalogo.png" width="240" alt="Listado de productos"> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un producto"> | <img src="docs/screenshots/favoritos.png" width="240" alt="Productos guardados"> |

## Funcionalidades

- Listado con scroll infinito, actualización al deslizar y reintento en caso de error.
- Búsqueda por título con debounce de 300 ms.
- Detalle con imagen, precio y descripción.
- Favoritos con persistencia local.

## Requisitos

- Node.js 24 LTS (≥ 24.3) y npm.
- **Android:** JDK 17, Android Studio, SDK Platform 37 y Build-Tools 37.0.0.
- **iOS:** macOS, Xcode, Ruby y Bundler. CocoaPods se instala con `bundle install`.

[Configuración del entorno de React Native](https://reactnative.dev/docs/set-up-your-environment)

## Instalación

```sh
git clone https://github.com/CarlosRBK/react-native-product-catalog.git
cd react-native-product-catalog
npm ci
```

## Ejecución

Iniciar Metro desde la raíz del proyecto:

```sh
npm start
```

En otra terminal, ejecutar los comandos de la plataforma correspondiente.

### Android

Con un emulador iniciado o un dispositivo conectado:

```sh
npm run android
```

### iOS

```sh
bundle install
cd ios
bundle exec pod install
cd ..
npm run ios
```

Entorno verificado: Android 17 (API 37, ARM64) desde macOS. No se probaron iOS ni Windows.

## Pruebas

Las pruebas con Jest y React Native Testing Library cubren la búsqueda, la paginación, las solicitudes concurrentes, los reintentos y la persistencia de favoritos.

```sh
npm test -- --runInBand
npm run typecheck
npm run lint
```

## Decisiones técnicas

- **Organización.** Productos y favoritos se agrupan por funcionalidad en `src/features`. Ambas pantallas comparten `ProductList`, pero solo el catálogo consulta la API.
- **Búsqueda y paginación.** DummyJSON también busca fuera del título. Por eso se filtran los resultados de cada página de 10 productos y se consulta la siguiente si no hay coincidencias y quedan resultados.
- **Concurrencia.** Al cambiar la búsqueda se cancela la petición de Axios. En Redux Toolkit, `createAsyncThunk` evita paginaciones simultáneas y el slice usa `requestId` para descartar respuestas anteriores.
- **Favoritos.** Redux guarda cada producto por ID para consultar su detalle aunque ya no esté en la página actual. Las escrituras en AsyncStorage se procesan en orden para que un cambio anterior no sobrescriba uno más reciente.

En `android/gradle.properties` se fija KSP 2.3.9 porque la versión que selecciona AsyncStorage 3.1.1 por defecto no es compatible con Kotlin 2.3.21.
