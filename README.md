# ProductCatalog

Catálogo de productos de [DummyJSON](https://dummyjson.com/docs/products) desarrollado con React Native CLI 0.89 y TypeScript.

| Productos | Detalle | Favoritos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/catalogo.png" width="240" alt="Listado de productos"> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un producto"> | <img src="docs/screenshots/favoritos.png" width="240" alt="Productos guardados"> |

## Funcionalidades

- Listado con scroll infinito, actualización al deslizar y reintento en caso de error.
- Búsqueda por título con debounce de 300 ms.
- Detalle con imagen, precio y descripción.
- Favoritos con persistencia local y opción de deshacer el último cambio durante 4 segundos.

## Requisitos

- Node.js 24 LTS (≥ 24.3) y npm.
- **Android:** JDK 17, Android Studio, SDK Platform 37 y Build-Tools 37.0.0. La compilación nativa usa NDK 28.2.13676358 y CMake 3.22.1.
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

**Entorno verificado:** Android 17 (API 37, ARM64) desde macOS. No se compiló para iOS ni desde Windows.

## Pruebas

Las pruebas con Jest y React Native Testing Library cubren la carga del catálogo, la búsqueda, la paginación, las solicitudes concurrentes, los reintentos y la persistencia de favoritos al deshacer cambios.

```sh
npm test -- --runInBand
npm run typecheck
npm run lint
```

## Estructura del proyecto

```text
src/
├── app/             Navegación, store de Redux y hooks tipados
├── features/
│   ├── products/    Catálogo, búsqueda, detalle y consultas a DummyJSON
│   └── favorites/   Pantalla de favoritos, estado y persistencia local
└── shared/          Cliente Axios, tema y componentes visuales comunes
```

Las pruebas de cada slice están junto a su implementación. Las pruebas de interfaz están en `__tests__/App.test.tsx`.

## Decisiones técnicas

- **Reutilización.** El catálogo y los favoritos comparten `ProductList`. La búsqueda y la paginación quedan en `useProducts` porque solo el catálogo consulta la API.
- **Sistema de diseño.** Para mantener la consistencia entre pantallas, `src/shared/theme.ts` reúne los *design tokens* de color y espaciado y los estilos tipográficos de Manrope. El buscador, la barra de pestañas y el botón Volver reutilizan `GlassBackground`.
- **Accesibilidad.** Las pestañas exponen su estado de selección y la etiqueta del botón de favoritos indica la acción y el nombre del producto. Si el dispositivo tiene activada la opción de reducir movimiento, la app omite las animaciones de las filas de carga, del corazón y del cambio de pestaña.
- **Búsqueda y paginación.** DummyJSON busca en varios campos. La app filtra cada página por título hasta reunir al menos 10 coincidencias o agotar los resultados. Así, el usuario puede ver más coincidencias aunque la primera página no permita hacer scroll. Esto puede requerir solicitudes adicionales. Para catálogos grandes, sería preferible filtrar por título en el backend antes de paginar.
- **Concurrencia.** Al cambiar la búsqueda se cancela la petición de Axios. En Redux Toolkit, `createAsyncThunk` evita paginaciones simultáneas y el slice usa `requestId` para descartar respuestas anteriores.
- **Favoritos.** Redux guarda cada producto por ID para consultar su detalle aunque ya no esté en la página actual. Deshacer restaura el estado previo del producto. Las escrituras en AsyncStorage se procesan en orden para que un cambio anterior no sobrescriba uno más reciente.

En `android/gradle.properties` se fija KSP 2.3.9 porque la versión que selecciona AsyncStorage 3.1.1 por defecto no es compatible con Kotlin 2.3.21.
