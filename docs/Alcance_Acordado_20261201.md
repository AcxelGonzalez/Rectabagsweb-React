# Alcance acordado de RectaBags

El 1 de diciembre de 2026 se definió conservar el desarrollo actual de los siguientes puntos para el cierre de la Evaluación Parcial N.º 3 y EFT:

| Tema | Definición vigente |
|---|---|
| Blog | Se conserva el listado actual. No se añaden las dos páginas de detalle. |
| Pruebas del frontend | Se mantiene Vitest con jsdom y cobertura V8. No se migra a Jasmine/Karma. |
| Registro | Región, comuna y dirección son opcionales. |
| Compra | Región, comuna y dirección son obligatorias para clientes autenticados e invitados. Los datos disponibles del perfil se precargan, pero deben completarse antes de confirmar la compra. |

Estos puntos dejan de figurar como consultas pendientes en la planificación del proyecto. La definición corresponde a una decisión de alcance del proyecto; no constituye aprobación del docente ni validación formal de la ERS.

La implementación ya cumple este comportamiento. Esta actualización documental no incorpora funciones ni cambia reglas de negocio.

El informe [Verificacion_Final_20261201.txt](Verificacion_Final_20261201.txt) conserva el estado histórico anterior a esta definición y a la promoción a `main`. Sus menciones a consultas pendientes se sustituyen, para la planificación vigente, por este registro. Sus resultados técnicos y evidencias permanecen sin cambios.

Continúan pendientes la validación formal de la ERS, la preparación de la demostración y la regeneración del ZIP del frontend con las últimas revisiones documentales. El aislamiento de pruebas sigue aplazado. Las demás limitaciones declaradas en el README y la ERS conservan su estado.
