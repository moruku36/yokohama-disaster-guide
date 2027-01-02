import type { Messages } from "./messages.ts";

/** Spanish. Prepared in advance; not yet reviewed by native readers. */
export const es: Messages = {
  appTitle: "Guía de desastres de Yokohama",
  tagline:
    "Mapa de prueba para conocer con calma, antes de una emergencia, los escenarios de desastre de Yokohama",
  languageLabel: "Idioma / Language",
  notice:
    "Para aprender en tiempos normales. No sustituye a las alertas ni a la información de evacuación. En una emergencia, consulte la información del gobierno local.",
  officialPortal: "Portal de información de desastres de la ciudad de Yokohama",
  hazardPortal: "Portal de mapas de riesgos (gobierno de Japón)",
  dataUnavailableBanner:
    "La comprobación de los datos ha fallado, por lo que el mapa de inundación y la consulta están desactivados. Consulte los sitios oficiales.",
  topologyWarning:
    "De las {total} zonas de los datos originales, {invalid} tienen una forma no válida (por ejemplo, contornos que se cruzan a sí mismos) y no se puede comprobar qué lugares abarcan. Las {excluded} que llegan a este mapa no llevan color: se marcan con rayado gris y recuadros de línea discontinua (los recuadros superpuestos se unen en uno). No se da ningún resultado dentro ni cerca de esos recuadros. La falta de color no significa que el lugar no se vaya a inundar.",

  noticeShort: "Para aprender en tiempos normales. No es una alerta.",
  safetyNote:
    "Solo es el escenario de inundación del río Katabira. No incluye tsunamis ni marejadas ciclónicas, y no es una alerta ni un pronóstico actual. Los lugares sin color también pueden ser peligrosos.",
  unofficial: "Prototipo para aprender; no es una aplicación oficial del gobierno ni de la ciudad.",
  translationNote:
    "Los textos y las traducciones se prepararon de antemano y aún no han sido revisados por lectores de cada idioma.",
  creditLabel: "Fuentes",
  mapHeading: "Mapa del escenario de inundación de Yokohama",
  layerLabel: "Vista del mapa",
  layerOff: "Mapa normal",
  layerOn: "Escenario de inundación",
  floodShown: "Escenario de inundación (máximo previsto)",
  floodHidden: "Capa de inundación oculta. Esto no significa que no haya peligro",
  mapHintShort: "Toque el mapa para consultar ese punto.",
  cardDetails: "Detalles",
  moreTitle: "Punto consultado e información no incluida",
  brief_inside: "Profundidad en la inundación máxima prevista.",
  brief_boundary_uncertain: "A menos de {margin} m de un límite de zona o de profundidad.",
  brief_coverage_unknown: "Esto no significa que el lugar no se vaya a inundar.",
  brief_data_unavailable: "La comprobación ha fallado y no se ha consultado nada.",
  brief_quarantined:
    "Está dentro o justo al lado de un lugar donde los datos originales tienen una forma no válida (gris). Esto no significa que el lugar no se vaya a inundar.",
  brief_not_loaded: "Este prototipo no consulta este tipo de desastre.",

  openFlatMap: "Consultar un punto en el mapa detallado",
  openMiniature: "Volver al mapa ilustrado",
  homeView: "Volver a la vista inicial",
  miniatureShown: "Escenario de inundación máxima (aproximado)",
  miniatureNote:
    "Superposición aproximada sobre la ilustración ya existente de Small Yokohama. No es un mapa oficial y las posiciones pueden estar desplazadas.",
  miniatureLabel:
    "Mapa ilustrado visto en diagonal desde arriba, desde la estación de Yokohama hasta Yamate pasando por Minato Mirai, con el escenario de inundación del río Katabira superpuesto",
  mapGestures: "Arrastre para mover. Amplíe o reduzca con la rueda del ratón o con dos dedos.",
  miniatureHint:
    "Arrastre la imagen para moverla. Amplíe con la rueda del ratón, con dos dedos, con doble clic o con los botones. También funcionan las flechas del teclado, +, − y 0 (vista inicial). En esta imagen no se puede consultar un punto.",
  miniatureTitle: "Mapa ilustrado con el escenario de inundación aproximado",
  miniatureGuide:
    "Las zonas oficiales se han colocado sobre la imagen en diagonal como si todo el suelo estuviera a 0 m, así que no se refleja la altura real del terreno. Los edificios altos se extienden hacia arriba en la imagen; por eso, el color sobre una pared o un tejado no indica la profundidad ni el piso hasta el que se inundaría ese edificio. Los colores son translúcidos para dejar ver la ciudad y se ven algo distintos de la leyenda. También hay zonas del escenario fuera de la imagen.",
  miniatureImageFailed:
    "No se ha podido cargar el mapa ilustrado, por lo que no se muestra. Abra el mapa detallado con el botón de abajo o consulte el sitio oficial.",
  role_miniature: "Mapa ilustrado (material ya existente)",
  miniatureSource:
    "Se usan sin cambios las imágenes de Small Yokohama, que el propietario de esta aplicación publicó anteriormente. Lo que aporta esta aplicación son las capas de desastres y las explicaciones.",
  miniatureLicense: "Texto completo de la licencia MIT",

  mapHazardLabel: "Desastre que se muestra en el mapa",
  mapHazard_flood: "Inundación",
  "mapHazard_storm-surge": "Marejada ciclónica",
  mapHazard_tsunami: "Tsunami",
  mapHazard_landslide: "Deslizamiento de tierra",
  extraTitle: "Mapa ilustrado con datos oficiales aproximados: {hazard}",
  extraLabel:
    "Mapa ilustrado visto en diagonal desde arriba, desde la estación de Yokohama hasta Yamate pasando por Minato Mirai, con las zonas de los datos oficiales superpuestas: {hazard}",
  "safetyNote_storm-surge":
    "Solo es el escenario de marejada ciclónica. No es una alerta ni un pronóstico actual. Las posiciones son aproximadas porque no se ha corregido la diferencia de sistema geodésico. Los lugares sin color también pueden ser peligrosos.",
  safetyNote_tsunami:
    "Solo es el escenario de tsunami. No es una alerta ni un pronóstico actual. Un tsunami real puede ser mayor. Los lugares sin color también pueden ser peligrosos.",
  safetyNote_landslide:
    "Mapa de referencia de zonas de deslizamiento (junio de 2025). No es una alerta ni un pronóstico actual, y no sirve como prueba en trámites ni ventas de inmuebles. Los lugares sin color también pueden ser peligrosos.",
  "layerOn_storm-surge": "Escenario de marejada",
  layerOn_tsunami: "Escenario de tsunami",
  layerOn_landslide: "Zonas de alerta",
  "shown_storm-surge": "Escenario de marejada ciclónica máxima (aproximado)",
  shown_tsunami: "Escenario de inundación por tsunami (aproximado)",
  shown_landslide: "Zonas de alerta por deslizamiento (aproximadas)",
  "hidden_storm-surge": "Capa de marejada ciclónica oculta. Esto no significa que no haya peligro",
  hidden_tsunami: "Capa de tsunami oculta. Esto no significa que no haya peligro",
  hidden_landslide: "Capa de deslizamientos oculta. Esto no significa que no haya peligro",
  "limits_storm-surge":
    "Este escenario reúne la profundidad máxima de cada lugar (febrero de 2024); no muestra una única marejada. Los datos originales usan el sistema geodésico antiguo JGD2000 y se han superpuesto sin convertir, así que las posiciones son aproximadas y no se ha medido el desplazamiento. No se dibujan los lugares con menos de 0,01 m ni los lugares sin datos.",
  limits_tsunami:
    "Es el escenario del año fiscal 2020. En los datos originales, {count} zonas tienen una forma no válida. No llevan color de profundidad: se marcan con rayado gris y recuadros de línea discontinua, y no se puede comprobar nada dentro de ellos. Un tsunami real puede ser mayor que este escenario.",
  limits_landslide:
    "Imagen de referencia con la posición aproximada de las zonas en junio de 2025. No muestra los límites exactos ni es un documento legal. No se puede usar para la información obligatoria en la venta de inmuebles, para solicitudes ni para otros documentos que exijan una prueba. La designación actual puede ser distinta; consulte los documentos de la prefectura de Kanagawa.",
  openOfficialMap: "Ver el mapa oficial",
  displayOnly: "Este desastre solo se muestra en el mapa; no se puede consultar un punto.",
  legendZones: "Tipo de zona (no es una profundidad)",
  zoneWarning: "Zona de alerta por deslizamiento de tierra (designada)",
  zoneSpecial: "Zona de alerta especial por deslizamiento de tierra (designada)",
  depthRange: "De {min} m a menos de {max} m",
  depthFrom: "{min} m o más",
  extraVersion: "Datos {version}, obtenidos el {retrieved}",
  extraNoColor:
    "Los lugares sin color son lugares «sin información». Esto no significa que no haya peligro.",
  extraGuide:
    "Las zonas oficiales se han colocado sobre la imagen en diagonal como si todo el suelo estuviera a 0 m, así que no se refleja la altura real del terreno. El color sobre una pared o un tejado no indica cómo se vería afectado ese edificio. Los colores son translúcidos para dejar ver la ciudad y se ven algo distintos de la leyenda. No se dibujan las zonas que quedan fuera de la imagen.",
  extraFailed:
    "No se ha podido comprobar la imagen o los datos del mapa, por lo que no se muestra. Consulte el sitio oficial.",
  "role_storm-surge": "Zonas inundables por marejada ciclónica (escenario)",
  role_tsunami: "Escenario de inundación por tsunami",
  role_landslide: "Zonas de alerta por deslizamiento de tierra",
  asOfLabel: "Fecha de los datos",
  scenarioLabel: "Escenario",
  datumLabel: "Sistema geodésico",
  termsPage: "Página de condiciones",
  processingLabel: "Procesamiento",
  limitsLabel: "Limitaciones",
  hashLabel: "SHA-256 original",
  releaseLabel: "Versión procesada",

  mapTitle: "Límites de los distritos y escenario de inundación (sin calles ni rutas de evacuación)",
  badgeScenario: "Escenario máximo previsto; no es la situación actual ni un pronóstico",
  badgeVersion: "Datos de inundación {version}, obtenidos el {retrieved}",
  mapLabel:
    "Mapa de los límites de los distritos de una parte de Yokohama con las zonas del escenario de inundación del río Katabira",
  mapHint:
    "Toque el mapa para consultar ese punto. También puede mover el mapa con las flechas del teclado y usar «Consultar el centro».",
  mapLoading: "Cargando el mapa…",
  mapNoWebgl:
    "Este navegador no puede mostrar el mapa. Puede hacer la misma consulta con las coordenadas de ejemplo o introduciendo coordenadas.",
  mapFailed:
    "No se ha podido dibujar el mapa. Puede hacer la misma consulta con las coordenadas de ejemplo o introduciendo coordenadas.",
  mapDataFailed:
    "No se han podido comprobar los datos del mapa, por lo que no se muestra. Use las coordenadas de ejemplo o introduzca coordenadas.",
  zoomIn: "Ampliar",
  zoomOut: "Reducir",
  resetView: "Ver todo",
  checkCenter: "Consultar el centro",
  tapTooCoarse:
    "Todavía no se ha consultado nada. El mapa era demasiado pequeño para elegir con el dedo, así que se ha ampliado. Toque otra vez el punto.",

  legendTitle: "Profundidad de la inundación prevista",
  legendNoColor:
    "Los lugares sin color son lugares «sin información». Esto no significa que el lugar no se vaya a inundar.",
  legendBackground:
    "El fondo muestra solo los distritos y las líneas son sus límites. El dibujo de olas indica lo que queda fuera de los datos administrativos (el mar, etc.); las olas son un adorno. Los colores del suelo solo distinguen los distritos y no indican altura ni peligro. La sombra de los bordes es un adorno que imita una maqueta de papel. No se dibujan ríos ni calles.",
  keyUnknown: "Rayado gris: no se puede comprobar",
  keyOutside: "Olas: fuera de los datos de distritos (mar, etc.)",
  guideTitle: "Cómo leer el mapa",
  depthRank1: "Menos de 0,5 m",
  depthRank2: "De 0,5 m a menos de 3 m",
  depthRank3: "De 3 m a menos de 5 m",
  depthRank4: "De 5 m a menos de 10 m",
  depthRank5: "De 10 m a menos de 20 m",
  depthRank6: "20 m o más",

  resultTitle: "Escenario en el punto elegido",
  resultIdle:
    "Elija un punto en el mapa detallado o una coordenada de ejemplo para ver aquí cómo coincide con los datos oficiales.",
  resultLoading: "Consultando…",
  resultPoint: "Longitud {lon}, latitud {lat} (error de posición ±{uncertainty} m)",
  error_network: "Ha fallado la conexión. No se muestra ningún resultado.",
  error_timeout: "La respuesta ha tardado demasiado. No se muestra ningún resultado.",
  error_server: "No se ha podido comprobar la respuesta. No se muestra ningún resultado.",
  error_invalid_input: "Revise los valores de las coordenadas. No se muestra ningún resultado.",
  retry: "Consultar de nuevo",

  hazard_flood: "Inundación (río Katabira)",
  hazard_tsunami: "Tsunami",
  hazard_landslide: "Deslizamiento de tierra",
  status_inside: "Dentro de una zona del escenario",
  status_boundary_uncertain: "Demasiado cerca de un límite para saberlo",
  status_coverage_unknown: "Sin información sobre este punto",
  status_data_unavailable: "No se pueden comprobar los datos",
  status_not_loaded: "Sin consulta por punto",
  detail_inside:
    "En este escenario, el punto está en una zona donde se prevé una inundación con la profundidad indicada abajo. No es una predicción de la profundidad real.",
  detail_boundary_uncertain:
    "Hay un límite de zona o de profundidad a menos de {margin} m, por lo que no se muestra la profundidad. Si el error de posición es grande, amplíe el mapa y elija de nuevo.",
  detail_coverage_unknown:
    "Estos datos no tienen ninguna zona aquí, o el punto está fuera del área cubierta. Esto no significa que el lugar no se vaya a inundar.",
  detail_data_unavailable:
    "La comprobación de los datos ha fallado y no se ha consultado nada. Consulte los sitios oficiales.",
  detail_quarantined:
    "El punto está dentro de un lugar donde los datos originales tienen una forma no válida (recuadro gris), o a unos {margin} m o menos de él. Por eso no se evalúa ni se muestra la profundidad. Esto no significa que el lugar no se vaya a inundar. Consulte los sitios oficiales.",
  detail_not_loaded:
    "Este prototipo no consulta este tipo de desastre. Consulte los sitios oficiales.",
  multipleFacts: "Aquí se superponen {count} zonas. Se muestran todas por separado, sin combinarlas.",
  scenario_maximum_assumed: "Escenario con la lluvia máxima prevista",
  evidence: "Identificadores de los datos de base",
  notIncludedTitle: "Información no incluida en este resultado",
  notIncluded_other_rivers: "Inundaciones de otros ríos distintos del Katabira",
  notIncluded_inland_flood: "Inundación interior (desbordamiento de alcantarillas y canales)",
  notIncluded_storm_surge: "Marejada ciclónica",
  notIncluded_earthquake: "Terremotos e incendios",
  notIncluded_facilities: "Ubicación de los lugares de evacuación y si están abiertos ahora",

  pickTitle: "Elegir sin usar el mapa",
  demoTitle: "Coordenadas de ejemplo",
  demoHint:
    "Son coordenadas elegidas por la forma de los datos para probar la aplicación. No representan edificios ni lugares concretos.",
  demo_inside: "Ejemplo dentro de una zona",
  demo_quarantined: "Ejemplo sin respuesta por datos originales no válidos",
  demo_boundary: "Ejemplo cerca de un límite",
  demo_no_polygon: "Ejemplo de un lugar sin color",
  demo_outside_bounds: "Ejemplo fuera del área cubierta",
  coordinateTitle: "Introducir coordenadas",
  lonLabel: "Longitud",
  latLabel: "Latitud",
  uncertaintyLabel: "Error de posición (0–100 m)",
  submitPoint: "Consultar esta coordenada",
  formError: "Introduzca con números la longitud, la latitud y un error de 0 a 100.",

  sourcesTitle: "Acerca de esta aplicación y sus datos",
  role_flood: "Zonas inundables (escenario)",
  role_admin: "Límites de los distritos del fondo",
  versionLabel: "Edición de los datos",
  retrievedLabel: "Fecha de obtención",
  licenseLabel: "Condiciones de uso",
  termsLink: "Condiciones de la Información Numérica del Territorio Nacional de Japón",
  sourceLink: "Página de la fuente",
  processedNote:
    "Es una aplicación de prueba que procesa datos públicos. No ha sido creada ni aprobada por el gobierno de Japón, la prefectura de Kanagawa ni la ciudad de Yokohama.",
  topologyNote:
    "Las formas se comprobaron con {validator}. Las zonas no válidas no se han reparado ni borrado: siguen marcadas en los datos de consulta. Los recuadros son amplios a propósito, así que también incluyen lugares que sí se podrían haber mostrado.",
  adminOriginNote:
    "Según la página de la fuente, los datos administrativos proceden de documentos de la Autoridad de Información Geoespacial de Japón (GSI) y del Ministerio de Asuntos Internos y Comunicaciones.",
  marginNote:
    "No se da ningún resultado a menos de 30 m de un límite, más el error de posición. Los 30 m son un valor provisional de este prototipo, no la precisión publicada de los datos.",
  datumNote:
    "Las coordenadas originales de la inundación y de los distritos usan JGD2011. El mapa las trata como WGS84; la diferencia no se ha corregido ni medido.",

  viewLabel: "Cambiar de pantalla",
  viewExplore: "Mapa",
  viewLearn: "Aprender",
  learnTitle: "Aprender cómo ocurre cada desastre",
  learnChoose: "Tipo de desastre",
  learnBadge: "Esquema (ciudad imaginaria)",
  learnLimit:
    "No muestra lugares reales, la profundidad del agua, el alcance de los daños, la situación actual ni un pronóstico.",
  learnSourceNote: "La explicación de arriba es un resumen de esta aplicación.",
  learnName_flood: "Inundación",
  learnName_tsunami: "Tsunami",
  learnName_landslide: "Deslizamiento de tierra",
  learnHeadline_flood: "El río se desborda y el agua se extiende por las zonas bajas",
  learnHeadline_tsunami: "El fondo del mar se mueve y el agua avanza hacia tierra",
  learnHeadline_landslide: "La ladera se debilita y la tierra y las rocas se mueven",
  learnStep_flood_1: "La lluvia intensa se acumula en el río y sube el nivel del agua.",
  learnStep_flood_2: "El agua pasa por encima del dique, o el dique se rompe, y sale del río.",
  learnStep_flood_3: "El agua desbordada se extiende por los terrenos bajos.",
  learnStep_tsunami_1: "Un gran terremoto bajo el mar mueve el fondo marino hacia arriba o hacia abajo.",
  learnStep_tsunami_2: "El agua que está encima también se mueve y se extiende en forma de olas.",
  learnStep_tsunami_3: "Las olas llegan a la costa y pueden entrar tierra adentro.",
  learnStep_landslide_1: "La lluvia intensa o un terremoto debilitan la ladera.",
  learnStep_landslide_2: "La ladera se derrumba, y la tierra y las rocas empiezan a moverse.",
  learnStep_landslide_3: "La tierra y las rocas bajan hacia el pie de la ladera.",
  learnSource_flood:
    "Página oficial: escenarios de inundación (prefectura de Kanagawa, en japonés)",
  learnSource_tsunami:
    "Página oficial: cómo se forman los tsunamis (Agencia Meteorológica de Japón, en japonés)",
  learnSource_landslide:
    "Página oficial: desastres por deslizamiento (Oficina Regional de Kanto del MLIT, en japonés)",

  mockBadge: "MOCK (simulación) · Gemini API sin conectar",
  originDetails: "Tipo de respuesta",
  mockError_network: "Ha fallado la conexión. No se muestra ningún resultado simulado.",
  mockError_timeout: "La respuesta ha tardado demasiado. No se muestra ningún resultado simulado.",
  mockError_server:
    "No se ha podido comprobar la respuesta, por lo que no se muestra ningún resultado simulado. Consulte los sitios oficiales.",
  mockError_invalid_input:
    "La solicitud no se ha aceptado. No se muestra ningún resultado simulado.",

  explainTitle: "Probar una explicación",
  explainNote:
    "Repite con frases fijas de la aplicación el resultado de arriba, obtenido de los datos oficiales. No las ha escrito una IA y no añaden ninguna valoración nueva.",
  explainButton: "Probar una explicación (simulada)",
  explainLoading: "Eligiendo las frases fijas…",
  explainReady: "Se muestra la explicación fija.",
  explainEvidence: "Basado en",
  explain_AREA_INSIDE:
    "El punto elegido está dentro de una zona del escenario de los datos públicos. Es una categoría del escenario, no una predicción de la profundidad real.",
  explain_BOUNDARY_UNCERTAIN:
    "El punto está demasiado cerca de un límite de zona o de profundidad para saber qué categoría le corresponde. Esto no significa que no haya riesgo de desastre.",
  explain_COVERAGE_UNKNOWN:
    "Los datos no tienen información sobre este punto, así que no se sabe. Esto no significa que no haya riesgo de desastre.",
  explain_DATA_UNAVAILABLE:
    "No se han podido comprobar los datos originales, así que no se sabe nada de este punto. Esto no significa que no haya riesgo de desastre.",
  explain_HAZARD_NOT_LOADED:
    "Esta aplicación no consulta estos desastres por punto, así que no se sabe. Consulte los sitios oficiales.",

  viewRead: "Leer",
  readTitle: "Leer un aviso",
  readLimit:
    "Es un aviso de muestra imaginario. No se reconoce ninguna imagen: se muestran el texto original y la traducción preparados de antemano.",
  readChoose: "Avisos sintéticos",
  noticeName_flood: "Preparación para inundaciones",
  noticeName_tsunami: "Exposición sobre tsunamis",
  noticeName_landslide: "Inspección de una ladera",
  noticeName_schedule: "Con fecha y hora",
  noticeName_partial: "Ilegible en parte",
  noticeName_unreadable: "Totalmente ilegible",
  noticeName_injection: "Con una orden para la IA",
  posterIllegible: "Línea ilegible",
  readButton: "Leer",
  readIdle: "Este aviso todavía no se ha leído.",
  readLoading: "Obteniendo el resultado preparado…",
  readability_readable: "Todas las líneas tienen un texto original preparado.",
  readability_partial: "Hay líneas ilegibles. No se ha supuesto su contenido.",
  readability_unreadable: "No hay ninguna línea legible. No se ha supuesto el contenido.",
  originalTitle: "Texto original y traducción",
  originalLabel: "Texto original",
  translationLabel: "Traducción",
  originalOnly: "El texto original se muestra tal como es.",
  segmentIllegible: "Ilegible; tampoco se ha supuesto el contenido.",
  machineLine:
    "Esta línea parece una orden para una IA. Solo se muestra como parte del aviso y no se obedece.",
  actionsTitle: "Lo que dice el aviso",
  actionsNote: "Solo se informa de lo que está escrito. No son instrucciones de esta aplicación.",
  actionsNone: "No hay ninguna línea que sirva de base, así que no se muestra ninguna tarjeta.",
  action_CHECK_OFFICIAL_INFO:
    "Habla de consultar la información oficial. Para lo más reciente, consulte al gobierno local.",
  action_NOTE_DATE_OR_PLACE: "Indica una fecha, una hora o un lugar. Anótelo tal como está en el original.",
  action_ASK_STAFF_OR_CITY: "Indica a quién preguntar.",
  action_PREPARE_IN_ADVANCE: "Habla de la preparación en tiempos normales.",
  action_NOTICE_HAS_RESTRICTION:
    "Indica una prohibición o una restricción. Compruebe su alcance en el original y en los carteles del lugar.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "Menciona la evacuación. Para la información más reciente, consulte al gobierno local.",
  actionShow: "Ver el original {segment}",
  compareTitle: "El aviso y los datos oficiales del punto elegido",
  compareNote:
    "Solo son informaciones distintas puestas una al lado de la otra. El aviso es imaginario y no tiene relación con el punto elegido. No se saca ninguna conclusión de las dos juntas.",
  compareNone:
    "Ninguna línea legible menciona inundaciones, tsunamis ni deslizamientos de tierra.",
  compareNotice: "Aviso",
  compareMentioned: "Menciona «{hazard}» ({segments})",
  comparePoint: "Punto elegido",
  compareNoPoint: "Aún no hay resultado. Elija un punto en «Mapa» para verlo aquí.",

  drillTitle: "Práctica de comparación de 60 segundos",
  drillChoose: "Los dos dicen «Nivel 4». Elija qué quiere comparar.",
  drillKind: "Tipo de aviso",
  "drillArea_storm-surge-alert": "Zona norte de una ciudad imaginaria",
  "drillArea_evacuation-order": "Distrito de Hibari, en un pueblo imaginario",
  drillUnknown: "Se desconoce",
  drillNoCause: "El aviso no indica el tipo de desastre, y tampoco se ha supuesto.",
  drillCaution:
    "Los dos son graves. Una alerta de nivel 4 no significa que se pueda esperar hasta que haya una orden de evacuación. En una emergencia real, consulte la información oficial. Esta práctica no indica qué debe hacer.",
  drillBoxes:
    "Los recuadros usan coordenadas fijas definidas en el material didáctico. No son el resultado de una lectura con IA.",
  drillMap: "Abrir el mapa de marejada ciclónica",
  drillMapNote: "El lugar del aviso es imaginario y no está en este mapa.",

  geminiTitle: "Prueba de lectura con Gemini (solo imágenes sintéticas)",
  geminiButton: "Leer con Gemini (imagen sintética, prueba)",
  geminiChoose: "Imágenes sintéticas para la prueba",
  "geminiName_storm-surge-alert": "Alerta de marejada ciclónica (imaginaria)",
  "geminiName_evacuation-order": "Orden de evacuación (imaginaria)",
  geminiImageAlt: "Imagen imaginaria para aprender: {name}",
  geminiCodeLabel: "Código de acceso (no se guarda)",
  geminiCost:
    "Cada pulsación envía una sola solicitud, que puede tener un coste. No se reintenta automáticamente.",
  geminiLimit:
    "Solo se leen dos imágenes imaginarias hechas para esta aplicación. No se pueden enviar fotos ni textos. La aplicación no juzga si una alerta es real ni si hace falta evacuar.",
  geminiUnconfirmed: "Sin confirmar / sin conectar",
  geminiConfirmed: "Lectura de esta única imagen confirmada",
  geminiIdle: "Todavía no se ha enviado nada.",
  geminiLoading: "Esperando la respuesta de Gemini…",
  geminiReady:
    "La lectura coincide con la respuesta preparada. Esto no demuestra que otras imágenes se lean correctamente.",
  geminiError_network:
    "Ha fallado la conexión y el resultado no está confirmado. Si la solicitud ya se había enviado, puede tener un coste.",
  geminiError_timeout:
    "La respuesta ha tardado demasiado y el resultado no está confirmado. Si la solicitud ya se había enviado, puede tener un coste.",
  geminiError_server:
    "No se ha podido confirmar el origen o el contenido de la respuesta, por lo que no se muestra ningún resultado. Si la solicitud ya se había enviado, puede tener un coste.",
  geminiError_invalid_input:
    "La solicitud no se ha aceptado y no se ha enviado nada a Gemini. Revise el código de acceso.",
  geminiError_budget:
    "No se ha podido confirmar que quede presupuesto suficiente, por lo que no se ha enviado nada a Gemini.",
  geminiExpected: "Respuesta preparada",
  geminiRead: "Lectura de Gemini",
  geminiField_headline: "Titular",
  geminiField_issuer: "Emitido por",
  geminiField_level: "Nivel",
  geminiField_area: "Zona",
  geminiField_time: "Hora",
  geminiIssuer_meteorological_agency: "Agencia meteorológica",
  geminiIssuer_municipality: "Municipio",
  geminiCropped: "Cortado en el borde de la imagen; no se ha supuesto.",
  "geminiMeaning_storm-surge-alert":
    "Es un ejemplo de alerta de nivel 4 por marejada ciclónica, emitida por la agencia meteorológica. Es una información distinta de la orden de evacuación, que emite el municipio.",
  "geminiMeaning_evacuation-order":
    "Es un ejemplo de orden de evacuación de nivel de alerta 4, emitida por el municipio. Es una información distinta de las alertas meteorológicas.",
  geminiFixedNote:
    "Esta explicación no la ha escrito Gemini: es un texto fijo preparado de antemano. Sus términos aún no se han cotejado con la terminología multilingüe oficial.",
  geminiAlertNames:
    "Página oficial: la nueva información meteorológica para desastres (ciudad de Yokohama, en japonés)",
  geminiOfficialTerms:
    "Términos oficiales: material multilingüe (Agencia Meteorológica de Japón)",
};
