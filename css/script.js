const screen = document.getElementById("screen");
let current = 0;
let score = 0;
let respuestasUsuario = []; // Guardar las respuestas para el repaso
let nombreAlumno = ""; // Nombre del estudiante
let casosSeleccionados = []; // Casos aleatorios para esta partida

// URL de Google Apps Script
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzOfsd9n3Qy-_gzGh6YD4AFJWogP-AAYBcU-lM_b-ThU67lnIWvlmx6ydP00YoCAt3r/exec";

// Función para mezclar array aleatoriamente
function mezclarArray(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Sistema de sonido usando Web Audio API
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playSound(frequency, duration, type = 'sine') {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  
  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  oscillator.start(audioCtx.currentTime);
  oscillator.stop(audioCtx.currentTime + duration);
}

function sonidoCorrecto() {
  playSound(523.25, 0.1); // Do
  setTimeout(() => playSound(659.25, 0.15), 100); // Mi
}

function sonidoIncorrecto() {
  playSound(220, 0.2, 'sawtooth');
}

// Obtener y guardar récord
function obtenerRecord() {
  return localStorage.getItem('arquitectoCalorRecord') || 0;
}

function guardarRecord(puntos) {
  const recordActual = obtenerRecord();
  if (puntos > recordActual) {
    localStorage.setItem('arquitectoCalorRecord', puntos);
    return true; // Nuevo récord
  }
  return false;
}

const casos = [
  {
    descripcion: "Vivienda familiar 80 m². Gas natural disponible. Buena aislación. Uso continuo.",
    opciones: [
      {texto: "Radiadores + caldera mural", correcto: true},
      {texto: "Estufa a gas sin salida", correcto: false},
      {texto: "Aire acondicionado frío-calor", correcto: false}
    ],
    explicacion: "Con gas disponible y uso continuo, los radiadores con caldera mural son eficientes y brindan confort uniforme."
  },
  {
    descripcion: "Monoambiente en ciudad. Sin gas. Uso intermitente. Clima templado.",
    opciones: [
      {texto: "Panel eléctrico convector", correcto: true},
      {texto: "Radiadores + caldera eléctrica", correcto: false},
      {texto: "Piso radiante eléctrico en toda la superficie", correcto: false}
    ],
    explicacion: "Para uso intermitente sin gas, el panel eléctrico se calienta rápido y es más económico que sistemas de gran inercia térmica."
  },
  {
    descripcion: "Casa de fin de semana. Ubicación fría. Uso solo sábados y domingos.",
    opciones: [
      {texto: "Salamandra a leña + AACC apoyo", correcto: true},
      {texto: "Piso radiante con caldera", correcto: false},
      {texto: "Radiadores eléctricos murales", correcto: false}
    ],
    explicacion: "Para uso esporádico, la leña ofrece calor rápido y potente. El piso radiante tarda demasiado en calentar para fines de semana."
  },
  {
    descripcion: "Departamento 60 m² último piso. Buen sol. Gas disponible.",
    opciones: [
      {texto: "AACC frío-calor + aislación complementaria", correcto: true},
      {texto: "Radiadores + caldera mural", correcto: false},
      {texto: "Estufa a gas tiro balanceado", correcto: false}
    ],
    explicacion: "En departamento con sol, el AACC inverter es versátil, eficiente y sirve tanto para verano como invierno."
  },
  {
    descripcion: "Vivienda premium. Proyecto nuevo. Se prioriza confort absoluto.",
    opciones: [
      {texto: "Piso radiante + caldera modulante", correcto: true},
      {texto: "Splits en cada ambiente", correcto: false},
      {texto: "Estufas tiro balanceado", correcto: false}
    ],
    explicacion: "El piso radiante ofrece el máximo confort térmico: temperatura uniforme, sin ruido y sin ocupar espacio visual."
  },
  {
    descripcion: "Cabaña en montaña. Sin gas. Madera abundante.",
    opciones: [
      {texto: "Caldera a leña + radiadores", correcto: true},
      {texto: "Piso radiante eléctrico", correcto: false},
      {texto: "AACC frío-calor", correcto: false}
    ],
    explicacion: "Con acceso a leña, una caldera con radiadores es sostenible, económica y eficiente para climas fríos."
  },
  {
    descripcion: "Casa antigua con mala aislación. Presupuesto bajo.",
    opciones: [
      {texto: "AACC frío-calor + mejoras de aislación prioritarias", correcto: true},
      {texto: "Radiadores + caldera mural", correcto: false},
      {texto: "Estufas halógenas", correcto: false}
    ],
    explicacion: "Antes de invertir en calefacción, mejorar la aislación es clave. AACC es versátil mientras se realizan mejoras."
  },
  {
    descripcion: "Piscina climatizada en vivienda. Uso todo el año.",
    opciones: [
      {texto: "Intercambiador + caldera / solar apoyo", correcto: true},
      {texto: "Piso radiante exterior", correcto: false},
      {texto: "Calentadores eléctricos directos", correcto: false}
    ],
    explicacion: "Para piscinas climatizadas, un intercambiador con la caldera existente o apoyo solar es la solución más eficiente."
  },
  {
    descripcion: "Oficina 200 m². Ocupación variable. Control zonal necesario.",
    opciones: [
      {texto: "VRV/VRF aire acondicionado", correcto: true},
      {texto: "Caldera + radiadores", correcto: false},
      {texto: "Estufas tiro balanceado", correcto: false}
    ],
    explicacion: "Los sistemas VRV/VRF permiten control independiente por zona, ideales para ocupación variable y eficiencia energética."
  },
  {
    descripcion: "Loft industrial, techos altos, volumen muy grande.",
    opciones: [
      {texto: "Calefactores infrarrojos por radiación", correcto: true},
      {texto: "Splits murales", correcto: false},
      {texto: "Radiadores de agua", correcto: false}
    ],
    explicacion: "Los infrarrojos calientan personas y objetos directamente, no el aire. Ideal para espacios de gran altura donde el calor se escapa."
  },
  // ☀️ ENERGÍA SOLAR TÉRMICA
  {
    descripcion: "Cliente quiere instalar calefacción solar en su vivienda. Te pregunta qué función cumple el colector solar.",
    opciones: [
      {texto: "Captar radiación solar y transferirla al fluido térmico", correcto: true},
      {texto: "Acumular calor y almacenarlo en el tanque", correcto: false},
      {texto: "Distribuir calor dentro de la vivienda", correcto: false}
    ],
    explicacion: "El colector solar capta la radiación del sol y la transfiere a un fluido térmico que circula hacia el acumulador."
  },
  {
    descripcion: "Estás diseñando un sistema solar térmico. ¿Qué fluido circularía dentro del colector?",
    opciones: [
      {texto: "Agua con anticongelante", correcto: true},
      {texto: "Aire caliente", correcto: false},
      {texto: "Aceite térmico", correcto: false}
    ],
    explicacion: "Se usa agua con anticongelante (glicol) para evitar congelamiento en climas fríos y proteger el sistema."
  },
  {
    descripcion: "Un cliente pregunta qué factor climático afecta más la eficiencia de su sistema solar térmico.",
    opciones: [
      {texto: "La radiación solar disponible", correcto: true},
      {texto: "La humedad del aire", correcto: false},
      {texto: "La velocidad del viento", correcto: false}
    ],
    explicacion: "La radiación solar directa es el factor clave. A mayor radiación, mayor rendimiento del sistema solar térmico."
  },
  {
    descripcion: "En un proyecto solar térmico, ¿por qué los tanques acumuladores deben estar bien aislados?",
    opciones: [
      {texto: "Para reducir pérdidas de calor y conservar energía", correcto: true},
      {texto: "Para evitar fugas de agua", correcto: false},
      {texto: "Para evitar corrosión interna", correcto: false}
    ],
    explicacion: "El aislamiento térmico reduce pérdidas de calor, manteniendo el agua caliente por más tiempo y mejorando la eficiencia."
  },
  {
    descripcion: "Sistema solar térmico en días nublados. ¿Cómo se complementa con caldera tradicional?",
    opciones: [
      {texto: "La caldera aporta calor cuando el sol no alcanza", correcto: true},
      {texto: "La caldera se apaga automáticamente", correcto: false},
      {texto: "El sistema solar se convierte en eléctrico", correcto: false}
    ],
    explicacion: "La caldera actúa como sistema de apoyo, aportando la energía faltante cuando la radiación solar es insuficiente."
  },
  // 💧 GEOTERMIA Y AEROTERMIA
  {
    descripcion: "Cliente interesado en geotermia te pregunta qué principio físico aprovecha para calefaccionar.",
    opciones: [
      {texto: "El calor constante del subsuelo", correcto: true},
      {texto: "El movimiento del viento bajo tierra", correcto: false},
      {texto: "La radiación solar reflejada en el suelo", correcto: false}
    ],
    explicacion: "La geotermia aprovecha la temperatura estable del subsuelo (10-15°C), constante todo el año, para climatizar eficientemente."
  },
  {
    descripcion: "Te preguntan por qué la temperatura del subsuelo es estable durante todo el año.",
    opciones: [
      {texto: "El suelo actúa como aislante térmico natural", correcto: true},
      {texto: "No recibe luz solar directa", correcto: false},
      {texto: "Se mantiene ventilado por corrientes de aire", correcto: false}
    ],
    explicacion: "A partir de cierta profundidad, el suelo mantiene temperatura constante debido a su gran masa térmica y aislación natural."
  },
  {
    descripcion: "Proyecto geotérmico doméstico. ¿Qué tipo de bomba se utiliza en estos sistemas?",
    opciones: [
      {texto: "Bomba de calor geotérmica", correcto: true},
      {texto: "Bomba centrífuga de agua", correcto: false},
      {texto: "Bomba de vacío", correcto: false}
    ],
    explicacion: "La bomba de calor geotérmica extrae calor del subsuelo en invierno y lo disipa en verano, invirtiendo el ciclo."
  },
  {
    descripcion: "Cliente compara geotermia vs aerotermia. ¿Cuál es la diferencia principal?",
    opciones: [
      {texto: "La fuente de energía: suelo o aire", correcto: true},
      {texto: "La cantidad de agua que utilizan", correcto: false},
      {texto: "El tamaño del equipo instalado", correcto: false}
    ],
    explicacion: "La geotermia extrae energía del suelo y la aerotermia del aire exterior. Ambas usan bomba de calor pero con fuente distinta."
  },
  {
    descripcion: "¿Qué ventaja ambiental ofrecen geotermia y aerotermia frente a sistemas tradicionales?",
    opciones: [
      {texto: "Consumen menos energía fósil y reducen emisiones de CO₂", correcto: true},
      {texto: "Pueden funcionar sin mantenimiento", correcto: false},
      {texto: "No requieren electricidad para operar", correcto: false}
    ],
    explicacion: "Ambos sistemas tienen alto rendimiento energético (COP > 3), reduciendo consumo de energía fósil y emisiones contaminantes."
  },
  // 🏠 ESTUFAS Y SISTEMAS A GAS
  {
    descripcion: "Cliente pregunta qué significa que una estufa sea de 'tiro balanceado'.",
    opciones: [
      {texto: "Aire de combustión del exterior, gases expulsados al exterior", correcto: true},
      {texto: "Distribuye calor de manera uniforme", correcto: false},
      {texto: "Equilibrio entre temperatura y humedad", correcto: false}
    ],
    explicacion: "Tiro balanceado significa que toma aire del exterior para quemar y expulsa gases al exterior, sin contaminar el ambiente interior."
  },
  {
    descripcion: "Instalando estufa tiro balanceado. ¿Qué función cumple el conducto de evacuación?",
    opciones: [
      {texto: "Eliminar gases de combustión al exterior", correcto: true},
      {texto: "Ventilar el ambiente", correcto: false},
      {texto: "Distribuir calor por la vivienda", correcto: false}
    ],
    explicacion: "El conducto coaxial expulsa los gases de combustión al exterior de forma segura, evitando riesgos de intoxicación."
  },
  {
    descripcion: "Zona rural sin red de gas natural. ¿Qué tipo de gas se utiliza comúnmente?",
    opciones: [
      {texto: "Gas licuado de petróleo (GLP)", correcto: true},
      {texto: "Gas natural comprimido", correcto: false},
      {texto: "Gas propano ventilado", correcto: false}
    ],
    explicacion: "El GLP (propano/butano en garrafa o tanque) es la alternativa más común cuando no hay red de gas natural."
  },
  {
    descripcion: "Cliente quiere instalar estufa sin salida al exterior en dormitorio. ¿Qué le recomendás?",
    opciones: [
      {texto: "No es recomendable: pueden consumir oxígeno y producir monóxido", correcto: true},
      {texto: "Puede hacerlo si es de bajo consumo", correcto: false},
      {texto: "Solo si tiene ventana abierta", correcto: false}
    ],
    explicacion: "Las estufas sin salida consumen oxígeno del ambiente y pueden generar monóxido de carbono, especialmente peligroso en dormitorios."
  },
  // ☠️ SEGURIDAD Y MONÓXIDO DE CARBONO
  {
    descripcion: "En charla de seguridad te preguntan qué produce el monóxido de carbono en el cuerpo.",
    opciones: [
      {texto: "Impide el transporte de oxígeno en la sangre", correcto: true},
      {texto: "Aumenta la presión arterial", correcto: false},
      {texto: "Produce somnolencia temporal", correcto: false}
    ],
    explicacion: "El monóxido de carbono se une a la hemoglobina impidiendo el transporte de oxígeno, lo que puede ser mortal."
  },
  {
    descripcion: "Ante posible fuga de monóxido de carbono, ¿qué acción inmediata tomar?",
    opciones: [
      {texto: "Ventilar el ambiente y salir al aire libre", correcto: true},
      {texto: "Cerrar ventanas y apagar la estufa", correcto: false},
      {texto: "Encender un ventilador", correcto: false}
    ],
    explicacion: "Ante sospecha de monóxido: ventilar inmediatamente, salir al exterior, no encender nada eléctrico y llamar a emergencias."
  },
  {
    descripcion: "Instalando detectores de monóxido. ¿Por qué no colocarlos al ras del piso?",
    opciones: [
      {texto: "El monóxido se mezcla con el aire, no se acumula abajo", correcto: true},
      {texto: "Detectan mejor el dióxido de carbono arriba", correcto: false},
      {texto: "Son más estéticos en las paredes", correcto: false}
    ],
    explicacion: "El monóxido de carbono tiene densidad similar al aire y se distribuye uniformemente, no se acumula en el suelo como otros gases."
  },
  // ⚡ EFICIENCIA Y CONFORT ARQUITECTÓNICO
  {
    descripcion: "Cliente pregunta qué papel cumple el aislamiento térmico en eficiencia de calefacción.",
    opciones: [
      {texto: "Reduce pérdida de calor y mejora rendimiento energético", correcto: true},
      {texto: "Aumenta velocidad de calentamiento del aire", correcto: false},
      {texto: "Evita ingreso de humedad del exterior", correcto: false}
    ],
    explicacion: "El aislamiento térmico reduce las pérdidas de calor, permitiendo mantener temperatura con menos energía y mayor eficiencia."
  },
  {
    descripcion: "Diseñando vivienda nueva. ¿Cómo influye la orientación solar en demanda térmica?",
    opciones: [
      {texto: "Orientaciones norte y oeste reducen necesidad de calefacción", correcto: true},
      {texto: "La orientación no tiene influencia significativa", correcto: false},
      {texto: "Orientaciones sur y este son siempre más cálidas", correcto: false}
    ],
    explicacion: "En el hemisferio sur, orientación norte recibe mayor radiación solar, reduciendo demanda de calefacción. Oeste también aporta por la tarde."
  },
  {
    descripcion: "Cliente quiere vivienda bioclimática. ¿Qué característica la distingue?",
    opciones: [
      {texto: "Aprovecha clima local para optimizar confort y consumo energético", correcto: true},
      {texto: "Utiliza materiales reciclables exclusivamente", correcto: false},
      {texto: "No requiere calefacción ni refrigeración artificial", correcto: false}
    ],
    explicacion: "La arquitectura bioclimática se adapta al clima local mediante diseño, orientación, aislación y ventilación natural para reducir consumo energético."
  }
];

const TOTAL_CASOS_BANCO = casos.length; // 30 casos totales
const CASOS_POR_JUEGO = 10; // Solo se juegan 10 por partida

function mostrarInicio() {
  const record = obtenerRecord();
  const recordHTML = record > 0 ? `<div class="record-badge">🏆 Mejor puntuación: ${record}/${CASOS_POR_JUEGO}</div>` : '';
  
  screen.innerHTML = `
    ${recordHTML}
    <p style="font-size: 1.2em; line-height: 1.8;">
      Bienvenido al juego educativo de sistemas de calefacción.<br>
      Vas a enfrentar <strong>10 casos aleatorios</strong> sobre diseño térmico y energías renovables.<br>
      <span style="font-size: 0.9em; color: #e0e0e0;">(Banco de ${TOTAL_CASOS_BANCO} casos disponibles)</span><br><br>
      Tu misión: tomar decisiones fundamentadas según el contexto de cada proyecto.
    </p>
    <div style="margin: 25px 0;">
      <input type="text" id="nombreInput" placeholder="Ingresá tu nombre completo" 
             style="width: 100%; padding: 15px; font-size: 16px; border-radius: 10px; 
                    border: 2px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.1); 
                    color: #fff; text-align: center;" />
    </div>
    <button onclick="iniciarJuego()">🚀 Comenzar Juego</button>
  `;
}

function iniciarJuego() {
  const input = document.getElementById('nombreInput');
  nombreAlumno = input.value.trim();
  
  if (nombreAlumno === "") {
    alert("Por favor, ingresá tu nombre para continuar.");
    input.focus();
    return;
  }
  
  // Seleccionar 10 casos aleatorios del banco de 30
  casosSeleccionados = mezclarArray(casos).slice(0, CASOS_POR_JUEGO);
  
  mostrarCaso();
}

function mostrarCaso() {
  const caso = casosSeleccionados[current];
  const progreso = ((current) / CASOS_POR_JUEGO) * 100;

  screen.innerHTML = `
    <div class="progreso-container">
      <div class="progreso-barra" style="width: ${progreso}%"></div>
    </div>
    <div class="puntaje">Puntaje: ${score} / ${current} | Pregunta ${current + 1} de ${CASOS_POR_JUEGO}</div>
    <h3>📋 Caso ${current + 1} de ${CASOS_POR_JUEGO}</h3>
    <p><strong>${caso.descripcion}</strong></p>
    <p style="font-size: 0.95em; color: #e0e0e0;">¿Qué sistema de calefacción elegirías?</p>
    ${caso.opciones.map((op, i) => 
      `<button id="btn-${i}" onclick="responder(${op.correcto}, ${i}, '${caso.explicacion.replace(/'/g, "\\'")}')">
        ${op.texto}
      </button>`
    ).join("")}
  `;
}

function responder(esCorrecto, btnIndex, explicacion) {
  // Guardar respuesta del usuario
  const caso = casosSeleccionados[current];
  respuestasUsuario.push({
    caso: current + 1,
    descripcion: caso.descripcion,
    respuestaCorrecta: caso.opciones.find(op => op.correcto).texto,
    respuestaUsuario: caso.opciones[btnIndex].texto,
    esCorrecto: esCorrecto,
    explicacion: explicacion
  });

  // Deshabilitar todos los botones
  const botones = document.querySelectorAll('button');
  botones.forEach(btn => btn.disabled = true);

  // Marcar visualmente la respuesta
  const btnSeleccionado = document.getElementById(`btn-${btnIndex}`);
  
  if (esCorrecto) {
    score++;
    btnSeleccionado.classList.add('btn-correcto');
    btnSeleccionado.innerHTML = '✓ ' + btnSeleccionado.textContent;
    sonidoCorrecto(); // Sonido de acierto
  } else {
    btnSeleccionado.classList.add('btn-incorrecto');
    btnSeleccionado.innerHTML = '✗ ' + btnSeleccionado.textContent;
    sonidoIncorrecto(); // Sonido de error
    
    // Mostrar la respuesta correcta
    caso.opciones.forEach((op, i) => {
      if (op.correcto) {
        const btnCorrecto = document.getElementById(`btn-${i}`);
        btnCorrecto.classList.add('btn-correcto');
        btnCorrecto.innerHTML = '✓ ' + btnCorrecto.textContent;
      }
    });
  }

  // Mostrar explicación y botón de continuar
  setTimeout(() => {
    screen.innerHTML += `
      <div style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.1); border-radius: 10px; text-align: left;">
        <p style="margin: 0; font-size: 0.95em;"><strong>💡 Explicación:</strong><br>${explicacion}</p>
      </div>
      <button onclick="siguienteCaso()" style="margin-top: 20px; background: rgba(76, 175, 80, 0.6);">
        ${current + 1 < casos.length ? '➡️ Siguiente caso' : '🏁 Ver resultado final'}
      </button>
    `;
  }, 800);
}

function siguienteCaso() {
  current++;
  if (current < CASOS_POR_JUEGO) {
    mostrarCaso();
  } else {
    mostrarResultado();
  }
}

// Función para enviar resultados a Google Sheets
async function enviarResultados() {
  const porcentaje = Math.round((score / CASOS_POR_JUEGO) * 100);
  
  const datos = {
    nombre: nombreAlumno,
    puntaje: score,
    total: CASOS_POR_JUEGO,
    porcentaje: porcentaje
  };
  
  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(datos)
    });
    
    return true;
  } catch (error) {
    console.error('Error al enviar resultados:', error);
    return false;
  }
}

function mostrarResultado() {
  // Primero enviar resultados
  screen.innerHTML = `
    <div style="text-align: center; padding: 40px 20px;">
      <h2>📤 Enviando resultados...</h2>
      <p style="font-size: 1.1em;">Por favor esperá un momento.</p>
      <div style="margin: 30px auto; width: 50px; height: 50px; border: 5px solid rgba(255,255,255,0.3); 
                  border-top-color: #fff; border-radius: 50%; animation: spin 1s linear infinite;"></div>
    </div>
    <style>
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    </style>
  `;
  
  // Enviar y luego mostrar resultados
  enviarResultados().then(() => {
    setTimeout(mostrarResultadoFinal, 1500);
  });
}

function mostrarResultadoFinal() {
  let mensaje = "";
  let porcentaje = (score / CASOS_POR_JUEGO) * 100;
  
  if (porcentaje === 100) {
    mensaje = "¡Excelente! Dominás los criterios de selección de sistemas de calefacción. 🏆";
  } else if (porcentaje >= 70) {
    mensaje = "¡Muy bien! Tenés buen criterio técnico. Seguí profundizando. 👏";
  } else if (porcentaje >= 50) {
    mensaje = "Bien. Hay conceptos claros, pero es importante revisar algunos criterios. 📚";
  } else {
    mensaje = "Hay oportunidad de mejorar. Revisá los conceptos de confort térmico y eficiencia. 💪";
  }

  // Verificar si es nuevo récord
  const esNuevoRecord = guardarRecord(score);
  const recordHTML = esNuevoRecord ? 
    '<div class="record-badge" style="font-size: 1.2em; animation: pulse 1s;">🎉 ¡NUEVO RÉCORD! 🎉</div>' : 
    `<div class="record-badge">🏆 Récord actual: ${obtenerRecord()}/${CASOS_POR_JUEGO}</div>`;

  screen.innerHTML = `
    <div style="background: rgba(76, 175, 80, 0.2); padding: 12px; border-radius: 10px; margin-bottom: 15px; border: 2px solid rgba(76, 175, 80, 0.5);">
      <p style="margin: 0; font-size: 0.95em;">✓ Tus resultados fueron enviados al profesor</p>
    </div>
    <div class="progreso-container">
      <div class="progreso-barra" style="width: 100%"></div>
    </div>
    ${recordHTML}
    <h2>🎯 Resultado Final</h2>
    <div style="font-size: 3em; margin: 20px 0; color: #ffd700;">${score} / ${CASOS_POR_JUEGO}</div>
    <p style="font-size: 1.15em; line-height: 1.7;">${mensaje}</p>
    <p style="font-size: 0.95em; color: #e0e0e0; margin-top: 20px;">
      Recordá: <strong>no hay una solución universal</strong>.<br>
      La mejor elección siempre depende del contexto, uso, disponibilidad energética y criterios de confort.
    </p>
    <button onclick="mostrarRepaso()" style="margin-top: 15px; background: rgba(33, 150, 243, 0.6);">
      📚 Ver repaso completo
    </button>
    <button onclick="reiniciar()" style="margin-top: 10px; background: rgba(255, 255, 255, 0.3);">
      🔄 Volver a jugar
    </button>
  `;
}

function mostrarRepaso() {
  let repasoHTML = respuestasUsuario.map((item, index) => {
    const iconEstado = item.esCorrecto ? '✓' : '✗';
    const colorBorde = item.esCorrecto ? '#4caf50' : '#f44336';
    
    return `
      <div class="repaso-item" style="border-left-color: ${colorBorde}">
        <h4>${iconEstado} Caso ${item.caso}: ${item.esCorrecto ? 'Correcto' : 'Incorrecto'}</h4>
        <p><strong>Situación:</strong> ${item.descripcion}</p>
        <p><strong>Tu respuesta:</strong> ${item.respuestaUsuario}</p>
        ${!item.esCorrecto ? `<p style="color: #4caf50;"><strong>Respuesta correcta:</strong> ${item.respuestaCorrecta}</p>` : ''}
        <p style="color: #e0e0e0; font-size: 0.9em;"><strong>💡 Explicación:</strong> ${item.explicacion}</p>
      </div>
    `;
  }).join('');

  screen.innerHTML = `
    <h2>📚 Repaso Completo</h2>
    <div class="puntaje">Puntaje final: ${score} / ${CASOS_POR_JUEGO}</div>
    <div style="max-height: 500px; overflow-y: auto; padding: 10px;">
      ${repasoHTML}
    </div>
    <button onclick="reiniciar()" style="margin-top: 20px; background: rgba(255, 255, 255, 0.3);">
      🔄 Jugar nuevamente
    </button>
  `;
}

function reiniciar() {
  current = 0;
  score = 0;
  respuestasUsuario = [];
  nombreAlumno = "";
  casosSeleccionados = [];
  mostrarInicio();
}

// Iniciar el juego
mostrarInicio();
