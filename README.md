# ProductCatalog

Aplicación móvil en **React Native CLI 0.89 y TypeScript estricto**, sin Expo. Consume [DummyJSON](https://dummyjson.com/docs/products) para explorar productos, buscar por título y guardar favoritos en el dispositivo. No requiere cuenta, claves ni archivo `.env`.

| Catálogo | Detalle | Favoritos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/catalogo.png" width="240" alt="Catálogo con búsqueda y precios en dólares"> | <img src="docs/screenshots/detalle.png" width="240" alt="Imagen, descripción y acción de favorito"> | <img src="docs/screenshots/favoritos.png" width="240" alt="Lista de productos guardados"> |

## Probar en Android

**Con el APK de evaluación** (si lo recibiste junto al código): abrí `ProductCatalog.apk` en Android 7 o superior, o arrastralo a un emulador abierto. También podés ejecutar `adb install -r ProductCatalog.apk`. No necesita Metro. El listado y la descarga de imágenes requieren conexión a internet.

**Desde el código en Windows o macOS:**

1. Instalá Node.js 24 LTS (24.3 o posterior de la rama 24), npm, JDK 17 y Android Studio. Se probó con Node 24.22.1 y npm 11.19.1. No instales una CLI global.
2. En SDK Manager instalá Platform 37, Build-Tools 37.0.0, Platform-Tools, Command-line Tools y Emulator. El build usa NDK 28.2.13676358 y CMake 3.22.1. Podés instalarlos desde SDK Tools en **Show Package Details**. Aceptá las licencias del SDK.
3. Configurá `JAVA_HOME` con la ruta del JDK y `ANDROID_HOME` con la del SDK. Agregá `platform-tools` del SDK a `PATH`. En Windows la ruta habitual del SDK es `%LOCALAPPDATA%\Android\Sdk`; en macOS, `$HOME/Library/Android/sdk`. En Windows se recomienda una ruta de clonación corta como `C:\dev\ProductCatalog` por las rutas de CMake.
4. Iniciá un emulador desde Device Manager o conectá un dispositivo con depuración USB. `adb devices` debe mostrarlo como `device`. Usá una imagen acorde al equipo, por ejemplo x86_64 en Windows Intel/AMD o ARM64 en Apple Silicon.
5. Desde la raíz del repositorio, en una terminal:

```sh
npm ci
npm start
```

En una segunda terminal, también desde la raíz:

```sh
npm run android -- --no-packager
```

El primer build descarga dependencias de Gradle. Si la app de desarrollo no encuentra Metro, comprobá que esté activo en el puerto 8081 y ejecutá `adb reverse tcp:8081 tcp:8081`. [Configuración oficial del entorno](https://reactnative.dev/docs/set-up-your-environment).

### iOS (solo macOS)

Requiere Xcode con un simulador de iOS, Ruby y Bundler. Después de `npm ci`:

```sh
bundle install
cd ios
bundle exec pod install
cd ..
npm run ios
```

**Alcance de la validación:** Android 17, API 37, ARM64, compilado en macOS. No se ejecutaron builds de iOS ni desde Windows.

## Verificación

```sh
npm run typecheck
npm run lint
npm test -- --runInBand
```

Jest utiliza el store real y sustituye HTTP y almacenamiento nativo. Cubre el debounce, el filtro por título, datos inválidos, solicitudes superpuestas, cancelación, fin de la paginación, reintentos e hidratación de favoritos.

**Recorrido manual:** desplazate hasta la segunda página, buscá `phone`, abrí un producto y agregalo a favoritos. Cerrá y volvé a abrir la app. Desde Favoritos comprobá que siga guardado y quitalo desde el detalle. Para probar la recuperación, desconectá internet, deslizá la lista hacia abajo y luego reconectá y pulsá **Reintentar**.

## Decisiones técnicas

- **Por funcionalidad.** `src/app` configura Redux y React Navigation; `src/features/products` contiene la API, el estado y las vistas del catálogo; `src/features/favorites` gestiona persistencia y selección por ID. `src/shared` reúne Axios, estilos e iconos. Se comparte el listado entre ambas pestañas.
- **Red y concurrencia.** Axios usa `https://dummyjson.com` y un tiempo límite de 10 s por solicitud. `createAsyncThunk` propaga `AbortSignal`, evita paginaciones simultáneas con `condition` e ignora respuestas obsoletas con `requestId`. El `createSlice` conserva las páginas cargadas si falla la siguiente.
- **Paginación real.** `FlatList` pide bloques de 10 mediante `limit` y `skip`. `page` indica la última página remota confirmada, no la cantidad de filas visibles. Los resultados se deduplican por ID.
- **Búsqueda.** El campo espera 300 ms. `/products/search` también devuelve coincidencias fuera del título; se filtra el título sin distinguir mayúsculas. Si una página no contiene coincidencias y quedan resultados, se consulta la siguiente. Esto puede requerir más de una llamada por búsqueda.
- **Favoritos.** Redux mantiene `Record<string, Product>`. AsyncStorage conserva una instantánea de los productos para que sigan disponibles fuera de la página actual. La edición se habilita después de leer y validar los datos. Un listener serializa las escrituras y permite reintentar si fallan. No se guardan credenciales ni se garantiza disponibilidad sin conexión de las imágenes o actualización automática de los precios guardados.
- **Navegación.** Native Stack muestra el detalle por encima de las pestañas. Se pasa una instantánea serializable para mantener el detalle visible aunque se quite el último favorito. El estado de selección se consulta siempre en Redux.
- **Interfaz.** Fuente [Manrope](assets/fonts/OFL.txt) incluida localmente, iconos y degradado con `react-native-svg`, navegación flotante animada y encabezado colapsable. Los precios se presentan en USD; los textos de producto se muestran como los entrega la API.
- **Compatibilidad Android.** `AsyncStorage_kspVersion=2.3.9` en `android/gradle.properties` evita que AsyncStorage 3.1.1 elija una versión de KSP incompatible con Kotlin 2.3.21.

## Generar el APK autónomo

Con las dependencias instaladas, entrá en `android` y ejecutá `.\gradlew.bat :app:assembleRelease` en PowerShell o `./gradlew :app:assembleRelease` en macOS. El APK se genera en `android/app/build/outputs/apk/release/app-release.apk`.

La variante `release` empaqueta el JavaScript, pero utiliza la clave de depuración de la plantilla **solo para evaluación**. No es una firma de producción ni un artefacto para publicar en tiendas.
