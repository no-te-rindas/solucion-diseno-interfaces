# Diseño de interfaces — el dashboard de cursos

Proyecto del curso [Diseño de interfaces](https://leonidasesteban.com/cursos/diseno-interfaces): un dashboard de cursos que empieza como lo haría alguien sin sistema de diseño y mejora una decisión a la vez. Solo HTML y CSS.

**Demo:** https://no-te-rindas.github.io/solucion-diseno-interfaces/

## Punto de partida

Para seguir el curso desde el inicio, descarga el estado del primer commit: [`270c870`](https://github.com/no-te-rindas/solucion-diseno-interfaces/tree/270c870) (en GitHub, botón **Code → Download ZIP**) o con git:

```bash
git clone https://github.com/no-te-rindas/solucion-diseno-interfaces.git
cd solucion-diseno-interfaces
git checkout 270c870
```

Abre `dashboard/index.html` en el navegador o con Live Server.

## Una lección, un commit

Cada lección del curso es un commit, en el mismo orden. Para ver qué cambió en una, abre su commit en GitHub.

0. [`270c870`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/270c870) Punto de partida: el dashboard de cursos como lo hace alguien sin sistema de diseño
1. [`0fbda63`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/0fbda63) Empieza por la función: solo las secciones que existen
2. [`311f697`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/311f697) Elige una personalidad: la fuente y las esquinas
3. [`b19d2af`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/b19d2af) Limita tus opciones: una escala de espaciado
4. [`a99c674`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/a99c674) Jerarquía visual: tamaño, peso y color
5. [`9553c56`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/9553c56) Destaca bajándole a lo demás y etiquetas como último recurso
6. [`010e74b`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/010e74b) Nada de texto gris sobre fondos de color
7. [`a4030e4`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/a4030e4) Jerarquía de acciones: primaria, secundaria y terciaria
8. [`24b6f19`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/24b6f19) Espacio de sobra, y más entre grupos que dentro de ellos
9. [`22d2a70`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/22d2a70) No llenes la pantalla: anchos fijos donde tiene sentido
10. [`b420d12`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/b420d12) Una escala tipográfica
11. [`39a7c39`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/39a7c39) Largo de línea e interlineado
12. [`888b41f`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/888b41f) Alinea a la línea base y los números a la derecha
13. [`ce8bbd4`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/ce8bbd4) Links sin color, titulares apretados y mayúsculas con aire
14. [`80bfd24`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/80bfd24) Una paleta de verdad: grises, primario y acentos
15. [`1df4d49`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/1df4d49) Grises con temperatura
16. [`89c81bd`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/89c81bd) Invierte el contraste y no dependas solo del color
17. [`df54dd4`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/df54dd4) Luz desde arriba y sombras que indican elevación
18. [`ae94095`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/ae94095) Sombras que responden y elementos superpuestos
19. [`6a02f33`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/6a02f33) Forma y tamaño fijos para las imágenes de usuarios
20. [`7f8bf16`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/7f8bf16) Texto sobre imágenes e íconos dentro de una forma
21. [`de21769`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/de21769) Usa menos bordes
22. [`c6453a3`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/c6453a3) Bordes de acento, fondos por sección y patrones sutiles
23. [`b1ed25e`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/b1ed25e) Estados vacíos que invitan a actuar
24. [`bfc6596`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/bfc6596) Tablas con jerarquía: el nombre y su slug en una celda
25. [`512bbb0`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/512bbb0) Un menú desplegable enriquecido
26. [`8fab4a9`](https://github.com/no-te-rindas/solucion-diseno-interfaces/commit/8fab4a9) Potencia los elementos por defecto: tarjetas seleccionables y el botón dentro del campo

## Estructura

- `dashboard/`: el proyecto (`index.html`, `css/styles.css`, `img/`).
- `tools/`: verificación automática (diseño, desbordes y accesibilidad con axe): `cd tools && npm install && npm run verify`.
