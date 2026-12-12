# ProductCatalog

Catálogo de productos de [DummyJSON](https://dummyjson.com/docs/products) desarrollado con React Native CLI 0.89 y TypeScript. Permite buscar por título, consultar el detalle y guardar favoritos en el dispositivo.

| Productos | Detalle | Favoritos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/catalogo.png" width="240" alt="Listado de productos"> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un producto"> | <img src="docs/screenshots/favoritos.png" width="240" alt="Productos guardados"> |

## Instalación

Usé Node.js 24.22.1 y npm 11.19.1. Para configurar el entorno nativo, ver la [guía de React Native](https://reactnative.dev/docs/set-up-your-environment).

```sh
git clone https://github.com/CarlosRBK/react-native-product-catalog.git
cd react-native-product-catalog
npm ci
npm start
```

Con Metro en ejecución, abrir otra terminal en la raíz del proyecto.

### Android

Requiere JDK 17, Android Studio, SDK Platform 37 y Build-Tools 37.0.0. El proyecto usa NDK 28.2.13676358 y CMake 3.22.1.

Con un emulador abierto o un dispositivo conectado que aparezca en `adb devices`:

```sh
npm run android -- --no-packager
```

En Windows conviene clonar en una ruta corta, por ejemplo `C:\dev`, para evitar problemas con las rutas de CMake.

### iOS

Requiere macOS, Xcode y Bundler.

```sh
bundle install
cd ios
bundle exec pod install
cd ..
npm run ios
```

Probado en Android 17 (API 37, ARM64) desde macOS. No se verificó la compilación en iOS ni en Windows.

## Pruebas

```sh
npm test -- --runInBand
npm run typecheck
npm run lint
```

## Decisiones técnicas

- **Organización.** `src/features` separa productos y favoritos. Las dos pantallas comparten `ProductList`, pero solo `HomeScreen` usa `useProducts` para consultar la API.
- **Búsqueda y paginación.** DummyJSON devuelve coincidencias que no siempre están en el título. Después de 300 ms sin cambios en el buscador, se consulta `/products/search` y se filtra por título. Si una página no tiene coincidencias, se pide la siguiente. `page` representa la última página remota procesada, en bloques de 10 productos.
- **Concurrencia.** Al cambiar la búsqueda se cancela la solicitud de Axios. Con `createAsyncThunk` se evita pedir dos veces la misma página y el slice descarta las respuestas que no corresponden al `requestId` vigente.
- **Favoritos.** Redux guarda los productos por ID para poder abrir el detalle aunque ya no estén en la lista actual. Se recuperan de AsyncStorage antes de permitir cambios y las escrituras se procesan en orden.

En `android/gradle.properties` se fija KSP 2.3.9 porque la versión que selecciona AsyncStorage 3.1.1 por defecto no es compatible con Kotlin 2.3.21.
