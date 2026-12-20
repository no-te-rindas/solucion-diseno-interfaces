# <Nombre del proyecto> — soluciones por nivel

Solución de referencia del proyecto [<Nombre>](https://leonidasesteban.com/proyectos) de /Proyectos, en sus tres niveles. Cada carpeta es una solución completa con su README paso a paso, y cada paso es un commit.

| Nivel | Carpeta | Qué agrega |
|---|---|---|
| Junior | [`junior/`](junior/) | |
| Mid | [`mid/`](mid/) | |
| Senior | [`senior/`](senior/) | |

Los diseños originales están en [`design/`](design/). Los tags `junior`, `mid` y `senior` marcan el final de cada nivel.

## Requisitos por nivel (para la plataforma)

Textos para los campos `requirements_junior`, `requirements_mid` y `requirements_senior` del proyecto (máximo 400 caracteres cada uno):

**Junior**
>

**Mid**
>

**Senior**
>

## Diferencias con el diseño

<Dónde y por qué la solución se separa del diseño, por ejemplo colores que no pasan WCAG AA.>

## Cómo verificar

```bash
cd tools && npm install
npm run verify           # los archivos actuales
npm run verify:commits   # cada commit del historial, uno por uno
```

Abre cada nivel a 360, 800, 1100 y 1440 px y revisa que no haya errores de consola ni scroll horizontal, y que axe (WCAG 2 A/AA, 2.1 AA) dé 0 violaciones. Senior se construye con Vite antes de revisarlo. Las capturas quedan en `.verify/`.

---

Creado desde [`no-te-rindas/solucion-template`](https://github.com/no-te-rindas/solucion-template) con la skill `solve-project` del plugin `agentic-workflow`.
