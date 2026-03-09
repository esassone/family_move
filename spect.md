# Family House Finder

## Objetivo
Aplicación para buscar casas y como segundo objetivo saber que colegios se encuentran cerca.

## Arquitecturay Tecnologías
- **Frontend:** React + TypeScript (Vite)
- **Backend:** Node.js + Express
- **Base de Datos:** SQLite
- **Estilos:** Vanilla CSS

## Notas de desarrollo
En la base de datos se deberán poder guardar las casas seleccionadas para accederlas en otro momento.
Se debean tener dos secciones, una para mostrar las casas guardadas y otra para los resultados de las busquedas.

## Hoja de Ruta

### Fase 1: Setup e Infraestructura (Fundamentos)
- [x] **Estructura del Proyecto:** Scaffolding del monorepo para `frontend` (Vite + React + TS) y `backend` (Node + Express).
- [x] **Base de Datos:** Configuración de SQLite y definición del esquema inicial (Tablas: `saved_houses`, `settings`).
- [x] **Configuración de Estilos:** Definición de variables CSS (colores, tipografía) para mantener consistencia con Vanilla CSS.

### Fase 2: Backend y Estrategia de Datos
- [x] **API de Persistencia:** Endpoints CRUD para guardar, listar y eliminar casas seleccionadas.
- [x] **Motor de Búsqueda/Scraping:** Implementación de lógica para obtener datos de las fuentes (Mercado Libre, Argenprop, etc.) aplicando los filtros de zona (Olivos/Martinez) y características.
- [x] **Lógica de Filtros:** Procesamiento de datos para asegurar que cumplan con los requisitos de jardín y pileta.

### Fase 3: Frontend - Interfaz de Búsqueda y Resultados
- [x] **Layout Principal:** Estructura de navegación entre las secciones de "Búsqueda" y "Casas Guardadas".
- [x] **Panel de Búsqueda:** Interfaz intuitiva para visualizar y filtrar los resultados obtenidos.
- [x] **Visualización de Resultados:** Grid de tarjetas (Cards) con información clave (precio, ubicación, fotos) y opción para guardar favoritos.

### Fase 4: Integración de Escuelas y Mapas
- [x] **Geolocalización:** Integración con una API de mapas (e.g., OpenStreetMap) para ubicar las propiedades.
- [x] **Análisis de Cercanía:** Implementar la funcionalidad para listar colegios cercanos a una propiedad seleccionada.

### Fase 5: Pulido y UX
- [x] **Sección de Favoritos:** Vista optimizada para comparar las casas guardadas.
- [x] **UI/UX:** Refinamiento de estilos con Vanilla CSS, estados de carga y diseño responsivo.
- [x] **Validación Final:** Pruebas de integración entre el scraping y la base de datos.

## Paginas para obtener información de casas
Las páginas que comunmente utilizo para buscar las casas son:
- https://www.mercadolibre.com.ar/
- https://www.argenprop.com/
- https://www.zonaprop.com.ar/
- https://www.remax.com.ar/

## Filtros
La zona donde estoy buscando es en la zona norte de buenos aires, en las localidades de Olivos y Martinez.
Las casas deben tener jardín y si es posible pileta.
